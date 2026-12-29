import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import {
  name,
  inject,
  apply,
  createHandlers,
  createPstackObserveTool,
  renderOverviewMarkdown,
  renderSessionMarkdown,
  normalizeLimit,
  PstackObserver,
  OVERVIEW_ROUTE,
  SESSION_ROUTE,
  GUIDE_ROUTE,
  OPEN_GUIDE_ROUTE,
  FLOW_TEMPLATES_ROUTE,
  FILE_ROUTE,
  ACCEPTANCE_REPORT_ROUTE,
  FLOW_TEMPLATES,
  GUIDE_SKINS,
  GUIDE_SKIN_THEMES,
  browserGuideHtml,
  createGuideBrowser,
  guideLaunchCommand,
  guideSkinTheme,
  openInDefaultBrowser,
} from '../index.js';
import {
  cleanupRoot,
  ev,
  makeCountingDecoder,
  makeHeader,
  makeTempSessionsRoot,
  skillSystemMessage,
  toolCall,
  toolResult,
  userMessage,
  writeFixture,
  writeSession,
} from './helpers.mjs';

async function withFixture() {
  const base = await makeTempSessionsRoot();
  const fixture = { ...base, ...(await writeFixture(base.sessionsRoot)) };
  const observer = new PstackObserver({ sessionsRoot: fixture.sessionsRoot, now: () => 10000 });
  return { fixture, observer };
}

async function jsonBody(response) {
  return JSON.parse(await response.text());
}

test('plugin metadata and apply register seven routes and the tool', async () => {
  assert.equal(name, 'pstack-observer');
  assert.deepEqual(inject, ['connection', 'tools']);
  assert.equal(OVERVIEW_ROUTE, '/api/pstack-observer/overview');
  assert.equal(SESSION_ROUTE, '/api/pstack-observer/session');
  assert.equal(GUIDE_ROUTE, '/api/pstack-observer/guide');
  assert.equal(OPEN_GUIDE_ROUTE, '/api/pstack-observer/guide/open');
  assert.equal(FLOW_TEMPLATES_ROUTE, '/api/pstack-observer/flow-templates');
  assert.equal(FILE_ROUTE, '/api/pstack-observer/file');
  assert.equal(ACCEPTANCE_REPORT_ROUTE, '/api/pstack-observer/acceptance-report');

  const fixture = await makeTempSessionsRoot();
  await writeSession(fixture.sessionsRoot, 'ws-a', 'root-a', makeHeader({
    id: 'session-root-a',
    createdAt: 1000,
    cwd: '/work/alpha',
  }), [
    skillSystemMessage(1100, 'poteto-mode', '/x/dsh-pstack/dist/pstack/skills/poteto-mode'),
  ]);
  const previousHome = process.env.DSH_HOME;
  process.env.DSH_HOME = fixture.dir;
  try {
    const routes = [];
    const tools = [];
    const effects = [];
    const ctx = {
      effect(fn, label) {
        effects.push(label);
        return fn();
      },
      connection: {
        fetch: {
          register(config) {
            routes.push(config);
            return () => {};
          },
        },
      },
      tools: {
        register(tool) {
          tools.push(tool);
          return () => {};
        },
      },
    };
    apply(ctx);
    assert.equal(effects.length, 9);
    assert.equal(routes.length, 7);
    assert.equal(tools.length, 1);
    assert.equal(routes[0].path, OVERVIEW_ROUTE);
    assert.equal(routes[1].path, SESSION_ROUTE);
    assert.equal(routes[2].path, FILE_ROUTE);
    assert.equal(routes[3].path, GUIDE_ROUTE);
    assert.equal(routes[4].path, OPEN_GUIDE_ROUTE);
    assert.equal(routes[5].path, FLOW_TEMPLATES_ROUTE);
    assert.equal(routes[6].path, ACCEPTANCE_REPORT_ROUTE);
    for (const route of routes) {
      const post = route === routes[4] || route === routes[6];
      assert.deepEqual(route.methods, post ? ['POST'] : ['GET']);
      assert.equal(route.requestBody, 'buffered');
      assert.equal(typeof route.fetch, 'function');
    }
    assert.equal(tools[0].name, 'pstack_observe');
    assert.equal(typeof tools[0].execute, 'function');

    // The route created by apply reads the sessions root from $DSH_HOME at construction.
    const response = await routes[0].fetch(new Request('http://localhost/api/pstack-observer/overview'));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const body = await jsonBody(response);
    assert.equal(body.ok, true);
    assert.equal(body.value.totals.runs, 1);
    assert.equal(body.value.sessions[0].id, 'session-root-a');

    const templateResponse = await routes[5].fetch(new Request('http://localhost/api/pstack-observer/flow-templates'));
    assert.equal(templateResponse.status, 200);
    assert.equal(templateResponse.headers.get('cache-control'), 'no-store');
    const templateBody = await jsonBody(templateResponse);
    assert.equal(templateBody.ok, true);
    assert.equal(templateBody.value.templates.length, 24);
    assert.equal(templateBody.value.templates.reduce((total, template) => total + template.nodes.length, 0), 127);
    assert.equal(FLOW_TEMPLATES.filter((template) => template.kindLabel === '兜底技能').length, 1);
    assert.equal(FLOW_TEMPLATES.filter((template) => template.kindLabel === '独立技能').length, 1);

    // Optional LLM services are read lazily: this ctx has no get(), so the
    // route is still registered and answers a clean 503 instead of throwing.
    const reportResponse = await routes[6].fetch(new Request('http://localhost/api/pstack-observer/acceptance-report', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        input: {
          version: 1,
          sessionId: 'session-root-a',
          nodeId: 'acceptance',
          nodeTitle: '验收',
          templateId: 'feature',
          locale: 'zh-CN',
          verdict: { state: 'passed', label: '通过', sub: '' },
          counts: {},
          criteria: [],
          cases: [{ id: 'C-01', title: '用例一', status: 'passed', command: '', rawExcerpt: '' }],
        },
      }),
    }));
    assert.equal(reportResponse.status, 503);
    const reportBody = await jsonBody(reportResponse);
    assert.equal(reportBody.ok, false);
    assert.equal(reportBody.error.code, 'pstack-observer/llm-unavailable');
  } finally {
    if (previousHome === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = previousHome;
    await cleanupRoot(fixture);
  }
});

test('guide route serves the packaged self-contained HTML read-only', async () => {
  const handlers = createHandlers({});
  const response = await handlers.guide(new Request('http://localhost/api/pstack-observer/guide'));
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^text\/html; charset=utf-8/);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  const html = await response.text();
  assert.match(html, /^<!doctype html>/i);
  assert.match(html, /<title>[^<]*pstack 使用指南/);
  assert.ok(html.includes('data-theme="light"'));
  assert.ok(Buffer.byteLength(html, 'utf8') > 200000);
  // The guide is self-contained: no network stylesheet, script, or image is needed.
  assert.equal(/<(?:script|img|link)\b[^>]*\b(?:src|href)="https?:/i.test(html), false);
});

test('browser guide uses native launcher commands on macOS, Windows, and Linux', () => {
  const url = 'http://127.0.0.1:43210/guide/token?skin=jade';
  assert.deepEqual(guideLaunchCommand('darwin', url), { command: '/usr/bin/open', args: [url], verbatim: false });
  const windows = guideLaunchCommand('win32', url, { ComSpec: 'C:\\Windows\\System32\\cmd.exe', COMSPEC: '' });
  assert.equal(windows.command, 'C:\\Windows\\System32\\cmd.exe');
  assert.equal(windows.verbatim, true);
  assert.deepEqual(windows.args.slice(0, 3), ['/d', '/s', '/c']);
  assert.ok(windows.args[3].includes(`start "" "${url}"`));
  assert.deepEqual(guideLaunchCommand('linux', url), { command: 'xdg-open', args: [url], verbatim: false });
});

test('default-browser launcher detaches the child and reports non-zero exits', async () => {
  const url = 'http://127.0.0.1:43210/guide/token?skin=jade';
  const calls = [];
  class FakeChild extends EventEmitter {
    constructor() { super(); this.unrefd = false; }
    unref() { this.unrefd = true; }
  }
  const spawnOk = (command, args, options) => {
    const child = new FakeChild();
    calls.push({ command, args, options, child });
    queueMicrotask(() => child.emit('exit', 0, null));
    return child;
  };
  await openInDefaultBrowser(url, { platform: 'darwin', spawnImpl: spawnOk, timeoutMs: 100 });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].command, '/usr/bin/open');
  assert.deepEqual(calls[0].args, [url]);
  assert.equal(calls[0].options.detached, true);
  assert.equal(calls[0].options.stdio, 'ignore');
  assert.equal(calls[0].child.unrefd, true);
  const spawnFail = () => {
    const child = new FakeChild();
    queueMicrotask(() => child.emit('exit', 1, null));
    return child;
  };
  await assert.rejects(
    openInDefaultBrowser(url, { platform: 'win32', spawnImpl: spawnFail, timeoutMs: 100 }),
    /code 1/,
  );
});

test('browserGuideHtml applies only supported skins, each with its own theme', () => {
  const light = '<!doctype html><html lang="zh-CN" data-theme="light"><head></head></html>';
  assert.equal(
    browserGuideHtml(light, 'jade'),
    '<!doctype html><html lang="zh-CN" data-theme="dark" data-skin="jade"><head></head></html>',
  );
  assert.equal(
    browserGuideHtml(light, 'dusk'),
    '<!doctype html><html lang="zh-CN" data-theme="dark" data-skin="dusk"><head></head></html>',
  );
  assert.equal(
    browserGuideHtml(light, 'daylight'),
    '<!doctype html><html lang="zh-CN" data-theme="light" data-skin="daylight"><head></head></html>',
  );
  assert.deepEqual([...GUIDE_SKINS], ['blueprint', 'jade', 'dusk', 'daylight']);
  assert.deepEqual({ ...GUIDE_SKIN_THEMES }, { blueprint: 'dark', jade: 'dark', dusk: 'dark', daylight: 'light' });
  assert.equal(guideSkinTheme('daylight'), 'light');
  assert.equal(guideSkinTheme('jade'), 'dark');
  assert.ok(browserGuideHtml(light, '"><script>').includes('data-skin="blueprint"'));
  assert.ok(browserGuideHtml(light, 'evil').includes('data-theme="dark"'));
  assert.equal(browserGuideHtml(light, 'evil').includes('data-embedded'), false);
});

test('packaged guide carries the daylight skin mapping and palette', async () => {
  const handlers = createHandlers({});
  const response = await handlers.guide(new Request('http://localhost/api/pstack-observer/guide'));
  const html = await response.text();
  assert.ok(html.includes(':root[data-skin="daylight"]'));
  assert.ok(html.includes('daylight: "light"'));
  for (const skin of ['blueprint', 'jade', 'dusk']) assert.ok(html.includes(`${skin}: "dark"`));
  // The standalone light theme stays the default until a skin asks for something else.
  assert.ok(html.includes('<html lang="zh-CN" data-theme="light">'));
});

test('open-guide route launches a token-protected loopback guide in the chosen skin', async () => {
  let launched = '';
  const browser = createGuideBrowser({
    platform: 'darwin',
    tokenFactory: () => 'test-token',
    launch: async (url) => { launched = url; },
  });
  try {
    const handlers = createHandlers({}, { guideBrowser: browser });
    const response = await handlers.openGuide(new Request('http://localhost/api/pstack-observer/guide/open', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ skin: 'dusk' }),
    }));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, value: { opened: true, skin: 'dusk' } });
    assert.match(launched, /^http:\/\/127\.0\.0\.1:\d+\/guide\/test-token\?skin=dusk$/);
    const page = await fetch(launched);
    assert.equal(page.status, 200);
    assert.match(page.headers.get('content-type'), /^text\/html; charset=utf-8/);
    assert.equal(page.headers.get('cache-control'), 'no-store');
    assert.equal(page.headers.get('x-content-type-options'), 'nosniff');
    const html = await page.text();
    assert.ok(html.includes('<html lang="zh-CN" data-theme="dark" data-skin="dusk">'));
    assert.equal(/<html\b[^>]*data-embedded/.test(html), false);
    assert.ok(html.includes('<title>pstack 使用指南'));
    assert.equal(html.includes('print-button'), false);
    const base = new URL(launched).origin;
    assert.equal((await fetch(`${base}/guide/wrong-token?skin=dusk`)).status, 404);
    assert.equal((await fetch(`${base}/?skin=dusk`)).status, 404);
    // The light skin is a first-class choice on the same loopback route.
    const daylight = await handlers.openGuide(new Request('http://localhost/api/pstack-observer/guide/open', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ skin: 'daylight' }),
    }));
    assert.equal(daylight.status, 200);
    assert.deepEqual(await daylight.json(), { ok: true, value: { opened: true, skin: 'daylight' } });
    assert.match(launched, /\?skin=daylight$/);
    const dayHtml = await (await fetch(launched)).text();
    assert.ok(dayHtml.includes('<html lang="zh-CN" data-theme="light" data-skin="daylight">'));
    assert.ok(dayHtml.includes(':root[data-skin="daylight"]'));
    // Unknown skins normalize to the default blueprint palette.
    const second = await handlers.openGuide(new Request('http://localhost/api/pstack-observer/guide/open', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ skin: '"><script>' }),
    }));
    assert.deepEqual(await second.json(), { ok: true, value: { opened: true, skin: 'blueprint' } });
    assert.match(launched, /\?skin=blueprint$/);
  } finally {
    await browser.close();
  }
});

test('open-guide route reports a browser launcher failure', async () => {
  const browser = createGuideBrowser({
    platform: 'darwin',
    tokenFactory: () => 'failure-token',
    launch: async () => { throw new Error('default browser unavailable'); },
  });
  try {
    const handlers = createHandlers({}, { guideBrowser: browser });
    const response = await handlers.openGuide(new Request('http://localhost/api/pstack-observer/guide/open', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ skin: 'jade' }),
    }));
    assert.equal(response.status, 503);
    const body = await response.json();
    assert.equal(body.ok, false);
    assert.equal(body.error.code, 'pstack-observer/guide-open-failed');
    assert.match(body.error.message, /default browser unavailable/);
  } finally {
    await browser.close();
  }
});

test('overview route returns the frozen shape and only re-stats with refresh=1', async () => {
  const counted = makeCountingDecoder();
  const base = await makeTempSessionsRoot();
  const fixture = { ...base, ...(await writeFixture(base.sessionsRoot)) };
  try {
    const observer = new PstackObserver({ sessionsRoot: fixture.sessionsRoot, decoder: counted.decoder, now: () => 10000 });
    const handlers = createHandlers(observer);
    const url = 'http://localhost/api/pstack-observer/overview';

    let response = await handlers.overview(new Request(url));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.match(response.headers.get('content-type'), /application\/json/);
    let body = await jsonBody(response);
    assert.deepEqual(Object.keys(body), ['ok', 'value']);
    assert.equal(body.ok, true);
    assert.equal(body.value.generatedAt, 10000);
    assert.deepEqual(body.value.index, { files: 10, indexed: 9, errors: 1 });
    assert.deepEqual(body.value.totals, { runs: 4, projects: 3, running: 1, toolCalls: 9, subagents: 3, skills: 4 });
    assert.equal(body.value.projects.length, 3);
    assert.equal(body.value.sessions.length, 4);
    assert.equal(counted.stats.calls, 9);

    // A second plain overview does not stat or decode again.
    response = await handlers.overview(new Request(url));
    body = await jsonBody(response);
    assert.equal(body.value.totals.runs, 4);
    assert.equal(counted.stats.calls, 9);

    // Rewrite one root, then check the refresh flag.
    const changedEvents = [
      ...fixture.rootBEvents,
      toolCall(2210, 'b2', 'pstack_roles', {}),
      toolResult(2220, 'b2', 'roles'),
    ];
    await writeSession(fixture.sessionsRoot, 'ws-b', 'session-root-b', fixture.rootBHeader, changedEvents);
    body = await jsonBody(await handlers.overview(new Request(url)));
    assert.equal(body.value.sessions.find((run) => run.id === 'session-root-b').stats.toolCalls, 1);
    assert.equal(counted.stats.calls, 9);

    body = await jsonBody(await handlers.overview(new Request(`${url}?refresh=1`)));
    assert.equal(counted.stats.calls, 10);
    assert.equal(body.value.sessions.find((run) => run.id === 'session-root-b').stats.toolCalls, 2);
    assert.ok(body.value.generatedAt === 10000);
  } finally {
    await cleanupRoot(fixture);
  }
});

test('session route returns root and child detail and the documented errors', async () => {
  const { fixture, observer } = await withFixture();
  try {
    const handlers = createHandlers(observer);
    const base = 'http://localhost/api/pstack-observer/session';

    let response = await handlers.session(new Request(`${base}?id=session-root-a`));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const rootBody = await jsonBody(response);
    assert.equal(rootBody.ok, true);
    assert.equal(rootBody.value.id, 'session-root-a');
    assert.equal(rootBody.value.rootSessionId, 'session-root-a');
    assert.equal(rootBody.value.subagents.length, 3);
    assert.equal(Array.isArray(rootBody.value.timeline), true);

    response = await handlers.session(new Request(`${base}?id=child-a1`));
    assert.equal(response.status, 200);
    const childBody = await jsonBody(response);
    assert.equal(childBody.ok, true);
    assert.equal(childBody.value.id, 'child-a1');
    assert.equal(childBody.value.rootSessionId, 'session-root-a');
    assert.equal(childBody.value.title, 'First kid');
    assert.deepEqual(childBody.value.subagents, []);
    assert.equal(childBody.value.status, 'running');

    response = await handlers.session(new Request(`${base}?id=grand-a`));
    assert.equal(response.status, 200);
    const grandBody = await jsonBody(response);
    assert.equal(grandBody.value.rootSessionId, 'session-root-a');
    assert.equal(grandBody.value.title, 'Grand child');

    for (const id of ['no-such-session', 'session-root-c', 'child-c1', '../../etc/passwd', '..%2F..%2Fetc%2Fpasswd']) {
      response = await handlers.session(new Request(`${base}?id=${encodeURIComponent(id)}`));
      assert.equal(response.status, 404, id);
      assert.equal(response.headers.get('cache-control'), 'no-store');
      const errorBody = await jsonBody(response);
      assert.deepEqual(Object.keys(errorBody), ['ok', 'error']);
      assert.equal(errorBody.ok, false);
      assert.equal(errorBody.error.code, 'pstack-observer/not-found');
      assert.equal(typeof errorBody.error.message, 'string');
      assert.equal(Object.keys(errorBody.error).sort().join(','), 'code,message');
    }

    for (const suffix of ['', '?id=', '?id=%20%20%20']) {
      response = await handlers.session(new Request(`${base}${suffix}`));
      assert.equal(response.status, 400, suffix);
      assert.equal(response.headers.get('cache-control'), 'no-store');
      const errorBody = await jsonBody(response);
      assert.equal(errorBody.ok, false);
      assert.equal(errorBody.error.code, 'pstack-observer/missing-id');
      assert.equal(typeof errorBody.error.message, 'string');
    }
  } finally {
    await cleanupRoot(fixture);
  }
});

test('route handlers turn observer failures into a no-store 500 envelope', async () => {
  const failing = {
    async overview() { throw new Error('overview exploded'); },
    async session() { throw new Error('session exploded'); },
  };
  const handlers = createHandlers(failing);

  let response = await handlers.overview(new Request('http://localhost/api/pstack-observer/overview'));
  assert.equal(response.status, 500);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  let body = await jsonBody(response);
  assert.deepEqual(body, { ok: false, error: { code: 'pstack-observer/failed', message: 'overview exploded' } });

  response = await handlers.session(new Request('http://localhost/api/pstack-observer/session?id=x'));
  assert.equal(response.status, 500);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  body = await jsonBody(response);
  assert.deepEqual(body, { ok: false, error: { code: 'pstack-observer/failed', message: 'session exploded' } });
});

test('pstack_observe returns a Markdown runs table and filters by project', async () => {
  const { fixture, observer } = await withFixture();
  try {
    const tool = createPstackObserveTool(observer);
    assert.equal(tool.name, 'pstack_observe');
    assert.equal(tool.host, 'independent');
    assert.deepEqual(Object.keys(tool.parameters.properties), ['sessionId', 'project', 'limit']);
    assert.equal(tool.parameters.additionalProperties, false);
    assert.equal(tool.parameters.required, undefined);
    assert.equal(tool.parameters.properties.limit.minimum, 1);
    assert.equal(tool.parameters.properties.limit.maximum, 300);
    assert.equal(tool.output.schema.additionalProperties, false);
    assert.ok(tool.output.schema.required.includes('markdown'));
    assert.equal(tool.isConcurrencySafe({}), true);

    const overview = await tool.execute({});
    assert.equal(overview.kind, 'overview');
    assert.equal(overview.runs, 4);
    assert.equal(overview.timeline, 0);
    assert.equal(typeof overview.markdown, 'string');
    assert.match(overview.markdown, /^# pstack runs/);
    assert.match(overview.markdown, /Indexed 4 run\(s\) across 3 project\(s\): 1 running, 9 tool call\(s\), 3 subagent\(s\), 4 distinct skill\(s\)\./);
    assert.match(overview.markdown, /Index: 10 file\(s\), 9 indexed, 1 error\(s\)\./);
    assert.ok(overview.markdown.includes('| Session | Title | Project | Status | Tools | Errors | Subagents | Skills | Duration | Last event |'));
    for (const title of ['Alpha root title', 'Alpha second', 'Beta root', 'Gamma root']) {
      assert.ok(overview.markdown.includes(title), title);
    }
    assert.ok(overview.markdown.includes('session-root-a'));
    assert.equal(overview.markdown.includes('Negative root title'), false);
    assert.equal(overview.markdown.includes('Project filter'), false);

    // render returns one text block carrying the markdown.
    assert.deepEqual(tool.output.render({}, overview), [{ type: 'text', text: overview.markdown }]);

    const beta = await tool.execute({ project: 'BETA' });
    assert.equal(beta.kind, 'overview');
    assert.equal(beta.runs, 1);
    assert.ok(beta.markdown.includes('Beta root'));
    assert.equal(beta.markdown.includes('Alpha root title'), false);
    assert.equal(beta.markdown.includes('Gamma root'), false);
    assert.ok(beta.markdown.includes('Project filter: "BETA" matched 1 of 4 run(s).'));

    const gamma = await tool.execute({ project: 'gamma' });
    assert.equal(gamma.runs, 1);
    assert.ok(gamma.markdown.includes('Gamma root'));

    const none = await tool.execute({ project: 'no-such-project' });
    assert.equal(none.runs, 0);
    assert.ok(none.markdown.includes('No runs match this project filter'));

    const all = await tool.execute({ project: '   ' });
    assert.equal(all.runs, 4);
    assert.equal(all.markdown.includes('Project filter'), false);

    // Direct renderer agrees with the tool output.
    const rendered = renderOverviewMarkdown(await observer.overview(), { project: 'BETA' });
    assert.equal(rendered, beta.markdown);
  } finally {
    await cleanupRoot(fixture);
  }
});

test('pstack_observe detail returns counts, skills, tools, playbooks and bounded timeline', async () => {
  const { fixture, observer } = await withFixture();
  try {
    const tool = createPstackObserveTool(observer);
    const root = await tool.execute({ sessionId: 'session-root-a', limit: 2 });
    assert.equal(root.kind, 'session');
    assert.equal(root.runs, 1);
    assert.equal(root.timeline, 2);
    const md = root.markdown;
    assert.match(md, /^# Alpha root title/);
    assert.ok(md.includes('- Session: `session-root-a` (root)'));
    assert.ok(md.includes('- Status: running'));
    assert.ok(md.includes('## Counts'));
    assert.ok(md.includes('- Turns: 1'));
    assert.ok(md.includes('- Tool calls: 3 (1 error(s))'));
    assert.ok(md.includes('- Skills: 1'));
    assert.ok(md.includes('- Subagents: 3'));
    assert.ok(md.includes('## Skills'));
    assert.ok(md.includes('| poteto-mode | yes | mode | 1 |'));
    assert.ok(md.includes('## Tools'));
    assert.ok(md.includes('| pstack_roles | 1 | 1 |'));
    assert.ok(md.includes('| pstack_subagent | 1 | 0 |'));
    assert.ok(md.includes('## Playbooks'));
    assert.ok(md.includes('- feature (1)'));
    assert.ok(md.includes('## Subagents'));
    assert.ok(md.includes('First kid'));
    assert.ok(md.includes('Grand child'));
    assert.ok(md.includes('Showing 2 of 4 event(s) in event order (limit 2).'));
    assert.equal(md.split('\n').filter((line) => /^\| 1970-01-01T/.test(line)).length, 2);
    assert.ok(md.includes('2 later event(s) omitted by limit'));

    const all = await tool.execute({ sessionId: 'session-root-a', limit: 300 });
    assert.equal(all.timeline, 4);
    assert.ok(all.markdown.includes('Showing 4 of 4 event(s)'));

    const clampedLow = await tool.execute({ sessionId: 'session-root-a', limit: 0 });
    assert.equal(clampedLow.timeline, 1);
    assert.ok(clampedLow.markdown.includes('Showing 1 of 4 event(s)'));
    const clampedHigh = await tool.execute({ sessionId: 'session-root-a', limit: 999 });
    assert.equal(clampedHigh.timeline, 4);

    const child = await tool.execute({ sessionId: '  child-a1  ', limit: 50 });
    assert.equal(child.kind, 'session');
    assert.equal(child.runs, 1);
    assert.equal(child.timeline, 3);
    assert.ok(child.markdown.includes('# First kid'));
    assert.ok(child.markdown.includes('(child)'));
    assert.ok(child.markdown.includes('- Root session: `session-root-a`'));
    assert.ok(child.markdown.includes('- Status: running'));
    assert.ok(child.markdown.includes('| unslop | yes | skill-tool | 1 |'));
    assert.ok(child.markdown.includes('child bash'));
    assert.equal(child.markdown.includes('## Subagents'), false);

    const grand = await tool.execute({ sessionId: 'grand-a' });
    assert.equal(grand.timeline, 1);
    assert.ok(grand.markdown.includes('# Grand child'));

    const missing = await tool.execute({ sessionId: 'no-such-session' });
    assert.equal(missing.kind, 'session');
    assert.equal(missing.runs, 0);
    assert.equal(missing.timeline, 0);
    assert.ok(missing.markdown.includes('Session not found'));
    assert.ok(missing.markdown.includes('no-such-session'));

    // sessionId is a lookup key, not a path: traversal is simply unknown.
    const traversal = await tool.execute({ sessionId: '../../etc/passwd' });
    assert.equal(traversal.runs, 0);
    assert.ok(traversal.markdown.includes('Session not found'));

    await assert.rejects(() => tool.execute({ sessionId: 7 }), /sessionId must be a string/);
    await assert.rejects(() => tool.execute({ project: 7 }), /project must be a string/);

    assert.equal(normalizeLimit(undefined), 50);
    assert.equal(normalizeLimit(0), 1);
    assert.equal(normalizeLimit(-3), 1);
    assert.equal(normalizeLimit(301), 300);
    assert.equal(normalizeLimit(2.9), 2);
    assert.equal(normalizeLimit('10'), 50);
  } finally {
    await cleanupRoot(fixture);
  }
});

test('detail output and route JSON stay bounded for long dialog and tool text', async () => {
  const fixture = await makeTempSessionsRoot();
  try {
    const header = makeHeader({ id: 'session-long', createdAt: 0, cwd: '/work/long' });
    const events = [
      skillSystemMessage(5, 'poteto-mode', '/x/dsh-pstack/dist/pstack/skills/poteto-mode'),
      ev('turn/start', 10, { turn: 1 }),
      userMessage(20, 'U'.repeat(1300)),
      ev('assistant/message', 30, {
        turn: 1,
        step: 1,
        message: {
          role: 'assistant',
          content: [
            { type: 'reasoning', text: 'SECRET-REASONING' },
            { type: 'text', text: 'A'.repeat(1300) },
          ],
        },
      }),
      toolCall(40, 'c1', 'bash', { command: 'B'.repeat(5000) }, { turn: 1, step: 1 }),
      toolResult(50, 'c1', 'R'.repeat(5000)),
      ev('turn/end', 60, { turn: 1, reason: { kind: 'completed' } }),
    ];
    await writeSession(fixture.sessionsRoot, 'ws-long', 'session-long', header, events);
    const observer = new PstackObserver({ sessionsRoot: fixture.sessionsRoot, now: () => 1000 });
    const tool = createPstackObserveTool(observer);
    const handlers = createHandlers(observer);

    const detail = await tool.execute({ sessionId: 'session-long', limit: 300 });
    assert.equal(detail.kind, 'session');
    assert.equal(detail.runs, 1);
    assert.equal(detail.timeline, 4);
    assert.ok(detail.markdown.length < 10000);
    assert.equal(detail.markdown.includes('U'.repeat(250)), false);
    assert.equal(detail.markdown.includes('A'.repeat(250)), false);
    assert.equal(detail.markdown.includes('B'.repeat(250)), false);
    assert.equal(detail.markdown.includes('R'.repeat(250)), false);
    assert.equal(detail.markdown.includes('SECRET-REASONING'), false);
    assert.ok(detail.markdown.includes('…'));

    const overview = await tool.execute({ project: 'long' });
    assert.equal(overview.runs, 1);
    assert.equal(overview.markdown.includes('U'.repeat(250)), false);
    assert.ok(overview.markdown.includes('…'));
    assert.ok(overview.markdown.length < 4000);

    const response = await handlers.session(new Request('http://localhost/api/pstack-observer/session?id=session-long'));
    assert.equal(response.status, 200);
    const responseText = await response.text();
    assert.equal(responseText.includes('U'.repeat(1201)), false);
    assert.equal(responseText.includes('B'.repeat(1601)), false);
    assert.equal(responseText.includes('R'.repeat(1601)), false);
    assert.equal(responseText.includes('SECRET-REASONING'), false);
    const body = JSON.parse(responseText);
    assert.equal(body.value.counts.userMessages, 1);
    assert.equal(body.value.timeline.find((item) => item.kind === 'user').clipped, true);
    assert.equal(body.value.timeline.find((item) => item.kind === 'assistant').clipped, true);
    assert.equal(body.value.timeline.find((item) => item.kind === 'assistant').deliveryText.length, 1300);
    assert.equal(body.value.timeline.find((item) => item.kind === 'assistant').deliveryClipped, false);
    assert.equal(body.value.timeline.find((item) => item.callId === 'c1').input.length, 1600);
    assert.equal(body.value.timeline.find((item) => item.callId === 'c1').output.length, 1600);
  } finally {
    await cleanupRoot(fixture);
  }
});

test('renderSessionMarkdown handles an empty timeline and clipped flags', async () => {
  const { fixture, observer } = await withFixture();
  try {
    const handlers = createHandlers(observer);
    const response = await handlers.session(new Request('http://localhost/api/pstack-observer/session?id=session-root-e'));
    assert.equal(response.status, 200);
    const value = (await jsonBody(response)).value;
    const md = renderSessionMarkdown(value, { limit: 1 });
    assert.ok(md.includes('# Alpha second'));
    assert.ok(md.includes('## Timeline'));
    assert.ok(md.includes('Showing 1 of 1 event(s)'));
    // Direct call with no timeline.
    const empty = renderSessionMarkdown({
      ...value,
      timeline: [],
      title: 'Empty',
    }, {});
    assert.ok(empty.includes('_No timeline events._'));
  } finally {
    await cleanupRoot(fixture);
  }
});
