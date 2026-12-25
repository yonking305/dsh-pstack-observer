import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  MAX_TEXT_PREVIEW_BYTES,
  PstackObserver,
  createHandlers,
  filePreviewType,
  normalizePreviewPath,
  readPreviewFile,
} from '../index.js';
import {
  cleanupRoot,
  ev,
  makeHeader,
  makeTempSessionsRoot,
  skillSystemMessage,
  userMessage,
  writeSession,
} from './helpers.mjs';

const PNG_1X1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl8n6sAAAAASUVORK5CYII=', 'base64');

test('preview types accept images, PDFs and text, and reject unsafe paths', () => {
  assert.deepEqual(filePreviewType('/tmp/screen.png'), { kind: 'image', contentType: 'image/png' });
  assert.deepEqual(filePreviewType('/tmp/logo.SVG'), { kind: 'image', contentType: 'image/svg+xml' });
  assert.deepEqual(filePreviewType('/tmp/report.pdf'), { kind: 'pdf', contentType: 'application/pdf' });
  assert.deepEqual(filePreviewType('/tmp/notes.md'), { kind: 'text', contentType: 'text/plain; charset=utf-8' });
  assert.equal(filePreviewType('/tmp/.env'), null);
  assert.equal(filePreviewType('/tmp/archive.zip'), null);
  assert.equal(normalizePreviewPath('/tmp/screen.png'), '/tmp/screen.png');
  assert.equal(normalizePreviewPath('assets/screen.png'), '');
  assert.equal(normalizePreviewPath('/tmp/../secret.png'), '');
  assert.equal(normalizePreviewPath('/tmp/a\0.png'), '');
});

test('file preview route serves only session-referenced files with safe headers', async () => {
  const fixture = await makeTempSessionsRoot();
  try {
    const assets = path.join(fixture.dir, 'assets');
    await mkdir(assets, { recursive: true });
    const imagePath = path.join(assets, 'screen.png');
    const textPath = path.join(assets, 'report.txt');
    const pdfPath = path.join(assets, 'report.pdf');
    const svgPath = path.join(assets, 'diagram.svg');
    const unreferencedPath = path.join(assets, 'other.png');
    const symlinkPath = path.join(assets, 'link.png');
    const missingPath = path.join(assets, 'missing.png');
    const largePath = path.join(assets, 'large.txt');
    await writeFile(imagePath, PNG_1X1);
    await writeFile(textPath, 'line one\nline two\n');
    await writeFile(pdfPath, '%PDF-1.4\n% test\n');
    await writeFile(svgPath, '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>');
    await writeFile(unreferencedPath, PNG_1X1);
    await symlink(unreferencedPath, symlinkPath);
    await writeFile(largePath, Buffer.alloc(MAX_TEXT_PREVIEW_BYTES + 1, 0x61));
    const message = [
      `截图：${imagePath}`,
      `日志：\`${textPath}\``,
      `报告：(${pdfPath})`,
      `图形：${svgPath}`,
      `链接：${symlinkPath}`,
      `缺失：${missingPath}`,
      `大文件：${largePath}`,
    ].join('\n');
    const header = makeHeader({ id: 'session-preview', createdAt: 0, cwd: fixture.dir });
    await writeSession(fixture.sessionsRoot, 'ws-preview', 'session-preview', header, [
      skillSystemMessage(1, 'poteto-mode', '/x/dsh-pstack/dist/pstack/skills/poteto-mode'),
      ev('turn/start', 10, { turn: 1 }),
      userMessage(20, '给我截图和报告'),
      ev('assistant/message', 30, {
        turn: 1,
        step: 1,
        message: { role: 'assistant', content: [{ type: 'text', text: message }] },
      }),
      ev('turn/end', 40, { turn: 1, reason: { kind: 'completed' } }),
    ]);
    const observer = new PstackObserver({ sessionsRoot: fixture.sessionsRoot, now: () => 100 });
    const handlers = createHandlers(observer);
    const preview = (params) => handlers.file(new Request(`http://localhost/api/pstack-observer/file?${new URLSearchParams(params)}`));

    const imageResponse = await preview({ id: 'session-preview', path: imagePath });
    assert.equal(imageResponse.status, 200);
    assert.equal(imageResponse.headers.get('content-type'), 'image/png');
    assert.equal(imageResponse.headers.get('cache-control'), 'no-store');
    assert.equal(imageResponse.headers.get('x-content-type-options'), 'nosniff');
    assert.deepEqual(Buffer.from(await imageResponse.arrayBuffer()), PNG_1X1);

    const textResponse = await preview({ id: 'session-preview', path: textPath });
    assert.equal(textResponse.status, 200);
    assert.equal(textResponse.headers.get('content-type'), 'text/plain; charset=utf-8');
    assert.equal(await textResponse.text(), 'line one\nline two\n');

    const pdfResponse = await preview({ id: 'session-preview', path: pdfPath });
    assert.equal(pdfResponse.status, 200);
    assert.equal(pdfResponse.headers.get('content-type'), 'application/pdf');

    const svgResponse = await preview({ id: 'session-preview', path: svgPath });
    assert.equal(svgResponse.status, 200);
    assert.equal(svgResponse.headers.get('content-type'), 'image/svg+xml');
    assert.match(svgResponse.headers.get('content-security-policy'), /sandbox/);

    const unreferenced = await preview({ id: 'session-preview', path: unreferencedPath });
    assert.equal(unreferenced.status, 403);
    assert.equal((await unreferenced.json()).error.code, 'pstack-observer/file-not-referenced');

    const symlinkResponse = await preview({ id: 'session-preview', path: symlinkPath });
    assert.equal(symlinkResponse.status, 403);
    assert.equal((await symlinkResponse.json()).error.code, 'pstack-observer/file-not-readable');

    const missingResponse = await preview({ id: 'session-preview', path: missingPath });
    assert.equal(missingResponse.status, 404);
    assert.equal((await missingResponse.json()).error.code, 'pstack-observer/file-not-found');

    const largeResponse = await preview({ id: 'session-preview', path: largePath });
    assert.equal(largeResponse.status, 413);
    assert.equal((await largeResponse.json()).error.code, 'pstack-observer/file-too-large');

    const unsupportedResponse = await preview({ id: 'session-preview', path: path.join(assets, 'notes.env') });
    assert.equal(unsupportedResponse.status, 415);
    assert.equal((await unsupportedResponse.json()).error.code, 'pstack-observer/unsupported-file-type');

    const traversal = await preview({ id: 'session-preview', path: `${assets}/../assets/screen.png` });
    assert.equal(traversal.status, 400);
    assert.equal((await traversal.json()).error.code, 'pstack-observer/invalid-file-path');

    const relative = await preview({ id: 'session-preview', path: 'assets/screen.png' });
    assert.equal(relative.status, 400);

    const unknownSession = await preview({ id: 'session-missing', path: imagePath });
    assert.equal(unknownSession.status, 404);
    assert.equal((await unknownSession.json()).error.code, 'pstack-observer/not-found');

    const missingId = await preview({ path: imagePath });
    assert.equal(missingId.status, 400);
    assert.equal((await missingId.json()).error.code, 'pstack-observer/missing-id');

    const missingParam = await preview({ id: 'session-preview' });
    assert.equal(missingParam.status, 400);
    assert.equal((await missingParam.json()).error.code, 'pstack-observer/missing-path');

    await assert.rejects(() => readPreviewFile(unreferencedPath.replace(/\.png$/, '.zip')), /cannot be previewed/);
  } finally {
    await cleanupRoot(fixture);
  }
});
