/**
 * Open the packaged guide in the machine's default browser.
 *
 * Desktop renderers load the Client over file:// and may deny window.open from
 * an embedded iframe. This helper keeps the browser hand-off on the Host: a
 * tiny loopback-only HTTP server serves the one self-contained guide file under
 * an unguessable path token, and the Host launches that URL with the native
 * default-browser command for macOS, Windows, or Linux.
 */
import { spawn as nodeSpawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

export const GUIDE_FILE = fileURLToPath(new URL('../guide/pstack-使用指南.html', import.meta.url));
export const GUIDE_SKIN_THEMES = Object.freeze({
  blueprint: 'dark',
  jade: 'dark',
  dusk: 'dark',
  daylight: 'light',
});
export const GUIDE_SKINS = Object.freeze(Object.keys(GUIDE_SKIN_THEMES));

export function normalizeGuideSkin(value) {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(GUIDE_SKIN_THEMES, value) ? value : 'blueprint';
}

/** Theme the guide's CSS expects for a skin; unknown ids fall back to the default dark one. */
export function guideSkinTheme(skin) {
  return GUIDE_SKIN_THEMES[normalizeGuideSkin(skin)];
}

/** Prepare the standalone page for the chosen workbench skin. */
export function browserGuideHtml(html, skin) {
  const raw = typeof html === 'string' ? html : '';
  const chosen = normalizeGuideSkin(skin);
  return raw.replace(
    /<html\b[^>]*>/i,
    `<html lang="zh-CN" data-theme="${guideSkinTheme(chosen)}" data-skin="${chosen}">`,
  );
}

/** Native command and arguments that ask the OS to open one http(s) URL. */
export function guideLaunchCommand(platform, url, env = process.env) {
  if (platform === 'darwin') return { command: '/usr/bin/open', args: [url], verbatim: false };
  if (platform === 'win32') {
    // `start ""` treats the empty first argument as the window title.
    return {
      command: env.ComSpec || env.COMSPEC || 'cmd.exe',
      args: ['/d', '/s', '/c', `start "" "${url}"`],
      verbatim: true,
    };
  }
  return { command: 'xdg-open', args: [url], verbatim: false };
}

/**
 * Launch the default browser and resolve once the launcher exits successfully.
 * A launcher that stays alive past the short watch window counts as launched.
 */
export function openInDefaultBrowser(url, options = {}) {
  const platform = options.platform || process.platform;
  const spawnImpl = options.spawnImpl || nodeSpawn;
  const timeoutMs = options.timeoutMs || 3000;
  const spec = guideLaunchCommand(platform, url, options.env || process.env);
  return new Promise((resolve, reject) => {
    let child;
    try {
      child = spawnImpl(spec.command, spec.args, {
        detached: true,
        stdio: 'ignore',
        windowsHide: true,
        windowsVerbatimArguments: spec.verbatim,
      });
    } catch (error) {
      reject(error);
      return;
    }
    let settled = false;
    const finish = (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { child.unref(); } catch { /* already gone */ }
      if (error) reject(error);
      else resolve();
    };
    const timer = setTimeout(() => finish(), timeoutMs);
    if (typeof timer.unref === 'function') timer.unref();
    child.once('error', finish);
    child.once('exit', (code, signal) => {
      if (code === 0) finish();
      else finish(new Error(`Browser launcher exited with ${code === null ? signal : `code ${code}`}.`));
    });
  });
}

export function createGuideBrowser(options = {}) {
  const guideFile = options.guideFile || GUIDE_FILE;
  const readGuide = options.readGuide || (() => readFile(guideFile, 'utf8'));
  const launch = options.launch || ((url) => openInDefaultBrowser(url, {
    platform: options.platform,
    spawnImpl: options.spawnImpl,
    timeoutMs: options.timeoutMs,
  }));
  const makeToken = options.tokenFactory || (() => randomBytes(18).toString('base64url'));
  let server = null;
  let origin = '';
  let token = '';

  function send(response, status, type, body, extra = {}) {
    response.writeHead(status, {
      'content-type': type,
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...extra,
    });
    response.end(body);
  }

  async function start() {
    if (server && server.listening) return;
    token = makeToken();
    const candidate = http.createServer(async (request, response) => {
      try {
        const target = new URL(request.url || '/', 'http://127.0.0.1');
        if (target.pathname !== `/guide/${token}`) {
          send(response, 404, 'text/plain; charset=utf-8', 'Not found.');
          return;
        }
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          send(response, 405, 'text/plain; charset=utf-8', 'Method not allowed.', { allow: 'GET, HEAD' });
          return;
        }
        const skin = normalizeGuideSkin(target.searchParams.get('skin'));
        const html = browserGuideHtml(await readGuide(), skin);
        if (request.method === 'HEAD') {
          response.writeHead(200, {
            'content-type': 'text/html; charset=utf-8',
            'cache-control': 'no-store',
            'x-content-type-options': 'nosniff',
          });
          response.end();
          return;
        }
        send(response, 200, 'text/html; charset=utf-8', html);
      } catch {
        send(response, 500, 'text/plain; charset=utf-8', 'Guide unavailable.');
      }
    });
    await new Promise((resolve, reject) => {
      const onError = (error) => reject(error);
      candidate.once('error', onError);
      candidate.listen(0, '127.0.0.1', () => {
        candidate.off('error', onError);
        resolve();
      });
    });
    const address = candidate.address();
    server = candidate;
    origin = `http://127.0.0.1:${address.port}`;
  }

  return {
    async open(requestedSkin) {
      const skin = normalizeGuideSkin(requestedSkin);
      await start();
      await launch(`${origin}/guide/${token}?skin=${skin}`);
      return { skin };
    },
    async localUrl(skin) {
      await start();
      return `${origin}/guide/${token}?skin=${normalizeGuideSkin(skin)}`;
    },
    async close() {
      const active = server;
      server = null;
      origin = '';
      token = '';
      if (!active) return;
      if (typeof active.closeAllConnections === 'function') active.closeAllConnections();
      await new Promise((resolve) => active.close(() => resolve()));
    },
  };
}
