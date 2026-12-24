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

export const OVERVIEW_ROUTE = '/api/pstack-observer/overview';
export const SESSION_ROUTE = '/api/pstack-observer/session';
export const GUIDE_ROUTE = '/api/pstack-observer/guide';
export const OPEN_GUIDE_ROUTE = '/api/pstack-observer/guide/open';
export const FLOW_TEMPLATES_ROUTE = '/api/pstack-observer/flow-templates';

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
  const handlers = createHandlers(observer, { guideBrowser });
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
  ctx.effect(() => () => guideBrowser.close(), 'pstack-observer: guide browser cleanup');
  ctx.effect(() => ctx.tools.register(createPstackObserveTool(observer)), 'pstack-observer: tool');
}
