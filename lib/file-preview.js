import { constants } from 'node:fs';
import { lstat, open } from 'node:fs/promises';
import path from 'node:path';

export const MAX_PREVIEW_BYTES = 25 * 1024 * 1024;
export const MAX_TEXT_PREVIEW_BYTES = 2 * 1024 * 1024;

const TEXT_CONTENT_TYPE = 'text/plain; charset=utf-8';
const FILE_PREVIEW_TYPES = Object.freeze({
  '.png': { kind: 'image', contentType: 'image/png' },
  '.jpg': { kind: 'image', contentType: 'image/jpeg' },
  '.jpeg': { kind: 'image', contentType: 'image/jpeg' },
  '.webp': { kind: 'image', contentType: 'image/webp' },
  '.gif': { kind: 'image', contentType: 'image/gif' },
  '.bmp': { kind: 'image', contentType: 'image/bmp' },
  '.ico': { kind: 'image', contentType: 'image/x-icon' },
  '.avif': { kind: 'image', contentType: 'image/avif' },
  '.svg': { kind: 'image', contentType: 'image/svg+xml' },
  '.pdf': { kind: 'pdf', contentType: 'application/pdf' },
  '.txt': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.text': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.md': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.markdown': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.json': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.jsonl': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.csv': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.tsv': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.log': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.xml': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.yaml': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.yml': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.toml': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.ini': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.conf': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.css': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.js': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.mjs': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.cjs': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.jsx': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.ts': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.tsx': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.html': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.htm': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.vue': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.svelte': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.py': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.rb': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.go': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.rs': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.java': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.kt': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.swift': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.c': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.h': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.cpp': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.hpp': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.cs': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.php': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.sh': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.zsh': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.bash': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.sql': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.graphql': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
  '.gql': { kind: 'text', contentType: TEXT_CONTENT_TYPE },
});

export function filePreviewType(filePath) {
  return FILE_PREVIEW_TYPES[path.extname(String(filePath || '')).toLowerCase()] || null;
}

export function normalizePreviewPath(raw) {
  if (typeof raw !== 'string') return '';
  const value = raw.trim();
  if (!value || value.includes('\0') || /[\r\n]/.test(value) || !path.isAbsolute(value)) return '';
  if (value.split(/[\\/]+/).includes('..')) return '';
  const normalized = path.normalize(value);
  if (normalized === path.parse(normalized).root) return '';
  return normalized;
}

function textReferencesFile(value, target) {
  let from = 0;
  while (from <= value.length - target.length) {
    const index = value.indexOf(target, from);
    if (index === -1) return false;
    const before = index > 0 ? value[index - 1] : undefined;
    const after = index + target.length < value.length ? value[index + target.length] : undefined;
    const boundary = /[\s"'`()\[\]{}<>:,;，。；：、]/;
    if ((before === undefined || boundary.test(before)) && (after === undefined || boundary.test(after))) return true;
    from = index + 1;
  }
  return false;
}

export function referencesFileInInsights(insights, rawPath, normalizedPath) {
  const targets = rawPath === normalizedPath ? [normalizedPath] : [rawPath, normalizedPath];
  for (const detail of insights) {
    for (const event of detail.timeline || []) {
      const values = [event.text, event.deliveryText, event.input, event.output, event.summary];
      for (const value of values) {
        if (typeof value !== 'string' || !value) continue;
        for (const target of targets) if (textReferencesFile(value, target)) return true;
      }
    }
  }
  return false;
}

function previewError(code, message, extra = {}) {
  return Object.assign(new Error(message), { code }, extra);
}

export async function readPreviewFile(filePath) {
  const type = filePreviewType(filePath);
  if (!type) throw previewError('UNSUPPORTED_FILE_TYPE', 'This file type cannot be previewed.');
  const linkInfo = await lstat(filePath);
  if (linkInfo.isSymbolicLink()) throw previewError('SYMLINK', 'Symbolic links cannot be previewed.');
  if (!linkInfo.isFile()) throw previewError('NOT_FILE', 'The path is not a regular file.');
  const limit = type.kind === 'text' ? MAX_TEXT_PREVIEW_BYTES : MAX_PREVIEW_BYTES;
  if (linkInfo.size > limit) throw previewError('FILE_TOO_LARGE', `The file exceeds the ${limit} byte preview limit.`, { limit });
  const flags = constants.O_RDONLY | (constants.O_NOFOLLOW || 0);
  const handle = await open(filePath, flags);
  try {
    const info = await handle.stat();
    if (!info.isFile()) throw previewError('NOT_FILE', 'The path is not a regular file.');
    if (info.size > limit) throw previewError('FILE_TOO_LARGE', `The file exceeds the ${limit} byte preview limit.`, { limit });
    const bytes = await handle.readFile();
    if (bytes.length > limit) throw previewError('FILE_TOO_LARGE', `The file exceeds the ${limit} byte preview limit.`, { limit });
    return { bytes, type, size: bytes.length };
  } finally {
    await handle.close();
  }
}
