import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { PstackObserver, buildRunSummary, parseSessionText } from '../lib/observer.js';
import {
  cleanupRoot,
  ev,
  frame,
  makeCountingDecoder,
  makeHeader,
  makeTempSessionsRoot,
  sessionBytes,
  skillSystemMessage,
  toolCall,
  toolResult,
  writeFixture,
  writeSession,
} from './helpers.mjs';

async function fixtureObserver(options = {}) {
  const base = await makeTempSessionsRoot();
  const fixture = { ...base, ...(await writeFixture(base.sessionsRoot)) };
  const observer = new PstackObserver({ sessionsRoot: fixture.sessionsRoot, now: () => 10000, ...options });
  return { fixture, observer };
}

test('indexes pstack roots across projects with aggregation and agent detail', async () => {
  const { fixture, observer } = await fixtureObserver();
  try {
    const overview = await observer.overview({ refresh: true });
    assert.equal(overview.generatedAt, 10000);
    assert.deepEqual(overview.index, { files: 10, indexed: 9, errors: 1 });
    assert.deepEqual(overview.totals, { runs: 4, projects: 3, running: 1, toolCalls: 9, subagents: 3, skills: 4 });

    assert.deepEqual(overview.projects, [
      { path: '/work/gamma', name: 'gamma', runs: 1, lastEventAt: 4200 },
      { path: '/work/alpha', name: 'alpha', runs: 2, lastEventAt: 2600 },
      { path: '/work/beta', name: 'beta', runs: 1, lastEventAt: 2200 },
    ]);
    assert.deepEqual(overview.sessions.map((run) => run.id), [
      'session-root-d',
      'session-root-e',
      'session-root-b',
      'session-root-a',
    ]);

    const runA = overview.sessions.find((run) => run.id === 'session-root-a');
    assert.equal(runA.title, 'Alpha root title');
    assert.deepEqual(runA.project, { path: '/work/alpha', name: 'alpha' });
    assert.equal(runA.cwd, '/work/alpha');
    assert.equal(runA.agentPreset, 'standard');
    assert.equal(runA.createdAt, 1000);
    assert.equal(runA.lastEventAt, 1800);
    assert.equal(runA.status, 'running');
    assert.deepEqual(runA.pstack, { modeActive: true, tools: ['pstack_roles', 'pstack_subagent'] });
    assert.deepEqual(runA.stats, {
      turns: 3,
      toolCalls: 7,
      toolErrors: 1,
      assistantMessages: 0,
      userMessages: 0,
      skills: 3,
      subagents: 3,
    });
    assert.equal(runA.durationMs, 350);
    assert.deepEqual(runA.tools, [
      { name: 'bash', count: 2, errors: 0 },
      { name: 'read', count: 2, errors: 0 },
      { name: 'pstack_roles', count: 1, errors: 1 },
      { name: 'pstack_subagent', count: 1, errors: 0 },
      { name: 'skill', count: 1, errors: 0 },
    ]);
    assert.deepEqual(runA.skills, [
      { name: 'local', pstack: false, agents: 1, count: 1, via: ['file-read'] },
      { name: 'poteto-mode', pstack: true, agents: 1, count: 1, via: ['mode'] },
      { name: 'unslop', pstack: true, agents: 1, count: 1, via: ['skill-tool'] },
    ]);
    assert.deepEqual(runA.playbooks, [{ name: 'feature', count: 1 }]);
    assert.deepEqual(runA.agents, [
      { id: 'child-a2', name: 'kid-two', label: 'Second label', agentPreset: 'cordis', status: 'ended', toolCalls: 1 },
      { id: 'child-a1', name: 'kid-one', label: 'First kid', agentPreset: 'poteto-agent', status: 'running', toolCalls: 2 },
      { id: 'grand-a', name: 'grandkid', label: 'Grand child', agentPreset: 'general', status: 'running', toolCalls: 1 },
    ]);

    const runB = overview.sessions.find((run) => run.id === 'session-root-b');
    assert.equal(runB.title, 'Beta root');
    assert.equal(runB.status, 'ended');
    assert.deepEqual(runB.pstack, { modeActive: false, tools: ['pstack_catalog'] });
    assert.deepEqual(runB.stats, {
      turns: 1,
      toolCalls: 1,
      toolErrors: 0,
      assistantMessages: 0,
      userMessages: 0,
      skills: 0,
      subagents: 0,
    });
    assert.equal(runB.durationMs, 100);
    assert.deepEqual(runB.agents, []);

    const runD = overview.sessions.find((run) => run.id === 'session-root-d');
    assert.equal(runD.title, 'Gamma root');
    assert.deepEqual(runD.pstack, { modeActive: false, tools: [] });
    assert.deepEqual(runD.skills, [
      { name: 'tdd', pstack: true, agents: 1, count: 1, via: ['file-read'] },
    ]);

    const runE = overview.sessions.find((run) => run.id === 'session-root-e');
    assert.equal(runE.title, 'Alpha second');
    assert.deepEqual(runE.pstack, { modeActive: true, tools: [] });
    assert.equal(runE.project.path, '/work/alpha');

    const rootA = await observer.session('session-root-a');
    assert.equal(rootA.id, 'session-root-a');
    assert.equal(rootA.title, 'Alpha root title');
    assert.equal(rootA.status, 'running');
    assert.deepEqual(rootA.counts, { turns: 1, toolCalls: 3, toolErrors: 1, assistantMessages: 0, userMessages: 0 });
    assert.equal(rootA.durationMs, 200);
    assert.deepEqual(rootA.subagents, runA.agents);
    assert.deepEqual(rootA.playbooks, [{ name: 'feature', count: 1 }]);
    assert.deepEqual(rootA.pstack, { modeActive: true, tools: ['pstack_roles', 'pstack_subagent'] });
    assert.equal(rootA.timeline.length, 4);

    const childA1 = await observer.session('child-a1');
    assert.equal(childA1.title, 'First kid');
    assert.equal(childA1.name, 'kid-one');
    assert.equal(childA1.label, 'First kid');
    assert.equal(childA1.parentSession, 'session-root-a');
    assert.equal(childA1.rootSessionId, 'session-root-a');
    assert.equal(childA1.agentPreset, 'poteto-agent');
    assert.equal(childA1.status, 'running');
    assert.deepEqual(childA1.subagents, []);
    assert.equal(childA1.durationMs, 100);
    assert.equal(childA1.counts.toolCalls, 2);
    assert.deepEqual(childA1.skills.map((skill) => [skill.name, skill.pstack, skill.via]), [
      ['unslop', true, ['skill-tool']],
    ]);

    const grand = await observer.session('grand-a');
    assert.equal(grand.title, 'Grand child');
    assert.equal(grand.name, 'grandkid');
    assert.equal(grand.label, 'Grand child');
    assert.equal(grand.rootSessionId, 'session-root-a');
    assert.equal(grand.parentSession, 'child-a1');
    assert.equal(grand.status, 'running');
    assert.equal(grand.delegationDepth, 2);
    assert.equal(grand.agentPreset, 'general');
    assert.equal(grand.counts.toolCalls, 1);
    assert.equal(grand.durationMs, 0);

    const childA2 = await observer.session('child-a2');
    assert.equal(childA2.title, 'Second label');
    assert.equal(childA2.name, 'kid-two');
    assert.equal(childA2.status, 'ended');
    assert.equal(childA2.rootSessionId, 'session-root-a');
    assert.deepEqual(childA2.skills, [
      { name: 'local', pstack: false, via: ['file-read'], count: 1, firstAt: 1410 },
    ]);

    // Negative tree and unknown ids are absent from detail.
    assert.equal(await observer.session('session-root-c'), null);
    assert.equal(await observer.session('child-c1'), null);
    assert.equal(await observer.session('no-such-session'), null);
    assert.equal(await observer.session('../../etc/passwd'), null);
    assert.equal(await observer.session('session-root-a/../../x'), null);
    assert.equal(await observer.session(''), null);
    assert.equal(await observer.session('   '), null);
    assert.equal(await observer.session(null), null);

    assert.equal(observer.errors.length, 1);
    assert.match(observer.errors[0].file, /ws-a\/broken/);
  } finally {
    await cleanupRoot(fixture);
  }
});

test('cold scan caches unchanged files and only decodes changed ones', async () => {
  const counted = makeCountingDecoder();
  const { fixture, observer } = await fixtureObserver({ decoder: counted.decoder });
  try {
    await observer.overview({ refresh: true });
    // Nine valid files were decoded; the corrupt file failed frame scanning.
    assert.equal(counted.stats.calls, 9);
    const coldCalls = counted.stats.calls;
    const coldFrames = counted.stats.frames;

    await observer.overview({ refresh: true });
    assert.equal(counted.stats.calls, coldCalls);
    await observer.overview();
    assert.equal(counted.stats.calls, coldCalls);

    // Modify one root: a normal overview stays on the cached index.
    const changedEvents = [
      ...fixture.rootBEvents,
      toolCall(2210, 'b2', 'pstack_roles', {}),
      toolResult(2220, 'b2', 'roles'),
    ];
    await writeSession(fixture.sessionsRoot, 'ws-b', 'session-root-b', fixture.rootBHeader, changedEvents);
    const stale = await observer.overview();
    assert.equal(stale.sessions.find((run) => run.id === 'session-root-b').stats.toolCalls, 1);
    assert.equal(counted.stats.calls, coldCalls);

    // A forced refresh decodes exactly the one changed file.
    const refreshed = await observer.overview({ refresh: true });
    assert.equal(counted.stats.calls, coldCalls + 1);
    assert.equal(counted.stats.calls > coldCalls, true);
    assert.equal(counted.stats.frames > coldFrames, true);
    const runB = refreshed.sessions.find((run) => run.id === 'session-root-b');
    assert.equal(runB.stats.toolCalls, 2);
    assert.deepEqual(runB.tools, [
      { name: 'pstack_catalog', count: 1, errors: 0 },
      { name: 'pstack_roles', count: 1, errors: 0 },
    ]);
    assert.deepEqual(runB.pstack.tools, ['pstack_catalog', 'pstack_roles']);
    assert.equal((await observer.session('session-root-b')).counts.toolCalls, 2);

    // Another warm refresh decodes nothing.
    await observer.overview({ refresh: true });
    assert.equal(counted.stats.calls, coldCalls + 1);

    // Deleting a file drops it from the index without decoding anything.
    await rm(fixture.rootB);
    const afterDelete = await observer.overview({ refresh: true });
    assert.equal(counted.stats.calls, coldCalls + 1);
    assert.equal(afterDelete.totals.runs, 3);
    assert.equal(afterDelete.index.files, 9);
    assert.equal(afterDelete.index.indexed, 8);
    assert.equal(afterDelete.index.errors, 1);
    assert.equal(await observer.session('session-root-b'), null);
  } finally {
    await cleanupRoot(fixture);
  }
});

test('concurrent refreshes share one inflight run', async () => {
  const counted = makeCountingDecoder();
  const fixture = await makeTempSessionsRoot();
  await writeFixture(fixture.sessionsRoot);
  try {
    const observer = new PstackObserver({ sessionsRoot: fixture.sessionsRoot, decoder: counted.decoder, now: () => 10000 });
    const first = observer.refresh();
    const second = observer.refresh();
    assert.equal(first, second);
    await first;
    assert.equal(counted.stats.calls, 9);
    assert.equal((await observer.overview()).totals.runs, 4);

    // Forced overview calls arriving together also share one stat/decode run.
    const before = counted.stats.calls;
    const results = await Promise.all([
      observer.overview({ refresh: true }),
      observer.overview({ refresh: true }),
      observer.overview({ refresh: true }),
    ]);
    assert.equal(counted.stats.calls, before);
    for (const result of results) assert.equal(result.totals.runs, 4);
  } finally {
    await cleanupRoot(fixture);
  }
});

test('a root becoming pstack reanalyzes unchanged children, and losing it drops them', async () => {
  const counted = makeCountingDecoder();
  const fixture = await makeTempSessionsRoot();
  try {
    const rootHeader = makeHeader({ id: 'root-x', createdAt: 0, cwd: '/work/x' });
    const plainEvents = [
      ev('turn/start', 10, { turn: 1 }),
      toolCall(20, 'c1', 'bash', { command: 'echo x' }, { turn: 1, step: 1 }),
      toolResult(30, 'c1', 'x'),
      ev('turn/end', 40, { turn: 1, reason: { kind: 'completed' } }),
    ];
    const rootPath = await writeSession(fixture.sessionsRoot, 'ws-x', 'root-x', rootHeader, plainEvents);
    const childHeader = makeHeader({
      id: 'child-x',
      createdAt: 50,
      cwd: '/work/x',
      parentSession: 'root-x',
      delegationDepth: 1,
      agentPreset: 'poteto-agent',
    });
    const childEvents = [toolCall(60, 'cc1', 'pstack_roles', {})];
    const childPath = await writeSession(fixture.sessionsRoot, 'ws-x', 'child-x', childHeader, childEvents);

    const observer = new PstackObserver({ sessionsRoot: fixture.sessionsRoot, decoder: counted.decoder, now: () => 100 });
    let overview = await observer.overview({ refresh: true });
    assert.equal(overview.totals.runs, 0);
    assert.equal(counted.stats.calls, 2);
    assert.equal(await observer.session('root-x'), null);
    assert.equal(await observer.session('child-x'), null);

    // Rewriting only the root into pstack mode must bring the unchanged child back.
    const pstackEvents = [skillSystemMessage(5, 'poteto-mode', '/x/dsh-pstack/dist/pstack/skills/poteto-mode'), ...plainEvents];
    await writeSession(fixture.sessionsRoot, 'ws-x', 'root-x', rootHeader, pstackEvents);
    overview = await observer.overview({ refresh: true });
    assert.equal(overview.totals.runs, 1);
    assert.equal(counted.stats.calls, 4); // changed root + reanalyzed unchanged child
    const run = overview.sessions[0];
    assert.equal(run.id, 'root-x');
    assert.equal(run.status, 'running'); // child's pending pstack_roles call
    assert.equal(run.stats.subagents, 1);
    assert.equal(run.stats.toolCalls, 2);
    const child = await observer.session('child-x');
    assert.equal(child.rootSessionId, 'root-x');
    assert.equal(child.status, 'running');
    assert.equal(child.pstack.tools[0], 'pstack_roles');

    // Rewriting the root back to non-pstack drops both without decoding the child.
    await writeSession(fixture.sessionsRoot, 'ws-x', 'root-x', rootHeader, plainEvents);
    overview = await observer.overview({ refresh: true });
    assert.equal(counted.stats.calls, 5);
    assert.equal(overview.totals.runs, 0);
    assert.equal(await observer.session('root-x'), null);
    assert.equal(await observer.session('child-x'), null);
    // Keep references so both fixture paths are known to the test.
    assert.match(rootPath, /session\.v4\.jsonl\.zstd$/);
    assert.match(childPath, /session\.v4\.jsonl\.zstd$/);
  } finally {
    await cleanupRoot(fixture);
  }
});

test('a torn final frame leaves earlier frames usable in the index', async () => {
  const fixture = await makeTempSessionsRoot();
  try {
    const header = makeHeader({ id: 'root-torn', createdAt: 0, cwd: '/work/t' });
    const events = [
      skillSystemMessage(5, 'poteto-mode', '/x/dsh-pstack/dist/pstack/skills/poteto-mode'),
      toolCall(20, 'c1', 'pstack_roles', {}),
    ];
    const next = frame(`${JSON.stringify(toolCall(30, 'c2', 'pstack_models', {}))}\n`);
    const torn = next.subarray(0, next.length - 4);
    await writeSession(fixture.sessionsRoot, 'ws-t', 'torn', header, events, { torn });
    const observer = new PstackObserver({ sessionsRoot: fixture.sessionsRoot, now: () => 1000 });
    const overview = await observer.overview({ refresh: true });
    assert.equal(overview.index.indexed, 1);
    assert.equal(overview.index.errors, 0);
    assert.equal(overview.totals.runs, 1);
    const detail = await observer.session('root-torn');
    assert.equal(detail.counts.toolCalls, 1);
  } finally {
    await cleanupRoot(fixture);
  }
});

test('scan ignores symlinks that could escape the sessions root', async () => {
  const fixture = await makeTempSessionsRoot();
  try {
    const outside = await mkdtemp(path.join(tmpdir(), 'pstack-observer-outside-'));
    const outsideFixture = { sessionsRoot: path.join(outside, 'sessions') };
    await writeSession(outsideFixture.sessionsRoot, 'ws-out', 'root-out', makeHeader({
      id: 'root-out',
      cwd: '/work/out',
      createdAt: 0,
    }), [skillSystemMessage(5, 'poteto-mode', '/x/dsh-pstack/dist/pstack/skills/poteto-mode')]);
    await mkdir(path.join(fixture.sessionsRoot, 'ws-a'), { recursive: true });
    await mkdir(path.join(fixture.sessionsRoot, 'ws-a', 'real-empty'), { recursive: true });
    await symlink(path.join(outsideFixture.sessionsRoot, 'ws-out'), path.join(fixture.sessionsRoot, 'ws-a', 'linked-ws'));
    await symlink(
      path.join(outsideFixture.sessionsRoot, 'ws-out', 'root-out'),
      path.join(fixture.sessionsRoot, 'ws-a', 'real-empty', 'linked-session'),
    );
    await symlink(
      path.join(outsideFixture.sessionsRoot, 'ws-out', 'root-out', 'session.v4.jsonl.zstd'),
      path.join(fixture.sessionsRoot, 'ws-a', 'real-empty', 'session.v4.jsonl.zstd'),
    );
    const observer = new PstackObserver({ sessionsRoot: fixture.sessionsRoot, now: () => 1000 });
    const overview = await observer.overview({ refresh: true });
    assert.equal(overview.index.files, 0);
    assert.equal(overview.totals.runs, 0);
    assert.equal(await observer.session('root-out'), null);
    // The outside file itself is untouched and valid.
    await rm(outside, { recursive: true, force: true });
  } finally {
    await cleanupRoot(fixture);
  }
});

test('parseSessionText validates the header and skips malformed rows', () => {
  const parsed = parseSessionText('{"type":"session","version":4,"id":"s1"}\n{"type":"x","time":1}\nnot json\n\n{"type":"y","time":2}\n');
  assert.equal(parsed.header.id, 's1');
  assert.deepEqual(parsed.events.map((event) => event.type), ['x', 'y']);
  assert.throws(() => parseSessionText(''), /missing session header/);
  assert.throws(() => parseSessionText('not json\n'), /invalid session header/);
  assert.throws(() => parseSessionText('{"type":"event","id":"x"}\n'), /invalid session header/);
  assert.throws(() => parseSessionText('{"type":"session"}\n'), /invalid session header/);
});

test('buildRunSummary aggregates tools, skills, playbooks and durations', () => {
  const root = {
    id: 'r',
    title: 'Root',
    cwd: '/work/proj',
    agentPreset: 'standard',
    createdAt: 10,
    lastEventAt: 20,
    status: 'ended',
    pstack: { modeActive: true, tools: ['pstack_roles'] },
    counts: { turns: 1, toolCalls: 2, toolErrors: 1, assistantMessages: 1, userMessages: 1 },
    durationMs: 100,
    tools: [{ name: 'bash', count: 2, errors: 1 }],
    skills: [{ name: 'poteto-mode', pstack: true, via: ['mode'], count: 1, firstAt: 1 }],
    playbooks: [{ name: 'feature', count: 1 }],
  };
  const child = {
    id: 'c',
    title: 'Child',
    cwd: '/work/proj',
    agentPreset: 'poteto-agent',
    createdAt: 30,
    lastEventAt: 50,
    status: 'running',
    pstack: { modeActive: false, tools: ['pstack_subagent'] },
    counts: { turns: 1, toolCalls: 1, toolErrors: 0, assistantMessages: 2, userMessages: 3 },
    durationMs: 50,
    tools: [{ name: 'bash', count: 1, errors: 0 }, { name: 'skill', count: 1, errors: 0 }],
    skills: [
      { name: 'poteto-mode', pstack: true, via: ['skill-tool'], count: 2, firstAt: 5 },
      { name: 'unslop', pstack: true, via: ['file-read'], count: 1, firstAt: 6 },
    ],
    playbooks: [{ name: 'feature', count: 2 }, { name: 'feature', count: 1 }],
  };
  const refs = [{ id: 'c', status: 'running', toolCalls: 1 }];
  const run = buildRunSummary(root, [root, child], refs);
  assert.equal(run.id, 'r');
  assert.equal(run.title, 'Root');
  assert.deepEqual(run.project, { path: '/work/proj', name: 'proj' });
  assert.equal(run.status, 'running');
  assert.equal(run.lastEventAt, 50);
  assert.equal(run.durationMs, 150);
  assert.deepEqual(run.pstack, { modeActive: true, tools: ['pstack_roles', 'pstack_subagent'] });
  assert.deepEqual(run.stats, {
    turns: 2,
    toolCalls: 3,
    toolErrors: 1,
    assistantMessages: 3,
    userMessages: 4,
    skills: 2,
    subagents: 1,
  });
  assert.deepEqual(run.tools, [
    { name: 'bash', count: 3, errors: 1 },
    { name: 'skill', count: 1, errors: 0 },
  ]);
  assert.deepEqual(run.skills, [
    { name: 'poteto-mode', pstack: true, agents: 2, count: 3, via: ['mode', 'skill-tool'] },
    { name: 'unslop', pstack: true, agents: 1, count: 1, via: ['file-read'] },
  ]);
  assert.deepEqual(run.playbooks, [{ name: 'feature', count: 4 }]);
  assert.deepEqual(run.agents, refs);
});
