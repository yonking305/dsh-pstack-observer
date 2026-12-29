import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeSession,
  clipText,
  extractCatalog,
  isPstackSkill,
  playbookFromPath,
  readPathsFromShellCommand,
  skillFromSkillPath,
  summarizeToolCall,
  SKILL_VIA_ORDER,
  INSIGHT_LIMITS,
} from '../lib/session-insight.js';
import { ev, makeHeader, skillSystemMessage, toolCall, toolResult, userMessage } from './helpers.mjs';

const T = (type, time, data) => ev(type, time, data);

test('projects turns, dialog, tool pairs, errors, running calls and todos', () => {
  const header = makeHeader({ id: 'root-1', createdAt: 1000, cwd: '/work/project' });
  const events = [
    T('turn/start', 1100, { turn: 1 }),
    userMessage(1150, 'hello'),
    userMessage(1160, 'SECRET-CONTEXT', { kind: 'runtime-context' }),
    skillSystemMessage(1170, 'poteto-mode', '/Users/x/dsh-pstack/dist/pstack/skills/poteto-mode'),
    T('assistant/message', 1200, {
      turn: 1,
      step: 1,
      message: {
        role: 'assistant',
        content: [
          { type: 'reasoning', text: 'REASONING-SECRET' },
          { type: 'text', text: 'Visible answer' },
          { type: 'text', text: 'second block' },
          { type: 'tool-call', name: 'bash', arguments: '{}' },
        ],
      },
      stream: [{ type: 'chunk', chunk: { text: 'STREAM-SECRET' } }],
    }),
    toolCall(1300, 'c1', 'bash', { description: 'Run tests', command: 'npm test' }, { turn: 1, step: 1 }),
    toolCall(1310, 'c2', 'read', { file_path: '/repo/README.md' }, { turn: 1, step: 1 }),
    toolCall(1320, 'c3', 'pstack_subagent', { description: 'child work', name: 'kid', prompt: 'prompt' }, { turn: 1, step: 1 }),
    toolResult(1400, 'c1', 'ok output'),
    toolResult(1450, 'c2', 'ENOENT', true),
    T('todo/write', 1500, { todos: [{ content: 'a', status: 'completed' }, { content: 'b', status: 'in_progress' }] }),
    T('todo/write', 1510, { todos: [{ content: 'latest', status: 'pending' }] }),
    T('turn/end', 1600, { turn: 1, reason: { kind: 'completed' } }),
  ];
  const insight = analyzeSession(header, events, { generatedAt: 5000 });

  assert.equal(insight.id, 'root-1');
  assert.equal(insight.rootSessionId, 'root-1');
  assert.equal(insight.title, 'hello');
  assert.equal(insight.cwd, '/work/project');
  assert.equal(insight.delegationDepth, 0);
  assert.equal(insight.createdAt, 1000);
  assert.equal(insight.lastEventAt, 1600);
  assert.equal(insight.status, 'ended');
  assert.equal(insight.durationMs, 500);
  assert.deepEqual(insight.counts, {
    turns: 1,
    toolCalls: 3,
    toolErrors: 1,
    assistantMessages: 1,
    userMessages: 1,
  });
  assert.deepEqual(insight.tools, [
    { name: 'bash', count: 1, errors: 0 },
    { name: 'pstack_subagent', count: 1, errors: 0 },
    { name: 'read', count: 1, errors: 1 },
  ]);
  assert.deepEqual(insight.pstack, { modeActive: true, tools: ['pstack_subagent'] });
  assert.deepEqual(insight.skills, [
    {
      name: 'poteto-mode',
      pstack: true,
      via: ['mode'],
      count: 1,
      firstAt: 1170,
    },
  ]);
  assert.deepEqual(insight.playbooks, []);
  assert.deepEqual(insight.todos, [{ content: 'latest', status: 'pending' }]);
  assert.deepEqual(insight.subagents, []);
  assert.equal('name' in insight, false);
  assert.equal('label' in insight, false);
  assert.equal('parentSession' in insight, false);
  assert.equal('agentPreset' in insight, false);

  assert.deepEqual(insight.timeline.map((item) => item.kind), ['turn', 'user', 'assistant', 'tool', 'tool', 'tool']);
  const turn = insight.timeline[0];
  assert.deepEqual(turn, { kind: 'turn', at: 1100, turn: 1, status: 'completed', endedAt: 1600, reason: 'completed' });
  const user = insight.timeline[1];
  assert.deepEqual(user, { kind: 'user', at: 1150, text: 'hello', clipped: false, turn: 1 });
  const assistant = insight.timeline[2];
  assert.deepEqual(assistant, {
    kind: 'assistant',
    at: 1200,
    text: 'Visible answer\nsecond block',
    clipped: false,
    turn: 1,
    step: 1,
    deliveryText: 'Visible answer\nsecond block',
    deliveryClipped: false,
  });

  const [bash, read, subagent] = insight.timeline.slice(3);
  assert.equal(bash.callId, 'c1');
  assert.equal(bash.name, 'bash');
  assert.equal(bash.summary, 'Run tests');
  assert.equal(bash.input, JSON.stringify({ description: 'Run tests', command: 'npm test' }));
  assert.equal(bash.output, 'ok output');
  assert.equal(bash.status, 'ok');
  assert.equal(bash.durationMs, 100);
  assert.equal(bash.pstack, false);
  assert.equal(bash.turn, 1);
  assert.equal(bash.step, 1);
  assert.equal(read.status, 'error');
  assert.equal(read.output, 'ENOENT');
  assert.equal(read.durationMs, 140);
  assert.equal(subagent.status, 'running');
  assert.equal(subagent.pstack, true);
  assert.equal(subagent.output, undefined);
  assert.equal(subagent.durationMs, undefined);
  assert.equal(subagent.summary, 'child work');

  const json = JSON.stringify(insight);
  assert.equal(json.includes('REASONING-SECRET'), false);
  assert.equal(json.includes('STREAM-SECRET'), false);
  assert.equal(json.includes('SECRET-CONTEXT'), false);
  assert.equal(json.includes('"stream"'), false);
  assert.equal(json.includes('"reasoning"'), false);
});

test('classifies the four skill sources, pstack skills and playbooks', () => {
  const header = makeHeader({ id: 'root-skills', createdAt: 0, cwd: '/work/project' });
  const events = [
    skillSystemMessage(1, 'poteto-mode', '/Users/x/dsh-pstack/dist/pstack/skills/poteto-mode'),
    userMessage(2, 'load archify', { kind: 'skill-invocation', name: 'archify' }),
    userMessage(3, 'load setup', { kind: 'skill-invocation', name: 'setup-pstack' }),
    toolCall(5, 'sk1', 'skill', { name: 'archify' }),
    toolResult(6, 'sk1', '<skill_content name="archify">\nBase directory for this skill: /Users/x/.agents/skills/archify'),
    toolCall(7, 'sk2', 'skill', { name: 'custom-skill' }),
    toolResult(8, 'sk2', '<skill_content name="custom-skill">\nBase directory for this skill: /opt/dsh-pstack/dist/skills/vendored/custom-skill'),
    toolCall(9, 'sk3', 'skill', { name: 'unslop' }),
    toolCall(10, 'r1', 'read', { file_path: '/Users/x/.dsh/profiles/desktop/node_modules/dsh-pstack/dist/pstack/skills/principle-prove-it-works/SKILL.md' }),
    toolCall(11, 'r2', 'read', { file_path: '/repo/.agents/skills/local-skill/SKILL.md' }),
    toolCall(12, 'r3', 'read', { file_path: '/Users/x/node_modules/dsh-pstack/dist/skills/vendored/deslop/SKILL.md' }),
    toolCall(13, 'pb1', 'read', { file_path: '/Users/x/dsh-pstack/dist/pstack/skills/poteto-mode/playbooks/prototype.md' }),
    toolCall(14, 'pb2', 'read', { file_path: '/p/poteto-mode/playbooks/feature.md' }),
    toolCall(15, 'pb3', 'read', { file_path: '/p/poteto-mode/playbooks/prototype.md' }),
  ];
  const insight = analyzeSession(header, events, { generatedAt: 100 });
  assert.equal(insight.counts.userMessages, 0);
  assert.equal(insight.counts.toolCalls, 9);
  assert.equal(insight.title, 'root-skills');
  assert.deepEqual(insight.skills, [
    { name: 'poteto-mode', pstack: true, via: ['mode'], count: 1, firstAt: 1 },
    { name: 'archify', pstack: false, via: ['invocation', 'skill-tool'], count: 2, firstAt: 2 },
    { name: 'setup-pstack', pstack: true, via: ['invocation'], count: 1, firstAt: 3 },
    { name: 'custom-skill', pstack: true, via: ['skill-tool'], count: 1, firstAt: 7 },
    { name: 'unslop', pstack: true, via: ['skill-tool'], count: 1, firstAt: 9 },
    { name: 'principle-prove-it-works', pstack: true, via: ['file-read'], count: 1, firstAt: 10 },
    { name: 'local-skill', pstack: false, via: ['file-read'], count: 1, firstAt: 11 },
    { name: 'deslop', pstack: true, via: ['file-read'], count: 1, firstAt: 12 },
  ]);
  assert.deepEqual(insight.pstack, { modeActive: true, tools: [] });
  assert.deepEqual(insight.playbooks, [
    { name: 'prototype', count: 2 },
    { name: 'feature', count: 1 },
  ]);
  const byCall = new Map(insight.timeline.filter((item) => item.kind === 'tool').map((item) => [item.callId, item]));
  assert.equal(byCall.get('sk1').skill, 'archify');
  assert.equal(byCall.get('sk2').skill, 'custom-skill');
  assert.equal(byCall.get('sk3').skill, 'unslop');
  assert.equal(byCall.get('r1').skill, 'principle-prove-it-works');
  assert.equal(byCall.get('r2').skill, 'local-skill');
  assert.equal(byCall.get('r3').skill, 'deslop');
  assert.equal(byCall.get('pb1').skill, undefined);
  assert.equal(byCall.get('pb1').pstack, false);
  assert.equal(byCall.get('sk1').pstack, false);
  assert.equal(byCall.get('sk2').pstack, false);
});

test('pstack classification and path helpers cover known names and loaded paths', () => {
  assert.equal(isPstackSkill('poteto-mode', ''), true);
  assert.equal(isPstackSkill('unslop', ''), true);
  assert.equal(isPstackSkill('archify', ''), false);
  assert.equal(isPstackSkill('archify', '/Users/x/dsh-pstack/dist/pstack/skills/archify/SKILL.md'), true);
  assert.equal(isPstackSkill('archify', '/opt/pstack/skills/archify/SKILL.md'), true);
  assert.equal(isPstackSkill('archify', 'C:\\dsh-pstack\\dist\\skills\\archify\\SKILL.md'), true);
  assert.equal(skillFromSkillPath('/a/skills/foo/SKILL.md'), 'foo');
  assert.equal(skillFromSkillPath('/a/skills/vendored/deslop/SKILL.md'), 'deslop');
  assert.equal(skillFromSkillPath('/a/skills/authored/docs-drift/SKILL.md'), 'docs-drift');
  assert.equal(skillFromSkillPath('/a/skills/foo/README.md'), undefined);
  assert.equal(skillFromSkillPath('/a/skills/foo/bar/SKILL.md'), undefined);
  assert.equal(playbookFromPath('/x/poteto-mode/playbooks/prototype.md'), 'prototype');
  assert.equal(playbookFromPath('poteto-mode/playbooks/feature.md'), 'feature');
  assert.equal(playbookFromPath('/x/poteto-mode/playbooks/feature.txt'), undefined);
  assert.equal(playbookFromPath('/x/other/playbooks/feature.md'), undefined);
  assert.deepEqual([...SKILL_VIA_ORDER], ['mode', 'invocation', 'skill-tool', 'file-read']);
});

test('shell read detection recognizes playbook reads through cat, sed and cd', () => {
  assert.deepEqual(
    readPathsFromShellCommand('cd "/Users/x/dsh-pstack/dist/pstack/skills/poteto-mode" && ls playbooks references && echo ---- && cat playbooks/feature.md'),
    ['/Users/x/dsh-pstack/dist/pstack/skills/poteto-mode/playbooks/feature.md'],
  );
  assert.deepEqual(
    readPathsFromShellCommand("sed -n '1,80p' '/x/poteto-mode/playbooks/prototype.md'"),
    ['/x/poteto-mode/playbooks/prototype.md'],
  );
  assert.deepEqual(readPathsFromShellCommand('cat playbooks/feature.md 2>/dev/null'), ['playbooks/feature.md']);
  assert.deepEqual(readPathsFromShellCommand('cat > playbooks/feature.md'), []);
  assert.deepEqual(readPathsFromShellCommand('cat "$PLAYBOOK"'), []);
  assert.deepEqual(readPathsFromShellCommand('printf playbooks/feature.md'), []);
});

test('bash commands that cat a playbook count as playbook reads', () => {
  const header = makeHeader({ id: 'root-bash-playbook', createdAt: 0, cwd: '/work/project' });
  const insight = analyzeSession(header, [
    toolCall(20, 'pb-bash', 'bash', {
      description: 'Read feature playbook',
      command: 'cd "/Users/x/dsh-pstack/dist/pstack/skills/poteto-mode" && ls playbooks && cat playbooks/feature.md',
    }, { turn: 1, step: 1 }),
  ], { generatedAt: 100 });
  assert.deepEqual(insight.playbooks, [{ name: 'feature', count: 1 }]);
});

test('running status, open turn duration, pending tools and error reasons', () => {
  const header = makeHeader({ id: 'root-running', createdAt: 1000, cwd: '/work/project' });

  const open = analyzeSession(header, [
    T('turn/start', 2000, { turn: 1 }),
    toolCall(2100, 'c1', 'bash', { command: 'sleep 100' }, { turn: 1, step: 1 }),
  ], { generatedAt: 5000 });
  assert.equal(open.status, 'running');
  assert.equal(open.durationMs, 3000);
  assert.equal(open.counts.turns, 1);
  assert.equal(open.counts.toolCalls, 1);
  assert.equal(open.lastEventAt, 2100);
  assert.deepEqual(open.timeline[0], { kind: 'turn', at: 2000, turn: 1, status: 'running' });
  assert.equal(open.timeline[1].status, 'running');

  const pendingHeader = makeHeader({ id: 'root-pending' });
  const pending = analyzeSession(pendingHeader, [
    toolCall(1000, 'c1', 'read', { file_path: '/repo/README.md' }),
  ], { generatedAt: 2000 });
  assert.equal(pending.status, 'running');
  assert.equal(pending.durationMs, 0);
  assert.equal(pending.counts.turns, 0);
  assert.equal(pending.timeline[0].status, 'running');

  const resolved = analyzeSession(pendingHeader, [
    toolCall(1000, 'c1', 'read', { file_path: '/repo/README.md' }),
    toolResult(1500, 'c1', 'file body'),
  ], { generatedAt: 2000 });
  assert.equal(resolved.status, 'ended');
  assert.equal(resolved.durationMs, 0);
  assert.equal(resolved.timeline[0].status, 'ok');
  assert.equal(resolved.timeline[0].durationMs, 500);
  assert.equal(resolved.timeline[0].output, 'file body');

  // A closed turn wins over a pending tool call: status is running only while
  // a turn is open when the session has turn events.
  const closedWithPending = analyzeSession(pendingHeader, [
    T('turn/start', 900, { turn: 1 }),
    toolCall(1000, 'c1', 'read', { file_path: '/repo/README.md' }),
    T('turn/end', 1100, { turn: 1, reason: { kind: 'completed' } }),
  ], { generatedAt: 2000 });
  assert.equal(closedWithPending.status, 'ended');
  assert.equal(closedWithPending.durationMs, 200);
  assert.equal(closedWithPending.timeline.find((item) => item.kind === 'tool').status, 'running');

  const failed = analyzeSession(header, [
    T('turn/start', 100, { turn: 1 }),
    T('turn/end', 300, { turn: 1, reason: { kind: 'error', error: { message: 'SECRET-ERR', code: 'X' } } }),
  ], { generatedAt: 1000 });
  assert.equal(failed.status, 'ended');
  assert.equal(failed.durationMs, 200);
  assert.deepEqual(failed.timeline[0], {
    kind: 'turn',
    at: 100,
    turn: 1,
    status: 'ended',
    endedAt: 300,
    reason: 'error',
  });
  assert.equal(JSON.stringify(failed).includes('SECRET-ERR'), false);

  // A turn/end without a matching start is ignored.
  const orphan = analyzeSession(header, [T('turn/end', 300, { turn: 9, reason: { kind: 'completed' } })], { generatedAt: 500 });
  assert.equal(orphan.status, 'ended');
  assert.equal(orphan.durationMs, 0);
  assert.deepEqual(orphan.timeline, []);
});

test('clips dialog and tool text at fixed character boundaries', () => {
  const header = makeHeader({ id: 'root-clip', createdAt: 0 });
  const events = [
    T('turn/start', 10, { turn: 1 }),
    userMessage(20, 'u'.repeat(1300)),
    T('assistant/message', 30, {
      turn: 1,
      step: 1,
      message: {
        role: 'assistant',
        content: [
          { type: 'reasoning', text: 'r'.repeat(3000) },
          { type: 'text', text: 'a'.repeat(1250) },
        ],
      },
    }),
    T('assistant/message', 40, {
      turn: 1,
      step: 2,
      message: { role: 'assistant', content: [{ type: 'reasoning', text: 'only reasoning' }] },
    }),
    T('assistant/message', 50, {
      turn: 1,
      step: 3,
      message: { role: 'assistant', content: [{ type: 'text', text: 'b'.repeat(1200) }] },
    }),
    toolCall(60, 'c1', 'bash', { command: 'x'.repeat(5000) }, { turn: 1, step: 1 }),
    toolResult(70, 'c1', 'r'.repeat(5000)),
    toolCall(80, 'c2', 'read', { file_path: '/p/README.md' }, { turn: 1, step: 2 }),
    T('turn/end', 90, { turn: 1, reason: { kind: 'completed' } }),
  ];
  const insight = analyzeSession(header, events, { generatedAt: 1000 });

  assert.equal(insight.counts.assistantMessages, 3);
  assert.equal(insight.counts.userMessages, 1);
  const user = insight.timeline.find((item) => item.kind === 'user');
  assert.equal(user.text.length, 1200);
  assert.equal(user.clipped, true);
  const assistants = insight.timeline.filter((item) => item.kind === 'assistant');
  assert.equal(assistants.length, 2);
  assert.equal(assistants[0].text.length, 1200);
  assert.equal(assistants[0].clipped, true);
  assert.equal(assistants[1].text.length, 1200);
  assert.equal(assistants[1].clipped, false);
  assert.equal(assistants[0].deliveryText, undefined);
  assert.equal(assistants[1].deliveryText, 'b'.repeat(1200));
  assert.equal(assistants[1].deliveryClipped, false);
  assert.equal(insight.timeline.some((item) => item.kind === 'assistant' && item.text === 'only reasoning'), false);

  const bashItem = insight.timeline.find((item) => item.callId === 'c1');
  assert.equal(bashItem.input.length, 1600);
  assert.equal(bashItem.input.startsWith('{"command":"xxxx'), true);
  assert.equal(bashItem.output.length, 1600);
  assert.equal(bashItem.summary.length, 180);
  assert.equal(bashItem.summary, 'x'.repeat(180));
  assert.equal(bashItem.durationMs, 10);
  const readItem = insight.timeline.find((item) => item.callId === 'c2');
  assert.equal(readItem.summary, '/p/README.md');

  assert.deepEqual(clipText('abc', 3), { text: 'abc', clipped: false });
  assert.deepEqual(clipText('abcd', 3), { text: 'abc', clipped: true });
  assert.deepEqual(clipText('', 3), { text: '', clipped: false });
  assert.equal(INSIGHT_LIMITS.userText, 1200);
  assert.equal(INSIGHT_LIMITS.deliveryText, 24000);
  assert.equal(INSIGHT_LIMITS.toolInput, 1600);
  assert.equal(INSIGHT_LIMITS.toolOutput, 1600);
  assert.equal(INSIGHT_LIMITS.summary, 180);

  const json = JSON.stringify(insight);
  assert.equal(json.includes('r'.repeat(3000)), false);
  assert.equal(json.includes('r'.repeat(1601)), false);
  assert.equal(json.includes('x'.repeat(1601)), false);
});

test('test-runner output keeps every listed test name within the extended output budget', () => {
  const header = makeHeader({ id: 'root-tests', createdAt: 1000, cwd: '/work/project' });
  const lines = Array.from({ length: 67 }, (_, i) => `ok ${i + 1} - test ${i + 1} checks detailed report behavior case ${'x'.repeat(20)}`).join('\n') + '\n1..67\n# tests 67\n# pass 67\n# fail 0';
  const events = [
    T('turn/start', 1100, { turn: 1 }),
    toolCall(1100, 'c1', 'bash', { description: 'Run full tests', command: 'node --test test.mjs' }, { turn: 1, step: 1 }),
    toolResult(1200, 'c1', lines),
    T('turn/end', 1300, { turn: 1, reason: { kind: 'completed' } }),
  ];
  const insight = analyzeSession(header, events, { generatedAt: 2000 });
  const item = insight.timeline.find((entry) => entry.callId === 'c1');
  assert.ok(item.output.length > 1600);
  assert.ok(item.output.length <= INSIGHT_LIMITS.testOutput);
  assert.ok(item.output.includes('ok 67 - test 67 checks'));
  assert.equal(item.output.includes('"subitems"'), false);
});

test('tool summaries follow the documented per-tool rules', () => {
  assert.equal(summarizeToolCall('pstack_subagent', JSON.stringify({ description: 'D', name: 'n', prompt: 'p' })), 'D');
  assert.equal(summarizeToolCall('pstack_subagent', JSON.stringify({ name: 'only-name', prompt: 'p' })), 'only-name');
  assert.equal(summarizeToolCall('connector_subagent', JSON.stringify({ agent: 'claude', description: 'Review trail', name: 'r' })), 'Review trail');
  assert.equal(summarizeToolCall('skill', JSON.stringify({ name: 'unslop' })), 'unslop');
  assert.equal(summarizeToolCall('read', JSON.stringify({ file_path: '/a/SKILL.md' })), '/a/SKILL.md');
  assert.equal(summarizeToolCall('edit', JSON.stringify({ file_path: '/a/file.js', old_string: 'x' })), '/a/file.js');
  assert.equal(summarizeToolCall('write', JSON.stringify({ file_path: '/a/out.md', content: 'x' })), '/a/out.md');
  assert.equal(summarizeToolCall('bash', JSON.stringify({ description: 'Run tests', command: 'npm test' })), 'Run tests');
  assert.equal(summarizeToolCall('bash', JSON.stringify({ command: 'echo one\necho two' })), 'echo one');
  assert.equal(summarizeToolCall('bash', JSON.stringify({ command: 'echo   a\n b' })), 'echo a');
  assert.equal(summarizeToolCall('web_search', JSON.stringify({ queries: ['alpha', 'beta'] })), 'alpha, beta');
  assert.equal(summarizeToolCall('web_fetch', JSON.stringify({ url: 'https://example.com/x' })), 'https://example.com/x');
  assert.equal(summarizeToolCall('grep', JSON.stringify({ pattern: 'foo', path: '/repo/src' })), '/repo/src');
  assert.equal(summarizeToolCall('some_tool', JSON.stringify({ description: 'd'.repeat(300) })), 'd'.repeat(180));
  assert.equal(summarizeToolCall('some_tool', 'not json'), 'not json');
  assert.equal(summarizeToolCall('some_tool', undefined), 'some_tool');
  assert.equal(summarizeToolCall('some_tool', JSON.stringify({ query: '  spaced   query  ' })), 'spaced query');
});

test('titles, catalog names, parent fields and latest todos', () => {
  const header = makeHeader({
    id: 'child-1',
    parentSession: 'session-root',
    createdAt: 100,
    cwd: '/work/project',
    delegationDepth: 1,
    agentPreset: 'poteto-agent',
  });
  const events = [
    userMessage(110, 'first user text'),
    T('session/title', 120, { title: 'Title from event' }),
    T('session/title', 130, { title: 'Latest title' }),
  ];
  const titled = analyzeSession(header, events, { generatedAt: 500 });
  assert.equal(titled.title, 'Latest title');
  assert.equal(titled.parentSession, 'session-root');
  assert.equal(titled.rootSessionId, 'child-1');
  assert.equal(titled.agentPreset, 'poteto-agent');
  assert.equal(titled.delegationDepth, 1);
  assert.equal('name' in titled, false);
  assert.equal('label' in titled, false);

  const fromCatalog = analyzeSession(header, events, {
    generatedAt: 500,
    rootSessionId: 'session-root',
    catalogEntry: { name: 'kid', label: 'My label' },
  });
  assert.equal(fromCatalog.title, 'My label');
  assert.equal(fromCatalog.name, 'kid');
  assert.equal(fromCatalog.label, 'My label');
  assert.equal(fromCatalog.rootSessionId, 'session-root');
  assert.equal(fromCatalog.parentSession, 'session-root');

  const nameOnly = analyzeSession(header, events, { generatedAt: 500, catalogEntry: { name: 'kid' } });
  assert.equal(nameOnly.title, 'kid');
  assert.equal(nameOnly.name, 'kid');
  assert.equal('label' in nameOnly, false);

  const preview = analyzeSession(makeHeader({ id: 'preview-only' }), [userMessage(10, '  hello\n world  ')], { generatedAt: 50 });
  assert.equal(preview.title, 'hello world');
  const untitled = analyzeSession(makeHeader({ id: 'untitled' }), [], { generatedAt: 50 });
  assert.equal(untitled.title, 'untitled');

  const todos = analyzeSession(makeHeader({ id: 'todos' }), [
    T('todo/write', 1, {
      todos: [
        { content: 'done', status: 'completed' },
        { content: 'doing', status: 'in_progress' },
        { content: 'todo', status: 'pending' },
        { content: 'weird', status: 'blocked' },
        { content: 123, status: 'pending' },
        null,
      ],
    }),
  ], { generatedAt: 50 });
  assert.deepEqual(todos.todos, [
    { content: 'done', status: 'completed' },
    { content: 'doing', status: 'in_progress' },
    { content: 'todo', status: 'pending' },
    { content: 'weird', status: 'pending' },
  ]);
  const cleared = analyzeSession(makeHeader({ id: 'todos' }), [
    T('todo/write', 1, { todos: [{ content: 'a', status: 'pending' }] }),
    T('todo/write', 2, { todos: [] }),
  ], { generatedAt: 50 });
  assert.deepEqual(cleared.todos, []);
});

test('extractCatalog maps child ids to compact entries', () => {
  const catalog = extractCatalog([
    T('subagent/catalog', 1, { version: 3, childId: 'c1', childCreatedAt: 100, mode: 'continuable', label: 'Label one', name: 'one' }),
    T('subagent/catalog', 2, { version: 3, childId: 'c2', mode: 'one-shot' }),
    T('subagent/catalog', 3, { childId: '' }),
    T('other', 4, { childId: 'c3' }),
  ]);
  assert.equal(catalog.size, 2);
  assert.deepEqual(catalog.get('c1'), { name: 'one', label: 'Label one', mode: 'continuable', childCreatedAt: 100 });
  assert.deepEqual(catalog.get('c2'), { mode: 'one-shot' });
});
