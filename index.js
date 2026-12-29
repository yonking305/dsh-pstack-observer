/**
 * dsh-pstack-observer Host plugin.
 *
 * The Host owns the incremental session index and every projection. The
 * browser only receives the normalized JSON frozen in docs/ARCHITECTURE.md.
 */
import { PstackObserver } from './lib/observer.js';
import { createPstackObserveTool } from './lib/tool.js';
import { createGuideBrowser } from './lib/guide-browser.js';
import { FLOW_TEMPLATES } from './lib/flow-templates.js';
import {
  ACCEPTANCE_REPORT_LIMITS,
  ACCEPTANCE_REPORT_PROMPT_VERSION,
  AcceptanceReportError,
  fingerprintAcceptanceReportInput,
  generateAcceptanceReport,
  normalizeAcceptanceReportInput,
  normalizeModelRoute,
} from './lib/acceptance-report.js';
import {
  filePreviewType,
  normalizePreviewPath,
  readPreviewFile,
  referencesFileInInsights,
} from './lib/file-preview.js';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const name = 'pstack-observer';
export const inject = ['connection', 'tools'];

export { PstackObserver, defaultSessionsRoot, parseSessionText, buildRunSummary } from './lib/observer.js';
export {
  analyzeSession,
  clipText,
  extractCatalog,
  isPstackSkill,
  playbookFromPath,
  skillFromSkillPath,
  summarizeToolCall,
  SKILL_VIA_ORDER,
  INSIGHT_LIMITS,
  PSTACK_SKILL_NAMES,
} from './lib/session-insight.js';
export {
  decodeZstdFrames,
  scanZstdFrames,
  createZstdFrameDecoder,
  NodePrivateZstdFrameDecoder,
  PublicZstdFrameDecoder,
} from './lib/zstd-frames.js';
export {
  createPstackObserveTool,
  renderOverviewMarkdown,
  renderSessionMarkdown,
  formatDuration,
  normalizeLimit,
} from './lib/tool.js';
export {
  GUIDE_FILE,
  GUIDE_SKINS,
  GUIDE_SKIN_THEMES,
  browserGuideHtml,
  createGuideBrowser,
  guideLaunchCommand,
  guideSkinTheme,
  normalizeGuideSkin,
  openInDefaultBrowser,
} from './lib/guide-browser.js';
export { FLOW_TEMPLATES, findFlowTemplate } from './lib/flow-templates.js';
export {
  ACCEPTANCE_REPORT_LIMITS,
  ACCEPTANCE_REPORT_PROMPT_VERSION,
  ACCEPTANCE_REPORT_SYSTEM_PROMPT,
  AcceptanceReportError,
  buildAcceptanceReportPrompt,
  extractJsonObject,
  fingerprintAcceptanceReportInput,
  generateAcceptanceReport,
  normalizeAcceptanceReportInput,
  normalizeAcceptanceReportOutput,
  normalizeModelRoute,
} from './lib/acceptance-report.js';
export {
  MAX_PREVIEW_BYTES,
  MAX_TEXT_PREVIEW_BYTES,
  filePreviewType,
  normalizePreviewPath,
  readPreviewFile,
  referencesFileInInsights,
} from './lib/file-preview.js';

export const OVERVIEW_ROUTE = '/api/pstack-observer/overview';
export const SESSION_ROUTE = '/api/pstack-observer/session';
export const GUIDE_ROUTE = '/api/pstack-observer/guide';
export const OPEN_GUIDE_ROUTE = '/api/pstack-observer/guide/open';
export const FLOW_TEMPLATES_ROUTE = '/api/pstack-observer/flow-templates';
export const FILE_ROUTE = '/api/pstack-observer/file';
export const ACCEPTANCE_REPORT_ROUTE = '/api/pstack-observer/acceptance-report';

const GUIDE_FILE = fileURLToPath(new URL('./guide/pstack-使用指南.html', import.meta.url));

function jsonResponse(status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

function errorMessage(error) {
  const message = error && typeof error.message === 'string' ? error.message : String(error);
  return message.length > 300 ? message.slice(0, 300) : message;
}

function errorResponse(status, code, message) {
  return jsonResponse(status, { ok: false, error: { code, message } });
}

/**
 * Build the HTTP handlers over one observer. Requests never carry a
 * filesystem path; the session id is only a lookup key in the index.
 * The guide route always serves the one packaged, self-contained HTML file.
 */
export function createHandlers(observer, options = {}) {
  const guideBrowser = options.guideBrowser || createGuideBrowser();
  const reportCache = new Map();
  const reportNow = typeof options.reportNow === 'function' ? options.reportNow : Date.now;
  const reportTimeoutMs = typeof options.reportTimeoutMs === 'number' ? options.reportTimeoutMs : undefined;
  const resolveLlm = () => {
    try {
      return typeof options.getLlm === 'function' ? options.getLlm() : options.llm;
    } catch {
      return undefined;
    }
  };
  const resolveRoute = () => {
    try {
      const route = typeof options.getModelRoute === 'function' ? options.getModelRoute() : options.modelRoute;
      return normalizeModelRoute(route);
    } catch {
      return undefined;
    }
  };
  return {
    async overview(request) {
      try {
        const url = new URL(request.url, 'http://localhost');
        const refresh = url.searchParams.get('refresh') === '1';
        const value = await observer.overview({ refresh });
        return jsonResponse(200, { ok: true, value });
      } catch (error) {
        return errorResponse(500, 'pstack-observer/failed', errorMessage(error));
      }
    },
    async session(request) {
      try {
        const url = new URL(request.url, 'http://localhost');
        const rawId = url.searchParams.get('id');
        const id = typeof rawId === 'string' ? rawId.trim() : '';
        if (!id) {
          return errorResponse(400, 'pstack-observer/missing-id', 'The id query parameter is required.');
        }
        const value = await observer.session(id);
        if (!value) {
          const shown = id.length > 200 ? `${id.slice(0, 200)}…` : id;
          return errorResponse(404, 'pstack-observer/not-found', `Session not found in indexed pstack runs: ${shown}`);
        }
        return jsonResponse(200, { ok: true, value });
      } catch (error) {
        return errorResponse(500, 'pstack-observer/failed', errorMessage(error));
      }
    },
    async file(request) {
      try {
        const url = new URL(request.url, 'http://localhost');
        const id = (url.searchParams.get('id') || '').trim();
        const rawPath = (url.searchParams.get('path') || '').trim();
        if (!id) return errorResponse(400, 'pstack-observer/missing-id', 'The id query parameter is required.');
        if (!rawPath) return errorResponse(400, 'pstack-observer/missing-path', 'The path query parameter is required.');
        const filePath = normalizePreviewPath(rawPath);
        if (!filePath) return errorResponse(400, 'pstack-observer/invalid-file-path', 'The path must be an absolute file path without traversal segments.');
        if (!filePreviewType(filePath)) return errorResponse(415, 'pstack-observer/unsupported-file-type', 'This file type cannot be previewed.');
        const target = await observer.session(id);
        if (!target) return errorResponse(404, 'pstack-observer/not-found', `Session not found in indexed pstack runs: ${id.slice(0, 200)}`);
        const root = target.rootSessionId && target.rootSessionId !== target.id
          ? (await observer.session(target.rootSessionId)) || target
          : target;
        const insights = [root];
        for (const sub of root.subagents || []) {
          if (!sub || !sub.id) continue;
          const child = await observer.session(sub.id);
          if (child && insights.indexOf(child) === -1) insights.push(child);
        }
        if (insights.indexOf(target) === -1) insights.push(target);
        if (!referencesFileInInsights(insights, rawPath, filePath)) {
          return errorResponse(403, 'pstack-observer/file-not-referenced', 'The requested file is not referenced by this session.');
        }
        let loaded;
        try {
          loaded = await readPreviewFile(filePath);
        } catch (error) {
          if (error.code === 'ENOENT') return errorResponse(404, 'pstack-observer/file-not-found', 'The referenced file does not exist.');
          if (error.code === 'UNSUPPORTED_FILE_TYPE') return errorResponse(415, 'pstack-observer/unsupported-file-type', errorMessage(error));
          if (error.code === 'FILE_TOO_LARGE') return errorResponse(413, 'pstack-observer/file-too-large', errorMessage(error));
          if (error.code === 'SYMLINK' || error.code === 'NOT_FILE' || error.code === 'EACCES' || error.code === 'EPERM') {
            return errorResponse(403, 'pstack-observer/file-not-readable', errorMessage(error));
          }
          throw error;
        }
        const headers = {
          'content-type': loaded.type.contentType,
          'content-length': String(loaded.bytes.length),
          'cache-control': 'no-store',
          'x-content-type-options': 'nosniff',
        };
        if (loaded.type.contentType === 'image/svg+xml') headers['content-security-policy'] = "default-src 'none'; style-src 'unsafe-inline'; sandbox";
        return new Response(loaded.bytes, { status: 200, headers });
      } catch (error) {
        return errorResponse(500, 'pstack-observer/failed', errorMessage(error));
      }
    },
    async guide() {
      try {
        const html = await readFile(GUIDE_FILE, 'utf8');
        return new Response(html, {
          status: 200,
          headers: {
            'content-type': 'text/html; charset=utf-8',
            'cache-control': 'no-store',
            'x-content-type-options': 'nosniff',
          },
        });
      } catch (error) {
        return new Response(`Guide unavailable: ${errorMessage(error)}`, {
          status: 500,
          headers: {
            'content-type': 'text/plain; charset=utf-8',
            'cache-control': 'no-store',
          },
        });
      }
    },
    async flowTemplates() {
      return jsonResponse(200, { ok: true, value: { templates: FLOW_TEMPLATES } });
    },
    async acceptanceReport(request) {
      try {
        let rawText;
        try {
          rawText = typeof request?.text === 'function' ? await request.text() : '';
        } catch {
          return errorResponse(400, 'pstack-observer/invalid-report-input', 'The request body could not be read as text.');
        }
        if (Buffer.byteLength(rawText, 'utf8') > ACCEPTANCE_REPORT_LIMITS.requestBytes) {
          return errorResponse(413, 'pstack-observer/report-too-large', 'The acceptance report request exceeds the 512 KiB limit.');
        }
        let body;
        try {
          body = JSON.parse(rawText);
        } catch {
          return errorResponse(400, 'pstack-observer/invalid-report-input', 'The request body must be a JSON object with an input field.');
        }
        if (!body || typeof body !== 'object' || Array.isArray(body)) {
          return errorResponse(400, 'pstack-observer/invalid-report-input', 'The request body must be a JSON object with an input field.');
        }
        const input = normalizeAcceptanceReportInput(body.input);
        const llm = resolveLlm();
        const route = resolveRoute();
        if (!llm || typeof llm.stream !== 'function') {
          return errorResponse(503, 'pstack-observer/llm-unavailable', 'The harness LLM service is unavailable, so the acceptance report cannot be generated.');
        }
        if (!route) {
          return errorResponse(503, 'pstack-observer/model-unavailable', 'No default model route is available, so the acceptance report cannot be generated.');
        }
        const regenerate = body.regenerate === true;
        const fingerprint = fingerprintAcceptanceReportInput(input);
        const cacheKey = `${ACCEPTANCE_REPORT_PROMPT_VERSION}:${route.provider}:${route.model}:${fingerprint}`;
        if (!regenerate) {
          const hit = reportCache.get(cacheKey);
          if (hit && hit.expiresAt > reportNow()) {
            return jsonResponse(200, { ok: true, value: { report: { ...hit.report, cached: true } } });
          }
          if (hit) reportCache.delete(cacheKey);
        }
        const generated = await generateAcceptanceReport(input, {
          llm,
          route,
          timeoutMs: reportTimeoutMs,
          now: reportNow,
        });
        const report = { ...generated, cached: false };
        reportCache.delete(cacheKey);
        reportCache.set(cacheKey, { expiresAt: reportNow() + ACCEPTANCE_REPORT_LIMITS.cacheTtlMs, report });
        while (reportCache.size > ACCEPTANCE_REPORT_LIMITS.cacheMaxEntries) {
          const oldest = reportCache.keys().next().value;
          reportCache.delete(oldest);
        }
        return jsonResponse(200, { ok: true, value: { report } });
      } catch (error) {
        if (error instanceof AcceptanceReportError) return errorResponse(error.status, error.code, errorMessage(error));
        return errorResponse(500, 'pstack-observer/failed', errorMessage(error));
      }
    },
    async openGuide(request) {
      try {
        let requestedSkin = 'blueprint';
        try {
          const body = await request.json();
          if (body && typeof body.skin === 'string') requestedSkin = body.skin;
        } catch {
          // An empty or malformed body falls back to the default skin.
        }
        const result = await guideBrowser.open(requestedSkin);
        return jsonResponse(200, { ok: true, value: { opened: true, skin: result.skin } });
      } catch (error) {
        return errorResponse(503, 'pstack-observer/guide-open-failed', errorMessage(error));
      }
    },
  };
}

export function apply(ctx) {
  const observer = new PstackObserver();
  const guideBrowser = createGuideBrowser();
  const handlers = createHandlers(observer, {
    guideBrowser,
    // Services resolve lazily per request: the LLM and default-model surfaces
    // stay optional, and a deployment without them still registers every route
    // and answers 503 instead of failing at apply time.
    getLlm: () => (typeof ctx.get === 'function' ? ctx.get('llm') : undefined),
    getModelRoute: () => {
      if (typeof ctx.get !== 'function') return undefined;
      const service = ctx.get('agentDefaultModel');
      return service && typeof service.currentSelection === 'function' ? service.currentSelection() : undefined;
    },
  });
  ctx.effect(() => ctx.connection.fetch.register({
    path: OVERVIEW_ROUTE,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: handlers.overview,
  }), 'pstack-observer: overview route');
  ctx.effect(() => ctx.connection.fetch.register({
    path: SESSION_ROUTE,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: handlers.session,
  }), 'pstack-observer: session route');
  ctx.effect(() => ctx.connection.fetch.register({
    path: FILE_ROUTE,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: handlers.file,
  }), 'pstack-observer: file preview route');
  ctx.effect(() => ctx.connection.fetch.register({
    path: GUIDE_ROUTE,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: handlers.guide,
  }), 'pstack-observer: guide route');
  ctx.effect(() => ctx.connection.fetch.register({
    path: OPEN_GUIDE_ROUTE,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: handlers.openGuide,
  }), 'pstack-observer: open guide in browser route');
  ctx.effect(() => ctx.connection.fetch.register({
    path: FLOW_TEMPLATES_ROUTE,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: handlers.flowTemplates,
  }), 'pstack-observer: flow template catalog route');
  ctx.effect(() => ctx.connection.fetch.register({
    path: ACCEPTANCE_REPORT_ROUTE,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: handlers.acceptanceReport,
  }), 'pstack-observer: acceptance report route');
  ctx.effect(() => () => guideBrowser.close(), 'pstack-observer: guide browser cleanup');
  ctx.effect(() => ctx.tools.register(createPstackObserveTool(observer)), 'pstack-observer: tool');
}
