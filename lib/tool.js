/**
 * Markdown rendering and the read-only `pstack_observe` tool.
 *
 * The tool returns bounded Markdown over the observer's normalized index. It
 * accepts only a session id, a project substring and a timeline limit; it
 * never accepts or resolves filesystem paths.
 */

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 300;
const CELL_TEXT = 200;

function markdownCell(value) {
  return String(value ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ')
    .trim();
}

function inlineText(value, max = CELL_TEXT) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export function formatDuration(ms) {
  const value = typeof ms === 'number' && Number.isFinite(ms) ? Math.max(0, ms) : 0;
  if (value < 1000) return `${Math.round(value)}ms`;
  if (value < 60000) return `${(value / 1000).toFixed(1)}s`;
  const minutes = Math.floor(value / 60000);
  const seconds = Math.round((value % 60000) / 1000);
  return `${minutes}m${seconds}s`;
}

export function formatTime(ms) {
  if (typeof ms !== 'number' || !Number.isFinite(ms)) return '';
  try {
    return new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z');
  } catch {
    return '';
  }
}

/** Clamp the tool limit to the documented 1..300 range. */
export function normalizeLimit(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_LIMIT;
  return Math.min(MAX_LIMIT, Math.max(1, Math.trunc(value)));
}

function matchesProject(run, needle) {
  if (!needle) return true;
  const needleLower = needle.toLowerCase();
  return String(run.project.path || '').toLowerCase().includes(needleLower)
    || String(run.project.name || '').toLowerCase().includes(needleLower);
}

/**
 * Render the runs overview as a Markdown table. `project` filters runs by a
 * case-insensitive substring of the project path or name.
 */
export function renderOverviewMarkdown(overview, options = {}) {
  const project = typeof options.project === 'string' && options.project.trim() ? options.project.trim() : '';
  const allRuns = Array.isArray(overview && overview.sessions) ? overview.sessions : [];
  const runs = allRuns.filter((run) => matchesProject(run, project));
  const totals = (overview && overview.totals) || {};
  const index = (overview && overview.index) || {};
  const lines = [];
  lines.push('# pstack runs');
  lines.push('');
  lines.push(`Indexed ${totals.runs ?? allRuns.length} run(s) across ${totals.projects ?? 0} project(s): ${totals.running ?? 0} running, ${totals.toolCalls ?? 0} tool call(s), ${totals.subagents ?? 0} subagent(s), ${totals.skills ?? 0} distinct skill(s).`);
  lines.push(`Index: ${index.files ?? 0} file(s), ${index.indexed ?? 0} indexed, ${index.errors ?? 0} error(s).`);
  if (project) {
    lines.push(`Project filter: "${inlineText(project, 80)}" matched ${runs.length} of ${allRuns.length} run(s).`);
  }
  lines.push('');
  if (runs.length === 0) {
    lines.push(allRuns.length === 0 ? '_No pstack runs are indexed yet._' : '_No runs match this project filter._');
    return lines.join('\n');
  }
  lines.push('| Session | Title | Project | Status | Tools | Errors | Subagents | Skills | Duration | Last event |');
  lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const run of runs) {
    lines.push(`| ${[
      markdownCell(run.id),
      markdownCell(inlineText(run.title, 80)),
      markdownCell(inlineText(run.project ? run.project.name : '', 60)),
      markdownCell(run.status),
      markdownCell(run.stats ? run.stats.toolCalls : 0),
      markdownCell(run.stats ? run.stats.toolErrors : 0),
      markdownCell(run.stats ? run.stats.subagents : 0),
      markdownCell(run.stats ? run.stats.skills : 0),
      markdownCell(formatDuration(run.durationMs)),
      markdownCell(formatTime(run.lastEventAt)),
    ].join(' | ')} |`);
  }
  lines.push('');
  lines.push('Use `pstack_observe` with `sessionId` for counts, skills, tools, playbooks and timeline. A project substring filters this table.');
  return lines.join('\n');
}

function timelineDetail(item) {
  switch (item.kind) {
    case 'turn':
      return `turn #${item.turn}`;
    case 'user':
      return inlineText(item.text, CELL_TEXT);
    case 'assistant':
      return inlineText(item.text, CELL_TEXT);
    case 'tool': {
      const skill = item.skill ? ` [${item.skill}]` : '';
      return inlineText(`${item.name}${skill}: ${item.summary}`, CELL_TEXT);
    }
    default:
      return inlineText(item.kind, CELL_TEXT);
  }
}

function timelineStatus(item) {
  if (item.kind === 'turn') {
    const duration = item.endedAt !== undefined ? ` ${formatDuration(item.endedAt - item.at)}` : '';
    return `${item.status}${duration}${item.reason ? ` (${item.reason})` : ''}`;
  }
  if (item.kind === 'tool') {
    const duration = item.durationMs !== undefined ? ` ${formatDuration(item.durationMs)}` : '';
    return `${item.status}${duration}`;
  }
  return item.clipped ? 'clipped' : '';
}

/**
 * Render one root or child AgentInsight as bounded Markdown. `limit` bounds
 * the number of timeline rows (1..300, default 50).
 */
export function renderSessionMarkdown(insight, options = {}) {
  const limit = normalizeLimit(options.limit);
  const lines = [];
  const isRoot = insight.id === insight.rootSessionId;
  lines.push(`# ${inlineText(insight.title, 160)}`);
  lines.push('');
  lines.push(`- Session: \`${insight.id}\` (${isRoot ? 'root' : 'child'})`);
  if (!isRoot) lines.push(`- Root session: \`${insight.rootSessionId}\``);
  lines.push(`- Status: ${insight.status}`);
  lines.push(`- Project: ${insight.cwd ? inlineText(insight.cwd, 240) : '(none)'}`);
  if (insight.agentPreset) lines.push(`- Agent preset: ${inlineText(insight.agentPreset, 80)}`);
  lines.push(`- Created: ${formatTime(insight.createdAt)}`);
  lines.push(`- Last event: ${formatTime(insight.lastEventAt)}`);
  lines.push(`- Duration: ${formatDuration(insight.durationMs)}`);
  lines.push('');
  lines.push('## Counts');
  lines.push('');
  lines.push(`- Turns: ${insight.counts.turns}`);
  lines.push(`- Tool calls: ${insight.counts.toolCalls} (${insight.counts.toolErrors} error(s))`);
  lines.push(`- Assistant messages: ${insight.counts.assistantMessages}`);
  lines.push(`- User messages: ${insight.counts.userMessages}`);
  lines.push(`- Skills: ${insight.skills.length}`);
  lines.push(`- Subagents: ${insight.subagents ? insight.subagents.length : 0}`);
  lines.push('');
  lines.push('## Skills');
  lines.push('');
  if (insight.skills.length === 0) {
    lines.push('_No skills observed._');
  } else {
    lines.push('| Skill | pstack | Via | Count | First at |');
    lines.push('| --- | --- | --- | --- | --- |');
    for (const skill of insight.skills) {
      lines.push(`| ${[
        markdownCell(skill.name),
        skill.pstack ? 'yes' : 'no',
        markdownCell(skill.via.join(', ')),
        markdownCell(skill.count),
        markdownCell(formatTime(skill.firstAt)),
      ].join(' | ')} |`);
    }
  }
  lines.push('');
  lines.push('## Tools');
  lines.push('');
  if (insight.tools.length === 0) {
    lines.push('_No tool calls._');
  } else {
    lines.push('| Tool | Calls | Errors |');
    lines.push('| --- | --- | --- |');
    for (const tool of insight.tools) {
      lines.push(`| ${markdownCell(tool.name)} | ${markdownCell(tool.count)} | ${markdownCell(tool.errors)} |`);
    }
  }
  lines.push('');
  lines.push('## Playbooks');
  lines.push('');
  if (insight.playbooks.length === 0) {
    lines.push('_No playbooks read._');
  } else {
    lines.push(insight.playbooks.map((playbook) => `- ${inlineText(playbook.name, 80)} (${playbook.count})`).join('\n'));
  }
  if (isRoot && Array.isArray(insight.subagents) && insight.subagents.length > 0) {
    lines.push('');
    lines.push('## Subagents');
    lines.push('');
    lines.push('| Session | Title | Preset | Status | Tools |');
    lines.push('| --- | --- | --- | --- | --- |');
    for (const agent of insight.subagents) {
      lines.push(`| ${[
        markdownCell(agent.id),
        markdownCell(inlineText(agent.label || agent.name || '(untitled)', 80)),
        markdownCell(agent.agentPreset || ''),
        markdownCell(agent.status),
        markdownCell(agent.toolCalls),
      ].join(' | ')} |`);
    }
  }
  lines.push('');
  lines.push('## Timeline');
  lines.push('');
  const timeline = Array.isArray(insight.timeline) ? insight.timeline : [];
  if (timeline.length === 0) {
    lines.push('_No timeline events._');
    return lines.join('\n');
  }
  const shown = timeline.slice(0, limit);
  lines.push(`Showing ${shown.length} of ${timeline.length} event(s) in event order (limit ${limit}).`);
  lines.push('');
  lines.push('| At | Kind | Detail | Status |');
  lines.push('| --- | --- | --- | --- |');
  for (const item of shown) {
    lines.push(`| ${[
      markdownCell(formatTime(item.at)),
      markdownCell(item.kind),
      markdownCell(timelineDetail(item)),
      markdownCell(timelineStatus(item)),
    ].join(' | ')} |`);
  }
  if (shown.length < timeline.length) {
    lines.push('');
    lines.push(`_${timeline.length - shown.length} later event(s) omitted by limit._`);
  }
  return lines.join('\n');
}

/** Build the read-only, concurrency-safe `pstack_observe` tool. */
export function createPstackObserveTool(observer) {
  return {
    name: 'pstack_observe',
    host: 'independent',
    description: [
      'Observe local pstack runs from the DSH session index. Read-only.',
      '',
      'Without sessionId: returns a concise Markdown table of pstack runs, optionally filtered by a project substring.',
      'With sessionId: returns counts, skills, tools, playbook names, subagents and a bounded timeline for that root or child session.',
      '',
      'Only session ids known to the local index are accepted. No filesystem path is accepted or resolved.',
    ].join('\n'),
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        sessionId: {
          type: 'string',
          description: 'Root or child session id from the runs table.',
        },
        project: {
          type: 'string',
          description: 'Case-insensitive substring of the project path or name. Only used without sessionId.',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 300,
          description: 'Maximum timeline rows in detail output. Defaults to 50; clamped to 1..300.',
        },
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          markdown: { type: 'string' },
          kind: { type: 'string', enum: ['overview', 'session'] },
          runs: { type: 'integer' },
          timeline: { type: 'integer' },
        },
        required: ['markdown', 'kind', 'runs', 'timeline'],
      },
      render: (_args, value) => [{ type: 'text', text: value.markdown }],
    },
    isConcurrencySafe: () => true,
    async execute(rawArgs) {
      const args = rawArgs && typeof rawArgs === 'object' ? rawArgs : {};
      if (args.sessionId !== undefined && args.sessionId !== null && typeof args.sessionId !== 'string') {
        throw new Error('sessionId must be a string');
      }
      if (args.project !== undefined && args.project !== null && typeof args.project !== 'string') {
        throw new Error('project must be a string');
      }
      const limit = normalizeLimit(args.limit);
      const sessionId = typeof args.sessionId === 'string' ? args.sessionId.trim() : '';
      if (sessionId) {
        const insight = await observer.session(sessionId, { refresh: true });
        if (!insight) {
          return {
            markdown: `## Session not found\n\nNo indexed pstack run contains session \`${inlineText(sessionId, 200)}\`.`,
            kind: 'session',
            runs: 0,
            timeline: 0,
          };
        }
        const markdown = renderSessionMarkdown(insight, { limit });
        return {
          markdown,
          kind: 'session',
          runs: 1,
          timeline: Math.min(limit, insight.timeline.length),
        };
      }
      const overview = await observer.overview({ refresh: true });
      const project = typeof args.project === 'string' && args.project.trim() ? args.project.trim() : '';
      const matched = (overview.sessions || []).filter((run) => matchesProject(run, project)).length;
      return {
        markdown: renderOverviewMarkdown(overview, { project }),
        kind: 'overview',
        runs: matched,
        timeline: 0,
      };
    },
  };
}
