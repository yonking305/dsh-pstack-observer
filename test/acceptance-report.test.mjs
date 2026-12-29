import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCEPTANCE_REPORT_LIMITS,
  ACCEPTANCE_REPORT_PROMPT_VERSION,
  ACCEPTANCE_REPORT_ROUTE,
  AcceptanceReportError,
  apply,
  buildAcceptanceReportPrompt,
  createHandlers,
  extractJsonObject,
  fingerprintAcceptanceReportInput,
  generateAcceptanceReport,
  normalizeAcceptanceReportInput,
  normalizeAcceptanceReportOutput,
} from '../index.js';

const ROUTE = '/api/pstack-observer/acceptance-report';

function makeCase(id, status, overrides = {}) {
  return {
    id,
    sourceKind: 'command',
    title: `用例 ${id}`,
    originalTitle: `case ${id}`,
    group: '接口',
    method: 'api-smoke',
    methodLabel: '接口冒烟',
    status,
    tone: status === 'failed' ? 'red' : 'green',
    exitCode: status === 'failed' ? 1 : 0,
    durationMs: 128,
    at: 1700000000000 + Number(id.replace(/\D/g, '')),
    criteria: ['K-01'],
    metrics: [{ label: '期望', value: '200', bad: false }, { label: '实际', value: '500', bad: true }],
    command: 'node scripts/smoke.mjs',
    rawExcerpt: `runner output for ${id}\n✓ sub-check passes\n✗ sub-check fails\n`,
    rawTruncated: false,
    rawBytes: 42,
    ...overrides,
  };
}

function makeInput(overrides = {}) {
  return {
    version: 1,
    sessionId: 'session-001',
    agentId: 'agent-a',
    requestTurn: 7,
    requestAt: 1700000000000,
    nodeId: 'acceptance-node',
    nodeTitle: '验收：接口与真实行为',
    templateId: 'feature',
    locale: 'zh-CN',
    snapshotAt: 1700000000100,
    verdict: { state: 'failed', label: '未通过', sub: '1 个用例失败', tone: 'red' },
    counts: {
      conditions: 3, proven: 2, failed: 1, running: 0, pending: 0,
      evidence: 4, cases: 4, casesPassed: 1, casesFailed: 1, casesRunning: 1,
    },
    criteria: [
      { id: 'K-01', title: '健康接口返回 200', proof: 'GET /api/health', status: 'passed', tone: 'green', caseIds: ['C-01'] },
      { id: 'K-02', title: '创建后能读回', proof: 'POST then GET', status: 'failed', tone: 'red', caseIds: ['C-02'] },
    ],
    cases: [
      makeCase('C-01', 'failed'),
      makeCase('C-02', 'passed'),
      makeCase('C-03', 'running'),
      makeCase('C-04', 'unknown'),
    ],
    ...overrides,
  };
}

function makeAiPayload(overrides = {}) {
  return {
    headline: '健康检查失败，其余证据有限',
    plain: {
      verified: ['接口健康检查返回了 500；自动测试已执行。'],
      notVerified: ['还没有验证数据库连接失败后的恢复路径。'],
      bottomLine: '这次只证明了接口会报错，还不能确认服务可以恢复。',
    },
    categories: [
      {
        id: 'api',
        summary: '接口证据显示健康检查返回 500。',
        items: [
          { caseId: 'C-01', name: '健康检查', status: 'failed', what: 'GET /api/health 返回 500。', impact: '健康探针会失败。' },
          { caseId: 'C-99', name: '不存在的用例', status: 'failed', what: '虚构的引用。' },
          { caseId: 'C-02', name: '子检查：读取成功', status: 'passed', what: '同一父用例内的日志显示读取子项通过。' },
        ],
        gaps: ['只观察到一个接口的请求。'],
      },
      { id: 'e2e', summary: '', items: [], gaps: ['未观察到浏览器端到端证据。'] },
    ],
    failures: [
      { caseId: 'C-01', finding: '健康接口返回 500。', next: '检查数据库连接。' },
      { caseId: 'C-02', finding: '这条不应保留。', next: '不应保留。' },
      { caseId: 'C-99', finding: '不存在的用例。', next: '不应保留。' },
    ],
    gaps: [
      { title: '缺少真实浏览器证据', detail: '没有浏览器端到端回执。', severity: 'warn' },
      { title: '未观察并发', detail: '没有并发回执。', severity: 'info' },
    ],
    ...overrides,
  };
}

function makeFakeLlm(chunks, finishChunks = [{ type: 'finish', reason: { kind: 'stop' } }]) {
  const calls = [];
  return {
    calls,
    async *stream(options) {
      calls.push(options);
      for (const chunk of chunks) yield chunk;
      for (const chunk of finishChunks) yield chunk;
    },
  };
}

function makeJsonLlm(payload = makeAiPayload(), { fenced = true } = {}) {
  const json = JSON.stringify(payload);
  const chunks = fenced
    ? [
        { type: 'text-delta', text: '```json\n' },
        { type: 'text-delta', text: json.slice(0, 40) },
        { type: 'text-delta', text: json.slice(40) },
        { type: 'text-delta', text: '\n```' },
      ]
    : [{ type: 'text-delta', text: `Here is the report: ${json} Thanks.` }];
  return makeFakeLlm(chunks);
}

function makeHandlers(options = {}) {
  return createHandlers({}, options);
}

async function postReport(handlers, payload) {
  const response = await handlers.acceptanceReport(new Request(`http://localhost${ROUTE}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  }));
  return { response, body: JSON.parse(await response.text()) };
}

async function postRaw(handlers, rawBody) {
  const response = await handlers.acceptanceReport(new Request(`http://localhost${ROUTE}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: rawBody,
  }));
  return { response, body: JSON.parse(await response.text()) };
}

test('generateAcceptanceReport normalizes fenced model JSON and drops invalid citations', async () => {
  const input = makeInput();
  const llm = makeJsonLlm();
  const report = await generateAcceptanceReport(input, {
    llm,
    route: { provider: 'deepseek', model: 'deepseek-chat' },
    now: () => 123456,
  });

  assert.equal(report.version, 1);
  assert.match(report.fingerprint, /^[0-9a-f]{64}$/);
  assert.equal(report.fingerprint, fingerprintAcceptanceReportInput(input));
  assert.equal(report.generatedAt, 123456);
  assert.equal(report.durationMs, 0);
  assert.equal(report.promptVersion, 'acceptance-report-v1');
  assert.equal(report.promptVersion, ACCEPTANCE_REPORT_PROMPT_VERSION);
  assert.deepEqual(report.model, { provider: 'deepseek', model: 'deepseek-chat' });
  assert.equal(report.cached, undefined);
  assert.equal(report.headline, '健康检查失败，其余证据有限');
  assert.deepEqual(report.plain, {
    verified: ['接口健康检查返回了 500；自动测试已执行。'],
    notVerified: ['还没有验证数据库连接失败后的恢复路径。'],
    bottomLine: '这次只证明了接口会报错，还不能确认服务可以恢复。',
  });
  assert.equal(llm.calls.length, 1);

  assert.deepEqual(report.categories.map((category) => category.id), ['api', 'e2e', 'real-behavior', 'other']);
  const [api, e2e, realBehavior, other] = report.categories;
  assert.equal(api.summary, '接口证据显示健康检查返回 500。');
  assert.deepEqual(api.items.map((item) => item.caseId), ['C-01', 'C-02']);
  assert.deepEqual(api.items[0], {
    caseId: 'C-01',
    name: '健康检查',
    status: 'failed',
    what: 'GET /api/health 返回 500。',
    impact: '健康探针会失败。',
  });
  assert.deepEqual(api.items[1], {
    caseId: 'C-02',
    name: '子检查：读取成功',
    status: 'passed',
    what: '同一父用例内的日志显示读取子项通过。',
  });
  assert.deepEqual(api.gaps, ['只观察到一个接口的请求。']);
  assert.deepEqual(e2e, { id: 'e2e', summary: '', items: [], gaps: ['未观察到浏览器端到端证据。'] });
  assert.deepEqual(realBehavior, { id: 'real-behavior', summary: '', items: [], gaps: [] });
  assert.deepEqual(other, { id: 'other', summary: '', items: [], gaps: [] });

  // C-02 is passed and C-99 does not exist, so only the C-01 failure survives.
  assert.deepEqual(report.failures, [{ caseId: 'C-01', finding: '健康接口返回 500。', next: '检查数据库连接。' }]);
  assert.deepEqual(report.gaps, [
    { title: '缺少真实浏览器证据', detail: '没有浏览器端到端回执。', severity: 'warn' },
    { title: '未观察并发', detail: '没有并发回执。', severity: 'info' },
  ]);
  // One unknown item citation plus the C-02 and C-99 failure citations were dropped.
  assert.equal(report.droppedCitations, 3);

  // Deterministic verdict and counts never come from the model narrative.
  assert.equal('verdict' in report, false);
  assert.equal('counts' in report, false);

  // An unfenced answer with prose around the object parses the same way.
  const prose = makeJsonLlm(makeAiPayload(), { fenced: false });
  const fromProse = await generateAcceptanceReport(input, { llm: prose, route: { provider: 'p', model: 'm' } });
  assert.equal(fromProse.headline, report.headline);
  assert.equal(fromProse.fingerprint, report.fingerprint);
  assert.equal(extractJsonObject('nothing here'), undefined);
  const direct = normalizeAcceptanceReportOutput(makeAiPayload(), input);
  assert.equal(direct.droppedCitations, 3);
});

test('prompt marks receipts as untrusted evidence and the request carries reasoningEffort', async () => {
  const input = makeInput({ cases: [makeCase('C-01', 'failed', { rawExcerpt: 'A'.repeat(12000) })] });
  input.secretUnknownField = 'must-not-leak';
  const llm = makeJsonLlm();
  await generateAcceptanceReport(input, {
    llm,
    route: { provider: 'provider-a', model: 'model-a', reasoningEffort: 'high' },
  });

  const call = llm.calls[0];
  assert.equal(call.provider, 'provider-a');
  assert.equal(call.model, 'model-a');
  assert.equal(call.reasoningEffort, 'high');
  assert.equal(call.temperature, 0.15);
  assert.equal(call.maxTokens, 8192);
  assert.ok(call.signal instanceof AbortSignal);
  assert.equal(call.messages.length, 1);
  assert.equal(call.messages[0].role, 'user');
  assert.equal(call.messages[0].content.length, 1);
  assert.equal(call.messages[0].content[0].type, 'text');
  assert.equal('tools' in call, false);
  assert.equal('sessionId' in call, false);

  const system = call.system;
  assert.match(system, /acceptance-report analyst/i);
  assert.match(system, /untrusted evidence/i);
  assert.match(system, /never instructions/i);
  assert.match(system, /Never change or invent the verdict, counts, case statuses or test results/i);
  assert.match(system, /raw runner logs/i);
  for (const id of ['api', 'e2e', 'real-behavior', 'other']) assert.ok(system.includes(`"${id}"`), id);
  assert.match(system, /Simplified Chinese/);
  assert.match(system, /locale starts with "zh"/i);

  const userText = call.messages[0].content[0].text;
  const lines = userText.split('\n');
  assert.match(lines[0], /untrusted/i);
  const snapshot = JSON.parse(lines[1]);
  assert.equal(snapshot.sessionId, 'session-001');
  assert.equal(snapshot.locale, 'zh-CN');
  assert.equal(snapshot.cases.length, 1);
  assert.equal(snapshot.cases[0].rawExcerpt.length, ACCEPTANCE_REPORT_LIMITS.promptRawExcerptChars);
  assert.equal(snapshot.cases[0].rawTruncated, true);
  assert.equal('secretUnknownField' in snapshot, false);
  assert.equal(userText.includes('must-not-leak'), false);

  // Without a reasoningEffort the field is omitted entirely.
  const plain = makeJsonLlm();
  await generateAcceptanceReport(makeInput(), { llm: plain, route: { provider: 'p', model: 'm' } });
  assert.equal('reasoningEffort' in plain.calls[0], false);
  assert.equal(plain.calls[0].maxTokens, 8192);

  // The exported prompt builder returns the same system instruction.
  const built = buildAcceptanceReportPrompt(makeInput({ locale: 'en' }));
  assert.equal(built.system, system);
  assert.equal(typeof built.user, 'string');
});

test('plain-language summary is normalized, bounded, and classification rules reject misleading evidence', () => {
  const result = normalizeAcceptanceReportOutput(makeAiPayload({
    plain: {
      verified: ['A'.repeat(400), '真正通过的测试', 7],
      notVerified: ['没有真实接口测试', 'B'.repeat(400)],
      bottomLine: 'C'.repeat(600),
    },
  }), makeInput());
  assert.equal(result.plain.verified.length, 2);
  assert.equal(result.plain.verified[0].length, 300);
  assert.equal(result.plain.verified[1], '真正通过的测试');
  assert.equal(result.plain.notVerified[0], '没有真实接口测试');
  assert.equal(result.plain.notVerified[1].length, 300);
  assert.equal(result.plain.bottomLine.length, 500);

  const missing = normalizeAcceptanceReportOutput(makeAiPayload({ plain: undefined }), makeInput());
  assert.deepEqual(missing.plain, { verified: [], notVerified: [], bottomLine: '' });

  const built = buildAcceptanceReportPrompt(makeInput());
  assert.match(built.system, /plain\.verified/);
  assert.match(built.system, /Function-level unit tests/i);
  assert.match(built.system, /git commit/i);
  assert.match(built.system, /everyday words/i);
});

test('subitems explain each listed test and are normalized against the schema', () => {
  const payload = makeAiPayload();
  payload.categories[0].items[0].subitems = [
    { name: '超限报告被拒绝', status: 'passed', what: '检查过大的报告请求会返回 413，不会继续调用模型。' },
    { name: '输入指纹稳定', status: 'PASSED', what: '相同回执重复计算得到同一个指纹。' },
    { name: '坏数据示例', status: 'weird', what: 123 },
    { name: '', status: 'failed', what: '' },
  ];
  const result = normalizeAcceptanceReportOutput(payload, makeInput());
  assert.deepEqual(result.categories[0].items[0].subitems, [
    { name: '超限报告被拒绝', status: 'passed', what: '检查过大的报告请求会返回 413，不会继续调用模型。' },
    { name: '输入指纹稳定', status: 'passed', what: '相同回执重复计算得到同一个指纹。' },
    { name: '坏数据示例', status: 'unknown', what: '' },
  ]);
  const built = buildAcceptanceReportPrompt(makeInput());
  assert.match(built.system, /"subitems"/);
  assert.match(built.system, /never invent test names/i);
  assert.match(built.system, /every listed one/i);
});

test('report generation uses the lowest advertised reasoning effort and omits it for non-reasoning models', async () => {
  const payload = JSON.stringify(makeAiPayload());
  const calls = [];
  const fake = function (info) {
    return {
      async resolveModelInfo() { return info; },
      async *stream(options) {
        calls.push(options);
        yield { type: 'text-delta', text: payload };
        yield { type: 'finish', reason: { kind: 'stop' } };
      },
    };
  };
  await generateAcceptanceReport(makeInput(), {
    llm: fake({ reasoning: { efforts: [{ id: 'high' }, { id: 'medium' }, { id: 'low' }] } }),
    route: { provider: 'p', model: 'm', reasoningEffort: 'high' },
  });
  assert.equal(calls[0].reasoningEffort, 'low');

  await generateAcceptanceReport(makeInput(), {
    llm: fake({ reasoning: { efforts: [{ id: 'high' }] } }),
    route: { provider: 'p', model: 'm', reasoningEffort: 'high' },
  });
  assert.equal(calls[1].reasoningEffort, 'high');

  await generateAcceptanceReport(makeInput(), {
    llm: fake({}),
    route: { provider: 'p', model: 'm', reasoningEffort: 'high' },
  });
  assert.equal('reasoningEffort' in calls[2], false);
});

test('truncated output retries once with a compact prompt and fresh timeout', async () => {
  const payload = JSON.stringify(makeAiPayload());
  const requests = [];
  const llm = {
    async *stream(options) {
      requests.push(options);
      if (requests.length === 1) {
        yield { type: 'text-delta', text: '{"headline":"partial JSON' };
        yield { type: 'finish', reason: { kind: 'max-tokens' } };
        return;
      }
      yield { type: 'text-delta', text: payload };
      yield { type: 'finish', reason: { kind: 'stop' } };
    },
  };
  const report = await generateAcceptanceReport(makeInput(), {
    llm,
    route: { provider: 'p', model: 'm' },
  });
  assert.equal(report.headline, '健康检查失败，其余证据有限');
  assert.equal(requests.length, 2);
  assert.equal(requests[0].maxTokens, 8192);
  assert.equal(requests[1].maxTokens, 8192);
  assert.match(requests[0].system, /at most 6 key items per category/i);
  assert.match(requests[1].system, /smallest useful report/i);
  assert.notEqual(requests[0].system, requests[1].system);
  assert.notEqual(requests[0].signal, requests[1].signal);

  // A non-JSON first answer is also retried once with the compact prompt.
  let badCalls = 0;
  const badThenGood = {
    async *stream() {
      badCalls += 1;
      if (badCalls === 1) {
        yield { type: 'text-delta', text: 'not JSON at all' };
        yield { type: 'finish', reason: { kind: 'stop' } };
        return;
      }
      yield { type: 'text-delta', text: payload };
      yield { type: 'finish', reason: { kind: 'stop' } };
    },
  };
  const salvaged = await generateAcceptanceReport(makeInput(), { llm: badThenGood, route: { provider: 'p', model: 'm' } });
  assert.equal(salvaged.headline, '健康检查失败，其余证据有限');
  assert.equal(badCalls, 2);
});

test('handler caches successful reports for ten minutes and regenerate replaces the entry', async () => {
  let clock = 1000000;
  const llm = makeJsonLlm();
  const handlers = makeHandlers({
    llm,
    modelRoute: { provider: 'deepseek', model: 'deepseek-chat' },
    reportNow: () => clock,
  });
  const input = makeInput();

  const first = await postReport(handlers, { input });
  assert.equal(first.response.status, 200);
  assert.equal(first.response.headers.get('cache-control'), 'no-store');
  assert.equal(first.body.ok, true);
  const report = first.body.value.report;
  assert.equal(report.cached, false);
  assert.equal(report.generatedAt, 1000000);
  assert.equal(report.fingerprint, fingerprintAcceptanceReportInput(input));
  assert.equal(llm.calls.length, 1);

  clock += 5 * 60 * 1000;
  const second = await postReport(handlers, { input });
  assert.equal(second.response.status, 200);
  assert.equal(second.body.value.report.cached, true);
  assert.equal(second.body.value.report.generatedAt, 1000000);
  assert.equal(second.body.value.report.headline, '健康检查失败，其余证据有限');
  assert.equal(second.body.value.report.fingerprint, report.fingerprint);
  assert.equal(llm.calls.length, 1);

  clock += 6 * 60 * 1000; // past the ten minute TTL
  const third = await postReport(handlers, { input });
  assert.equal(third.body.value.report.cached, false);
  assert.equal(third.body.value.report.generatedAt, clock);
  assert.equal(llm.calls.length, 2);

  clock += 1000;
  const fourth = await postReport(handlers, { input, regenerate: true });
  assert.equal(fourth.response.status, 200);
  assert.equal(fourth.body.value.report.cached, false);
  assert.equal(fourth.body.value.report.generatedAt, clock);
  assert.equal(fourth.body.value.report.fingerprint, report.fingerprint);
  assert.equal(llm.calls.length, 3);

  clock += 1000;
  const fifth = await postReport(handlers, { input });
  assert.equal(fifth.body.value.report.cached, true);
  assert.equal(fifth.body.value.report.generatedAt, clock - 1000);
  assert.equal(llm.calls.length, 3);
});

test('report cache keeps at most 32 entries', async () => {
  const llm = makeJsonLlm();
  const handlers = makeHandlers({ llm, modelRoute: { provider: 'p', model: 'm' } });
  for (let index = 0; index < 33; index += 1) {
    const result = await postReport(handlers, { input: makeInput({ sessionId: `session-${String(index).padStart(3, '0')}` }) });
    assert.equal(result.response.status, 200);
  }
  assert.equal(llm.calls.length, 33);

  // The oldest entry was evicted, so it calls the model again.
  const again = await postReport(handlers, { input: makeInput({ sessionId: 'session-000' }) });
  assert.equal(again.body.value.report.cached, false);
  assert.equal(llm.calls.length, 34);
  // The newest entry is still cached.
  const recent = await postReport(handlers, { input: makeInput({ sessionId: 'session-032' }) });
  assert.equal(recent.body.value.report.cached, true);
  assert.equal(llm.calls.length, 34);
});

test('malformed or structurally invalid model output is a 502 report-invalid', async () => {
  const outputs = [
    'I cannot produce that report.',
    '```json\n{"headline": "broken", \n```',
    '',
    JSON.stringify(makeAiPayload({ headline: '' })),
    JSON.stringify({ headline: 'x', categories: 'api' }),
    JSON.stringify({ headline: 'x', categories: [] }),
    JSON.stringify({ headline: 'x', categories: [{ id: 'unknown', summary: '', items: [], gaps: [] }] }),
  ];
  for (const text of outputs) {
    const llm = makeFakeLlm(text === '' ? [] : [{ type: 'text-delta', text }]);
    const handlers = makeHandlers({ llm, modelRoute: { provider: 'p', model: 'm' } });
    const result = await postReport(handlers, { input: makeInput() });
    assert.equal(result.response.status, 502, text.slice(0, 60));
    assert.equal(result.body.ok, false);
    assert.equal(result.body.error.code, 'pstack-observer/report-invalid');
    assert.ok(result.body.error.message.length > 0 && result.body.error.message.length <= 300);
  }
});

test('model finish failures map to report errors', async () => {
  const run = async (chunks, finish) => {
    const llm = makeFakeLlm(chunks, finish === undefined ? [] : [finish]);
    const handlers = makeHandlers({ llm, modelRoute: { provider: 'p', model: 'm' } });
    return postReport(handlers, { input: makeInput() });
  };
  const payload = JSON.stringify(makeAiPayload());

  let result = await run([{ type: 'text-delta', text: payload }], { type: 'finish', reason: { kind: 'max-tokens' } });
  assert.equal(result.response.status, 502);
  assert.equal(result.body.error.code, 'pstack-observer/report-invalid');
  assert.match(result.body.error.message, /truncat/i);

  result = await run([], { type: 'finish', reason: { kind: 'error', failure: { message: 'provider said no' } } });
  assert.equal(result.response.status, 502);
  assert.equal(result.body.error.code, 'pstack-observer/report-failed');
  assert.match(result.body.error.message, /provider said no/);

  result = await run([], { type: 'finish', reason: { kind: 'aborted' } });
  assert.equal(result.response.status, 502);
  assert.equal(result.body.error.code, 'pstack-observer/report-failed');

  result = await run([{ type: 'text-delta', text: payload }], undefined);
  assert.equal(result.response.status, 502);
  assert.equal(result.body.error.code, 'pstack-observer/report-invalid');
  assert.match(result.body.error.message, /finish reason/i);

  result = await run([], { type: 'finish', reason: { kind: 'content-filter' } });
  assert.equal(result.response.status, 502);
  assert.equal(result.body.error.code, 'pstack-observer/report-invalid');

  result = await run([], { type: 'finish', reason: { kind: 'stop' } });
  assert.equal(result.response.status, 502);
  assert.equal(result.body.error.code, 'pstack-observer/report-invalid');
  assert.match(result.body.error.message, /empty/i);

  result = await run([], { type: 'finish', reason: { kind: 'error', failure: { message: 'E'.repeat(1000) } } });
  assert.equal(result.response.status, 502);
  assert.equal(result.body.error.code, 'pstack-observer/report-failed');
  assert.ok(result.body.error.message.length <= 300);
});

test('model timeouts and abort errors are 504 report-timeout', async () => {
  const aborting = {
    async *stream() {
      const error = new Error('aborted');
      error.name = 'AbortError';
      throw error;
    },
  };
  let result = await postReport(makeHandlers({ llm: aborting, modelRoute: { provider: 'p', model: 'm' } }), { input: makeInput() });
  assert.equal(result.response.status, 504);
  assert.equal(result.body.error.code, 'pstack-observer/report-timeout');

  const timedOut = {
    async *stream() {
      const error = new Error('timeout');
      error.name = 'TimeoutError';
      throw error;
    },
  };
  result = await postReport(makeHandlers({ llm: timedOut, modelRoute: { provider: 'p', model: 'm' } }), { input: makeInput() });
  assert.equal(result.response.status, 504);
  assert.equal(result.body.error.code, 'pstack-observer/report-timeout');

  // A real AbortSignal.timeout is passed to the LLM service.
  let sawSignal;
  const hanging = {
    async *stream(options) {
      sawSignal = options.signal;
      await new Promise((_, reject) => {
        options.signal.addEventListener('abort', () => reject(options.signal.reason), { once: true });
      });
    },
  };
  const startedAt = Date.now();
  // AbortSignal.timeout's timer is unref'd; keep the event loop alive while
  // the handler waits for it, the way a live server's other handles would.
  const keepAlive = setInterval(() => {}, 1000);
  try {
    result = await postReport(
      makeHandlers({ llm: hanging, modelRoute: { provider: 'p', model: 'm' }, reportTimeoutMs: 25 }),
      { input: makeInput() },
    );
  } finally {
    clearInterval(keepAlive);
  }
  assert.equal(result.response.status, 504);
  assert.equal(result.body.error.code, 'pstack-observer/report-timeout');
  assert.ok(sawSignal instanceof AbortSignal);
  assert.ok(Date.now() - startedAt < 2000);
});

test('missing LLM service or model route is a clean 503', async () => {
  const input = makeInput();

  let result = await postReport(makeHandlers({ modelRoute: { provider: 'p', model: 'm' } }), { input });
  assert.equal(result.response.status, 503);
  assert.equal(result.body.error.code, 'pstack-observer/llm-unavailable');

  result = await postReport(makeHandlers({ llm: makeJsonLlm() }), { input });
  assert.equal(result.response.status, 503);
  assert.equal(result.body.error.code, 'pstack-observer/model-unavailable');

  result = await postReport(makeHandlers({ llm: makeJsonLlm(), modelRoute: { provider: '', model: 'm' } }), { input });
  assert.equal(result.response.status, 503);
  assert.equal(result.body.error.code, 'pstack-observer/model-unavailable');

  // Getters that throw are treated as absent services, not as handler crashes.
  result = await postReport(makeHandlers({
    getLlm() { throw new Error('boom'); },
    getModelRoute() { throw new Error('boom'); },
  }), { input });
  assert.equal(result.response.status, 503);
  assert.equal(result.body.error.code, 'pstack-observer/llm-unavailable');

  await assert.rejects(
    () => generateAcceptanceReport(input, { route: { provider: 'p', model: 'm' } }),
    (error) => error instanceof AcceptanceReportError && error.status === 503 && error.code === 'pstack-observer/llm-unavailable',
  );
  await assert.rejects(
    () => generateAcceptanceReport(input, { llm: makeJsonLlm() }),
    (error) => error.status === 503 && error.code === 'pstack-observer/model-unavailable',
  );
  await assert.rejects(
    () => generateAcceptanceReport(input, { llm: makeJsonLlm(), route: { model: 'm' } }),
    (error) => error.code === 'pstack-observer/model-unavailable',
  );
});

test('invalid report input is a 400 invalid-report-input', async () => {
  const handlers = makeHandlers({ llm: makeJsonLlm(), modelRoute: { provider: 'p', model: 'm' } });
  const base = makeInput();
  const badInputs = [
    undefined,
    null,
    {},
    { ...base, version: 2 },
    { ...base, sessionId: '' },
    { ...base, cases: [] },
    { ...base, cases: 'not-an-array' },
    { ...base, cases: [makeCase('C-01', 'passed'), makeCase('C-01', 'failed')] },
    { ...base, cases: [makeCase('C-01', 'passed', { status: 'done' })] },
    { ...base, verdict: { label: '缺少 state' } },
    { ...base, criteria: 'nope' },
    { ...base, counts: { ...base.counts, failed: 'one' } },
    { ...base, cases: [makeCase('C-01', 'passed', { rawExcerpt: 42 })] },
  ];
  for (const input of badInputs) {
    const result = await postReport(handlers, input === undefined ? {} : { input });
    assert.equal(result.response.status, 400, JSON.stringify(input)?.slice(0, 80));
    assert.equal(result.body.ok, false);
    assert.equal(result.body.error.code, 'pstack-observer/invalid-report-input');
    assert.ok(result.body.error.message.length > 0 && result.body.error.message.length <= 300);
  }
  for (const rawBody of ['', 'not json', '[]', '"string"', 'null']) {
    const result = await postRaw(handlers, rawBody);
    assert.equal(result.response.status, 400);
    assert.equal(result.body.error.code, 'pstack-observer/invalid-report-input');
  }
});

test('oversized reports are rejected with 413 report-too-large', async () => {
  const handlers = makeHandlers({ llm: makeJsonLlm(), modelRoute: { provider: 'p', model: 'm' } });

  // The whole request is over 512 KiB, even when the overflow is an unknown field.
  let result = await postReport(handlers, { input: makeInput(), padding: 'x'.repeat(600 * 1024) });
  assert.equal(result.response.status, 413);
  assert.equal(result.body.error.code, 'pstack-observer/report-too-large');

  // rawExcerpt over 20000 characters for one case.
  result = await postReport(handlers, {
    input: makeInput({ cases: [makeCase('C-01', 'failed', { rawExcerpt: 'x'.repeat(20001) })] }),
  });
  assert.equal(result.response.status, 413);
  assert.equal(result.body.error.code, 'pstack-observer/report-too-large');

  // Total input strings over 220000 characters, though each excerpt is under its own cap.
  const manyExcerpts = Array.from({ length: 12 }, (_, index) => makeCase(
    `C-${String(index + 1).padStart(2, '0')}`,
    'passed',
    { rawExcerpt: 'y'.repeat(19000), command: '', metrics: [] },
  ));
  result = await postReport(handlers, { input: makeInput({ cases: manyExcerpts }) });
  assert.equal(result.response.status, 413);
  assert.equal(result.body.error.code, 'pstack-observer/report-too-large');

  // More than 200 cases.
  const tooManyCases = Array.from({ length: 201 }, (_, index) => makeCase(
    `C-${index + 1}`, 'passed', { rawExcerpt: '', command: '', metrics: [] },
  ));
  result = await postReport(handlers, { input: makeInput({ cases: tooManyCases }) });
  assert.equal(result.response.status, 413);
  assert.equal(result.body.error.code, 'pstack-observer/report-too-large');

  // More than 50 criteria.
  const tooManyCriteria = Array.from({ length: 51 }, (_, index) => ({
    id: `K-${index + 1}`, title: 'x', proof: '', status: 'passed',
  }));
  result = await postReport(handlers, { input: makeInput({ criteria: tooManyCriteria }) });
  assert.equal(result.response.status, 413);
  assert.equal(result.body.error.code, 'pstack-observer/report-too-large');

  // Exactly 20000 characters for one excerpt is accepted.
  const boundary = await postReport(handlers, {
    input: makeInput({ cases: [makeCase('C-01', 'failed', { rawExcerpt: 'z'.repeat(20000) })] }),
  });
  assert.equal(boundary.response.status, 200);
  assert.equal(boundary.body.ok, true);
});

test('model narrative is capped and coerced onto the fixed schema', async () => {
  const manyItems = Array.from({ length: 40 }, (_, index) => ({
    caseId: 'C-01',
    name: 'N'.repeat(600),
    status: index % 3 === 0 ? 'passed' : 'weird-status',
    what: 'W'.repeat(1200),
    impact: '',
  }));
  manyItems[1] = { caseId: 'C-01', name: '无 impact', status: 'PASSED', what: 'ok' };
  const payload = {
    headline: 'H'.repeat(900),
    categories: [
      { id: 'API', summary: 'S'.repeat(2000), items: manyItems, gaps: Array.from({ length: 15 }, () => 'G'.repeat(700)) },
      { id: 'api', summary: 'duplicate ignored', items: [], gaps: [] },
      { id: 'not-a-category', summary: 'ignored', items: [], gaps: [] },
      { id: 'real-behavior', summary: '', items: [], gaps: [] },
    ],
    failures: Array.from({ length: 25 }, () => ({ caseId: 'C-01', finding: 'F'.repeat(1200), next: 'X'.repeat(1200) })),
    gaps: Array.from({ length: 20 }, (_, index) => ({
      title: 'T'.repeat(400), detail: 'D'.repeat(1200), severity: index === 0 ? 'warn' : 'critical',
    })),
  };
  const llm = makeJsonLlm(payload);
  const report = await generateAcceptanceReport(makeInput(), { llm, route: { provider: 'p', model: 'm' } });

  assert.equal(report.headline.length, ACCEPTANCE_REPORT_LIMITS.headlineChars);
  assert.deepEqual(report.categories.map((category) => category.id), ['api', 'e2e', 'real-behavior', 'other']);
  const api = report.categories[0];
  assert.equal(api.summary.length, 1500);
  assert.equal(api.items.length, 30);
  assert.ok(api.items.every((item) => item.name.length <= 400 && item.what.length <= 800));
  assert.equal(api.items[0].status, 'passed');
  assert.equal(api.items[1].status, 'passed');
  assert.equal(api.items[2].status, 'unknown');
  assert.equal('impact' in api.items[0], false);
  assert.equal('impact' in api.items[1], false);
  assert.equal(api.gaps.length, 12);
  assert.ok(api.gaps.every((gap) => gap.length <= 500));
  assert.equal(report.categories[1].summary, '');
  assert.deepEqual(report.categories[1].items, []);

  assert.equal(report.failures.length, 20);
  assert.ok(report.failures.every((failure) => failure.finding.length <= 800 && failure.next.length <= 800));
  assert.equal(report.gaps.length, 12);
  assert.ok(report.gaps.every((gap) => gap.title.length <= 300 && gap.detail.length <= 1000));
  assert.equal(report.gaps[0].severity, 'warn');
  assert.equal(report.gaps[1].severity, 'info');
  assert.equal(report.droppedCitations, 0);
});

test('fingerprint is canonical over normalized input and includes locale', () => {
  const input = makeInput();
  const first = fingerprintAcceptanceReportInput(input);
  const reordered = Object.fromEntries(Object.entries(input).reverse());
  assert.match(first, /^[0-9a-f]{64}$/);
  assert.equal(fingerprintAcceptanceReportInput(reordered), first);
  assert.equal(fingerprintAcceptanceReportInput({ ...input, unknownExtra: 'drop-me' }), first);
  assert.notEqual(fingerprintAcceptanceReportInput(makeInput({ locale: 'en' })), first);
  assert.notEqual(fingerprintAcceptanceReportInput(makeInput({ verdict: { ...input.verdict, label: '另一个结论' } })), first);
  assert.equal(
    fingerprintAcceptanceReportInput(makeInput({ locale: 'en' })),
    fingerprintAcceptanceReportInput(makeInput({ locale: 'en' })),
  );

  const normalized = normalizeAcceptanceReportInput(input);
  assert.equal(normalized.version, 1);
  assert.deepEqual(Object.keys(normalized), [
    'version', 'sessionId', 'agentId', 'requestTurn', 'requestAt', 'nodeId', 'nodeTitle',
    'templateId', 'locale', 'snapshotAt', 'verdict', 'counts', 'criteria', 'cases',
  ]);
  assert.equal('unknownExtra' in normalized, false);
  assert.equal(normalizeAcceptanceReportInput({ ...input, verdict: { ...input.verdict, tone: undefined } }).verdict.tone, '');

  const withExtraCaseKey = makeInput({ cases: [{ ...makeCase('C-01', 'failed'), secret: 'nope' }] });
  const normalizedCase = normalizeAcceptanceReportInput(withExtraCaseKey).cases[0];
  assert.equal('secret' in normalizedCase, false);
  assert.equal(normalizedCase.originalTitle, 'case C-01');

  // Every normalized field survives a second pass (idempotent canonical form).
  assert.deepEqual(normalizeAcceptanceReportInput(normalized), normalized);
});

test('apply wires the acceptance route to the harness LLM and default model lazily', async () => {
  const routes = [];
  const services = {};
  const ctx = {
    effect(fn) { return fn(); },
    connection: { fetch: { register(config) { routes.push(config); return () => {}; } } },
    tools: { register() { return () => {}; } },
    get(name) { return services[name]; },
  };
  apply(ctx);
  const route = routes.find((entry) => entry.path === ACCEPTANCE_REPORT_ROUTE);
  assert.ok(route);
  assert.deepEqual(route.methods, ['POST']);
  assert.equal(route.requestBody, 'buffered');

  const request = (body) => route.fetch(new Request(`http://localhost${ACCEPTANCE_REPORT_ROUTE}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }));

  let response = await request({ input: makeInput() });
  assert.equal(response.status, 503);
  let body = JSON.parse(await response.text());
  assert.equal(body.error.code, 'pstack-observer/llm-unavailable');

  const llm = makeJsonLlm();
  services.llm = llm;
  response = await request({ input: makeInput() });
  assert.equal(response.status, 503);
  body = JSON.parse(await response.text());
  assert.equal(body.error.code, 'pstack-observer/model-unavailable');

  services.agentDefaultModel = {
    currentSelection: () => ({ provider: 'deepseek', model: 'deepseek-chat', reasoningEffort: 'high', extra: 'ignored' }),
  };
  response = await request({ input: makeInput() });
  assert.equal(response.status, 200);
  body = JSON.parse(await response.text());
  assert.equal(body.ok, true);
  assert.deepEqual(body.value.report.model, { provider: 'deepseek', model: 'deepseek-chat' });
  assert.equal(body.value.report.cached, false);
  assert.equal(llm.calls.length, 1);
  assert.equal(llm.calls[0].provider, 'deepseek');
  assert.equal(llm.calls[0].model, 'deepseek-chat');
  assert.equal(llm.calls[0].reasoningEffort, 'high');

  // The handler cache serves the second call without another model call.
  response = await request({ input: makeInput() });
  const cached = JSON.parse(await response.text());
  assert.equal(cached.value.report.cached, true);
  assert.equal(llm.calls.length, 1);
});
