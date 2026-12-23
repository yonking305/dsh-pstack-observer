/**
 * Shared helpers for local plugin hand-off packages.
 *
 * The .tgz format is an ordinary `npm pack` archive. The .txt hand-off is the
 * exact same gzip bytes prefixed with the four-byte transport header
 * 74 78 74 0A (ASCII "txt\n", with LF as the fourth byte).
 */
import { execFile } from 'node:child_process';
import { access, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const TXT_HEADER = Buffer.from([0x74, 0x78, 0x74, 0x0a]);
export const DEFAULT_OUTPUT_DIR = path.join(ROOT, 'dist');

export async function readPackage(root = ROOT) {
  return JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
}

export function packageBaseName(pkg) {
  if (!pkg || typeof pkg.name !== 'string' || !pkg.name.trim()) throw new Error('package.json 缺少有效的 name');
  if (typeof pkg.version !== 'string' || !pkg.version.trim()) throw new Error('package.json 缺少有效的 version');
  return `${pkg.name.replace(/^@/, '').replace(/\//g, '-')}-${pkg.version}`;
}

/** Prefix raw gzip/tgz bytes with the 74 78 74 0A txt transport header. */
export function withTxtHeader(tgz) {
  if (!Buffer.isBuffer(tgz) || tgz.length < 3) throw new Error('TXT 载荷必须是非空的 tgz Buffer');
  if (tgz[0] !== 0x1f || tgz[1] !== 0x8b || tgz[2] !== 0x08) throw new Error('TXT 载荷必须来自有效的 gzip/tgz 归档');
  return Buffer.concat([TXT_HEADER, tgz]);
}

function npmInvocation(args, env) {
  const cli = env.npm_execpath;
  if (cli && /npm-cli\.(?:c?js|mjs)$/i.test(cli)) {
    return { command: process.execPath, args: [cli, ...args], shell: false };
  }
  return { command: 'npm', args, shell: process.platform === 'win32' };
}

async function runNpm(args, options = {}) {
  const cwd = options.cwd || ROOT;
  const spec = npmInvocation(args, options.env || process.env);
  try {
    return await execFileAsync(spec.command, spec.args, {
      cwd, shell: spec.shell, windowsHide: true, maxBuffer: 16 * 1024 * 1024,
      env: options.env || process.env,
    });
  } catch (error) {
    const detail = [error && error.stderr, error && error.stdout, error && error.message].filter(Boolean).join('\n').trim();
    throw new Error(`npm ${args.join(' ')} 失败${detail ? `：\n${detail}` : ''}`);
  }
}

/**
 * Pack the repository with npm into `destination` using package.json's normal
 * files allowlist and ignore rules. Returns the produced file path and metadata.
 */
export async function packTgz(options = {}) {
  const cwd = options.cwd || ROOT;
  const destination = path.resolve(options.destination || DEFAULT_OUTPUT_DIR);
  await mkdir(destination, { recursive: true });
  const result = await runNpm(['pack', '--json', '--pack-destination', destination], { cwd, env: options.env });
  let parsed;
  try { parsed = JSON.parse(result.stdout); } catch { throw new Error(`无法解析 npm pack --json 输出：${result.stdout.slice(0, 500)}`); }
  const info = Array.isArray(parsed) ? parsed[0] : parsed;
  if (!info || typeof info.filename !== 'string') throw new Error('npm pack 没有返回产物文件名');
  const file = path.join(destination, path.basename(info.filename));
  await access(file);
  return { path: file, filename: path.basename(info.filename), size: info.size, integrity: info.integrity, files: info.files };
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function printPackageSummary(kind, file, bytes, extra = {}) {
  console.log(`已生成 ${kind}：${file}`);
  console.log(`大小：${formatBytes(bytes.length)}（${bytes.length} 字节）`);
  if (extra.payloadBytes !== undefined) console.log(`载荷：${formatBytes(extra.payloadBytes)}（${extra.payloadBytes} 字节）的完整 tgz`);
  console.log(`头字节：${[...bytes.subarray(0, 4)].map((byte) => byte.toString(16).padStart(2, '0').toUpperCase()).join(' ')}`);
  if (extra.sha256) console.log(`SHA-256：${extra.sha256}`);
}
