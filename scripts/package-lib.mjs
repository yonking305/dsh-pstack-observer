/**
 * Shared helpers for local plugin hand-off packages.
 *
 * The .tgz format is an ordinary `npm pack` archive. The .txt hand-off is the
 * complete source ZIP prefixed with the four-byte transport header
 * (ASCII "txt\n", with LF as the fourth byte).
 */
import { execFile } from 'node:child_process';
import { randomInt } from 'node:crypto';
import { access, mkdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { crc32, deflateRawSync } from 'node:zlib';

const execFileAsync = promisify(execFile);
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const TXT_HEADER = Buffer.from([0x74, 0x78, 0x74, 0x0a]);
export const DEFAULT_OUTPUT_DIR = path.join(ROOT, 'dist');
const ZIP_LOCAL_FILE = 0x04034b50;
const ZIP_CENTRAL_DIRECTORY = 0x02014b50;
const ZIP_END_OF_CENTRAL_DIRECTORY = 0x06054b50;
const ZIP_UTF8_FLAG = 0x0800;

export async function readPackage(root = ROOT) {
  return JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
}

export function packageBaseName(pkg) {
  if (!pkg || typeof pkg.name !== 'string' || !pkg.name.trim()) throw new Error('package.json 缺少有效的 name');
  if (typeof pkg.version !== 'string' || !pkg.version.trim()) throw new Error('package.json 缺少有效的 version');
  return `${pkg.name.replace(/^@/, '').replace(/\//g, '-')}-${pkg.version}`;
}

export function randomPackageSuffix() {
  return String(randomInt(100000, 1000000));
}

export function packageFilename(base, extension, suffix = randomPackageSuffix()) {
  return `${base}-${suffix}.${extension}`;
}

/**
 * Write a package under a fresh random filename. The writer must create the
 * destination exclusively, so a suffix collision retries instead of overwriting.
 */
export async function writeUniquePackage({ outputDir, base, extension, write, suffix = randomPackageSuffix, attempts = 20 }) {
  await mkdir(outputDir, { recursive: true });
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const output = path.join(outputDir, packageFilename(base, extension, suffix()));
    try {
      await write(output);
      return output;
    } catch (error) {
      if (error?.code !== 'EEXIST') throw error;
    }
  }
  throw new Error(`无法为 ${base}.${extension} 生成唯一文件名，请清理已有产物后重试`);
}

/** Prefix complete ZIP bytes with the txt transport header. */
export function withTxtHeader(zipBytes) {
  if (!Buffer.isBuffer(zipBytes) || zipBytes.length < 4) throw new Error('TXT 载荷必须是非空的 ZIP Buffer');
  if (zipBytes.readUInt32LE(0) !== ZIP_LOCAL_FILE) throw new Error('TXT 载荷必须来自有效的 ZIP 归档');
  return Buffer.concat([TXT_HEADER, zipBytes]);
}

function zipDosDateTime(mtime) {
  const date = mtime instanceof Date && !Number.isNaN(mtime.getTime()) ? mtime : new Date();
  const year = Math.min(2107, Math.max(1980, date.getFullYear()));
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const day = ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, date: day };
}

/**
 * Build a standard non-ZIP64 archive with raw DEFLATE compression. Entries are
 * sorted by path so the same sources and timestamps always yield the same bytes.
 */
export function createZip(entries) {
  if (!Array.isArray(entries) || entries.length === 0) throw new Error('ZIP 至少需要一个文件');
  if (entries.length > 0xffff) throw new Error('ZIP 文件数超过非 ZIP64 上限');
  const normalized = entries.map((entry) => {
    const name = String(entry?.name || '').replace(/\\/g, '/');
    if (!name || name.startsWith('/') || /^[A-Za-z]:/.test(name)
      || name.split('/').some((part) => !part || part === '.' || part === '..')) {
      throw new Error(`无效的 ZIP 文件路径：${name || '(空)'}`);
    }
    const data = Buffer.isBuffer(entry?.data) ? entry.data
      : typeof entry?.data === 'string' ? Buffer.from(entry.data) : Buffer.from(entry?.data ?? []);
    if (data.length > 0xffffffff) throw new Error(`ZIP 文件超过 4 GiB 上限：${name}`);
    const permissions = typeof entry?.mode === 'number' ? entry.mode & 0o777 : 0o644;
    return { name, data, permissions, mtime: entry?.mtime };
  }).sort((left, right) => (left.name < right.name ? -1 : left.name > right.name ? 1 : 0));
  if (new Set(normalized.map((entry) => entry.name)).size !== normalized.length) throw new Error('ZIP 文件路径重复');

  const localChunks = [];
  const centralChunks = [];
  let offset = 0;
  for (const entry of normalized) {
    const name = Buffer.from(entry.name, 'utf8');
    if (name.length > 0xffff) throw new Error(`ZIP 文件名过长：${entry.name}`);
    const deflated = deflateRawSync(entry.data, { level: 9 });
    const useDeflate = deflated.length < entry.data.length;
    const payload = useDeflate ? deflated : entry.data;
    const method = useDeflate ? 8 : 0;
    const checksum = crc32(entry.data) >>> 0;
    const { time, date } = zipDosDateTime(entry.mtime);
    const localOffset = offset;
    if (localOffset > 0xffffffff) throw new Error('ZIP 超过 4 GiB 上限');

    const local = Buffer.alloc(30);
    local.writeUInt32LE(ZIP_LOCAL_FILE, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(ZIP_UTF8_FLAG, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(date, 12);
    local.writeUInt32LE(checksum, 14);
    local.writeUInt32LE(payload.length, 18);
    local.writeUInt32LE(entry.data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);

    localChunks.push(local, name, payload);
    offset += local.length + name.length + payload.length;

    const central = Buffer.alloc(46);
    central.writeUInt32LE(ZIP_CENTRAL_DIRECTORY, 0);
    central.writeUInt16LE((3 << 8) | 20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(ZIP_UTF8_FLAG, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(time, 12);
    central.writeUInt16LE(date, 14);
    central.writeUInt32LE(checksum, 16);
    central.writeUInt32LE(payload.length, 20);
    central.writeUInt32LE(entry.data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE((((0o100000 | entry.permissions) << 16) >>> 0), 38);
    central.writeUInt32LE(localOffset, 42);
    centralChunks.push(central, name);
  }

  const centralOffset = offset;
  const centralSize = centralChunks.reduce((total, chunk) => total + chunk.length, 0);
  if (centralOffset > 0xffffffff || centralSize > 0xffffffff) throw new Error('ZIP 超过 4 GiB 上限');
  const end = Buffer.alloc(22);
  end.writeUInt32LE(ZIP_END_OF_CENTRAL_DIRECTORY, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(normalized.length, 8);
  end.writeUInt16LE(normalized.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(centralOffset, 16);
  end.writeUInt16LE(0, 20);
  return Buffer.concat([...localChunks, ...centralChunks, end]);
}

async function listSourceFiles(cwd) {
  let stdout;
  try {
    ({ stdout } = await execFileAsync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
      cwd, encoding: 'buffer', maxBuffer: 32 * 1024 * 1024,
    }));
  } catch (error) {
    const detail = error?.stderr ? Buffer.from(error.stderr).toString('utf8').trim() : error?.message;
    throw new Error(`读取源码文件列表失败${detail ? `：${detail}` : ''}`);
  }
  const raw = Buffer.isBuffer(stdout) ? stdout : Buffer.from(stdout);
  return [...new Set(raw.toString('utf8').split('\0').filter(Boolean))];
}

/** Zip every tracked or non-ignored source file in the repository. */
export async function packZip(options = {}) {
  const cwd = path.resolve(options.cwd || ROOT);
  const entries = [];
  for (const relative of await listSourceFiles(cwd)) {
    const file = path.join(cwd, relative);
    let info;
    try { info = await stat(file); } catch (error) {
      if (error?.code === 'ENOENT') continue;
      throw error;
    }
    if (!info.isFile()) continue;
    entries.push({
      name: relative.replace(/\\/g, '/'),
      data: await readFile(file),
      mode: info.mode,
      mtime: info.mtime,
    });
  }
  const bytes = createZip(entries);
  return { bytes, files: entries.map((entry) => entry.name).sort() };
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
  if (extra.payloadBytes !== undefined) {
    console.log(`载荷：${formatBytes(extra.payloadBytes)}（${extra.payloadBytes} 字节）的完整 ${extra.payloadLabel || '归档'}`);
  }
  console.log(`头字节：${[...bytes.subarray(0, 4)].map((byte) => byte.toString(16).padStart(2, '0').toUpperCase()).join(' ')}`);
  if (extra.sha256) console.log(`SHA-256：${extra.sha256}`);
}
