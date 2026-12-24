#!/usr/bin/env node
/** Launch entry 1: package the plugin as a standard npm tgz in dist/. */
import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { copyFile, mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_OUTPUT_DIR, ROOT, formatBytes, packTgz, packageBaseName, printPackageSummary, readPackage, writeUniquePackage,
} from './package-lib.mjs';

export async function main(argv = process.argv.slice(2)) {
  const outputArg = argv.find((value) => value.startsWith('--output-dir='));
  const outputDir = outputArg ? path.resolve(ROOT, outputArg.slice('--output-dir='.length)) : DEFAULT_OUTPUT_DIR;
  const base = packageBaseName(await readPackage(ROOT));
  console.log('正在执行 npm pack 生成 TGZ…');
  const stagingDir = await mkdtemp(path.join(tmpdir(), 'dsh-pstack-observer-pack-'));
  try {
    const packed = await packTgz({ destination: stagingDir });
    const output = await writeUniquePackage({
      outputDir,
      base,
      extension: 'tgz',
      write: (file) => copyFile(packed.path, file, constants.COPYFILE_EXCL),
    });
    const bytes = await readFile(output);
    const info = await stat(output);
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    printPackageSummary('TGZ', path.relative(ROOT, output) || output, bytes, { sha256 });
    console.log(`文件数：${Array.isArray(packed.files) ? packed.files.length : '未知'} · 大小：${formatBytes(info.size)}`);
    return { ...packed, path: output, filename: path.basename(output), bytes, sha256 };
  } finally {
    await rm(stagingDir, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { console.error(error?.message || error); process.exitCode = 1; });
}
