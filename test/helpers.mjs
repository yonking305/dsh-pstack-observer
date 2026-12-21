import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { constants, zstdCompressSync, zstdDecompressSync } from 'node:zlib';

export const SESSION_FILE = 'session.v4.jsonl.zstd';

/** Compress one independently decodable, checksummed frame. */
export function frame(text) {
  return zstdCompressSync(Buffer.from(text, 'utf8'), {
    params: { [constants.ZSTD_c_checksumFlag]: 1 },
  });
}

/** Build concatenated frames: header frame plus event frames of `perFrame` rows. */
export function sessionBytes(header, events = [], options = {}) {
  const perFrame = options.perFrame ?? 2;
  const frames = [frame(`${JSON.stringify(header)}\n`)];
  for (let index = 0; index < events.length; index += perFrame) {
    const batch = events.slice(index, index + perFrame).map((event) => JSON.stringify(event)).join('\n');
    frames.push(frame(`${batch}\n`));
  }
  if (options.torn) frames.push(options.torn);
  return Buffer.concat(frames);
}

export async function makeTempSessionsRoot(prefix = 'pstack-observer-test-') {
  const dir = await mkdtemp(path.join(tmpdir(), prefix));
  return { dir, sessionsRoot: path.join(dir, 'sessions') };
}

export async function cleanupRoot(fixture) {
  await rm(fixture.dir, { recursive: true, force: true });
}

/**
 * Write a synthetic session at <sessionsRoot>/<workspace>/<dirName>/session.v4.jsonl.zstd.
 * Returns the file path.
 */
export async function writeSession(sessionsRoot, workspaceKey, dirName, header, events = [], options = {}) {
  const dir = path.join(sessionsRoot, workspaceKey, dirName);
  await mkdir(dir, { recursive: true });
  const filePath = path.join(dir, SESSION_FILE);
  const bytes = Buffer.isBuffer(options.raw) ? options.raw : sessionBytes(header, events, options);
  await writeFile(filePath, bytes);
  return filePath;
}

/** Session header with defaults; override any field. */
export function makeHeader(overrides = {}) {
  return {
    type: 'session',
    version: 4,
    id: 'session-root',
    createdAt: 1000,
    cwd: '/work/project',
    delegationDepth: 0,
    ...overrides,
  };
}

/** A small event helper. */
export function ev(type, time, data) {
  return { type, time, data };
}

/** A user-visible user message. */
export function userMessage(time, text, source = { kind: 'user' }) {
  return ev('user/message', time, {
    content: [{ type: 'text', text }],
    source,
    role: 'user',
    id: `user-${time}`,
  });
}

/** A system message carrying one or more <skill_content> blocks. */
export function skillSystemMessage(time, name, loadedPath) {
  const resources = loadedPath ? `\n<skill_resources>\nBase directory for this skill: ${loadedPath}\n</skill_resources>` : '';
  return ev('system/message', time, {
    message: {
      role: 'system',
      content: [{ type: 'text', text: `<skill_content name="${name}">${resources}\n<skill_instructions>do it</skill_instructions>` }],
    },
  });
}

/** A tool call event with JSON-string arguments, as in real v4 logs. */
export function toolCall(time, callId, name, args, extra = {}) {
  return ev('tool/call', time, {
    ...extra,
    callId,
    name,
    arguments: typeof args === 'string' ? args : JSON.stringify(args ?? {}),
  });
}

/** A matched tool result event. */
export function toolResult(time, callId, text, isError = false) {
  return ev('tool/result', time, {
    message: {
      role: 'tool',
      toolCallId: callId,
      source: { kind: 'tool', callId },
      content: [{ type: 'text', text }],
      isError,
      id: `result-${callId}`,
    },
  });
}

/**
 * An injectable multi-frame decoder that counts decode calls and frames.
 * It yields real decompressed buffers so observer tests still exercise data.
 */
export function makeCountingDecoder() {
  const stats = { calls: 0, frames: 0, bytes: 0 };
  return {
    stats,
    decoder: {
      decode(source, frames) {
        stats.calls += 1;
        stats.frames += frames.length;
        stats.bytes += source.length;
        return (function* () {
          for (const range of frames) {
            yield zstdDecompressSync(source.subarray(range.start, range.end));
          }
        })();
      },
    },
  };
}

/**
 * The shared synthetic fixture used by observer and HTTP/tool tests.
 * It covers multiple projects, a pstack root tree three levels deep, a root
 * detected only through a pstack read, a root detected through a pstack tool,
 * a root detected through mode, a negative root with a noisy child, and one
 * corrupt file.
 */
export async function writeFixture(sessionsRoot) {
  const result = {};

  // Root A: poteto-mode in a system message, a pstack tool, a playbook read,
  // two direct children and one grandchild.
  const rootAHeader = makeHeader({
    id: 'session-root-a',
    createdAt: 1000,
    cwd: '/work/alpha',
    agentPreset: 'standard',
  });
  const rootAEvents = [
    ev('session/title', 1050, { title: 'Alpha root title' }),
    ev('turn/start', 1100, { turn: 1 }),
    skillSystemMessage(1150, 'poteto-mode', '/Users/x/dsh-pstack/dist/pstack/skills/poteto-mode'),
    toolCall(1200, 'c1', 'pstack_subagent', { description: 'Delegate alpha work', name: 'kid-one', prompt: 'long prompt' }, { turn: 1, step: 1 }),
    toolCall(1210, 'c2', 'read', { file_path: '/Users/x/dsh-pstack/dist/pstack/skills/poteto-mode/playbooks/feature.md' }, { turn: 1, step: 2 }),
    toolCall(1220, 'c3', 'pstack_roles', {}, { turn: 1, step: 3 }),
    toolResult(1230, 'c1', 'started'),
    toolResult(1240, '1240-placeholder', 'ignored unmatched result'),
    toolResult(1240, 'c2', 'playbook text'),
    toolResult(1250, 'c3', 'boom', true),
    ev('subagent/catalog', 1260, { version: 3, childId: 'child-a2', childCreatedAt: 1350, mode: 'continuable', label: 'Second label', name: 'kid-two' }),
    ev('subagent/catalog', 1270, { version: 3, childId: 'child-a1', childCreatedAt: 1400, mode: 'continuable', label: 'First kid', name: 'kid-one' }),
    ev('turn/end', 1300, { turn: 1, reason: { kind: 'completed' } }),
  ];
  result.rootA = await writeSession(sessionsRoot, 'ws-a', 'session-root-a', rootAHeader, rootAEvents);

  const childA1Header = makeHeader({
    id: 'child-a1',
    createdAt: 1400,
    cwd: '/work/alpha',
    parentSession: 'session-root-a',
    delegationDepth: 1,
    agentPreset: 'poteto-agent',
  });
  const childA1Events = [
    ev('turn/start', 1500, { turn: 1 }),
    toolCall(1510, 'cc1', 'bash', { description: 'child bash', command: 'echo hi' }, { turn: 1, step: 1 }),
    toolCall(1520, 'cc2', 'skill', { name: 'unslop' }, { turn: 1, step: 2 }),
    ev('subagent/catalog', 1530, { version: 3, childId: 'grand-a', childCreatedAt: 1700, mode: 'continuable', label: 'Grand child', name: 'grandkid' }),
    toolResult(1550, 'cc1', 'hi'),
    toolResult(1560, 'cc2', '<skill_content name="unslop">\nBase directory for this skill: /Users/x/dsh-pstack/dist/pstack/skills/unslop'),
    ev('turn/end', 1600, { turn: 1, reason: { kind: 'completed' } }),
  ];
  result.childA1 = await writeSession(sessionsRoot, 'ws-a', 'child-a1', childA1Header, childA1Events);

  const grandHeader = makeHeader({
    id: 'grand-a',
    createdAt: 1700,
    cwd: '/work/alpha',
    parentSession: 'child-a1',
    delegationDepth: 2,
    agentPreset: 'general',
  });
  const grandEvents = [
    toolCall(1800, 'g1', 'bash', { command: 'sleep 100', description: 'long job' }),
  ];
  result.grand = await writeSession(sessionsRoot, 'ws-a', 'grand-a', grandHeader, grandEvents);

  const childA2Header = makeHeader({
    id: 'child-a2',
    createdAt: 1350,
    cwd: '/work/alpha',
    parentSession: 'session-root-a',
    delegationDepth: 1,
    agentPreset: 'cordis',
  });
  const childA2Events = [
    ev('turn/start', 1400, { turn: 1 }),
    toolCall(1410, 'a2c1', 'read', { file_path: '/repo/.agents/skills/local/SKILL.md' }, { turn: 1, step: 1 }),
    toolResult(1420, 'a2c1', 'local skill text'),
    ev('turn/end', 1450, { turn: 1, reason: { kind: 'completed' } }),
  ];
  result.childA2 = await writeSession(sessionsRoot, 'ws-a', 'child-a2', childA2Header, childA2Events);

  // Root E: same project as A, pstack mode only, no tool calls.
  const rootEHeader = makeHeader({ id: 'session-root-e', createdAt: 2500, cwd: '/work/alpha', agentPreset: 'standard' });
  const rootEEvents = [
    ev('session/title', 2505, { title: 'Alpha second' }),
    ev('turn/start', 2510, { turn: 1 }),
    skillSystemMessage(2550, 'poteto-mode', '/Users/x/dsh-pstack/dist/pstack/skills/poteto-mode'),
    ev('turn/end', 2600, { turn: 1, reason: { kind: 'completed' } }),
  ];
  result.rootE = await writeSession(sessionsRoot, 'ws-a', 'session-root-e', rootEHeader, rootEEvents);

  // Root B: pstack detected only through an actual pstack_* tool call.
  const rootBHeader = makeHeader({ id: 'session-root-b', createdAt: 2000, cwd: '/work/beta', agentPreset: 'standard' });
  const rootBEvents = [
    ev('session/title', 2050, { title: 'Beta root' }),
    ev('turn/start', 2100, { turn: 1 }),
    toolCall(2110, 'b1', 'pstack_catalog', {}, { turn: 1, step: 1 }),
    toolResult(2120, 'b1', 'catalog'),
    ev('turn/end', 2200, { turn: 1, reason: { kind: 'completed' } }),
  ];
  result.rootB = await writeSession(sessionsRoot, 'ws-b', 'session-root-b', rootBHeader, rootBEvents);
  result.rootBHeader = rootBHeader;
  result.rootBEvents = rootBEvents;

  // Root D: pstack detected only through a SKILL.md file read (tdd).
  const rootDHeader = makeHeader({ id: 'session-root-d', createdAt: 4000, cwd: '/work/gamma', agentPreset: 'standard' });
  const rootDEvents = [
    ev('session/title', 4005, { title: 'Gamma root' }),
    ev('turn/start', 4100, { turn: 1 }),
    toolCall(4110, 'd1', 'read', { file_path: '/Users/x/dsh-pstack/dist/pstack/skills/tdd/SKILL.md' }, { turn: 1, step: 1 }),
    toolResult(4150, 'd1', 'tdd text'),
    ev('turn/end', 4200, { turn: 1, reason: { kind: 'completed' } }),
  ];
  result.rootD = await writeSession(sessionsRoot, 'ws-c', 'session-root-d', rootDHeader, rootDEvents);

  // Negative root C with a child that itself calls pstack_*; neither belongs
  // to an indexed run because root detection is the root's own analysis.
  const rootCHeader = makeHeader({ id: 'session-root-c', createdAt: 3000, cwd: '/work/alpha', agentPreset: 'standard' });
  const rootCEvents = [
    ev('session/title', 3005, { title: 'Negative root title' }),
    ev('turn/start', 3100, { turn: 1 }),
    toolCall(3110, 'c1', 'bash', { command: 'echo c' }, { turn: 1, step: 1 }),
    toolCall(3120, 'c2', 'skill', { name: 'archify' }, { turn: 1, step: 2 }),
    toolResult(3130, 'c1', 'c'),
    toolResult(3140, 'c2', '<skill_content name="archify">\nBase directory for this skill: /Users/x/.agents/skills/archify'),
    ev('turn/end', 3200, { turn: 1, reason: { kind: 'completed' } }),
  ];
  result.rootC = await writeSession(sessionsRoot, 'ws-c', 'session-root-c', rootCHeader, rootCEvents);
  result.rootCHeader = rootCHeader;
  result.rootCEvents = rootCEvents;

  const childC1Header = makeHeader({
    id: 'child-c1',
    createdAt: 3300,
    cwd: '/work/alpha',
    parentSession: 'session-root-c',
    delegationDepth: 1,
    agentPreset: 'poteto-agent',
  });
  const childC1Events = [
    toolCall(3310, 'cc1', 'pstack_roles', {}),
  ];
  result.childC1 = await writeSession(sessionsRoot, 'ws-c', 'child-c1', childC1Header, childC1Events);

  // Corrupt complete-looking file: recorded as an index error, never thrown.
  result.broken = await writeSession(sessionsRoot, 'ws-a', 'broken', makeHeader({ id: 'broken' }), [], {
    raw: Buffer.from('this is not a zstd frame'),
  });

  return result;
}
