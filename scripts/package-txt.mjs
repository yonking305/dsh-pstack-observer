#!/usr/bin/env node
/** Launch entry 2: pack a real tgz, then prepend 74 78 74 0A into a .txt hand-off. */
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_OUTPUT_DIR, ROOT, TXT_HEADER, packTgz, printPackageSummary, readPackage, withTxtHeader } from './package-lib.mjs';

export async function main(argv = process.argv.slice(2)) {
  const outputArg = argv.find((value) => value.startsWith('--output-dir='));
  const outputDir = outputArg ? path.resolve(ROOT, outputArg.slice('--output-dir='.length)) : DEFAULT_OUTPUT_DIR;
  const pkg = await readPackage(ROOT);
  const base = `${pkg.name.replace(/^@/, '').replace(/\//g, '-')}-${pkg.version}`;
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'dsh-pstack-observer-tgz-'));
  try {
    console.log('先执行 npm pack 生成 TGZ 中间产物…');
    const packed = await packTgz({ destination: tempDir });
    const tgz = await readFile(packed.path);
    const result = withTxtHeader(tgz);
    if (!result.subarray(0, TXT_HEADER.length).equals(TXT_HEADER)) throw new Error('TXT 头字节校验失败');
    if (!result.subarray(TXT_HEADER.length).equals(tgz)) throw new Error('TXT 内层 tgz 载荷不一致');
    await mkdir(outputDir, { recursive: true });
    const output = path.join(outputDir, `${base}.txt`);
    await writeFile(output, result);
    const sha256 = createHash('sha256').update(result).digest('hex');
    printPackageSummary('TXT', path.relative(ROOT, output) || output, result, { payloadBytes: tgz.length, sha256 });
    console.log(`内层 TGZ：${packed.filename}（${tgz.length} 字节）· 中间产物已清理`);
    console.log(`头信息为 74 78 74 0A（ASCII "txt\\n"），后接完整 tgz 原始字节。`);
    return { path: output, bytes: result, tgzBytes: tgz.length, sha256 };
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { console.error(error?.message || error); process.exitCode = 1; });
}
