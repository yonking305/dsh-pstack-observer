/**
 * Multi-frame Zstandard reader for DSH session logs.
 *
 * DSH writes a session log as concatenated, independently decodable zstd
 * frames. A torn final frame (the writer is mid-append) is ignored until a
 * later refresh sees the complete frame.
 *
 * The frame scanner below walks the structural frame header and block headers.
 * It never splits on the zstd magic bytes: a compressed payload may contain
 * that byte sequence.
 */
import { constants as bufferConstants } from 'node:buffer';
import { createZstdDecompress, zstdDecompressSync } from 'node:zlib';

const ZSTD_MAGIC = 0xFD2FB528;
const DECODE_CHUNK_SIZE = 1024 * 1024;

/**
 * Locate complete zstd frames without decompressing their blocks.
 * Invalid complete structure rejects; EOF inside the final frame reports its
 * start as `tornStart`.
 *
 * @param {Buffer} buffer complete bytes currently present in the session file
 * @param {number} [maxFrames] optional complete-frame limit
 * @returns {{frames: {start: number, end: number}[], tornStart?: number}}
 */
export function scanZstdFrames(buffer, maxFrames = Number.POSITIVE_INFINITY) {
  const frames = [];
  let offset = 0;

  while (offset < buffer.length) {
    const start = offset;
    if (buffer.length - offset < 4) return { frames, tornStart: start };
    if (buffer.readUInt32LE(offset) !== ZSTD_MAGIC) {
      throw new Error(`corrupt Zstandard session log: invalid frame magic at byte ${offset}`);
    }
    offset += 4;

    if (offset === buffer.length) return { frames, tornStart: start };
    const descriptor = buffer.readUInt8(offset);
    offset += 1;
    if ((descriptor & 0x18) !== 0) {
      throw new Error(`corrupt Zstandard session log: reserved frame-header bit at byte ${offset - 1}`);
    }

    const contentSizeFlag = descriptor >>> 6;
    const singleSegment = (descriptor & 0x20) !== 0;
    const checksum = (descriptor & 0x04) !== 0;
    const dictionaryFlag = descriptor & 0x03;
    const dictionaryBytes = dictionaryFlag === 3 ? 4 : dictionaryFlag;
    const contentSizeBytes = contentSizeFlag === 0
      ? (singleSegment ? 1 : 0)
      : 1 << contentSizeFlag;
    const remainingHeaderBytes = (singleSegment ? 0 : 1) + dictionaryBytes + contentSizeBytes;
    if (buffer.length - offset < remainingHeaderBytes) return { frames, tornStart: start };
    offset += remainingHeaderBytes;

    for (;;) {
      if (buffer.length - offset < 3) return { frames, tornStart: start };
      const blockHeader = buffer.readUIntLE(offset, 3);
      offset += 3;
      const lastBlock = (blockHeader & 1) !== 0;
      const blockType = (blockHeader >>> 1) & 0x03;
      const blockSize = blockHeader >>> 3;
      if (blockType === 0x03) {
        throw new Error(`corrupt Zstandard session log: reserved block type at byte ${offset - 3}`);
      }
      const payloadBytes = blockType === 0x01 ? 1 : blockSize;
      if (buffer.length - offset < payloadBytes) return { frames, tornStart: start };
      offset += payloadBytes;
      if (lastBlock) break;
    }

    if (checksum) {
      if (buffer.length - offset < 4) return { frames, tornStart: start };
      offset += 4;
    }
    frames.push({ start, end: offset });
    if (frames.length === maxFrames) return { frames };
  }

  return { frames };
}

/** Return the stream with its observed private Node contract, or reject it. */
function privateZstdStream(stream) {
  const candidate = stream;
  const handle = candidate._handle;
  const errorKey = Reflect.ownKeys(stream).find((key) => (
    typeof key === 'symbol' && key.description === 'kError'
  ));
  if (
    typeof handle !== 'object' || handle === null
    || typeof handle.writeSync !== 'function'
    || !(candidate._writeState instanceof Uint32Array)
    || candidate._writeState.length < 2
    || typeof candidate._defaultFlushFlag !== 'number'
    || errorKey === undefined
    || candidate[errorKey] !== null
  ) return undefined;
  return { stream, errorKey };
}

/**
 * Synchronous multi-frame decoder backed by one Node Zstd stream handle.
 * Node exposes synchronous decoding only as a one-shot API, so this adapter
 * uses the same private handle contract DSH session persistence uses.
 */
export class NodePrivateZstdFrameDecoder {
  constructor(stream, errorKey) {
    this.output = Buffer.allocUnsafe(DECODE_CHUNK_SIZE);
    this.stream = stream;
    this.errorKey = errorKey;
    this.decoderError = undefined;
    this.started = false;
    this.closed = false;
    this.stream.on('error', (error) => {
      this.decoderError ??= error;
    });
  }

  /** Create the optimized decoder, or undefined when the private shape differs. */
  static create() {
    const stream = createZstdDecompress({ chunkSize: DECODE_CHUNK_SIZE });
    const privateAccess = privateZstdStream(stream);
    if (privateAccess !== undefined) {
      return new NodePrivateZstdFrameDecoder(privateAccess.stream, privateAccess.errorKey);
    }
    stream.close();
    return undefined;
  }

  /**
   * Decode complete frames in source order. Each yielded buffer is a scratch
   * view that remains valid only until the iterator advances.
   */
  *decode(source, frames) {
    if (this.started) throw new Error('Zstandard frame decoder was already started');
    if (this.closed) throw new Error('cannot start a closed Zstandard frame decoder');
    this.started = true;
    try {
      for (const frame of frames) {
        try {
          yield this.decodeFrame(source.subarray(frame.start, frame.end));
        } catch (error) {
          throw new Error(`corrupt Zstandard session log: frame at byte ${frame.start} failed validation`, {
            cause: error,
          });
        }
      }
    } finally {
      this.close();
    }
  }

  /** Decode one frame; the returned scratch view stays valid until the next call. */
  decodeFrame(input) {
    const handle = this.stream._handle;
    if (this.closed || handle === null) throw new Error('cannot decode with a closed Zstandard frame decoder');

    let inputOffset = 0;
    let inputRemaining = input.length;
    let outputBytes = 0;
    const fullChunks = [];
    for (;;) {
      handle.writeSync(
        this.stream._defaultFlushFlag,
        input,
        inputOffset,
        inputRemaining,
        this.output,
        0,
        this.output.length,
      );
      if (this.decoderError !== undefined) throw this.decoderError;
      const internalError = this.stream[this.errorKey];
      if (internalError !== null) {
        if (internalError instanceof Error) throw internalError;
        throw new Error('Zstandard decoder exposed a non-Error internal failure');
      }

      const outputAfter = this.stream._writeState[0];
      const inputAfter = this.stream._writeState[1];
      const consumed = inputRemaining - inputAfter;
      const produced = this.output.length - outputAfter;
      if (produced > 0) {
        outputBytes += produced;
        if (outputBytes > bufferConstants.MAX_LENGTH) {
          throw new Error(`Zstandard frame output exceeds ${bufferConstants.MAX_LENGTH} bytes`);
        }
      }

      if (outputAfter !== 0) {
        if (inputAfter !== 0) throw new Error('Zstandard frame decoder left trailing input');
        const finalChunk = this.output.subarray(0, produced);
        if (fullChunks.length === 0) return finalChunk;
        if (produced > 0) fullChunks.push(Buffer.from(finalChunk));
        const onlyChunk = fullChunks[0];
        return fullChunks.length === 1
          ? onlyChunk
          : Buffer.concat(fullChunks, outputBytes);
      }
      fullChunks.push(Buffer.from(this.output));
      inputOffset += consumed;
      inputRemaining = inputAfter;
    }
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    this.stream.close();
  }
}

/** Public-API synchronous Zstandard frame decoder fallback for non-Node-24 shapes. */
export class PublicZstdFrameDecoder {
  constructor() {
    this.started = false;
    this.closed = false;
  }

  *decode(source, frames) {
    if (this.started) throw new Error('Zstandard frame decoder was already started');
    if (this.closed) throw new Error('cannot start a closed Zstandard frame decoder');
    this.started = true;
    try {
      for (const { start, end } of frames) {
        let decoded;
        try {
          decoded = zstdDecompressSync(source.subarray(start, end));
        } catch (error) {
          throw new Error(`corrupt Zstandard session log: frame at byte ${start} failed validation`, {
            cause: error,
          });
        }
        yield decoded;
      }
    } finally {
      this.close();
    }
  }

  close() {
    this.closed = true;
  }
}

/**
 * Select the shared private decoder when this Node runtime exposes the
 * compatible shape, otherwise use the public one-shot API.
 */
export function createZstdFrameDecoder() {
  return NodePrivateZstdFrameDecoder.create() ?? new PublicZstdFrameDecoder();
}

function toBuffer(value) {
  if (Buffer.isBuffer(value)) return Buffer.from(value);
  if (value instanceof Uint8Array) return Buffer.from(value);
  if (typeof value === 'string') return Buffer.from(value, 'utf8');
  throw new TypeError('Zstandard decoder returned a non-buffer frame');
}

/**
 * Decode every complete frame and ignore a torn tail.
 *
 * @param {Buffer} buffer session file bytes
 * @param {object} [options]
 * @param {{decode: (source: Buffer, frames: {start:number,end:number}[]) => Iterable<Buffer>}} [options.decoder]
 *   injectable multi-frame decoder (not closed by this function)
 * @param {(frame: Buffer, range: {start:number,end:number}) => Buffer} [options.decodeFrame]
 *   injectable per-frame decoder; takes precedence over `decoder`
 * @returns {{text: string, frames: number, tornStart?: number}}
 */
export function decodeZstdFrames(buffer, options = {}) {
  const input = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  const { frames, tornStart } = scanZstdFrames(input);
  const chunks = [];

  const perFrame = typeof options.decodeFrame === 'function'
    ? options.decodeFrame
    : (typeof options.decoder === 'function' ? options.decoder : null);

  if (frames.length > 0) {
    if (perFrame) {
      for (const range of frames) chunks.push(toBuffer(perFrame(input.subarray(range.start, range.end), range)));
    } else {
      const injected = options.decoder;
      const decoder = injected ?? createZstdFrameDecoder();
      try {
        const outputs = decoder.decode(input, frames);
        if (outputs && typeof outputs[Symbol.iterator] === 'function') {
          for (const out of outputs) chunks.push(toBuffer(out));
        } else {
          for (const out of Array.from(outputs ?? [])) chunks.push(toBuffer(out));
        }
      } finally {
        if (injected === undefined) decoder.close();
      }
    }
  }

  const result = { text: Buffer.concat(chunks).toString('utf8'), frames: frames.length };
  if (tornStart !== undefined) result.tornStart = tornStart;
  return result;
}
