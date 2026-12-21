import test from 'node:test';
import assert from 'node:assert/strict';
import { constants, zstdCompressSync, zstdDecompressSync } from 'node:zlib';
import {
  scanZstdFrames,
  decodeZstdFrames,
  createZstdFrameDecoder,
  PublicZstdFrameDecoder,
} from '../lib/zstd-frames.js';

function frame(text) {
  return zstdCompressSync(Buffer.from(text, 'utf8'), {
    params: { [constants.ZSTD_c_checksumFlag]: 1 },
  });
}

/** A valid one-block raw zstd frame whose payload starts with the zstd magic. */
function rawFrameWithMagic(payload) {
  const header = Buffer.alloc(9);
  header.writeUInt32LE(0xFD2FB528, 0);
  header[4] = 0x20; // single segment, no checksum, no dictionary
  header[5] = payload.length; // one-byte content size
  const blockHeader = ((payload.length << 3) | 0x01) >>> 0; // last block, raw, block size
  header.writeUIntLE(blockHeader, 6, 3);
  return Buffer.concat([header, payload]);
}

test('scans structural multi-frame boundaries and ignores a torn tail', () => {
  const first = frame('{"type":"session","id":"a"}\n');
  const second = frame('{"type":"event","n":1}\n{"type":"event","n":2}\n');
  const third = frame('{"type":"event","n":3}\n');
  const complete = Buffer.concat([first, second, third]);

  const scan = scanZstdFrames(complete);
  assert.equal(scan.frames.length, 3);
  assert.equal(scan.frames[0].start, 0);
  assert.equal(scan.frames[0].end, first.length);
  assert.equal(scan.frames[1].start, first.length);
  assert.equal(scan.frames[1].end, first.length + second.length);
  assert.equal(scan.frames[2].end, complete.length);
  assert.equal(scan.tornStart, undefined);

  const all = decodeZstdFrames(complete);
  assert.equal(all.frames, 3);
  assert.equal(all.text, '{"type":"session","id":"a"}\n{"type":"event","n":1}\n{"type":"event","n":2}\n{"type":"event","n":3}\n');
  assert.equal(all.tornStart, undefined);

  const torn = Buffer.concat([first, second, third.subarray(0, third.length - 3)]);
  const tornScan = scanZstdFrames(torn);
  assert.equal(tornScan.frames.length, 2);
  assert.equal(tornScan.tornStart, first.length + second.length);
  const decoded = decodeZstdFrames(torn);
  assert.equal(decoded.frames, 2);
  assert.equal(decoded.text, '{"type":"session","id":"a"}\n{"type":"event","n":1}\n{"type":"event","n":2}\n');
  assert.equal(decoded.tornStart, first.length + second.length);
});

test('frame scanning is structural, not a search for the magic bytes', () => {
  const magic = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);
  const payload = Buffer.concat([magic, Buffer.from('payload-between'), magic, Buffer.from('tail')]);
  const raw = rawFrameWithMagic(payload);
  // The payload really embeds the magic sequence twice more.
  assert.equal(raw.indexOf(magic, 4) > 0, true);

  const scan = scanZstdFrames(raw);
  assert.equal(scan.frames.length, 1);
  assert.deepEqual(scan.frames[0], { start: 0, end: raw.length });

  const decoded = decodeZstdFrames(raw);
  assert.equal(decoded.frames, 1);
  assert.equal(decoded.text, payload.toString('utf8'));
  assert.equal(zstdDecompressSync(raw).toString('utf8'), payload.toString('utf8'));
});

test('scanner reports truncation at any structural boundary', () => {
  const bytes = frame('x'.repeat(100));
  // Cutting before the descriptor, inside the block header, and inside the
  // payload all describe one torn frame starting at byte 0.
  for (const cut of [1, 4, 5, 8, 10, bytes.length - 1]) {
    const scan = scanZstdFrames(bytes.subarray(0, cut));
    assert.equal(scan.frames.length, 0, `cut ${cut}`);
    assert.equal(scan.tornStart, 0, `cut ${cut}`);
    const decoded = decodeZstdFrames(bytes.subarray(0, cut));
    assert.equal(decoded.frames, 0);
    assert.equal(decoded.text, '');
  }
  // Truncated header frames with several complete frames before it.
  const a = frame('a\n');
  const b = frame('b\n');
  const scan = scanZstdFrames(Buffer.concat([a, b, b.subarray(0, 6)]));
  assert.equal(scan.frames.length, 2);
  assert.equal(scan.tornStart, a.length + b.length);
});

test('invalid complete frame structure rejects', () => {
  const good = frame('hello');
  const badMagic = Buffer.from(good);
  badMagic.writeUInt32LE(0x01020304, 0);
  assert.throws(() => scanZstdFrames(badMagic), /invalid frame magic/);

  const badChecksum = Buffer.from(good);
  badChecksum[badChecksum.length - 1] ^= 0xff;
  assert.deepEqual(scanZstdFrames(badChecksum).frames.length, 1);
  assert.throws(() => decodeZstdFrames(badChecksum), /corrupt Zstandard session log/);
});

test('decode uses injected per-frame decoders and multi-frame decoders', () => {
  const a = frame('first\n');
  const b = frame('second\n');
  const bytes = Buffer.concat([a, b]);

  let perFrameCalls = 0;
  const decoded = decodeZstdFrames(bytes, {
    decodeFrame(input, range) {
      perFrameCalls += 1;
      assert.equal(range.end - range.start, input.length);
      return zstdDecompressSync(input);
    },
  });
  assert.equal(perFrameCalls, 2);
  assert.equal(decoded.text, 'first\nsecond\n');
  assert.equal(decoded.frames, 2);

  let decoderCalls = 0;
  let yielded = 0;
  const decoder = {
    decode(source, frames) {
      decoderCalls += 1;
      return (function* () {
        for (const range of frames) {
          yielded += 1;
          yield zstdDecompressSync(source.subarray(range.start, range.end));
        }
      })();
    },
  };
  const second = decodeZstdFrames(bytes, { decoder });
  assert.equal(decoderCalls, 1);
  assert.equal(yielded, 2);
  assert.equal(second.text, 'first\nsecond\n');
});

test('the shared decoder selects a working implementation and closes after use', () => {
  const a = frame('alpha\n');
  const b = frame('beta\n');
  const decoder = createZstdFrameDecoder();
  const outputs = [];
  for (const out of decoder.decode(Buffer.concat([a, b]), scanZstdFrames(Buffer.concat([a, b])).frames)) {
    outputs.push(Buffer.from(out));
  }
  assert.equal(outputs.length, 2);
  assert.equal(Buffer.concat(outputs).toString('utf8'), 'alpha\nbeta\n');
  decoder.close();
  decoder.close();
  assert.throws(() => [...decoder.decode(a, [{ start: 0, end: a.length }])], /already started|closed/);

  const publicDecoder = new PublicZstdFrameDecoder();
  const ranges = scanZstdFrames(Buffer.concat([a, b])).frames;
  const publicOutputs = [];
  for (const out of publicDecoder.decode(Buffer.concat([a, b]), ranges)) publicOutputs.push(Buffer.from(out));
  assert.equal(Buffer.concat(publicOutputs).toString('utf8'), 'alpha\nbeta\n');
  publicDecoder.close();
  assert.throws(() => [...publicDecoder.decode(a, [{ start: 0, end: a.length }])], /already started|closed/);

  // A decoder injected by a caller is not closed by decodeZstdFrames.
  let closed = false;
  const spy = {
    decode(source, frames) {
      return (function* () {
        for (const range of frames) yield zstdDecompressSync(source.subarray(range.start, range.end));
      })();
    },
    close() { closed = true; },
  };
  decodeZstdFrames(Buffer.concat([a, b]), { decoder: spy });
  assert.equal(closed, false);
});

test('decode of an empty buffer yields empty text and no frames', () => {
  const decoded = decodeZstdFrames(Buffer.alloc(0));
  assert.equal(decoded.frames, 0);
  assert.equal(decoded.text, '');
  assert.equal(decoded.tornStart, undefined);
});
