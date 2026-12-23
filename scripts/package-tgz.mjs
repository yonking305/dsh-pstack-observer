#!/usr/bin/env node
/** Launch entry 1: package the plugin as a standard npm tgz in dist/. */
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_OUTPUT_DIR, ROOT, formatBytes, packTgz, printPackageSummary } from './package-lib.mjs';

export async function main(argv = process.argv.slice(2)) {
  const outputArg = argv.find((value) => value.startsWith('--output-dir='));
  const outputDir = outputArg ? path.resolve(ROOT, outputArg.slice('--output-dir='.length)) : DEFAULT_OUTPUT_DIR;
  console.log('正在执行 npm pack 生成 TGZ…');
  const packed = await packTgz({ destination: outputDir });
  const bytes = await readFile(packed.path);
  const info = await stat(packed.path);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  printPackageSummary('TGZ', path.relative(ROOT, packed.path) || packed.path, bytes, { sha256 });
  console.log(`文件数：${Array.isArray(packed.files) ? packed.files.length : '未知'} · 大小：${formatBytes(info.size)}`);
  return { ...packed, bytes, sha256 };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { console.error(error?.message || error); process.exitCode = 1; });
}
