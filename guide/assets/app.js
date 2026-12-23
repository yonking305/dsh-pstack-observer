(() => {
  "use strict";

  const root = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const byId = (id) => document.getElementById(id);

  // Theme -------------------------------------------------------------------
  const themeToggle = document.querySelector(".theme-toggle");
  const themeLabel = document.querySelector(".theme-label");

  function syncThemeControl() {
    const dark = root.dataset.theme === "dark";
    if (themeLabel) themeLabel.textContent = dark ? "日间" : "夜间";
    if (themeToggle) {
      themeToggle.setAttribute("aria-label", dark ? "切换到日间模式" : "切换到夜间模式");
      themeToggle.setAttribute("aria-pressed", String(dark));
      themeToggle.title = dark ? "切换到日间模式" : "切换到夜间模式";
    }
  }

  function setTheme(theme) {
    root.dataset.theme = theme;
    try {
      localStorage.setItem("pstack-guide-theme", theme);
    } catch (_) {
      // Storage can be disabled for local files. The switch still works for this view.
    }
    syncThemeControl();
  }

  syncThemeControl();
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      setTheme(root.dataset.theme === "dark" ? "light" : "dark");
    });
  }

  // Browser hand-off --------------------------------------------------------
  // Inside the observatory panel, a relative query would resolve against the
  // host application URL. Point the Chrome button at the packaged guide route
  // and carry the current workbench skin into the standalone browser tab.
  const browserOpen = document.querySelector(".browser-open");
  if (browserOpen && root.dataset.skin) {
    const skin = encodeURIComponent(root.dataset.skin);
    browserOpen.setAttribute(
      "href",
      root.dataset.embedded === "true"
        ? `/api/pstack-observer/guide?mode=browser&skin=${skin}`
        : `?mode=browser&skin=${skin}`
    );
  }

  // When focus sits inside the embedded guide, forward an otherwise
  // unhandled Escape to the observatory panel so the shortcut still closes it.
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (body.classList.contains("search-open") || body.classList.contains("nav-open")) return;
    if (root.dataset.embedded !== "true" || window.parent === window) return;
    try {
      window.parent.postMessage({ type: "pstack-guide-escape" }, "*");
    } catch (_) {
      // Cross-origin parents simply keep native iframe behavior.
    }
  });

  // Mobile navigation -------------------------------------------------------
  const menuButton = document.querySelector(".menu-button");
  const sidebar = byId("sidebar");
  const sidebarClose = document.querySelector(".sidebar-close");
  const navScrim = document.querySelector(".nav-scrim");
  const mobileQuery = window.matchMedia("(max-width: 1023px)");

  function setNav(open, restoreFocus = false) {
    body.classList.toggle("nav-open", open);
    if (menuButton) menuButton.setAttribute("aria-expanded", String(open));
    if (restoreFocus && menuButton && mobileQuery.matches) menuButton.focus();
  }

  if (menuButton) menuButton.addEventListener("click", () => setNav(true));
  if (sidebarClose) sidebarClose.addEventListener("click", () => setNav(false, true));
  if (navScrim) navScrim.addEventListener("click", () => setNav(false, true));
  if (sidebar) {
    sidebar.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (link && mobileQuery.matches) setNav(false);
    });
  }
  mobileQuery.addEventListener("change", (event) => {
    if (!event.matches) setNav(false);
  });

  // Reading progress, active chapter, and back-to-top -----------------------
  const progressBar = byId("reading-progress-bar");
  const currentChapter = byId("current-chapter");
  const backToTop = document.querySelector(".back-to-top");
  const chapterLinks = Array.from(document.querySelectorAll(".toc-chapter"));
  const headings = Array.from(document.querySelectorAll(".prose h2[id], .prose h3[id]"));
  const subLinks = Array.from(document.querySelectorAll(".toc-subs a"));
  let activeChapter = "";
  let activeHeading = "";
  let ticking = false;

  function headingChapter(id) {
    const match = id.match(/^(?:ch|sec)-(\d+)/);
    return match ? match[1] : "";
  }

  function updateReadingState() {
    ticking = false;
    const scrollTop = window.scrollY || window.pageYOffset || 0;
    const maxScroll = Math.max(1, root.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));
    if (progressBar) progressBar.style.transform = `scaleX(${progress})`;

    if (backToTop) {
      const visible = scrollTop > 680;
      backToTop.classList.toggle("is-visible", visible);
      backToTop.tabIndex = visible ? 0 : -1;
    }

    const threshold = window.innerHeight * 0.34;
    let current = headings[0] || null;
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top <= threshold) current = heading;
      else break;
    }
    if (!current) return;

    const headingId = current.id;
    const chapterNumber = headingChapter(headingId);
    if (headingId !== activeHeading) {
      document.querySelectorAll(".prose .is-current-heading").forEach((node) => {
        node.classList.remove("is-current-heading");
      });
      current.classList.add("is-current-heading");
      activeHeading = headingId;
      subLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${headingId}`;
        link.classList.toggle("is-current", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }

    if (chapterNumber && chapterNumber !== activeChapter) {
      activeChapter = chapterNumber;
      for (const item of chapterLinks) {
        const isActive = item.dataset.chapter === chapterNumber;
        item.classList.toggle("is-active", isActive);
        const mainLink = item.querySelector(".toc-link");
        if (mainLink) {
          if (isActive) mainLink.setAttribute("aria-current", "location");
          else mainLink.removeAttribute("aria-current");
        }
        if (isActive && currentChapter) {
          const titleNode = item.querySelector(".toc-title");
          const title = titleNode ? titleNode.textContent.trim() : "";
          currentChapter.textContent = `${String(chapterNumber).padStart(2, "0")} / ${title}`;
        }
      }
    }
  }

  function requestReadingUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateReadingState);
  }

  window.addEventListener("scroll", requestReadingUpdate, { passive: true });
  window.addEventListener("resize", requestReadingUpdate);
  updateReadingState();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
    });
  }

  // Copy code ---------------------------------------------------------------
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {
      // Fall through to the selection-based copy path.
    }
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "-9999px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    const previousFocus = document.activeElement;
    let copied = false;
    try {
      area.focus();
      area.select();
      copied = document.execCommand("copy");
    } catch (_) {
      copied = false;
    }
    area.remove();
    if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
    return copied;
  }

  document.querySelectorAll(".copy-code").forEach((button) => {
    button.addEventListener("click", async () => {
      const figure = button.closest(".code-block");
      const code = figure ? figure.querySelector("pre code") : null;
      if (!code) return;
      const label = button.querySelector(".copy-label");
      const original = label ? label.textContent : "复制";
      const copied = await copyText(code.textContent.replace(/\n$/, ""));
      if (label) label.textContent = copied ? "已复制" : "复制失败";
      button.classList.toggle("copied", copied);
      button.setAttribute("aria-label", copied ? "代码已复制" : "复制代码失败");
      window.setTimeout(() => {
        if (label) label.textContent = original;
        button.classList.remove("copied");
        button.setAttribute("aria-label", "复制代码");
      }, 1600);
    });
  });

  // Print -------------------------------------------------------------------
  const printButton = document.querySelector(".print-button");
  if (printButton) printButton.addEventListener("click", () => window.print());

  // Full-text search --------------------------------------------------------
  const dialog = byId("search-dialog");
  const searchTrigger = document.querySelector(".search-trigger");
  const searchInput = byId("search-input");
  const searchResults = byId("search-results");
  const searchClose = document.querySelector(".search-close");
  const article = byId("guide-content");
  const shortcutLabels = document.querySelectorAll(".search-shortcut");
  const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || "");
  shortcutLabels.forEach((label) => {
    label.textContent = isMac ? "⌘K" : "Ctrl K";
  });

  const cleanHeading = (heading) => {
    const clone = heading.cloneNode(true);
    clone.querySelectorAll(".chapter-meta, .section-no").forEach((node) => node.remove());
    return clone.textContent.replace(/\s+/g, " ").trim();
  };

  const searchIndex = [];
  let chapter = null;
  let record = null;
  if (article) {
    for (const child of Array.from(article.children)) {
      if (child.tagName === "H2") {
        chapter = {
          number: child.dataset.num || "",
          title: cleanHeading(child),
          id: child.id,
        };
        record = { ...chapter, title: chapter.title, text: "" };
        searchIndex.push(record);
      } else if (child.tagName === "H3") {
        if (!chapter) continue;
        record = {
          number: chapter.number,
          chapterTitle: chapter.title,
          title: cleanHeading(child),
          id: child.id,
          text: "",
        };
        searchIndex.push(record);
      } else if (record) {
        const text = child.textContent.replace(/\s+/g, " ").trim();
        if (text) record.text += `${record.text ? " " : ""}${text}`;
      }
    }
  }

  let hits = [];
  let selectedHit = 0;
  let lastFocus = null;
  const escapeHtml = (value) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  function highlight(text, terms) {
    const usable = terms.filter(Boolean).sort((a, b) => b.length - a.length);
    if (!usable.length) return escapeHtml(text);
    const matcher = new RegExp(`(${usable.map(escapeRegExp).join("|")})`, "gi");
    return text
      .split(matcher)
      .map((part, index) => (index % 2 === 1 ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part)))
      .join("");
  }

  function emptySearchMarkup() {
    const chips = ["arena", "验证", "权限", "playbook", "unslop"];
    return `
      <div class="search-empty">
        <strong>输入关键词，查整本指南。</strong><br>
        可搜章节标题、playbook、技能名、原则和正文。
        <div class="search-chip-row">
          ${chips.map((chip) => `<button class="search-chip" type="button" data-query="${chip}">${chip}</button>`).join("")}
        </div>
      </div>`;
  }

  function renderSearch(rawQuery) {
    const query = rawQuery.trim().toLowerCase();
    selectedHit = 0;
    if (!query) {
      hits = [];
      searchResults.innerHTML = emptySearchMarkup();
      return;
    }
    const terms = query.split(/\s+/).filter(Boolean);
    hits = searchIndex
      .map((item, order) => {
        const title = item.title.toLowerCase();
        const haystack = `${title} ${item.text.toLowerCase()}`;
        if (!terms.every((term) => haystack.includes(term))) return null;
        let score = 0;
        for (const term of terms) {
          if (title.includes(term)) score += 30;
          if (item.text.toLowerCase().includes(term)) score += 4;
        }
        return { item, order, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score || a.order - b.order)
      .slice(0, 12);

    if (!hits.length) {
      searchResults.innerHTML = `
        <div class="search-empty">
          <strong>没有找到匹配的内容。</strong><br>
          试试更短的词，例如 arena、验证、权限或 playbook。
        </div>`;
      return;
    }

    const firstTerm = terms[0];
    const items = hits
      .map(({ item }, index) => {
        const lowerText = item.text.toLowerCase();
        const at = lowerText.indexOf(firstTerm);
        let snippet = item.text;
        if (at >= 0) {
          const start = Math.max(0, at - 34);
          const end = Math.min(item.text.length, at + firstTerm.length + 78);
          snippet = `${start > 0 ? "…" : ""}${item.text.slice(start, end)}${end < item.text.length ? "…" : ""}`;
        }
        const where = item.chapterTitle ? `章节 ${item.number} · ${item.chapterTitle}` : `章节 ${item.number}`;
        return `
          <a class="search-result${index === 0 ? " is-selected" : ""}" href="#${escapeHtml(item.id)}" data-index="${index}">
            <span class="result-chapter">${escapeHtml(where)}</span>
            <span class="result-title">${highlight(item.title, terms)}</span>
            <span class="result-snippet">${highlight(snippet, terms)}</span>
          </a>`;
      })
      .join("");
    searchResults.innerHTML = `
      <p class="search-summary">找到 ${hits.length} 个相关章节 · 按相关度排序</p>
      ${items}`;
  }

  function selectHit(nextIndex) {
    if (!hits.length) return;
    selectedHit = (nextIndex + hits.length) % hits.length;
    searchResults.querySelectorAll(".search-result").forEach((link, index) => {
      link.classList.toggle("is-selected", index === selectedHit);
    });
    const active = searchResults.querySelector(".search-result.is-selected");
    if (active) active.scrollIntoView({ block: "nearest" });
  }

  function openSearch() {
    if (!dialog) return;
    setNav(false);
    lastFocus = document.activeElement;
    dialog.hidden = false;
    body.classList.add("search-open");
    if (searchTrigger) searchTrigger.setAttribute("aria-expanded", "true");
    searchInput.value = "";
    renderSearch("");
    window.requestAnimationFrame(() => searchInput.focus());
  }

  function closeSearch(restoreFocus = true) {
    if (!dialog || dialog.hidden) return;
    dialog.hidden = true;
    body.classList.remove("search-open");
    if (searchTrigger) searchTrigger.setAttribute("aria-expanded", "false");
    if (restoreFocus && lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  if (dialog && searchInput && searchResults) {
    if (searchTrigger) searchTrigger.addEventListener("click", openSearch);
    if (searchClose) searchClose.addEventListener("click", () => closeSearch());
    dialog.addEventListener("click", (event) => {
      if (event.target.closest("[data-search-close]")) closeSearch();
      const chip = event.target.closest(".search-chip");
      if (chip) {
        searchInput.value = chip.dataset.query || "";
        renderSearch(searchInput.value);
        searchInput.focus();
      }
      const result = event.target.closest(".search-result");
      if (result) closeSearch(false);
    });
    searchInput.addEventListener("input", () => renderSearch(searchInput.value));
    searchInput.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        selectHit(selectedHit + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        selectHit(selectedHit - 1);
      } else if (event.key === "Enter" && hits.length) {
        event.preventDefault();
        const target = hits[selectedHit].item.id;
        closeSearch(false);
        window.location.hash = target;
      }
    });

    document.addEventListener("keydown", (event) => {
      const target = event.target;
      const typing =
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.hidden) openSearch();
        else closeSearch();
      } else if (event.key === "/" && !typing && dialog.hidden) {
        event.preventDefault();
        openSearch();
      } else if (event.key === "Escape") {
        if (!dialog.hidden) {
          event.preventDefault();
          closeSearch();
        } else if (body.classList.contains("nav-open")) {
          setNav(false, true);
        }
      }
    });
  }
})();
