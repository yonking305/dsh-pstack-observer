#!/usr/bin/env node
/** Launch entry 2: zip every source file, then prepend 74 78 74 0A into a .txt hand-off. */
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_OUTPUT_DIR, ROOT, TXT_HEADER, packZip, packageBaseName, printPackageSummary, readPackage, withTxtHeader,
} from './package-lib.mjs';

export async function main(argv = process.argv.slice(2)) {
  const outputArg = argv.find((value) => value.startsWith('--output-dir='));
  const outputDir = outputArg ? path.resolve(ROOT, outputArg.slice('--output-dir='.length)) : DEFAULT_OUTPUT_DIR;
  const pkg = await readPackage(ROOT);
  const base = packageBaseName(pkg);
  console.log('正在将全部源码打包为标准 ZIP…');
  const zip = await packZip({ cwd: ROOT });
  const result = withTxtHeader(zip.bytes);
  if (!result.subarray(0, TXT_HEADER.length).equals(TXT_HEADER)) throw new Error('TXT 头字节校验失败');
  if (!result.subarray(TXT_HEADER.length).equals(zip.bytes)) throw new Error('TXT 内层 ZIP 载荷不一致');
  await mkdir(outputDir, { recursive: true });
  const output = path.join(outputDir, `${base}.txt`);
  await writeFile(output, result);
  const sha256 = createHash('sha256').update(result).digest('hex');
  printPackageSummary('TXT', path.relative(ROOT, output) || output, result, {
    payloadBytes: zip.bytes.length, payloadLabel: 'ZIP', sha256,
  });
  console.log(`内层 ZIP：${zip.files.length} 个源码文件（${zip.bytes.length} 字节）`);
  console.log(`头信息为 74 78 74 0A（ASCII "txt\\n"），后接完整 ZIP 原始字节。`);
  return { path: output, bytes: result, zipBytes: zip.bytes.length, fileCount: zip.files.length, sha256 };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { console.error(error?.message || error); process.exitCode = 1; });
}
