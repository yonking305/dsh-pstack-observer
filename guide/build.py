#!/usr/bin/env python3
"""Build the self-contained HTML edition from pstack-使用指南.md."""

from __future__ import annotations

from html import escape
from pathlib import Path
import re

from lxml import etree, html as lxml_html
from markdown_it import MarkdownIt
from markdown_it.token import Token


ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"
SOURCE = ROOT / "pstack-使用指南.md"
OUTPUT = ROOT / "pstack-使用指南.html"

COPY_ICON = (
    '<svg viewBox="0 0 24 24" aria-hidden="true">'
    '<rect x="8" y="8" width="11" height="11" rx="2"/>'
    '<path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'
    "</svg>"
)

SEARCH_ICON = (
    '<svg viewBox="0 0 24 24" aria-hidden="true">'
    '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.2 4.2"/>'
    "</svg>"
)


def raw_inline(markup: str) -> Token:
    token = Token("html_inline", "", 0)
    token.content = markup
    return token


def render_fence(tokens, idx, options, env):
    token = tokens[idx]
    info = token.info.strip().split()[0] if token.info.strip() else "text"
    label = escape(info or "text")
    code = escape(token.content, quote=False)
    return (
        f'<figure class="code-block" data-lang="{label}">'
        f'<figcaption><span class="code-lang">{label}</span>'
        f'<button class="copy-code" type="button" aria-label="复制代码">'
        f'{COPY_ICON}<span class="copy-label">复制</span></button></figcaption>'
        f'<pre><code class="language-{label}">{code}</code></pre></figure>\n'
    )


md = MarkdownIt(
    "commonmark",
    {"html": True, "linkify": False, "typographer": False},
).enable("table")
md.renderer.rules["fence"] = render_fence

source = SOURCE.read_text(encoding="utf-8")
first_chapter = source.index("## 一、")
preface_md = source[:first_chapter]
preface_md = preface_md.split("\n", 1)[1]
preface_md = preface_md.split("## 目录", 1)[0]
preface_md = re.sub(r"\n---\s*$", "", preface_md.strip()).strip()
chapters_md = source[first_chapter:].strip() + "\n"

tokens = md.parse(chapters_md)
chapters: list[dict] = []
current_chapter: dict | None = None
chapter_counter = 0

for index, token in enumerate(tokens):
    if token.type != "heading_open":
        continue
    inline = tokens[index + 1]
    if token.tag == "h2":
        match = re.match(r"^([一二三四五六七八九十]+)、\s*(.+)$", inline.content)
        if not match:
            raise SystemExit(f"Unexpected chapter heading: {inline.content!r}")
        chapter_counter += 1
        cn, title = match.groups()
        number = f"{chapter_counter:02d}"
        heading_id = f"ch-{chapter_counter}"
        token.attrSet("id", heading_id)
        token.attrSet("class", "chapter-title")
        token.attrSet("data-num", number)
        inline.children[0].content = title
        inline.children.insert(
            0,
            raw_inline(
                f'<span class="chapter-meta"><span class="chapter-no">{number}</span>'
                f'<span class="chapter-kicker">第{cn}章</span></span>'
            ),
        )
        clean_title = re.sub(r"[`*]", "", title)
        current_chapter = {
            "id": heading_id,
            "number": chapter_counter,
            "title": clean_title,
            "subs": [],
        }
        chapters.append(current_chapter)
    elif token.tag == "h3":
        match = re.match(r"^(\d+)\.(\d+)\s+(.+)$", inline.content)
        if not match:
            raise SystemExit(f"Unexpected section heading: {inline.content!r}")
        major, minor, title = match.groups()
        if current_chapter is None:
            raise SystemExit("Section heading appeared before the first chapter")
        heading_id = f"sec-{major}-{minor}"
        section_no = f"{major}.{minor}"
        token.attrSet("id", heading_id)
        inline.children[0].content = title
        inline.children.insert(
            0, raw_inline(f'<span class="section-no">{section_no}</span>')
        )
        clean_title = re.sub(r"[`*]", "", title)
        current_chapter["subs"].append(
            {"id": heading_id, "no": section_no, "title": clean_title}
        )

rendered = md.renderer.render(tokens, md.options, {})
fragment = lxml_html.fragment_fromstring(rendered, create_parent="div")
heading_titles = {chapter["id"]: chapter["title"] for chapter in chapters}
for chapter in chapters:
    for sub in chapter["subs"]:
        heading_titles[sub["id"]] = f"{sub['no']} {sub['title']}"

last_heading_id = ""
for element in list(fragment.iter()):
    if element.tag in {"h2", "h3"}:
        last_heading_id = element.get("id", "")
    elif element.tag == "a":
        href = element.get("href", "")
        if href.startswith("http"):
            element.set("target", "_blank")
            element.set("rel", "noopener noreferrer")
    elif element.tag == "li":
        text = element.text or ""
        if text.startswith("[ ] "):
            element.text = text[4:].lstrip()
            box = etree.Element("span")
            box.set("class", "task-box")
            box.set("aria-hidden", "true")
            element.insert(0, box)
            element.set("class", (element.get("class", "") + " task-item").strip())
    elif element.tag == "table":
        header_cells = element.xpath("./thead/tr/th")
        columns = len(header_cells)
        indexed = bool(header_cells) and "".join(header_cells[0].itertext()).strip() == "#"
        wrapper = etree.Element("div")
        wrapper.set(
            "class",
            f"table-shell cols-{min(columns, 6)}" + (" indexed" if indexed else ""),
        )
        wrapper.set("role", "region")
        wrapper.set("aria-label", f"{heading_titles.get(last_heading_id, '指南')} 数据表")
        wrapper.set("tabindex", "0")
        parent = element.getparent()
        position = parent.index(element)
        parent.remove(element)
        wrapper.append(element)
        parent.insert(position, wrapper)

article_html = "\n".join(
    etree.tostring(child, encoding="unicode", method="html") for child in fragment
)

preface_html = md.render(preface_md)

toc_parts: list[str] = []
for chapter in chapters:
    subs = []
    if chapter["subs"]:
        sub_links = "\n".join(
            f'<li><a href="#{sub["id"]}"><span class="sub-num">{sub["no"]}</span>'
            f'<span>{escape(sub["title"])}</span></a></li>'
            for sub in chapter["subs"]
        )
        subs.append(f'<ol class="toc-subs" aria-label="本章小节">\n{sub_links}\n</ol>')
    toc_parts.append(
        f'<li class="toc-chapter" data-chapter="{chapter["number"]}">'
        f'<a class="toc-link" href="#{chapter["id"]}">'
        f'<span class="toc-num">{chapter["number"]:02d}</span>'
        f'<span class="toc-title">{escape(chapter["title"])}</span></a>'
        f'{"".join(subs)}</li>'
    )
toc_html = "\n".join(toc_parts)

css = (ASSETS / "style.css").read_text(encoding="utf-8")
js = (ASSETS / "app.js").read_text(encoding="utf-8")

template = r"""<!doctype html>
<html lang="zh-CN" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="description" content="pstack 使用指南。覆盖核心理念、Cursor 与多种 agent 的安装、22 个 playbook、60 个技能、24 条原则、文字风格、并行、自治、验证、配方与常见坑。">
  <meta name="generator" content="guide/build.py">
  <title>pstack 使用指南 · 从原则到验证的现场手册</title>
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23172820'/%3E%3Ctext x='9' y='46' font-family='Georgia,serif' font-size='46' font-style='italic' font-weight='700' fill='%23f1e8d6'%3Ep%3C/text%3E%3Ccircle cx='47' cy='42' r='5' fill='%23ff7448'/%3E%3C/svg%3E">
  <script>
    (() => {
      try {
        const root = document.documentElement;
        const skinThemes = { blueprint: "dark", jade: "dark", dusk: "dark", daylight: "light" };
        const params = new URLSearchParams(location.search);
        const requested = params.get("theme");
        const explicit = requested === "dark" || requested === "light" ? requested : "";
        const requestedSkin = params.get("skin");
        let skin = "";
        if (Object.prototype.hasOwnProperty.call(skinThemes, requestedSkin)) {
          skin = requestedSkin;
          root.dataset.skin = skin;
        } else if (Object.prototype.hasOwnProperty.call(skinThemes, root.dataset.skin || "")) {
          // Server-tagged hand-off (browserGuideHtml) already names the skin on <html>.
          skin = root.dataset.skin;
        }
        if (skin) {
          // The skin owns its theme, so a saved dark choice never flips a light skin to dark.
          root.dataset.theme = explicit || skinThemes[skin];
        } else {
          const saved = localStorage.getItem("pstack-guide-theme");
          if ([requested, saved].includes("dark")) root.dataset.theme = "dark";
          else if (explicit) root.dataset.theme = explicit;
        }
      } catch (_) {}
    })();
  </script>
  <style>
__CSS__
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">跳到正文</a>
  <div class="reading-progress" aria-hidden="true"><span id="reading-progress-bar"></span></div>

  <div class="app-shell">
    <aside class="sidebar" id="sidebar" aria-label="指南目录">
      <div class="sidebar-head">
        <a class="sidebar-brand" href="#cover" aria-label="回到封面">
          <span class="brand-word">pstack<span class="brand-dot">.</span></span>
          <span class="brand-edition">FIELD GUIDE <b>v0.15.51</b></span>
        </a>
        <button class="sidebar-close" type="button" aria-label="关闭目录">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>
        </button>
      </div>
      <p class="sidebar-note">从原则到验证的<br>工程实践速查</p>
      <nav class="toc" aria-label="章节目录">
        <p class="toc-label">CONTENTS / 章节目录</p>
        <ol class="toc-list">
__TOC__
        </ol>
      </nav>
      <div class="sidebar-foot">
        <span>12 CHAPTERS · 2026 EDITION</span>
        <span>OFFLINE · SINGLE FILE</span>
      </div>
    </aside>
    <div class="nav-scrim" aria-hidden="true"></div>

    <div class="reading-area">
      <header class="topbar">
        <button class="icon-btn menu-button" type="button" aria-label="打开目录" aria-controls="sidebar" aria-expanded="false">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
        <a class="mobile-brand" href="#cover" aria-label="pstack 使用指南封面">pstack<span>.</span></a>
        <div class="current-wrap" aria-live="off">
          <span class="current-kicker">正在阅读</span>
          <span class="current-chapter" id="current-chapter">开始阅读</span>
        </div>
        <div class="topbar-actions">
          <button class="pill-btn search-trigger" type="button" aria-label="搜索指南" aria-haspopup="dialog" aria-controls="search-dialog" aria-expanded="false">
            __SEARCH_ICON__<span class="btn-label">搜索</span><kbd class="search-shortcut">⌘K</kbd>
          </button>
          <button class="pill-btn theme-toggle" type="button" aria-label="切换到夜间模式" aria-pressed="false">
            <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.4 14.2A8.3 8.3 0 0 1 9.8 3.6 8.5 8.5 0 1 0 20.4 14.2Z"/></svg>
            <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>
            <span class="btn-label theme-label">夜间</span>
          </button>
          <a class="pill-btn browser-open" href="?mode=browser" target="_blank" rel="noopener noreferrer" aria-label="在浏览器中打开使用指南" title="在浏览器中打开使用指南">
            <span class="chrome-logo" aria-hidden="true"></span><span class="btn-label">浏览器</span>
          </a>
        </div>
      </header>

      <main id="main-content" tabindex="-1">
        <section class="cover" id="cover" aria-labelledby="hero-title">
          <div class="hero-grid">
            <div class="hero-copy">
              <p class="eyebrow"><span class="eyebrow-mark" aria-hidden="true"></span>FIELD GUIDE <span class="sep">/</span> 中文实践手册</p>
              <h1 class="hero-title" id="hero-title">
                <span class="hero-word">pstack<span class="hero-dot">.</span></span>
                <span class="hero-cn">使用指南</span>
              </h1>
              <p class="hero-lead">从理念、安装到验证与并行，<br>把 agent 的工作变成<span class="highlight-word">可复查的工程</span>。</p>
              <div class="hero-actions">
                <a class="btn btn-primary" href="#ch-1">开始阅读<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></a>
                <a class="btn btn-ghost" href="#ch-3">直达 playbook 速查</a>
              </div>
            </div>
            <div class="hero-stack" aria-hidden="true">
              <article class="stack-card stack-card--paper">
                <span class="stack-kicker">01 / PLAYBOOKS</span>
                <strong class="stack-number">22</strong>
                <span class="stack-name">任务步骤</span>
                <span class="stack-foot">按任务取步骤，另有 1 个兜底入口</span>
              </article>
              <article class="stack-card stack-card--orange">
                <span class="stack-kicker">02 / PRINCIPLES</span>
                <strong class="stack-number">24</strong>
                <span class="stack-name">纠偏词汇</span>
                <span class="stack-foot">一句名字，把偏离的工作拉回正轨</span>
              </article>
              <article class="stack-card stack-card--citron">
                <span class="stack-kicker">03 / SKILLS</span>
                <strong class="stack-number">60</strong>
                <span class="stack-name">单点能力</span>
                <span class="stack-foot">24 原则 · 3 入口 · 33 工作技能</span>
              </article>
            </div>
          </div>
          <div class="hero-facts">
            <div class="fact">
              <span class="fact-label">VERSION / 版本基线</span>
              <span class="fact-value">dsh-pstack 0.6.0<small>内置 pstack 0.15.51</small></span>
            </div>
            <div class="fact">
              <span class="fact-label">CHECKED / 核对日期</span>
              <span class="fact-value">2026-12-21<small>本机安装包与上游 main</small></span>
            </div>
            <div class="fact">
              <span class="fact-label">FORMAT / 阅读方式</span>
              <span class="fact-value">单文件 · 离线可用<small>12 章 · 22 张表 · 24 段代码</small></span>
            </div>
            <div class="hero-motto">
              <span class="motto-text">“If you want to go fast, go deep first.”</span>
              <span class="motto-source">pstack README</span>
            </div>
          </div>
        </section>

        <div class="article-shell">
          <section class="preface" aria-labelledby="preface-title">
            <div class="preface-head" id="preface-title">READ FIRST / 读前须知</div>
__PREFACE__
          </section>

          <article class="prose" id="guide-content" aria-label="pstack 使用指南正文">
__ARTICLE__
          </article>

          <footer class="colophon">
            <span>pstack 使用指南 · FIELD GUIDE</span>
            <span>基线 pstack 0.15.51 · 核对 2026-12-21</span>
            <span>单文件 HTML · 无外部依赖</span>
          </footer>
        </div>
      </main>
    </div>
  </div>

  <div class="search-dialog" id="search-dialog" role="dialog" aria-modal="true" aria-labelledby="search-kicker" hidden>
    <div class="search-backdrop" data-search-close></div>
    <section class="search-panel">
      <div class="search-head">
        <span class="search-kicker" id="search-kicker">SEARCH / 全文搜索</span>
        <button class="search-close" type="button" aria-label="关闭搜索">ESC</button>
      </div>
      <label class="search-field" for="search-input">
        __SEARCH_ICON__
        <span class="sr-only">搜索指南正文</span>
        <input id="search-input" type="search" placeholder="搜索 playbook、原则或问题…" autocomplete="off" autocapitalize="off" spellcheck="false" aria-controls="search-results">
      </label>
      <div class="search-results" id="search-results" aria-live="polite"></div>
      <div class="search-foot"><span>↑↓ 选择 · Enter 打开 · Esc 关闭</span><span>12 章 · 全文匹配</span></div>
    </section>
  </div>

  <button class="back-to-top" type="button" aria-label="回到顶部" title="回到顶部" tabindex="-1">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>
  </button>

  <script>
__JS__
  </script>
</body>
</html>
"""

html_output = (
    template.replace("__CSS__", css)
    .replace("__TOC__", toc_html)
    .replace("__SEARCH_ICON__", SEARCH_ICON)
    .replace("__PREFACE__", preface_html.strip())
    .replace("__ARTICLE__", article_html)
    .replace("__JS__", js)
)
OUTPUT.write_text(html_output, encoding="utf-8")
print(f"wrote {OUTPUT.name}: {len(html_output):,} characters, {len(chapters)} chapters")
