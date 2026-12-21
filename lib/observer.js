/**
 * Incremental in-memory index over DSH v4 session logs.
 *
 * The session files are the only source of truth. Each file is cached by
 * `mtimeMs + size`; a refresh stats the tree and decodes only files whose
 * stat changed. Projected AgentInsight values are retained only for sessions
 * inside a pstack root tree. Other files keep their header and negative
 * classification, never a transcript or an insight.
 */
import { lstat, readdir, readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { decodeZstdFrames } from './zstd-frames.js';
import { analyzeSession, extractCatalog, SKILL_VIA_ORDER } from './session-insight.js';

export const SESSION_FILE_NAME = 'session.v4.jsonl.zstd';

/** Default sessions root: $DSH_HOME/sessions, with DSH_HOME defaulting to ~/.dsh. */
export function defaultSessionsRoot(env = process.env) {
  const home = env && env.DSH_HOME ? env.DSH_HOME : path.join(homedir(), '.dsh');
  return path.join(home, 'sessions');
}

function yieldToLoop() {
  return new Promise((resolve) => setImmediate(resolve));
}

function compareStrings(a, b) {
  return a < b ? -1 : (a > b ? 1 : 0);
}

function projectName(cwd) {
  if (!cwd) return 'unknown';
  const normalized = String(cwd).replace(/\\/g, '/').replace(/\/+$/, '');
  const parts = normalized.split('/').filter(Boolean);
  return parts.length > 0 ? parts[parts.length - 1] : 'unknown';
}

function errorMessage(error) {
  const message = error && typeof error.message === 'string' ? error.message : String(error);
  return message.length > 300 ? message.slice(0, 300) : message;
}

function messageForLog(message) {
  return typeof message === 'string' && message ? message : 'unreadable session file';
}

export class PstackObserver {
  /**
   * @param {object} [options]
   * @param {string} [options.sessionsRoot] defaults to $DSH_HOME/sessions
   * @param {() => number} [options.now] injectable clock for tests
   * @param {object|Function} [options.decoder] injectable zstd multi-frame decoder
   * @param {Function} [options.decodeFrame] injectable single-frame decoder
   */
  constructor(options = {}) {
    const root = options.sessionsRoot || defaultSessionsRoot(options.env || process.env);
    this.sessionsRoot = path.resolve(root);
    this._now = typeof options.now === 'function' ? options.now : () => Date.now();
    this._decodeOptions = {};
    if (options.decoder !== undefined) this._decodeOptions.decoder = options.decoder;
    if (options.decodeFrame !== undefined) this._decodeOptions.decodeFrame = options.decodeFrame;
    this._records = new Map();
    this._scanErrors = [];
    this._inflight = null;
    this._built = false;
    this._overview = null;
    this._details = new Map();
    this._runs = new Map();
    this._generatedAt = 0;
    this.errors = [];
  }

  /** Stat the tree and decode only changed files. Concurrent calls share one run. */
  refresh() {
    if (this._inflight) return this._inflight;
    const run = this._refresh().finally(() => {
      if (this._inflight === run) this._inflight = null;
    });
    this._inflight = run;
    return run;
  }

  async _refresh() {
    const now = this._now();
    const { files, errors } = await this._scan();
    this._scanErrors = errors;
    const seen = new Set();
    for (const info of files) {
      seen.add(info.path);
      const record = this._records.get(info.path);
      if (record && record.mtimeMs === info.mtimeMs && record.size === info.size) continue;
      await this._load(info, now);
      await yieldToLoop();
    }
    for (const filePath of [...this._records.keys()]) {
      if (!seen.has(filePath)) this._records.delete(filePath);
    }

    // A root that newly became pstack may already have unchanged children whose
    // insight was discarded while the tree was negative. Decode those again.
    const before = this._activeRecords();
    for (const record of before.active) {
      if (record.insight || record.error || !record.header) continue;
      await this._load(record.info, now);
      await yieldToLoop();
    }

    this._project(now);
    this._built = true;
  }

  async _scan() {
    const files = [];
    const errors = [];
    let workspaces;
    try {
      workspaces = await readdir(this.sessionsRoot, { withFileTypes: true });
    } catch (error) {
      if (error && (error.code === 'ENOENT' || error.code === 'ENOTDIR')) return { files, errors };
      errors.push({ file: '.', message: errorMessage(error) });
      return { files, errors };
    }
    workspaces.sort((a, b) => compareStrings(a.name, b.name));
    for (const workspace of workspaces) {
      if (!workspace.isDirectory()) continue;
      const workspacePath = path.join(this.sessionsRoot, workspace.name);
      let sessions;
      try {
        sessions = await readdir(workspacePath, { withFileTypes: true });
      } catch (error) {
        errors.push({ file: workspace.name, message: errorMessage(error) });
        continue;
      }
      sessions.sort((a, b) => compareStrings(a.name, b.name));
      for (const session of sessions) {
        if (!session.isDirectory()) continue;
        const filePath = path.join(workspacePath, session.name, SESSION_FILE_NAME);
        let info;
        try {
          info = await lstat(filePath);
        } catch (error) {
          if (error && error.code === 'ENOENT') continue;
          errors.push({ file: `${workspace.name}/${session.name}/${SESSION_FILE_NAME}`, message: errorMessage(error) });
          continue;
        }
        if (!info.isFile() || info.isSymbolicLink()) continue;
        files.push({
          path: filePath,
          mtimeMs: info.mtimeMs,
          size: info.size,
          workspaceKey: workspace.name,
          sessionDir: session.name,
        });
      }
      await yieldToLoop();
    }
    return { files, errors };
  }

  async _load(info, now) {
    const record = {
      info,
      path: info.path,
      mtimeMs: info.mtimeMs,
      size: info.size,
      workspaceKey: info.workspaceKey,
      sessionDir: info.sessionDir,
      header: null,
      insight: null,
      error: null,
      ownPstack: false,
      ownRunning: false,
      closedDurationMs: 0,
      openTurnStarts: [],
      catalog: null,
      baseTitle: '',
      baseName: undefined,
      baseLabel: undefined,
      negative: true,
    };
    try {
      const raw = await readFile(info.path);
      const { text } = decodeZstdFrames(raw, this._decodeOptions);
      const { header, events } = parseSessionText(text);
      const insight = analyzeSession(header, events, { generatedAt: now });
      record.header = header;
      record.insight = insight;
      record.catalog = extractCatalog(events);
      record.ownPstack = insight.pstack.modeActive
        || insight.pstack.tools.length > 0
        || insight.skills.some((skill) => skill.pstack);
      record.ownRunning = insight.status === 'running';
      record.baseTitle = insight.title;
      record.baseName = insight.name;
      record.baseLabel = insight.label;
      for (const item of insight.timeline) {
        if (item.kind !== 'turn') continue;
        if (item.status === 'running') record.openTurnStarts.push(item.at);
        else if (item.endedAt !== undefined) record.closedDurationMs += Math.max(0, item.endedAt - item.at);
      }
      record.negative = !record.ownPstack;
    } catch (error) {
      record.error = errorMessage(error);
      record.header = null;
      record.insight = null;
      record.catalog = null;
    }
    this._records.set(info.path, record);
  }

  _buildGraph() {
    const records = [...this._records.values()];
    const byId = new Map();
    for (const record of records) {
      if (!record.header || typeof record.header.id !== 'string' || !record.header.id) continue;
      if (!byId.has(record.header.id)) byId.set(record.header.id, record);
    }
    const parentOf = new Map();
    for (const record of records) {
      let parent = null;
      const parentId = record.header && typeof record.header.parentSession === 'string' ? record.header.parentSession : '';
      if (parentId) {
        parent = byId.get(parentId)
          || byId.get(`session-${parentId}`)
          || byId.get(parentId.replace(/^session-/, ''))
          || null;
        if (parent === record) parent = null;
      }
      parentOf.set(record, parent);
    }
    const childrenOf = new Map(records.map((record) => [record, []]));
    for (const record of records) {
      const parent = parentOf.get(record);
      if (parent) childrenOf.get(parent).push(record);
    }
    return { records, byId, parentOf, childrenOf };
  }

  _activeRecords() {
    const graph = this._buildGraph();
    const roots = [];
    for (const record of graph.records) {
      if (graph.parentOf.get(record)) continue;
      if (record.header && record.ownPstack) roots.push(record);
    }
    roots.sort((a, b) => compareStrings(a.header.id, b.header.id));
    const active = new Set();
    const trees = new Map();
    for (const root of roots) {
      const members = [];
      const stack = [root];
      const seen = new Set();
      while (stack.length > 0) {
        const record = stack.pop();
        if (!record || seen.has(record) || !record.header) continue;
        seen.add(record);
        members.push(record);
        for (const child of graph.childrenOf.get(record) || []) stack.push(child);
      }
      trees.set(root, members);
      for (const record of members) active.add(record);
    }
    return { graph, roots, trees, active };
  }

  _project(now) {
    const { graph, trees, active } = this._activeRecords();
    for (const record of this._records.values()) {
      if (active.has(record)) continue;
      record.insight = null;
      record.negative = true;
    }

    // Index-level errors include per-file failures and directory read errors.
    const fileErrors = [...this._records.values()].filter((record) => record.error);
    const scanMessages = this._scanErrors.map((entry) => `${entry.file}: ${entry.message}`);
    this.errors = [
      ...fileErrors.map((record) => ({ file: `${record.workspaceKey}/${record.sessionDir}`, message: messageForLog(record.error) })),
      ...this._scanErrors.map((entry) => ({ file: entry.file, message: messageForLog(entry.message) })),
    ];

    this._details = new Map();
    this._runs = new Map();
    this._generatedAt = now;

    for (const [root, members] of trees) {
      const rootInsight = root.insight;
      if (!rootInsight) continue;
      const rootId = root.header.id;

      // Reset primary fields before applying catalog titles and aggregated state.
      for (const record of members) {
        const insight = record.insight;
        if (!insight) continue;
        insight.rootSessionId = rootId;
        insight.title = record.baseTitle;
        if (record.baseName !== undefined) insight.name = record.baseName;
        else delete insight.name;
        if (record.baseLabel !== undefined) insight.label = record.baseLabel;
        else delete insight.label;
        if (record !== root) insight.subagents = [];
        let duration = record.closedDurationMs;
        for (const start of record.openTurnStarts) duration += Math.max(0, now - start);
        insight.durationMs = duration;
      }

      // Catalog entries live on the parent session; merge them across the tree.
      const catalog = new Map();
      for (const record of members) {
        if (!record.catalog) continue;
        for (const [childId, entry] of record.catalog) {
          catalog.set(childId, { ...(catalog.get(childId) || {}), ...entry });
        }
      }
      for (const record of members) {
        if (record === root || !record.insight) continue;
        const entry = catalog.get(record.header.id);
        if (!entry) continue;
        if (typeof entry.name === 'string' && entry.name) record.insight.name = entry.name;
        if (typeof entry.label === 'string' && entry.label) record.insight.label = entry.label;
        const title = (typeof entry.label === 'string' && entry.label)
          || (typeof entry.name === 'string' && entry.name);
        if (title) record.insight.title = title;
      }

      const statusMemo = new Map();
      const computeRunning = (record) => {
        if (statusMemo.has(record)) return statusMemo.get(record);
        let running = record.ownRunning === true;
        statusMemo.set(record, running);
        for (const child of graph.childrenOf.get(record) || []) {
          if (!active.has(child) || !child.insight) continue;
          if (computeRunning(child)) running = true;
        }
        if (record.insight) record.insight.status = running ? 'running' : 'ended';
        statusMemo.set(record, running);
        return running;
      };
      computeRunning(root);

      const descendants = members
        .filter((record) => record !== root && record.insight)
        .sort((a, b) => (a.insight.createdAt - b.insight.createdAt)
          || compareStrings(a.header.id, b.header.id));
      const refs = descendants.map((record) => subagentRef(record.insight));
      rootInsight.subagents = refs;

      for (const record of members) {
        if (record.insight) this._details.set(record.header.id, record.insight);
      }
      this._runs.set(rootId, buildRunSummary(rootInsight, members.map((record) => record.insight).filter(Boolean), refs));
    }

    const runs = [...this._runs.values()].sort((a, b) => (b.lastEventAt - a.lastEventAt)
      || (b.createdAt - a.createdAt)
      || compareStrings(a.id, b.id));
    const projectMap = new Map();
    const skillNames = new Set();
    let toolCalls = 0;
    let subagents = 0;
    let running = 0;
    for (const run of runs) {
      toolCalls += run.stats.toolCalls;
      subagents += run.stats.subagents;
      if (run.status === 'running') running += 1;
      for (const skill of run.skills) skillNames.add(skill.name);
      let project = projectMap.get(run.project.path);
      if (!project) {
        project = { path: run.project.path, name: run.project.name, runs: 0, lastEventAt: run.lastEventAt };
        projectMap.set(run.project.path, project);
      }
      project.runs += 1;
      if (run.lastEventAt > project.lastEventAt) project.lastEventAt = run.lastEventAt;
    }
    const projects = [...projectMap.values()].sort((a, b) => (b.lastEventAt - a.lastEventAt)
      || compareStrings(a.path, b.path));

    const records = [...this._records.values()];
    const errorCount = fileErrors.length + this._scanErrors.length;
    const indexed = records.filter((record) => !record.error && record.header).length;
    this._overview = {
      generatedAt: now,
      index: { files: records.length, indexed, errors: errorCount },
      totals: { runs: runs.length, projects: projects.length, running, toolCalls, subagents, skills: skillNames.size },
      projects,
      sessions: runs,
    };
  }

  /**
   * Overview of pstack runs. Without `refresh` this returns the last built
   * index, building it once on first use. `refresh: true` stats the tree and
   * decodes only changed files.
   */
  async overview(options = {}) {
    if (options.refresh || !this._built || this._inflight) await this.refresh();
    return this._overview;
  }

  /**
   * Detail for a root or descendant in an indexed pstack tree. Unknown ids
   * return null; no requests path reaches the filesystem.
   */
  async session(id, options = {}) {
    if (typeof id !== 'string' || !id.trim()) return null;
    if (options.refresh || !this._built || this._inflight) await this.refresh();
    return this._details.get(id) || null;
  }
}

/**
 * Split decoded session text into its header and parsed event rows. Blank
 * lines and malformed rows are ignored; a missing or invalid header rejects.
 */
export function parseSessionText(text) {
  const source = typeof text === 'string' ? text : '';
  const lines = source.split('\n');
  let header;
  let headerIndex = -1;
  for (let index = 0; index < lines.length; index += 1) {
    let line = lines[index].trim();
    if (index === 0 && line.charCodeAt(0) === 0xFEFF) line = line.slice(1).trim();
    if (!line) continue;
    headerIndex = index;
    try {
      header = JSON.parse(line);
    } catch (error) {
      throw new Error(`invalid session header: ${errorMessage(error)}`);
    }
    break;
  }
  if (headerIndex < 0) throw new Error('missing session header');
  if (!header || typeof header !== 'object' || header.type !== 'session' || typeof header.id !== 'string' || !header.id) {
    throw new Error('invalid session header');
  }
  const events = [];
  for (let index = headerIndex + 1; index < lines.length; index += 1) {
    const line = lines[index].trim();
    if (!line) continue;
    try {
      const event = JSON.parse(line);
      if (event && typeof event === 'object') events.push(event);
    } catch {
      // Ignore a malformed row (for example a writer that has not completed it).
    }
  }
  return { header, events };
}

function subagentRef(insight) {
  const ref = { id: insight.id };
  if (insight.name) ref.name = insight.name;
  if (insight.label) ref.label = insight.label;
  if (insight.agentPreset) ref.agentPreset = insight.agentPreset;
  ref.status = insight.status;
  ref.toolCalls = insight.counts.toolCalls;
  return ref;
}

/** Aggregate one pstack root and every descendant insight into a RunSummary. */
export function buildRunSummary(rootInsight, insights, refs) {
  const toolMap = new Map();
  const skillMap = new Map();
  const playbookMap = new Map();
  const pstackTools = new Set();
  let modeActive = false;
  let durationMs = 0;
  let lastEventAt = rootInsight.lastEventAt;
  let running = false;
  const stats = {
    turns: 0,
    toolCalls: 0,
    toolErrors: 0,
    assistantMessages: 0,
    userMessages: 0,
    skills: 0,
    subagents: refs.length,
  };
  for (const insight of insights) {
    stats.turns += insight.counts.turns;
    stats.toolCalls += insight.counts.toolCalls;
    stats.toolErrors += insight.counts.toolErrors;
    stats.assistantMessages += insight.counts.assistantMessages;
    stats.userMessages += insight.counts.userMessages;
    durationMs += insight.durationMs;
    if (insight.lastEventAt > lastEventAt) lastEventAt = insight.lastEventAt;
    if (insight.status === 'running') running = true;
    if (insight.pstack.modeActive) modeActive = true;
    for (const name of insight.pstack.tools) pstackTools.add(name);
    for (const tool of insight.tools) {
      let entry = toolMap.get(tool.name);
      if (!entry) {
        entry = { name: tool.name, count: 0, errors: 0 };
        toolMap.set(tool.name, entry);
      }
      entry.count += tool.count;
      entry.errors += tool.errors;
    }
    for (const skill of insight.skills) {
      let entry = skillMap.get(skill.name);
      if (!entry) {
        entry = { name: skill.name, pstack: false, agents: new Set(), count: 0, via: new Set() };
        skillMap.set(skill.name, entry);
      }
      entry.pstack = entry.pstack || skill.pstack;
      entry.agents.add(insight.id);
      entry.count += skill.count;
      for (const via of skill.via) entry.via.add(via);
    }
    for (const playbook of insight.playbooks) {
      const entry = playbookMap.get(playbook.name) || { name: playbook.name, count: 0 };
      entry.count += playbook.count;
      playbookMap.set(playbook.name, entry);
    }
  }
  const tools = [...toolMap.values()].sort((a, b) => (b.count - a.count) || compareStrings(a.name, b.name));
  const skills = [...skillMap.values()]
    .map((entry) => ({
      name: entry.name,
      pstack: entry.pstack,
      agents: entry.agents.size,
      count: entry.count,
      via: SKILL_VIA_ORDER.filter((via) => entry.via.has(via)),
    }))
    .sort((a, b) => (b.count - a.count) || compareStrings(a.name, b.name));
  const playbooks = [...playbookMap.values()].sort((a, b) => (b.count - a.count) || compareStrings(a.name, b.name));
  stats.skills = skills.length;

  const cwd = rootInsight.cwd || '';
  const summary = {
    id: rootInsight.id,
    title: rootInsight.title,
    project: { path: cwd, name: projectName(cwd) },
    cwd,
  };
  if (rootInsight.agentPreset) summary.agentPreset = rootInsight.agentPreset;
  Object.assign(summary, {
    createdAt: rootInsight.createdAt,
    lastEventAt,
    status: running ? 'running' : 'ended',
    pstack: { modeActive, tools: [...pstackTools].sort(compareStrings) },
    stats,
    tools,
    skills,
    playbooks,
    agents: refs,
    durationMs,
  });
  return summary;
}
