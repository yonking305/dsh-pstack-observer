/**
 * Pure projection from one DSH v4 session (header + parsed events) to the
 * normalized AgentInsight shape frozen in docs/ARCHITECTURE.md.
 *
 * No raw session rows are returned. Reasoning blocks, token streams, images
 * and non-user user/message sources never enter the projection.
 */

export const SKILL_VIA_ORDER = Object.freeze(['mode', 'invocation', 'skill-tool', 'file-read']);

export const INSIGHT_LIMITS = Object.freeze({
  userText: 1200,
  assistantText: 1200,
  deliveryText: 24000,
  toolInput: 1600,
  toolOutput: 1600,
  // Test runner output carries one name per case; keep enough of it for the
  // report analyst to explain each listed test instead of only the tail count.
  testOutput: 12000,
  summary: 180,
});

/**
 * Skill names bundled with dsh-pstack. A skill with one of these names is
 * classified as pstack even when no loaded path is available (for example a
 * user `skill-invocation` names only the skill).
 */
export const PSTACK_SKILL_NAMES = new Set([
  'architect', 'arena', 'automate-me', 'benchmark-checklist', 'blast-radius', 'bro', 'control-cli',
  'control-ui', 'correct', 'create-formal-verification-skill', 'create-verification-skill', 'deslop',
  'docs-drift', 'domain-modeling', 'figure-it-out', 'how', 'in-your-own-words', 'interrogate',
  'ketchup', 'ketchup-video', 'maintain-formal-verification-skill', 'maintain-verification-skill',
  'make-bot-ui', 'no-comments', 'no-prose', 'poteto-help', 'poteto-mode', 'principle-attack-the-premise',
  'principle-boundary-discipline', 'principle-build-the-lever', 'principle-encode-lessons-in-structure',
  'principle-exhaust-the-design-space', 'principle-experience-first', 'principle-explain-the-number',
  'principle-fix-root-causes', 'principle-foundational-thinking', 'principle-guard-the-context-window',
  'principle-laziness-protocol', 'principle-make-operations-idempotent',
  'principle-migrate-callers-then-delete-legacy-apis', 'principle-minimize-reader-load',
  'principle-model-the-domain', 'principle-never-block-on-the-human',
  'principle-outcome-oriented-execution', 'principle-prove-it-works',
  'principle-redesign-from-first-principles', 'principle-separate-before-serializing-shared-state',
  'principle-sequence-verifiable-units', 'principle-subtract-before-you-add',
  'principle-test-behavior-not-implementation', 'principle-type-system-discipline', 'recall', 'reflect',
  'reframe', 'setup-project-docs', 'setup-pstack', 'sharpen', 'show-me-your-work', 'statechart', 'swarm',
  'tdd', 'teach', 'technical-writing', 'typescript-best-practices', 'unslop', 'why', 'writing-for-agents',
]);

/** Clip text to a fixed character budget, reporting whether it was cut. */
export function clipText(value, max) {
  const text = typeof value === 'string' ? value : (value == null ? '' : String(value));
  if (text.length <= max) return { text, clipped: false };
  return { text: text.slice(0, max), clipped: true };
}

/** A skill is pstack when its loaded path or its name says so. */
export function isPstackSkill(name, loadedPath = '') {
  const normalizedPath = String(loadedPath || '').replace(/\\/g, '/');
  if (normalizedPath.includes('dsh-pstack') || normalizedPath.includes('/pstack/skills/')) return true;
  const normalizedName = typeof name === 'string' ? name.trim() : '';
  return normalizedName === 'poteto-mode' || PSTACK_SKILL_NAMES.has(normalizedName);
}

function asObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function finiteNumber(value, fallback = undefined) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function compareStrings(a, b) {
  return a < b ? -1 : (a > b ? 1 : 0);
}

function parseArguments(raw) {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) return raw;
  if (typeof raw !== 'string' || !raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function rawArgumentsText(raw) {
  if (typeof raw === 'string') return raw;
  if (raw === undefined || raw === null) return '';
  try {
    return JSON.stringify(raw);
  } catch {
    return String(raw);
  }
}

function firstLine(text) {
  const lines = String(text || '').split(/\r?\n/);
  for (const line of lines) {
    if (line.trim()) return line.trim();
  }
  return '';
}

function stringCandidate(value) {
  if (typeof value === 'string' && value.trim()) return value;
  if (Array.isArray(value)) {
    const parts = value.filter((item) => typeof item === 'string' && item.trim());
    if (parts.length > 0) return parts.join(', ');
  }
  return '';
}

/**
 * One-line tool summary per the architecture rules. Never longer than 180
 * characters; whitespace is collapsed.
 */
export function summarizeToolCall(name, rawArguments) {
  const args = parseArguments(rawArguments);
  const pick = (...keys) => {
    for (const key of keys) {
      const value = stringCandidate(args[key]);
      if (value) return value;
    }
    return '';
  };
  let text = '';
  switch (name) {
    case 'pstack_subagent':
    case 'connector_subagent':
      text = pick('description', 'name', 'prompt');
      break;
    case 'skill':
      text = pick('name');
      break;
    case 'read':
    case 'edit':
    case 'write':
      text = pick('file_path', 'path');
      break;
    case 'bash':
      text = pick('description') || firstLine(pick('command'));
      break;
    default:
      text = pick('description', 'task', 'query', 'queries', 'path', 'file_path', 'url', 'name', 'pattern', 'prompt', 'command', 'sessionId', 'id');
      break;
  }
  if (!text) text = firstLine(rawArgumentsText(rawArguments));
  if (!text) text = String(name || 'tool');
  const compact = text.replace(/\s+/g, ' ').trim();
  return compact.length > INSIGHT_LIMITS.summary ? compact.slice(0, INSIGHT_LIMITS.summary) : compact;
}

function contentText(content) {
  if (typeof content === 'string') return content;
  const parts = [];
  for (const block of asArray(content)) {
    if (block && block.type === 'text' && typeof block.text === 'string') parts.push(block.text);
  }
  return parts.join('\n');
}

/** The loaded skill directory announced in a <skill_resources> block. */
function loadedSkillPath(text) {
  const match = /Base directory for this skill:\s*([^\r\n<]+)/.exec(String(text || ''));
  return match ? match[1].trim() : '';
}

function dataContentText(data) {
  if (data.content !== undefined) return contentText(data.content);
  if (data.message !== undefined) return contentText(asObject(data.message).content);
  return '';
}

function normalizePath(value) {
  return typeof value === 'string' ? value.replace(/\\/g, '/') : '';
}

const SKILL_FILE_RE = /(?:^|\/)skills\/(?:vendored\/|authored\/)?([^/]+)\/SKILL\.md$/;
const PLAYBOOK_FILE_RE = /(?:^|\/)poteto-mode\/playbooks\/([^/]+)\.md$/;

/** Return the skill name for a SKILL.md path, or undefined. */
export function skillFromSkillPath(filePath) {
  const match = SKILL_FILE_RE.exec(normalizePath(filePath));
  return match ? match[1] : undefined;
}

/** Return the playbook name for a poteto-mode playbook path, or undefined. */
export function playbookFromPath(filePath) {
  const match = PLAYBOOK_FILE_RE.exec(normalizePath(filePath));
  return match ? match[1] : undefined;
}

const SHELL_READ_COMMANDS = new Set(['awk', 'bat', 'cat', 'head', 'less', 'more', 'nl', 'sed', 'tail']);

function splitShellSegments(command) {
  const source = typeof command === 'string' ? command : '';
  const segments = [];
  let current = '';
  let quote = '';
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      current += ch;
      if (ch === quote && source[i - 1] !== '\\') quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if ((ch === '&' || ch === '|') && source[i + 1] === ch) {
      segments.push(current);
      current = '';
      i += 1;
      continue;
    }
    if (ch === ';' || ch === '\n' || ch === '|') {
      segments.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim()) segments.push(current);
  return segments;
}

function shellTokens(segment) {
  const tokens = [];
  let current = '';
  let quote = '';
  for (let i = 0; i < segment.length; i += 1) {
    const ch = segment[i];
    if (quote) {
      if (ch === quote) quote = '';
      else if (ch === '\\' && quote === '"' && i + 1 < segment.length) {
        current += segment[i + 1];
        i += 1;
      } else current += ch;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (/\s/.test(ch)) {
      if (current) {
        tokens.push(current);
        current = '';
      }
      continue;
    }
    if (ch === '\\' && i + 1 < segment.length) {
      current += segment[i + 1];
      i += 1;
      continue;
    }
    if (ch === '>' || ch === '<') {
      if (current) {
        tokens.push(current);
        current = '';
      }
      tokens.push(ch);
      continue;
    }
    current += ch;
  }
  if (current) tokens.push(current);
  return tokens;
}

function normalizePosixPath(value) {
  const parts = [];
  for (const part of value.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') parts.pop();
    else parts.push(part);
  }
  return (value.startsWith('/') ? '/' : '') + parts.join('/');
}

/**
 * Return file paths read by common shell readers such as `cat` or `sed`.
 * Relative paths resolve against a preceding `cd`; variables and globs are
 * ignored because their target cannot be known from the command text alone.
 */
export function readPathsFromShellCommand(command) {
  const paths = [];
  let cwd = '';
  for (const raw of splitShellSegments(command)) {
    const tokens = shellTokens(raw.trim());
    if (!tokens.length) continue;
    if (tokens[0] === 'cd' && tokens[1]) {
      const target = tokens[1];
      if (!/[$`*?]/.test(target)) {
        const normalized = target.replace(/\\/g, '/');
        cwd = normalized.startsWith('/') ? normalizePosixPath(normalized)
          : (cwd ? normalizePosixPath(cwd + '/' + normalized) : normalizePosixPath(normalized));
      }
      continue;
    }
    const readerIndex = tokens.findIndex((token) => SHELL_READ_COMMANDS.has(token.split('/').pop()));
    if (readerIndex === -1) continue;
    const readerName = tokens[readerIndex].split('/').pop();
    let outputTarget = false;
    let skipOptionValue = false;
    let skipScript = readerName === 'awk' || readerName === 'sed';
    for (let i = readerIndex + 1; i < tokens.length; i += 1) {
      const token = tokens[i];
      if (skipOptionValue) {
        skipOptionValue = false;
        continue;
      }
      if (/^\d+$/.test(token) && (tokens[i + 1] === '>' || tokens[i + 1] === '>>')) continue;
      if (token === '>' || token === '>>') {
        outputTarget = true;
        continue;
      }
      if (token === '<') {
        outputTarget = false;
        continue;
      }
      if (outputTarget || token.startsWith('-') || /[$`*?]/.test(token)) {
        if (readerName === 'sed' && (token === '-e' || token === '-f')) {
          skipOptionValue = true;
          skipScript = false;
        }
        continue;
      }
      if (skipScript) {
        skipScript = false;
        continue;
      }
      const normalized = token.replace(/\\/g, '/');
      if (normalized.startsWith('/')) paths.push(normalizePosixPath(normalized));
      else if (cwd) paths.push(normalizePosixPath(cwd + '/' + normalized));
      else paths.push(normalizePosixPath(normalized));
    }
  }
  return paths;
}

/**
 * Extract subagent catalog entries from a session's events. Roots announce
 * their children here; the observer uses this to title child sessions without
 * exposing the catalog rows themselves.
 *
 * @returns {Map<string, {name?: string, label?: string, mode?: string, childCreatedAt?: number}>}
 */
export function extractCatalog(events) {
  const catalog = new Map();
  for (const event of asArray(events)) {
    if (!event || event.type !== 'subagent/catalog') continue;
    const data = asObject(event.data);
    if (typeof data.childId !== 'string' || !data.childId) continue;
    const entry = {};
    if (typeof data.name === 'string' && data.name) entry.name = data.name;
    if (typeof data.label === 'string' && data.label) entry.label = data.label;
    if (typeof data.mode === 'string' && data.mode) entry.mode = data.mode;
    if (finiteNumber(data.childCreatedAt) !== undefined) entry.childCreatedAt = data.childCreatedAt;
    catalog.set(data.childId, entry);
  }
  return catalog;
}

function optional(target, key, value) {
  if (value !== undefined && value !== null) target[key] = value;
  return target;
}

/**
 * Project one session.
 *
 * @param {object} header the first v4 session row
 * @param {object[]} events later session rows in file order
 * @param {object} [options]
 * @param {number} [options.generatedAt] now, used to close still-running turns
 * @param {string} [options.rootSessionId] overrides the root id for a child
 * @param {{name?: string, label?: string}} [options.catalogEntry] child catalog entry
 * @returns {object} AgentInsight
 */
export function analyzeSession(header, events, options = {}) {
  const head = asObject(header);
  const rows = asArray(events).filter((event) => event && typeof event === 'object');
  const generatedAt = finiteNumber(options.generatedAt, Date.now());
  const catalogEntry = options.catalogEntry ? asObject(options.catalogEntry) : undefined;

  const id = typeof head.id === 'string' ? head.id : '';
  const createdAt = finiteNumber(head.createdAt, finiteNumber(rows[0] && rows[0].time, 0));
  let lastEventAt = createdAt;

  const timeline = [];
  const tools = new Map(); // name -> {name, count, errors}
  const skills = new Map(); // name -> {name, pstack, via:Set, count, firstAt}
  const playbooks = new Map(); // name -> {name, count}
  const openTurns = new Map(); // turn -> stack of timeline items
  const pendingTools = new Map(); // callId -> {item, at}
  const skillCalls = new Map(); // callId -> {name?, at}
  const skillResults = new Map(); // callId -> result text
  let currentTurn;

  let lastTitle = '';
  let firstUserPreview = '';
  let latestTodos = [];
  let turnCount = 0;
  const counts = { turns: 0, toolCalls: 0, toolErrors: 0, assistantMessages: 0, userMessages: 0 };
  let pendingAtEnd = 0;
  const finalAssistantByTurn = new Map();

  const noteTime = (time) => {
    if (typeof time === 'number' && Number.isFinite(time) && time > lastEventAt) lastEventAt = time;
  };

  const observeSkill = (rawName, via, at, loadedPath = '') => {
    if (typeof rawName !== 'string') return;
    const name = rawName.trim();
    if (!name) return;
    let entry = skills.get(name);
    if (!entry) {
      entry = { name, pstack: false, via: new Set(), count: 0, firstAt: at };
      skills.set(name, entry);
    }
    entry.count += 1;
    if (at < entry.firstAt) entry.firstAt = at;
    entry.via.add(via);
    if (isPstackSkill(name, loadedPath)) entry.pstack = true;
  };

  const bumpTool = (name, error = false) => {
    let entry = tools.get(name);
    if (!entry) {
      entry = { name, count: 0, errors: 0 };
      tools.set(name, entry);
    }
    if (error) entry.errors += 1;
    else entry.count += 1;
    return entry;
  };

  for (const event of rows) {
    const type = event.type;
    const data = asObject(event.data);
    const at = finiteNumber(event.time, lastEventAt);
    noteTime(at);
    switch (type) {
      case 'turn/start': {
        turnCount += 1;
        counts.turns += 1;
        const turn = finiteNumber(data.turn, turnCount);
        currentTurn = turn;
        const item = { kind: 'turn', at, turn, status: 'running' };
        timeline.push(item);
        let stack = openTurns.get(turn);
        if (!stack) {
          stack = [];
          openTurns.set(turn, stack);
        }
        stack.push(item);
        break;
      }
      case 'turn/end': {
        const turn = finiteNumber(data.turn, currentTurn);
        const stack = openTurns.get(turn);
        if (!stack || stack.length === 0) break;
        const item = stack.pop();
        if (stack.length === 0) openTurns.delete(turn);
        const reason = asObject(data.reason);
        const reasonKind = typeof reason.kind === 'string' ? reason.kind : 'ended';
        item.endedAt = at;
        item.status = reasonKind === 'completed' ? 'completed' : 'ended';
        item.reason = reasonKind;
        break;
      }
      case 'user/message': {
        const source = asObject(data.source);
        if (source.kind === 'skill-invocation' && typeof source.name === 'string') {
          observeSkill(source.name, 'invocation', at);
        }
        if (source.kind !== 'user') break;
        counts.userMessages += 1;
        const raw = dataContentText(data);
        if (!firstUserPreview) {
          const oneLine = raw.replace(/\s+/g, ' ').trim();
          if (oneLine) firstUserPreview = oneLine.slice(0, 120);
        }
        const clipped = clipText(raw, INSIGHT_LIMITS.userText);
        const item = { kind: 'user', at, text: clipped.text, clipped: clipped.clipped };
        optional(item, 'turn', finiteNumber(data.turn, currentTurn));
        timeline.push(item);
        break;
      }
      case 'assistant/message': {
        counts.assistantMessages += 1;
        const message = asObject(data.message);
        const raw = contentText(message.content);
        if (!raw.trim()) break;
        const clipped = clipText(raw, INSIGHT_LIMITS.assistantText);
        const item = { kind: 'assistant', at, text: clipped.text, clipped: clipped.clipped };
        const assistantTurn = finiteNumber(data.turn, currentTurn);
        optional(item, 'turn', assistantTurn);
        optional(item, 'step', finiteNumber(data.step));
        timeline.push(item);
        // Preserve only the last visible assistant message per turn as a
        // larger bounded delivery record; earlier progress updates stay at
        // the small preview limit.
        finalAssistantByTurn.set(assistantTurn === undefined ? null : assistantTurn, { item, raw });
        break;
      }
      case 'system/message': {
        const message = asObject(data.message);
        const blocks = typeof message.content === 'string'
          ? [message.content]
          : asArray(message.content).filter((block) => block && block.type === 'text' && typeof block.text === 'string').map((block) => block.text);
        for (const text of blocks) {
          if (!text.includes('<skill_content')) continue;
          const re = /<skill_content\b[^>]*\bname\s*=\s*["']([^"']+)["']/g;
          const matches = [...text.matchAll(re)];
          for (let index = 0; index < matches.length; index += 1) {
            const match = matches[index];
            const start = match.index ?? 0;
            const end = index + 1 < matches.length ? (matches[index + 1].index ?? text.length) : text.length;
            observeSkill(match[1], 'mode', at, loadedSkillPath(text.slice(start, end)));
          }
        }
        break;
      }
      case 'tool/call': {
        const name = typeof data.name === 'string' ? data.name : '';
        const callId = typeof data.callId === 'string' ? data.callId : '';
        const args = parseArguments(data.arguments);
        counts.toolCalls += 1;
        bumpTool(name);
        const input = clipText(rawArgumentsText(data.arguments), INSIGHT_LIMITS.toolInput);
        const item = {
          kind: 'tool',
          at,
          callId,
          name,
          summary: summarizeToolCall(name, data.arguments),
          input: input.text,
          status: 'running',
          pstack: name.startsWith('pstack_'),
        };
        optional(item, 'turn', finiteNumber(data.turn, currentTurn));
        optional(item, 'step', finiteNumber(data.step));

        let skillName;
        if (name === 'skill') {
          skillName = typeof args.name === 'string' && args.name.trim() ? args.name.trim() : undefined;
          skillCalls.set(callId, { name: skillName, at });
          optional(item, 'skill', skillName);
        } else if (name === 'read' || name === 'edit' || name === 'write') {
          const filePath = typeof args.file_path === 'string' ? args.file_path : (typeof args.path === 'string' ? args.path : '');
          const fromPath = name === 'read' ? skillFromSkillPath(filePath) : undefined;
          if (fromPath) {
            skillName = fromPath;
            optional(item, 'skill', skillName);
            observeSkill(fromPath, 'file-read', at, filePath);
          }
          if (name === 'read') {
            const playbook = playbookFromPath(filePath);
            if (playbook) {
              const entry = playbooks.get(playbook) || { name: playbook, count: 0 };
              entry.count += 1;
              playbooks.set(playbook, entry);
            }
          }
        } else if (name === 'bash') {
          const command = typeof args.command === 'string' ? args.command : '';
          for (const filePath of readPathsFromShellCommand(command)) {
            const playbook = playbookFromPath(filePath);
            if (!playbook) continue;
            const entry = playbooks.get(playbook) || { name: playbook, count: 0 };
            entry.count += 1;
            playbooks.set(playbook, entry);
          }
        }
        if (skillName) optional(item, 'skill', skillName);

        timeline.push(item);
        if (callId) {
          if (!pendingTools.has(callId)) pendingTools.set(callId, { item, at });
        } else {
          pendingAtEnd += 1;
        }
        break;
      }
      case 'tool/result': {
        const message = asObject(data.message);
        const callId = typeof message.toolCallId === 'string'
          ? message.toolCallId
          : (typeof data.toolCallId === 'string' ? data.toolCallId : '');
        const resultText = contentText(message.content);
        if (skillCalls.has(callId) && !skillResults.has(callId)) skillResults.set(callId, resultText);
        const pending = pendingTools.get(callId);
        if (!pending) break;
        pendingTools.delete(callId);
        const isError = message.isError === true;
        pending.item.status = isError ? 'error' : 'ok';
        pending.item.durationMs = Math.max(0, at - pending.at);
        if (resultText) {
          const testLike = /(?:^|\n)\s*(?:#|ℹ)\s*(?:tests|pass|fail)\s+\d+/i.test(resultText)
            || /(?:^|\n)\s*(?:ok|not ok)\s+\d+\s+-/i.test(resultText)
            || /(?:^|\n)\s*[✓✔✗✘√×]\s+\S/.test(resultText);
          pending.item.output = clipText(resultText, testLike ? INSIGHT_LIMITS.testOutput : INSIGHT_LIMITS.toolOutput).text;
        }
        const entry = tools.get(pending.item.name);
        if (entry && isError) {
          entry.errors += 1;
          counts.toolErrors += 1;
        }
        break;
      }
      case 'todo/write': {
        const items = [];
        for (const todo of asArray(data.todos)) {
          if (!todo || typeof todo !== 'object' || typeof todo.content !== 'string') continue;
          const status = todo.status === 'in_progress' || todo.status === 'completed' ? todo.status : 'pending';
          items.push({ content: todo.content, status });
        }
        latestTodos = items;
        break;
      }
      case 'session/title': {
        if (typeof data.title === 'string' && data.title.trim()) lastTitle = data.title.trim();
        break;
      }
      default:
        break;
    }
  }

  // Skill observations from `skill` tool calls use the result path when it
  // exists; the known-name classification applies either way.
  for (const [callId, call] of skillCalls) {
    const resultText = skillResults.get(callId) || '';
    let name = call.name;
    if (!name) {
      const match = /<skill_content\b[^>]*\bname\s*=\s*["']([^"']+)["']/.exec(resultText);
      if (match) name = match[1];
    }
    if (name) observeSkill(name, 'skill-tool', call.at, resultText);
  }

  pendingAtEnd += pendingTools.size;

  const skillsArray = [...skills.values()]
    .map((entry) => ({
      name: entry.name,
      pstack: entry.pstack,
      via: SKILL_VIA_ORDER.filter((via) => entry.via.has(via)),
      count: entry.count,
      firstAt: entry.firstAt,
    }))
    .sort((a, b) => a.firstAt - b.firstAt || compareStrings(a.name, b.name));

  const toolsArray = [...tools.values()]
    .map((entry) => ({ name: entry.name, count: entry.count, errors: entry.errors }))
    .sort((a, b) => b.count - a.count || compareStrings(a.name, b.name));

  const playbooksArray = [...playbooks.values()]
    .map((entry) => ({ name: entry.name, count: entry.count }))
    .sort((a, b) => b.count - a.count || compareStrings(a.name, b.name));

  const pstackTools = [...new Set(toolsArray
    .filter((tool) => tool.name.startsWith('pstack_'))
    .map((tool) => tool.name))].sort(compareStrings);

  const modeActive = skillsArray.some((skill) => skill.pstack && (
    skill.via.includes('mode') || (skill.name === 'poteto-mode' && skill.via.includes('invocation'))
  ));

  let closedDurationMs = 0;
  let openTurnCount = 0;
  for (const item of timeline) {
    if (item.kind !== 'turn') continue;
    if (item.status === 'running') {
      openTurnCount += 1;
      closedDurationMs += Math.max(0, generatedAt - item.at);
    } else if (item.endedAt !== undefined) {
      closedDurationMs += Math.max(0, item.endedAt - item.at);
    }
  }
  const durationMs = closedDurationMs;

  const hasTurnEvents = turnCount > 0;
  let running = openTurnCount > 0;
  if (!hasTurnEvents && pendingAtEnd > 0) running = true;

  let title = lastTitle || firstUserPreview || '';
  const name = catalogEntry && typeof catalogEntry.name === 'string' && catalogEntry.name ? catalogEntry.name : undefined;
  const label = catalogEntry && typeof catalogEntry.label === 'string' && catalogEntry.label ? catalogEntry.label : undefined;
  if (label || name) title = label || name;
  if (!title) title = id;

  for (const entry of finalAssistantByTurn.values()) {
    const delivery = clipText(entry.raw, INSIGHT_LIMITS.deliveryText);
    entry.item.deliveryText = delivery.text;
    entry.item.deliveryClipped = delivery.clipped;
  }

  const insight = {
    id,
    ...(typeof head.parentSession === 'string' && head.parentSession ? { parentSession: head.parentSession } : {}),
    rootSessionId: typeof options.rootSessionId === 'string' && options.rootSessionId ? options.rootSessionId : id,
    title,
    ...(name ? { name } : {}),
    ...(label ? { label } : {}),
    ...(typeof head.agentPreset === 'string' && head.agentPreset ? { agentPreset: head.agentPreset } : {}),
    delegationDepth: finiteNumber(head.delegationDepth, 0),
    cwd: typeof head.cwd === 'string' ? head.cwd : '',
    createdAt,
    lastEventAt,
    status: running ? 'running' : 'ended',
    pstack: { modeActive, tools: pstackTools },
    skills: skillsArray,
    tools: toolsArray,
    playbooks: playbooksArray,
    counts,
    durationMs,
    todos: latestTodos,
    timeline,
    subagents: [],
  };
  return insight;
}
