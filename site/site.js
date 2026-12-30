/*
 * 设计参考站的公共外壳：主题 / 季节、常驻标题栏 <site-header page="…">、组件导航高亮。
 * 经典脚本，放在每个页面的 <head> 里同步执行：源码双击、dev、构建产物三种打开方式都能用
 * （构建时由 vite.config.mjs 内联进单文件）。
 * 标题栏使用 Shadow DOM，样式与参考稿互不影响。
 */
(() => {
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);

  // 设置窗口被统一参考稿以 iframe 嵌入时不需要外壳
  if (params.get("embed")) {
    root.dataset.embed = "";
    return;
  }

  /* ---------- 页面表：entry 为源码入口，file 为单文件产物 ---------- */
  const PAGES = {
    home: { entry: "index.html", file: "index.html" },
    windows: { entry: "windows/index.html", file: "windows/all-design-reference.html" },
    "windows-settings": { entry: "windows/settings/index.html", file: "windows/settings-design-reference.html", section: "windows", component: "settings" },
    "windows-toolbar": { entry: "windows/toolbar/index.html", file: "windows/floating-toolbar-design-reference.html", section: "windows", component: "toolbar" },
    macos: { entry: "macos/index.html", file: "macos/all-design-reference.html" },
    "macos-settings": { entry: "macos/settings/index.html", file: "macos/settings-design-reference.html", section: "macos", component: "settings" },
    "macos-toolbar": { entry: "macos/toolbar/index.html", file: "macos/floating-toolbar-design-reference.html", section: "macos", component: "toolbar" },
    android: { entry: "android/index.html", file: "android/all-design-reference.html" },
    "android-keyboard": { entry: "android/keyboard/index.html", file: "android/keyboard-design-reference.html", section: "android", component: "layouts" },
    icons: { entry: "icons/index.html", file: "icons/app-icon-design-reference.html" },
  };
  const NAV = [
    ["home", "总览"],
    ["windows", "Windows"],
    ["macos", "macOS"],
    ["android", "Android"],
    ["icons", "应用图标"],
  ];
  // 组件导航（标题栏下一层）：[区块 id, 名称]，顺序与统一参考稿一致；单独的设置窗口、工具栏页也显示
  const COMPONENTS = {
    windows: [
      ["settings", "设置窗口"],
      ["candidate", "候选窗"],
      ["toolbar", "悬浮工具栏"],
      ["badge", "状态提示"],
      ["menu", "托盘菜单"],
      ["emoji", "表情面板"],
      ["voice", "语音输入"],
      ["emoji-detail", "二级页面"],
      ["symbols", "符号面板"],
      ["keyboard", "屏幕键盘"],
      ["handwriting", "手写识别板"],
    ],
    macos: [
      ["settings", "设置窗口"],
      ["toolbar", "悬浮工具栏"],
      ["candidate", "候选窗"],
      ["emoji", "表情面板"],
      ["symbols", "符号面板"],
      ["keyboard", "屏幕键盘"],
      ["handwriting", "手写识别板"],
      ["voice", "语音输入"],
      ["badge", "状态提示"],
    ],
    android: [
      ["phone", "交互稿"],
      ["settings", "设置"],
      ["layouts", "键盘布局"],
      ["panels", "键盘面板"],
      ["tablet", "平板与折叠屏"],
      ["tokens", "设计规格"],
    ],
  };
  const isLocalFile = location.protocol === "file:";

  /** 从 page 指向 target 的相对链接；本地双击打开时指向单文件产物。 */
  function linkTo(target, page) {
    const isArtifact = page !== "home" && location.pathname.endsWith(PAGES[page].file);
    const here = isArtifact ? PAGES[page].file : PAGES[page].entry;
    const up = "../".repeat(here.split("/").length - 1) || "./";
    return up + PAGES[target][isLocalFile ? "file" : "entry"];
  }

  /* ---------- 主题与季节（键名与 msime.app 一致） ---------- */
  const darkQuery = matchMedia("(prefers-color-scheme: dark)");
  const read = (key, allowed) => {
    try {
      const value = localStorage.getItem(key);
      return allowed.includes(value) ? value : null;
    } catch {
      return null;
    }
  };
  // ?mode= 只对当前页面生效，优先于已保存的选择
  let override = ["light", "dark"].includes(params.get("mode")) ? params.get("mode") : null;
  const systemTheme = () => (darkQuery.matches ? "dark" : "light");
  const write = (key, value) => {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  };
  const themeChoice = () => override || read("msime-theme", ["light", "dark", "system"]) || "system";
  const applyTheme = () => {
    const choice = themeChoice();
    const theme = choice === "system" ? systemTheme() : choice;
    if (root.dataset.theme === theme) return;
    root.dataset.theme = theme;
    window.dispatchEvent(new CustomEvent("sitethemechange", { detail: theme }));
  };
  const setTheme = (choice) => {
    override = write("msime-theme", choice) ? null : choice;
    const url = new URL(location.href);
    if (url.searchParams.has("mode")) {
      url.searchParams.delete("mode");
      try {
        history.replaceState(null, "", url);
      } catch {}
    }
    applyTheme();
  };

  const SEASONS = ["winter", "spring", "summer", "autumn"];
  let seasonOverride = null;
  const seasonChoice = () => seasonOverride || read("msime-season", ["auto", ...SEASONS]) || "auto";
  const autoSeason = () => SEASONS[Math.floor(((new Date().getMonth() + 1) % 12) / 3)];
  const applySeason = () => {
    const choice = seasonChoice();
    root.dataset.season = choice === "auto" ? autoSeason() : choice;
  };
  const setSeason = (choice) => {
    seasonOverride = write("msime-season", choice) ? null : choice;
    // 换季时整页淡入淡出；不支持或要求减少动态效果时直接切换
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.startViewTransition(applySeason);
    } else {
      applySeason();
    }
  };

  darkQuery.addEventListener("change", applyTheme);
  window.addEventListener("storage", () => {
    applyTheme();
    applySeason();
  });
  applyTheme();
  applySeason();

  /* ---------- 标题栏 ---------- */
  const icon = (body) =>
    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const LOGO =
    '<svg width="22" height="22" viewBox="263 78 896 1266" fill="none" aria-hidden="true"><path d="M311 350.016C311 327.072 326.615 307.096 348.873 301.532L1048.87 126.532C1080.43 118.642 1111 142.51 1111 175.039V1071.96C1111 1094.9 1095.39 1114.9 1073.13 1120.47L373.127 1295.47C341.569 1303.36 311 1279.52 311 1247C311 1147.06 311 950.922 311 811C311 658.224 311 438.431 311 350.016Z" fill="#D4F2E7"/><path d="M428 371L1028.75 200.393V541.607L428 371Z" fill="#A1C353"/><path d="M428 831L1028.75 660.393V1001.61L428 831Z" fill="#C02903" fill-opacity="0.8"/><path d="M983 604L382.25 774.607L382.25 433.393L983 604Z" fill="#00A23A"/><path d="M983 1062L382.25 1232.61L382.25 891.393L983 1062Z" fill="#747C5B" fill-opacity="0.5"/></svg>';
  const GITHUB =
    '<svg width="17" height="17" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';

  /* 外观面板的选项，名称与色点同主站 */
  const THEME_OPTIONS = [
    ["light", "亮色", '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M4.2 12H2M22 12h-2.2M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>'],
    ["dark", "暗色", '<path d="M20.5 14.3A8.5 8.5 0 1 1 9.7 3.5a6.8 6.8 0 0 0 10.8 10.8z"/>'],
    ["system", "跟随系统", '<rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="M8.5 20h7M12 16.5V20"/>'],
  ];
  const SEASON_OPTIONS = [
    ["auto", "自动", "按月份切换", "conic-gradient(#7FB94A 0 25%, #1E8E4E 0 50%, #C8672C 0 75%, #7F9DB5 0)"],
    ["spring", "春", "新芽 · 嫩绿", "#7FB94A"],
    ["summer", "夏", "盛夏 · 翠绿", "#1E8E4E"],
    ["autumn", "秋", "霜叶 · 赭红", "#C8672C"],
    ["winter", "冬", "落叶 · 霜蓝", "#7F9DB5"],
  ];
  const PALETTE =
    '<path d="M12 3.2a8.8 8.8 0 1 0 0 17.6c1.1 0 1.8-.75 1.8-1.7 0-.46-.18-.86-.46-1.17a1.7 1.7 0 0 1-.44-1.13c0-.97.78-1.75 1.75-1.75h2.07a4.08 4.08 0 0 0 4.08-4.08C20.8 6.75 16.86 3.2 12 3.2z"/><g fill="currentColor" stroke="none"><circle cx="7.6" cy="11.2" r="1.15"/><circle cx="10.3" cy="7.3" r="1.15"/><circle cx="14.9" cy="7.6" r="1.15"/></g>';

  const HEADER_CSS = `
    :host {
      all: initial;
      display: block;
      position: sticky;
      top: 0;
      z-index: 60;
      flex: none;
      width: 100%;
      height: var(--site-header-h);
      background: color-mix(in srgb, var(--site-bg) 92%, transparent);
      -webkit-backdrop-filter: blur(18px) saturate(1.3);
      backdrop-filter: blur(18px) saturate(1.3);
      font-family: var(--site-font);
      color: var(--site-ink);
      -webkit-font-smoothing: antialiased;
      transition: box-shadow .2s;
    }
    :host([data-raised]) { box-shadow: inset 0 -1px 0 var(--site-hair), 0 8px 24px rgba(0, 0, 0, .04); }
    * { box-sizing: border-box; }
    a { color: inherit; text-decoration: none; }
    a, button { -webkit-tap-highlight-color: transparent; }
    :focus-visible { outline: 2px solid var(--site-accent); outline-offset: 2px; }
    .bar {
      display: flex; align-items: center; gap: 14px;
      height: 100%;
      max-width: var(--site-width);
      margin: 0 auto;
      padding: 0 var(--site-pad);
    }
    .start, .end { display: flex; align-items: center; flex: 1 1 0; min-width: max-content; }
    .end { gap: 6px; justify-content: flex-end; }
    .brand { display: flex; align-items: center; gap: 10px; font-size: 17px; font-weight: 700; letter-spacing: .03em; white-space: nowrap; }
    .logo { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border-radius: 50%; background: #1e1f1c; }
    .logo svg { display: block; }
    .sub { padding-left: 12px; border-left: 1px solid var(--site-hair-2); font-size: 14px; font-weight: 500; letter-spacing: 0; color: var(--site-muted); }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px; flex: none;
      min-width: 36px; height: 36px; padding: 0; border: 0; border-radius: 999px;
      background: none; color: var(--site-ink);
      box-shadow: inset 0 0 0 1px var(--site-hair-2);
      font: 600 14px/1 var(--site-font); white-space: nowrap; cursor: pointer;
      transition: background-color .15s;
    }
    .btn:hover { background: var(--site-panel-2); }
    .btn.text { padding: 0 14px; }
    .look { position: relative; }
    .btn[aria-expanded="true"] { background: var(--site-panel-2); }
    .panel {
      position: absolute; top: 44px; right: 0; width: min(300px, calc(100vw - 2 * var(--site-pad))); padding: 8px;
      border-radius: 16px; background: var(--site-panel); box-shadow: 0 0 0 1px var(--site-hair), var(--site-shadow);
    }
    .panel[hidden] { display: none; }
    .group + .group { margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--site-hair); }
    .group p { margin: 0; padding: 2px 6px 6px; font-size: 12px; font-weight: 600; color: var(--site-muted); }
    .options { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 4px; }
    .option {
      display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 8px 4px; border: 0; border-radius: 10px;
      background: none; color: var(--site-body); font: 600 13px/1.5 var(--site-font); white-space: nowrap; cursor: pointer;
      transition: background-color .15s, color .15s;
    }
    .option:hover { background: var(--site-panel-2); color: var(--site-ink); }
    .option[aria-checked="true"] { background: var(--site-accent-soft); color: var(--site-accent-ink); box-shadow: inset 0 0 0 1.5px var(--site-accent); }
    .option:focus-visible { outline-offset: -2px; }
    .option svg, .dot { display: block; width: 16px; height: 16px; }
    .dot { border-radius: 50%; box-shadow: 0 0 0 1px var(--site-hair); }
    nav { display: flex; align-items: center; gap: 2px; min-width: 0; overflow-x: auto; scrollbar-width: none; }
    nav::-webkit-scrollbar { display: none; }
    nav a {
      display: inline-flex; align-items: center; flex: none; height: 34px; padding: 0 14px; border-radius: 999px;
      font-size: 14px; font-weight: 500; color: var(--site-body); white-space: nowrap;
      transition: color .15s, background-color .15s;
    }
    nav a:hover { color: var(--site-ink); background: color-mix(in srgb, var(--site-ink) 7%, transparent); }
    nav a[aria-current] { color: var(--site-accent-ink); background: var(--site-accent-soft); font-weight: 600; }
    nav a:focus-visible { outline-offset: -2px; }
    @media (max-width: 1100px) { .sub { display: none; } }
    @media (max-width: 960px) {
      .name, .official { display: none; }
      .start, .end { flex: none; }
      nav { flex: 1; }
    }
    @media (max-width: 720px) {
      .bar { gap: 8px; }
      .github { display: none; }
      nav a { padding: 0 10px; }
    }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
    @media print { :host { position: static; } }
  `;

  customElements.define(
    "site-header",
    class extends HTMLElement {
      connectedCallback() {
        if (this.shadowRoot) return;
        const page = this.getAttribute("page");
        const { section: current = page, component } = PAGES[page];
        const shadow = this.attachShadow({ mode: "open" });
        shadow.innerHTML = `<style>${HEADER_CSS}</style>
          <header class="bar">
            <div class="start">
              <a class="brand" href="${linkTo("home", page)}" aria-label="水杉输入法设计参考稿首页">
                <span class="logo">${LOGO}</span><span class="name">水杉输入法</span><span class="sub">设计参考稿</span>
              </a>
            </div>
            <nav aria-label="站点导航">${NAV.map(
              ([id, label]) =>
                `<a href="${linkTo(id, page)}"${id === current ? ` aria-current="${id === page ? "page" : "true"}"` : ""}>${label}</a>`,
            ).join("")}</nav>
            <div class="end">
              <a class="btn text official" href="https://msime.app/" target="_blank" rel="noopener">官网</a>
              <a class="btn github" href="https://github.com/metasequoiaime/msime-design" target="_blank" rel="noopener" aria-label="开源代码" title="开源代码">${GITHUB}</a>
              <div class="look">
                <button class="btn" type="button" title="外观" aria-label="外观" aria-expanded="false" aria-controls="look-panel">${icon(PALETTE)}</button>
                <div class="panel" id="look-panel" hidden>
                  <div class="group" role="radiogroup" aria-label="主题"><p>主题</p><div class="options">${THEME_OPTIONS.map(
                    ([id, label, body]) => `<button class="option" type="button" role="radio" data-theme-choice="${id}">${icon(body)}${label}</button>`,
                  ).join("")}</div></div>
                  <div class="group" role="radiogroup" aria-label="季节皮肤"><p>季节皮肤</p><div class="options">${SEASON_OPTIONS.map(
                    ([id, label, hint, dot]) =>
                      `<button class="option" type="button" role="radio" data-season-choice="${id}" title="${hint}"><span class="dot" style="background:${dot}"></span>${label}</button>`,
                  ).join("")}</div></div>
                </div>
              </div>
            </div>
          </header>`;

        // 窄屏导航可横向滚动，保证当前项可见
        const nav = shadow.querySelector("nav");
        const active = nav.querySelector("[aria-current]");
        nav.scrollLeft = active.offsetLeft - nav.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;

        const look = shadow.querySelector(".look");
        const button = look.querySelector(".btn");
        const panel = look.querySelector(".panel");
        const syncLook = () => {
          for (const el of panel.querySelectorAll(".option")) {
            const { themeChoice: theme, seasonChoice: season } = el.dataset;
            el.setAttribute("aria-checked", String(theme ? theme === themeChoice() : season === seasonChoice()));
          }
        };
        const setOpen = (open) => {
          if (open) syncLook();
          panel.hidden = !open;
          button.setAttribute("aria-expanded", String(open));
        };
        button.addEventListener("click", () => setOpen(panel.hidden));
        panel.addEventListener("click", (event) => {
          const option = event.target.closest(".option");
          if (!option) return;
          if (option.dataset.themeChoice) setTheme(option.dataset.themeChoice);
          else setSeason(option.dataset.seasonChoice);
          syncLook();
        });
        // 点面板外、按 Esc 或焦点进入内嵌设置窗口时收起
        document.addEventListener("pointerdown", (event) => {
          if (!event.composedPath().includes(look)) setOpen(false);
        });
        document.addEventListener("keydown", (event) => {
          if (event.key !== "Escape" || panel.hidden) return;
          setOpen(false);
          button.focus();
        });
        window.addEventListener("blur", () => setOpen(false));

        const syncRaised = () => this.toggleAttribute("data-raised", window.scrollY > 8);
        window.addEventListener("scroll", syncRaised, { passive: true });
        syncRaised();

        if (COMPONENTS[current]) {
          const base = current === page ? "" : linkTo(current, page);
          const subnav = document.createElement("nav");
          subnav.className = "site-subnav";
          subnav.setAttribute("aria-label", "组件导航");
          subnav.innerHTML = COMPONENTS[current]
            .map(([id, label]) => `<a href="${base}#${id}"${id === component ? ' aria-current="true"' : ""}>${label}</a>`)
            .join("");
          this.after(subnav);
        }
      }
    },
  );

  document.addEventListener("DOMContentLoaded", () => {
    // 本地双击打开时，把正文里指向源码入口的链接换成单文件产物
    if (isLocalFile) {
      const byEntry = Object.fromEntries(Object.values(PAGES).map((p) => [p.entry, p.file]));
      for (const a of document.querySelectorAll('a[href$="index.html"]')) {
        const [, up, path] = a.getAttribute("href").match(/^((?:\.\.?\/)*)(.*)$/);
        if (byEntry[path]) a.setAttribute("href", up + byEntry[path]);
      }
    }

    /* ---------- 组件导航：高亮当前区块 ---------- */
    const subnav = document.querySelector(".site-subnav");
    if (!subnav) return;
    const items = [...subnav.querySelectorAll('a[href^="#"]')]
      .map((a) => ({ a, target: document.getElementById(a.hash.slice(1)) }))
      .filter((item) => item.target);
    let active = null;
    let clicked = null;
    const spy = () => {
      const line = subnav.getBoundingClientRect().bottom + 32;
      const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
      let best = null;
      let bestTop = -Infinity;
      for (const item of items) {
        const top = item.target.getBoundingClientRect().top;
        if (top <= line && (top > bestTop + 1 || (Math.abs(top - bestTop) <= 1 && item === clicked))) {
          best = item;
          bestTop = top;
        }
      }
      // 滚到底时，刚点过的区块可能到不了顶部，以点击为准
      if (atEnd && clicked) best = clicked;
      if (best === active) return;
      active?.a.removeAttribute("aria-current");
      active = best;
      if (!active) return;
      active.a.setAttribute("aria-current", "true");
      const left = active.a.offsetLeft - (subnav.clientWidth - active.a.offsetWidth) / 2;
      subnav.scrollTo({ left });
    };
    const setClicked = (hash) => {
      clicked = items.find((item) => item.a.hash === hash) || null;
    };
    subnav.addEventListener("click", (event) => {
      const a = event.target.closest("a");
      if (!a) return;
      setClicked(a.hash);
      spy(); // 目标与当前区块同一行时不会触发滚动，需要主动刷新
    });
    setClicked(location.hash);
    for (const type of ["wheel", "touchmove"]) {
      window.addEventListener(type, () => (clicked = null), { passive: true });
    }
    window.addEventListener("scroll", spy, { passive: true });
    window.addEventListener("resize", spy);
    spy();
  });
})();
