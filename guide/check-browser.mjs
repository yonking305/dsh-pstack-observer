#!/usr/bin/env node
/**
 * Browser verification for pstack-使用指南.html.
 * Uses the installed Chrome over a local CDP port. No project dependencies.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.join(here, "pstack-使用指南.html");
const chromePath = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const evidenceDir = "/tmp/pstack-guide-html-evidence";
const reportsDir = path.join(here, "reports");
fs.mkdirSync(reportsDir, { recursive: true });
const reportPath = path.join(reportsDir, "html-browser-report.txt");
fs.mkdirSync(evidenceDir, { recursive: true });

const fileUrl = pathToFileURL(htmlPath).href;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const checks = [];
function check(name, passed, detail = "") {
  checks.push({ name, passed: Boolean(passed), detail: String(detail) });
  console.log(`[${passed ? "PASS" : "FAIL"}] ${name}${detail !== "" ? `: ${detail}` : ""}`);
}

function getPort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

class CDP {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.nextId = 1;
    this.pending = new Map();
    this.handlers = new Map();
  }
  async open() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(`${message.error.message}: ${JSON.stringify(message.error.data || "")}`));
        else pending.resolve(message.result);
        return;
      }
      for (const handler of this.handlers.get(message.method) || []) handler(message.params);
    });
  }
  on(method, handler) {
    if (!this.handlers.has(method)) this.handlers.set(method, []);
    this.handlers.get(method).push(handler);
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    this.ws.close();
  }
}

const port = await getPort();
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), "pstack-guide-cdp-"));
const chrome = spawn(
  chromePath,
  [
    `--remote-debugging-port=${port}`,
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--no-first-run",
    "--no-default-browser-check",
    `--user-data-dir=${userDir}`,
    "--window-size=1440,1100",
    "--force-device-scale-factor=1",
    "about:blank",
  ],
  { stdio: ["ignore", "ignore", "pipe"] },
);
let chromeErr = "";
chrome.stderr.on("data", (chunk) => (chromeErr += chunk.toString()));

let cdp;
let exitCode = 0;
const errors = [];
try {
  let target;
  for (let attempt = 0; attempt < 80; attempt++) {
    try {
      const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      target = pages.find((page) => page.type === "page");
      if (target) break;
    } catch (_) {}
    await sleep(100);
  }
  if (!target) throw new Error(`Chrome did not expose a page target: ${chromeErr.slice(-400)}`);
  cdp = new CDP(target.webSocketDebuggerUrl);
  await cdp.open();
  const send = cdp.send.bind(cdp);
  cdp.on("Runtime.exceptionThrown", (event) =>
    errors.push(event.exceptionDetails?.exception?.description || event.exceptionDetails?.text || "exception"),
  );
  cdp.on("Runtime.consoleAPICalled", (event) => {
    if (event.type === "error") errors.push(event.args.map((arg) => arg.value || arg.description).join(" "));
  });
  cdp.on("Log.entryAdded", (event) => {
    if (event.entry.level === "error") errors.push(`${event.entry.source}: ${event.entry.text}`);
  });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Log.enable");
  await send("Network.enable");

  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    }
    return result.result?.value;
  };
  const navigate = async (url, wait = 850) => {
    await send("Page.navigate", { url });
    for (let i = 0; i < 80; i++) {
      await sleep(80);
      try {
        if ((await evaluate("document.readyState")) === "complete") break;
      } catch (_) {}
    }
    await sleep(wait);
  };
  const viewport = async (width, height, mobile = false, deviceScaleFactor = 1) => {
    await send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      mobile,
      deviceScaleFactor,
      screenWidth: width,
      screenHeight: height,
    });
  };
  const screenshot = async (name) => {
    const { data } = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
    const file = path.join(evidenceDir, name);
    fs.writeFileSync(file, Buffer.from(data, "base64"));
    return file;
  };
  const scrollTo = async (selector, offset = 92) => {
    const y = await evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return null;
      const top = el.getBoundingClientRect().top + window.scrollY - ${offset};
      window.scrollTo({ top, behavior: "instant" });
      return window.scrollY;
    })()`);
    await sleep(320);
    return y;
  };
  const click = async (selector) => {
    const rect = await evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return null;
      el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
    })()`);
    if (!rect) throw new Error(`Selector not found for click: ${selector}`);
    await sleep(120);
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: rect.x, y: rect.y });
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x: rect.x, y: rect.y, button: "left", clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: rect.x, y: rect.y, button: "left", clickCount: 1 });
    await sleep(240);
    return rect;
  };
  const key = async (keyValue, code, vk, modifiers = 0) => {
    await send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: keyValue, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: keyValue, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers });
    await sleep(180);
  };

  // 1. Desktop structure and first paint.
  await viewport(1440, 1100);
  await navigate(fileUrl);
  const desktop = await evaluate(`(() => {
    const q = (s) => document.querySelectorAll(s).length;
    const menu = document.querySelector(".menu-button");
    const sidebar = document.querySelector(".sidebar").getBoundingClientRect();
    return {
      title: document.title,
      lang: document.documentElement.lang,
      theme: document.documentElement.dataset.theme,
      chapters: q("#guide-content > h2"),
      sections: q("#guide-content > h3"),
      tables: q(".table-shell"),
      codeBlocks: q(".code-block"),
      copyButtons: q(".copy-code"),
      taskItems: q(".task-item"),
      tocChapters: q(".toc-chapter"),
      tocSubs: q(".toc-subs a"),
      externalLinks: q("#guide-content a[href^='http']"),
      menuDisplay: getComputedStyle(menu).display,
      sidebarVisible: sidebar.left >= 0 && sidebar.width > 250,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      externalAssets: q("script[src], link[rel='stylesheet'], img[src]"),
    };
  })()`);
  check("desktop title and language", desktop.title.includes("pstack 使用指南") && desktop.lang === "zh-CN", `${desktop.title} / ${desktop.lang}`);
  check(
    "complete guide structure",
    desktop.chapters === 12 && desktop.sections === 56 && desktop.tables === 24 && desktop.codeBlocks === 24 && desktop.copyButtons === 24 && desktop.taskItems === 8 && desktop.tocChapters === 12 && desktop.tocSubs === 56 && desktop.externalLinks === 9,
    JSON.stringify(desktop),
  );
  check("desktop sidebar visible and menu hidden", desktop.sidebarVisible && desktop.menuDisplay === "none", `sidebar=${desktop.sidebarVisible}, menu=${desktop.menuDisplay}`);
  check("no horizontal page overflow on desktop", desktop.overflow <= 1, `${desktop.overflow}px`);
  check("single-file HTML loads no external assets", desktop.externalAssets === 0, desktop.externalAssets);
  await screenshot("desktop-cover.png");

  // 2. Theme switch, persistence, and return to light.
  await click(".theme-toggle");
  await sleep(300);
  const darkState = await evaluate(`({ theme: document.documentElement.dataset.theme, label: document.querySelector(".theme-label").textContent, pressed: document.querySelector(".theme-toggle").getAttribute("aria-pressed") })`);
  check("theme button switches to dark", darkState.theme === "dark" && darkState.label === "日间" && darkState.pressed === "true", JSON.stringify(darkState));
  await screenshot("desktop-cover-dark.png");
  await navigate(fileUrl, 500);
  const persisted = await evaluate(`document.documentElement.dataset.theme`);
  check("dark theme persists after reload", persisted === "dark", persisted);
  await click(".theme-toggle");
  await sleep(250);
  check("theme button returns to light", (await evaluate("document.documentElement.dataset.theme")) === "light", "light");

  // 3. Chapter navigation, active TOC, typography, and wide table.
  await evaluate(`document.documentElement.style.scrollBehavior = "auto"`);
  await scrollTo("#ch-3");
  const atChapter3 = await evaluate(`({ active: document.querySelector(".toc-chapter.is-active")?.dataset.chapter, current: document.getElementById("current-chapter").textContent, progress: document.getElementById("reading-progress-bar").style.transform })`);
  check("TOC and topbar follow chapter 3", atChapter3.active === "3" && atChapter3.current.startsWith("03 /") && /scaleX\(0?\.\d+/.test(atChapter3.progress), JSON.stringify(atChapter3));
  await screenshot("desktop-chapter-3.png");

  await scrollTo("#sec-3-1", 88);
  const wideTable = await evaluate(`(() => { const box = document.querySelector("#sec-3-1 + .table-shell"); const table = box.querySelector("table"); return { cols: box.className, rows: table.rows.length, scrollWidth: box.scrollWidth, clientWidth: box.clientWidth, aria: box.getAttribute("aria-label"), focusable: box.tabIndex }; })()`);
  check("playbook table is wrapped, labelled, and scrollable if needed", wideTable.cols.includes("cols-5") && wideTable.cols.includes("indexed") && wideTable.rows === 23 && wideTable.aria.includes("速查表") && wideTable.focusable === 0, JSON.stringify(wideTable));
  await screenshot("desktop-playbook-table.png");

  await scrollTo("#sec-2-3", 88);
  await screenshot("desktop-installation.png");
  await scrollTo("#sec-9-4", 88);
  const activeSub = await evaluate(`({ active: document.querySelector(".toc-chapter.is-active")?.dataset.chapter, sub: document.querySelector(".toc-subs a.is-current")?.getAttribute("href"), backVisible: document.querySelector(".back-to-top").classList.contains("is-visible"), backTab: document.querySelector(".back-to-top").tabIndex })`);
  check("active subsection and back-to-top update on scroll", activeSub.active === "9" && activeSub.sub === "#sec-9-4" && activeSub.backVisible && activeSub.backTab === 0, JSON.stringify(activeSub));
  await screenshot("desktop-verification.png");

  // 4. Copy a shell command with a real pointer click.
  await click('.code-block[data-lang="sh"] .copy-code');
  await sleep(180);
  const copied = await evaluate(`(() => { const b = document.querySelector('.code-block[data-lang="sh"] .copy-code'); return { label: b.querySelector(".copy-label").textContent, copied: b.classList.contains("copied"), aria: b.getAttribute("aria-label") }; })()`);
  check("copy button reports success", copied.label === "已复制" && copied.copied && copied.aria === "代码已复制", JSON.stringify(copied));
  await sleep(1700);
  const copyReset = await evaluate(`document.querySelector('.code-block[data-lang="sh"] .copy-label').textContent`);
  check("copy button resets its label", copyReset === "复制", copyReset);

  // 5. Back-to-top button.
  await click(".back-to-top");
  let topY = 1;
  for (let i = 0; i < 30; i++) {
    await sleep(120);
    topY = await evaluate("window.scrollY");
    if (topY < 2) break;
  }
  check("back-to-top returns to the cover", topY < 2, `${topY}px`);

  // 6. Search dialog: open, type, highlight, keyboard navigation, Enter.
  await click(".search-trigger");
  await sleep(300);
  const searchOpen = await evaluate(`({ hidden: document.getElementById("search-dialog").hidden, focus: document.activeElement.id, chips: document.querySelectorAll(".search-chip").length, body: document.body.classList.contains("search-open") })`);
  check("search dialog opens with focus and suggestions", !searchOpen.hidden && searchOpen.focus === "search-input" && searchOpen.chips === 5 && searchOpen.body, JSON.stringify(searchOpen));
  await screenshot("desktop-search-empty.png");
  await send("Input.insertText", { text: "arena" });
  await sleep(350);
  const searchHits = await evaluate(`(() => { const results = [...document.querySelectorAll(".search-result")]; return { count: results.length, titles: results.slice(0, 4).map((a) => a.querySelector(".result-title").textContent), selected: document.querySelectorAll(".search-result.is-selected").length, marks: document.querySelectorAll(".search-result mark").length, summary: document.querySelector(".search-summary")?.textContent || "", firstHref: results[0]?.getAttribute("href") || "", secondHref: results[1]?.getAttribute("href") || "" }; })()`);
  check("full-text search returns highlighted ranked sections", searchHits.count >= 3 && searchHits.selected === 1 && searchHits.marks > 0 && searchHits.summary.includes("相关章节"), JSON.stringify(searchHits));
  await screenshot("desktop-search-results.png");
  await key("ArrowDown", "ArrowDown", 40);
  const moved = await evaluate(`document.querySelector(".search-result.is-selected")?.getAttribute("href")`);
  check("ArrowDown moves the selected result", moved === searchHits.secondHref && moved !== searchHits.firstHref, `${moved}`);
  await key("ArrowUp", "ArrowUp", 38);
  await key("Enter", "Enter", 13);
  await sleep(450);
  const afterEnter = await evaluate(`({ hidden: document.getElementById("search-dialog").hidden, hash: location.hash, body: document.body.classList.contains("search-open"), top: location.hash ? (document.querySelector(location.hash)?.getBoundingClientRect().top ?? 9999) : 9999 })`);
  check("Enter opens the selected search result", afterEnter.hidden && afterEnter.hash === searchHits.firstHref && !afterEnter.body && afterEnter.top < 900, JSON.stringify(afterEnter));

  // 7. Keyboard shortcuts open and close search.
  await send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: "k", code: "KeyK", windowsVirtualKeyCode: 75, nativeVirtualKeyCode: 75, modifiers: 2 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "k", code: "KeyK", windowsVirtualKeyCode: 75, nativeVirtualKeyCode: 75, modifiers: 2 });
  await sleep(300);
  check("Ctrl/Cmd+K opens search", await evaluate(`!document.getElementById("search-dialog").hidden && document.activeElement.id === "search-input"`), "open");
  await key("Escape", "Escape", 27);
  check("Escape closes search", await evaluate(`document.getElementById("search-dialog").hidden && !document.body.classList.contains("search-open")`), "closed");

  // 8. Mobile: responsive layout, drawer navigation, article readability.
  await viewport(390, 844, true, 2);
  await navigate(`${fileUrl}?theme=light`, 900);
  const mobile = await evaluate(`(() => { const menu = document.querySelector(".menu-button"); const sidebar = document.querySelector(".sidebar").getBoundingClientRect(); const brand = document.querySelector(".mobile-brand"); return { width: innerWidth, theme: document.documentElement.dataset.theme, overflow: document.documentElement.scrollWidth - innerWidth, menuDisplay: getComputedStyle(menu).display, brandDisplay: getComputedStyle(brand).display, sidebarLeft: Math.round(sidebar.left), heroWordSize: parseFloat(getComputedStyle(document.querySelector(".hero-word")).fontSize), cols: getComputedStyle(document.querySelector(".hero-grid")).gridTemplateColumns }; })()`);
  check("mobile layout has no horizontal overflow and shows menu", mobile.width === 390 && mobile.overflow <= 1 && mobile.menuDisplay !== "none" && mobile.brandDisplay !== "none" && mobile.sidebarLeft < -200, JSON.stringify(mobile));
  await screenshot("mobile-cover.png");
  await click(".menu-button");
  await sleep(380);
  const navOpen = await evaluate(`(() => { const r = document.getElementById("sidebar").getBoundingClientRect(); return { open: document.body.classList.contains("nav-open"), left: Math.round(r.left), width: Math.round(r.width), expanded: document.querySelector(".menu-button").getAttribute("aria-expanded") }; })()`);
  check("mobile menu opens the off-canvas index", navOpen.open && navOpen.left >= -1 && navOpen.width <= 390 && navOpen.expanded === "true", JSON.stringify(navOpen));
  await screenshot("mobile-navigation.png");
  await click('.toc-chapter[data-chapter="3"] > .toc-link');
  let mobileAfterLink = null;
  for (let i = 0; i < 40; i++) {
    await sleep(120);
    mobileAfterLink = await evaluate(`({ open: document.body.classList.contains("nav-open"), hash: location.hash, scrollY: Math.round(window.scrollY), active: document.querySelector(".toc-chapter.is-active")?.dataset.chapter, overflow: document.documentElement.scrollWidth - innerWidth })`);
    if (!mobileAfterLink.open && mobileAfterLink.hash === "#ch-3" && mobileAfterLink.active === "3" && mobileAfterLink.scrollY > 500) break;
  }
  check("mobile chapter link closes drawer and reaches chapter 3", !mobileAfterLink.open && mobileAfterLink.hash === "#ch-3" && mobileAfterLink.scrollY > 500 && mobileAfterLink.active === "3" && mobileAfterLink.overflow <= 1, JSON.stringify(mobileAfterLink));
  await screenshot("mobile-chapter-3.png");
  await scrollTo("#sec-3-1", 80);
  const mobileTable = await evaluate(`(() => { const box = document.querySelector("#sec-3-1 + .table-shell"); return { client: box.clientWidth, scroll: box.scrollWidth, pageOverflow: document.documentElement.scrollWidth - innerWidth }; })()`);
  check("wide table scrolls inside its own container on mobile", mobileTable.scroll > mobileTable.client && mobileTable.pageOverflow <= 1, JSON.stringify(mobileTable));
  await screenshot("mobile-playbook-table.png");

  // 9. Runtime errors.
  check("no browser console or runtime errors", errors.length === 0, errors.join(" | ") || "none");

  const failed = checks.filter((item) => !item.passed);
  console.log(`\nRESULT: ${failed.length ? "FAIL" : "PASS"} (${checks.length - failed.length}/${checks.length} checks)`);
  console.log(`screenshots: ${evidenceDir}`);
  fs.writeFileSync(reportPath, `${checks.map((c) => `[${c.passed ? "PASS" : "FAIL"}] ${c.name}: ${c.detail}`).join("\n")}\n\nRESULT: ${failed.length ? "FAIL" : "PASS"} (${checks.length - failed.length}/${checks.length} checks)\n`);
  if (failed.length) exitCode = 1;
} catch (error) {
  console.error(error.stack || error);
  if (errors.length) console.error("browser errors:", errors.join("\n"));
  fs.writeFileSync(reportPath, `[FAIL] harness error: ${error.stack || error}\n`);
  exitCode = 2;
} finally {
  try { cdp?.close(); } catch (_) {}
  chrome.kill("SIGTERM");
  await sleep(300);
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch (_) {}
}
process.exit(exitCode);
