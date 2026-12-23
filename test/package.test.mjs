import test from 'node:test';
import assert from 'node:assert/strict';
import { TXT_HEADER, packageBaseName, withTxtHeader } from '../scripts/package-lib.mjs';

test('txt hand-off header is exactly 74 78 74 0A', () => {
  assert.deepEqual([...TXT_HEADER], [0x74, 0x78, 0x74, 0x0a]);
  assert.equal(TXT_HEADER.toString('ascii'), 'txt\n');
});

test('withTxtHeader prepends the header and keeps gzip bytes intact', () => {
  const gzip = Buffer.from([0x1f, 0x8b, 0x08, 0x00, 0xde, 0xad, 0xbe, 0xef]);
  const wrapped = withTxtHeader(gzip);
  assert.equal(wrapped.length, gzip.length + 4);
  assert.deepEqual(wrapped.subarray(0, 4), TXT_HEADER);
  assert.deepEqual(wrapped.subarray(4), gzip);
  assert.deepEqual([...gzip], [0x1f, 0x8b, 0x08, 0x00, 0xde, 0xad, 0xbe, 0xef]);
});

test('withTxtHeader rejects payloads that are not gzip/tgz bytes', () => {
  assert.throws(() => withTxtHeader(Buffer.from('not-a-tgz')), /有效的 gzip\/tgz/);
  assert.throws(() => withTxtHeader(Buffer.alloc(0)), /非空的 tgz Buffer/);
});

test('package base name is filesystem-safe for plain and scoped package names', () => {
  assert.equal(packageBaseName({ name: 'dsh-pstack-observer', version: '0.2.0' }), 'dsh-pstack-observer-0.2.0');
  assert.equal(packageBaseName({ name: '@scope/dsh-plugin', version: '1.2.3' }), 'scope-dsh-plugin-1.2.3');
  assert.throws(() => packageBaseName({ name: '', version: '1.0.0' }), /name/);
});
