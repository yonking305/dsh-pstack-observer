import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { crc32, gzipSync, inflateRawSync } from 'node:zlib';
import {
  ROOT, TXT_HEADER, createZip, packZip, packageBaseName, packageFilename, withTxtHeader, writeUniquePackage,
} from '../scripts/package-lib.mjs';

test('txt hand-off header is exactly 74 78 74 0A', () => {
  assert.deepEqual([...TXT_HEADER], [0x74, 0x78, 0x74, 0x0a]);
  assert.equal(TXT_HEADER.toString('ascii'), 'txt\n');
});

test('withTxtHeader prepends the header and keeps ZIP bytes intact', () => {
  const zip = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0xde, 0xad, 0xbe, 0xef]);
  const wrapped = withTxtHeader(zip);
  assert.equal(wrapped.length, zip.length + 4);
  assert.deepEqual(wrapped.subarray(0, 4), TXT_HEADER);
  assert.deepEqual(wrapped.subarray(4), zip);
  assert.deepEqual([...zip], [0x50, 0x4b, 0x03, 0x04, 0xde, 0xad, 0xbe, 0xef]);
});

test('withTxtHeader rejects payloads that are not ZIP bytes', () => {
  assert.throws(() => withTxtHeader(Buffer.from('not-a-zip')), /有效的 ZIP 归档/);
  assert.throws(() => withTxtHeader(gzipSync(Buffer.from('old tgz payload'))), /有效的 ZIP 归档/);
  assert.throws(() => withTxtHeader(Buffer.alloc(0)), /非空的 ZIP Buffer/);
});

test('createZip writes a readable archive with deflated, stored, UTF-8 and executable entries', () => {
  const text = '山禾选物 '.repeat(200);
  const tiny = Buffer.from([0x00, 0x01, 0x02]);
  const archive = createZip([
    { name: '源码/说明.txt', data: text, mode: 0o100755, mtime: new Date('2026-12-24T10:00:00') },
    { name: 'tiny.bin', data: tiny, mode: 0o100644, mtime: new Date('2026-12-24T10:00:00') },
    { name: 'empty.txt', data: '', mode: 0o100644, mtime: new Date('2026-12-24T10:00:00') },
  ]);
  assert.equal(archive.readUInt32LE(0), 0x04034b50);
  const end = archive.length - 22;
  assert.equal(archive.readUInt32LE(end), 0x06054b50);
  assert.equal(archive.readUInt16LE(end + 10), 3);
  const centralOffset = archive.readUInt32LE(end + 16);
  assert.equal(archive.readUInt32LE(centralOffset), 0x02014b50);

  const parsed = new Map();
  for (let offset = 0; archive.readUInt32LE(offset) === 0x04034b50;) {
    const method = archive.readUInt16LE(offset + 8);
    const compressedSize = archive.readUInt32LE(offset + 18);
    const nameLength = archive.readUInt16LE(offset + 26);
    const extraLength = archive.readUInt16LE(offset + 28);
    const name = archive.subarray(offset + 30, offset + 30 + nameLength).toString('utf8');
    const payloadStart = offset + 30 + nameLength + extraLength;
    const payload = archive.subarray(payloadStart, payloadStart + compressedSize);
    const data = method === 8 ? inflateRawSync(payload) : payload;
    assert.equal(archive.readUInt32LE(offset + 14), crc32(data) >>> 0);
    assert.equal(data.length, archive.readUInt32LE(offset + 22));
    parsed.set(name, { data, method });
    offset = payloadStart + compressedSize;
  }
  assert.deepEqual([...parsed.keys()], ['empty.txt', 'tiny.bin', '源码/说明.txt']);
  assert.equal(parsed.get('源码/说明.txt').method, 8);
  assert.equal(parsed.get('源码/说明.txt').data.toString('utf8'), text);
  assert.equal(parsed.get('tiny.bin').method, 0);
  assert.deepEqual(parsed.get('tiny.bin').data, tiny);
  assert.equal(parsed.get('empty.txt').data.length, 0);
  assert.equal(archive.readUInt32LE(centralOffset + 38), (0o100644 << 16) >>> 0);

  let executable = centralOffset;
  while (archive.readUInt32LE(executable) === 0x02014b50) {
    const nameLength = archive.readUInt16LE(executable + 28);
    const name = archive.subarray(executable + 46, executable + 46 + nameLength).toString('utf8');
    if (name === '源码/说明.txt') {
      assert.equal(archive.readUInt32LE(executable + 38), (0o100755 << 16) >>> 0);
      assert.equal(archive.readUInt16LE(executable + 8) & 0x0800, 0x0800);
    }
    executable += 46 + nameLength;
  }
  assert.equal(executable, end);
});

test('packZip includes all source files and excludes git, dependencies and dist outputs', async () => {
  const packed = await packZip({ cwd: ROOT });
  assert.ok(packed.files.includes('scripts/package-txt.mjs'));
  assert.ok(packed.files.includes('scripts/package-lib.mjs'));
  assert.ok(packed.files.includes('.vscode/launch.json'));
  assert.ok(packed.files.includes('test/package.test.mjs'));
  assert.equal(packed.files.some((name) => name === '.git' || name.startsWith('.git/')), false);
  assert.equal(packed.files.some((name) => name.startsWith('node_modules/')), false);
  assert.equal(packed.files.some((name) => name.startsWith('dist/')), false);
  assert.equal(packed.bytes.readUInt32LE(0), 0x04034b50);
});

test('package base name is filesystem-safe for plain and scoped package names', () => {
  assert.equal(packageBaseName({ name: 'dsh-pstack-observer', version: '0.2.0' }), 'dsh-pstack-observer-0.2.0');
  assert.equal(packageBaseName({ name: '@scope/dsh-plugin', version: '1.2.3' }), 'scope-dsh-plugin-1.2.3');
  assert.throws(() => packageBaseName({ name: '', version: '1.0.0' }), /name/);
});

test('package filename appends a random six-digit suffix before the extension', () => {
  assert.match(packageFilename('dsh-pstack-observer-0.2.0', 'txt'), /^dsh-pstack-observer-0\.2\.0-\d{6}\.txt$/);
  assert.match(packageFilename('dsh-pstack-observer-0.2.0', 'tgz'), /^dsh-pstack-observer-0\.2\.0-\d{6}\.tgz$/);
  assert.equal(packageFilename('dsh-pstack-observer-0.2.0', 'txt', '482917'), 'dsh-pstack-observer-0.2.0-482917.txt');
});

test('writeUniquePackage retries a suffix collision and preserves existing files', async () => {
  const outputDir = await mkdtemp(path.join(tmpdir(), 'pso-package-'));
  try {
    const existing = path.join(outputDir, 'demo-1.0.0-111111.txt');
    await writeFile(existing, 'older package');
    const suffixes = ['111111', '222222'];
    const output = await writeUniquePackage({
      outputDir,
      base: 'demo-1.0.0',
      extension: 'txt',
      suffix: () => suffixes.shift(),
      write: (file) => writeFile(file, 'new package', { flag: 'wx' }),
    });
    assert.equal(path.basename(output), 'demo-1.0.0-222222.txt');
    assert.equal(await readFile(existing, 'utf8'), 'older package');
    assert.equal(await readFile(output, 'utf8'), 'new package');
  } finally {
    await rm(outputDir, { recursive: true, force: true });
  }
});
