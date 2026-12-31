/* 手机：路由、设置页渲染、弹层与手势。数据来自 pages.js，个别卡片来自 custom.js。 */
import { icon } from "./icons.js";
import { GROUPS, PAGES, setGramLabel } from "./pages.js";
import { S, set, subscribe, helpers, esc, LAYOUTS } from "./state.js";
import { CUSTOM, HEROES, SHEETS } from "./custom.js";
import { frond, logo } from "./art.js";
import { MODELS, gramName } from "./models.js";
import { Keyboard } from "./ime.js";
import { chatScreen, mountChat } from "./chat.js";

setGramLabel(gramName);
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const EASE = "cubic-bezier(.2,0,0,1)";
const iconOf = (n) => icon({ update_check: "refresh" }[n] || n);

export const statusBar = () => `<div class="ph-status" aria-hidden="true"><b>9:41</b><i></i>${icon("network_wifi")}${icon("signal_cellular_4_bar")}${icon("battery_full")}</div>`;

/* ---------- 行 ---------- */
const val = (r) => (typeof r.value === "function" ? r.value(S) : r.value || "");
const fmt = (r) => `${r.prefix || ""}${S[r.key]}${r.unit || ""}`;
const pct = (r) => ((S[r.key] - r.min) / (r.max - r.min)) * 100;
const text = (r) => `<span class="row-x"><span class="row-t">${r.title}</span>${r.desc ? `<span class="row-d">${r.desc}</span>` : ""}</span>`;
const BODY = {
  sw: (r) => `<button type="button" class="row" role="switch" aria-checked="${!!S[r.key]}" data-toggle="${r.key}">${text(r)}<span class="sw"><i>${icon("check")}</i></span></button>`,
  sel: (r, i) => `<button type="button" class="row" data-pick="${i}" aria-haspopup="dialog"><span class="row-x"><span class="row-t">${r.title}</span><span class="row-d" data-v>${esc(S[r.key])}</span></span>${icon("arrow_drop_down", "end")}</button>`,
  seg: (r) => `<div class="row col">${r.title ? `<span class="row-t">${r.title}</span>` : ""}<div class="seg" role="radiogroup" aria-label="${r.title}">${r.options.map((o) => `<button type="button" role="radio" aria-checked="${S[r.key] === o}" data-set="${r.key}" data-value="${o}">${icon("check")}<span>${o}</span></button>`).join("")}</div>${r.desc ? `<span class="row-d" data-d>${r.desc(S)}</span>` : ""}</div>`,
  sl: (r) => `<label class="row col"><span class="row-line"><span class="row-t">${r.title}</span><output data-v>${fmt(r)}</output></span><input class="slider" type="range" data-range="${r.key}" min="${r.min}" max="${r.max}" step="${r.step}" value="${S[r.key]}" style="--p:${pct(r)}%"></label>`,
  chips: (r) => `<div class="row col">${r.title ? `<span class="row-t">${r.title}</span>` : ""}<div class="chips">${r.options.map((o) => `<button type="button" class="chip" aria-pressed="${S[r.key].includes(o)}" data-multi="${r.key}" data-value="${esc(o)}">${icon("check")}${esc(o)}</button>`).join("")}</div></div>`,
  txt: (r, i) => `<button type="button" class="row" data-text="${i}" aria-haspopup="dialog"><span class="row-x"><span class="row-t">${r.title}</span><span class="row-d" data-v>${r.secret ? "••••••••" : esc(S[r.key])}</span></span>${icon("edit", "end")}</button>`,
  act: (r, i) => r.end ? `<div class="row row-b"><button type="button" class="btn tonal" data-act="${i}">${r.title}</button></div>` : `<button type="button" class="row${r.danger ? " danger" : ""}" data-act="${i}">${r.lead ? icon(r.lead, "lead") : ""}${text(r)}${r.keys ? `<span class="kbds">${r.keys.map((k) => `<kbd>${k}</kbd>`).join("")}</span>` : ""}${r.value ? `<span class="row-v">${r.value}</span>` : ""}${r.icon ? iconOf(r.icon).replace('class="mi ', 'class="mi end ') : ""}</button>`,
  nav: (r) => `<button type="button" class="row" ${r.to ? `data-go="p/${r.to}"` : `data-chat="${r.chat}"`}>${text(r)}<span class="row-v" data-v>${r.skin ? helpers.skinName() : val(r)}</span>${icon("chevron_right", "end")}</button>`,
  custom: (r) => `<div class="cus cus-${r.name}">${CUSTOM[r.name].html()}</div>`,
};
const shown = (x) => !x.when || x.when(S);

export class Phone {
  /** @param {{route?:string, live?:boolean, dual?:boolean, opts?:object}} o */
  constructor(el, { route = "home", live = false, dual = false, wide = false, opts } = {}) {
    this.el = el;
    this.live = live;
    this.dual = dual;
    this.wide = wide;
    this.stack = [];
    this.q = "";
    el.classList.add("ph");
    if (dual) el.classList.add("dual");
    if (wide) el.classList.add("dual", "wide");
    el.innerHTML = `${statusBar()}<div class="ph-view"></div><div class="ph-over"></div><div class="ph-pill" aria-hidden="true"></div>`;
    this.view = el.querySelector(".ph-view");
    this.over = el.querySelector(".ph-over");
    this.go(route, { ...opts, instant: true });
    subscribe((k) => this.refresh(k));
    if (live) this.bind();
    else {
      this.view.inert = true;
      if (opts?.sheet) this.over.innerHTML = `<div class="scrim"></div><div class="sheet"><i class="grab"></i>${SHEETS.model(opts.sheet)}</div>`;
    }
  }

  /* ---------- 路由 ---------- */
  go(route, o = {}) {
    if (route === "p/screenkb") route = "p/appearance";
    if (this.dual && route === "home") route = "p/input";
    if (!o.replace) this.stack.push({ route, o });
    this.show(route, o, o.instant ? 0 : 1);
  }
  back() {
    if (this.over.firstChild) return this.close();
    if (this.stack.length < 2) return this.stack[0]?.route !== "home" && !this.dual ? this.reset("home") : undefined;
    this.stack.pop();
    const { route, o } = this.stack.at(-1);
    this.show(route, { ...o, restore: true }, -1);
  }
  reset(route, o) {
    this.close(true);
    this.q = "";
    if (route === "search") { this.reset("home"); return this.scr.querySelector(".find-i").focus(); }
    this.stack = route === "home" ? [] : [{ route: "home", o: {} }];
    this.go(route, o);
  }
  show(route, o, dir) {
    const old = this.view.lastElementChild;
    if (old) this.stack.at(dir > 0 ? -2 : -1)?.route && (old._y = old.querySelector(".body")?.scrollTop);
    this.kb?.destroy();
    this.pv?.destroy();
    this.kb = this.pv = null;
    this.route = route;
    const scr = document.createElement("div");
    scr.className = "scr";
    if (this.dual) scr.innerHTML = `<div class="pane">${this.home()}</div><div class="pane">${this.render(route)}</div>`;
    else scr.innerHTML = this.render(route);
    const keep = this.dual && old?.querySelector(".pane .body")?.scrollTop;
    this.view.append(scr);
    this.scr = scr;
    this.el.classList.toggle("in-chat", route === "chat");
    if (keep) scr.querySelector(".pane .body").scrollTop = keep;
    if (this.dual) scr.querySelector(`[data-go="${route}"]`)?.setAttribute("aria-current", "page");
    for (const b of scr.querySelectorAll(".body")) b.addEventListener("scroll", () => b.parentElement.classList.toggle("scrolled", b.scrollTop > 44), { passive: true });
    if (route === "chat") mountChat(this, scr, o);
    const real = scr.querySelector(".kb-real");
    if (real) this.pv = new Keyboard(real, { still: true, demo: true });
    for (const n of scr.querySelectorAll("[data-mount]")) CUSTOM[n.dataset.mount].mount?.(n, this);
    const target = this.dual ? scr.lastElementChild : scr;
    if (!dir || calm.matches || !this.live) { old?.remove(); return; }
    if (this.dual) old?.remove();
    else old?.animate([{ transform: "none", opacity: 1 }, { transform: `translateX(${-dir * 28}px)`, opacity: 0 }], { duration: 160, easing: "ease-in", fill: "forwards" }).finished.then(() => old.remove(), () => old.remove());
    target.animate([{ transform: `translateX(${dir * 36}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 320, delay: this.dual ? 0 : 60, easing: EASE, fill: "backwards" });
  }
  render(route) {
    this.rows = [];
    if (route === "home") return this.home();
    if (route === "search") { this.q = "候选"; return this.home(); }
    if (route === "welcome") return this.welcome();
    if (route === "chat") return chatScreen();
    return this.page(route.slice(2));
  }

  /* ---------- 首页：与桌面端侧边栏同样的分组与顺序 ---------- */
  home() {
    return `<div class="body home">
      <div class="brand">${frond({ cls: "brand-art", n: 17 })}${logo()}<h1>水杉输入法</h1></div>
      <div class="find"><label class="searchbar">${icon("search")}<input class="find-i" type="text" placeholder="搜索设置" aria-label="搜索设置" value="${esc(this.q)}" autocomplete="off" spellcheck="false"><button type="button" class="ib" data-clear aria-label="清除" ${this.q ? "" : "hidden"}>${icon("close")}</button></label></div>
      <div class="find-r" ${this.q ? "" : "hidden"}>${this.results(this.q)}</div>
      <div class="nav-l" ${this.q ? "hidden" : ""}>
      ${GROUPS.map(([g, ids]) => `<h2 class="cap">${g}</h2><div class="grp">${ids.map((id) => { const p = PAGES[id]; return `<div class="w"><button type="button" class="row nav" data-go="p/${id}"><span class="tile">${icon(p.icon)}</span><span class="row-x"><span class="row-t">${p.title}</span><span class="row-d" data-sub="${id}">${esc(p.sub(S, helpers))}</span></span></button></div>`; }).join("")}</div>`).join("")}</div>
    </div>${this.dual ? "" : `<button type="button" class="fab" data-chat="" ${this.q ? "hidden" : ""}>${icon("keyboard")}<span>试一试</span></button>`}`;
  }

  page(id) {
    const p = PAGES[id];
    this.pageId = id;
    this.rows = [];
    this.secs = p.sections;
    const body = p.sections.map((g, gi) => `<section class="sec" data-sec="${gi}" ${shown(g) ? "" : "hidden"}>${g.title ? `<h2 class="cap">${g.title}</h2>` : ""}<div class="grp">${g.rows.map((r) => { const i = this.rows.push(r) - 1; return `<div class="w${shown(r) ? "" : " off"}${r.t === "custom" ? " raw" : ""}" data-i="${i}" ${shown(r) ? "" : "inert"}><div class="wi">${BODY[r.t](r, i)}</div></div>`; }).join("")}</div></section>`).join("");
    return `<header class="bar"><button type="button" class="ib" data-back aria-label="返回">${icon("arrow_back")}</button><span class="bar-t">${p.title}</span></header>
      <div class="body${p.fab ? " has-fab" : ""}"><h1 class="big">${p.title}</h1>${p.hero ? `<div class="hero" data-hero="${p.hero}">${HEROES[p.hero]()}</div>` : ""}${body}</div>
      ${p.fab ? `<button type="button" class="fab" ${p.fab.chat ? `data-chat="${p.fab.chat}"` : `data-sheet="${p.fab.sheet}"`}>${icon(p.fab.icon)}<span>${p.fab.label}</span></button>` : ""}`;
  }

  /* ---------- 搜索：就在首页原地过滤，结果按所在页面分组 ---------- */
  results(q) {
    if (!q) return "";
    const plain = (t) => t.toLowerCase().replaceAll(" ", "").replace("二十六", "26").replace("十四", "14").replace("九", "9");
    const k = plain(q);
    const has = (t) => t && plain(t).includes(k);
    const mark = (t) => { const i = t.toLowerCase().indexOf(q.toLowerCase()); return i < 0 ? esc(t) : `${esc(t.slice(0, i))}<mark>${esc(t.slice(i, i + q.length))}</mark>${esc(t.slice(i + q.length))}`; };
    const order = GROUPS.flatMap(([, ids]) => ids);
    for (const id of Object.keys(PAGES)) if (PAGES[id].parent) order.splice(order.indexOf(PAGES[id].parent) + 1, 0, id);
    const out = order.map((id) => {
      const p = PAGES[id];
      const rows = new Map();
      for (const g of p.sections) if (shown(g)) for (const r of g.rows) if (has(r.title) && shown(r)) rows.set(r.title, g.title);
      if (id === "appearance") for (const l of LAYOUTS) if (has(l.name)) rows.set(l.name, "布局");
      if (id === "models") for (const m of Object.values(MODELS)) if (has(m.name)) rows.set(m.name, { gram: "语法模型", sent: "整句模型", asr: "离线语音" }[m.kind]);
      if (!rows.size && !has(p.title)) return "";
      return `<div class="grp"><div class="w"><button type="button" class="row hit-p" data-go="p/${id}">${icon(p.icon)}<span class="row-t">${mark(p.title)}</span>${icon("chevron_right", "end")}</button></div>${[...rows].map(([t, g]) => `<div class="w"><button type="button" class="row hit" data-go="p/${id}" data-hit="${esc(t)}"><span class="row-t">${mark(t)}</span><span class="row-v">${g && g !== t ? g : ""}</span></button></div>`).join("")}</div>`;
    }).join("");
    return out || `<div class="empty">${frond()}<p>没有找到「${esc(q)}」</p></div>`;
  }
  find(q) {
    this.q = q.trim();
    const h = this.scr.querySelector(".home");
    h.querySelector("[data-clear]").hidden = !q;
    const box = h.querySelector(".find-r");
    box.innerHTML = this.results(this.q);
    box.hidden = !this.q;
    h.querySelector(".nav-l").hidden = !!this.q;
    if (!this.dual) this.scr.querySelector(".fab").hidden = !!this.q;
  }
  /** 从搜索结果进入页面后，滚到那一项并闪一下 */
  spot(t) {
    const pane = this.dual ? this.scr.lastElementChild : this.scr;
    const n = [...pane.querySelectorAll(".row-t,.ly span")].find((x) => x.firstChild?.data === t);
    const w = n?.closest(".row,.ly");
    if (!w) return;
    // 只滚手机内部，不带动外面的网页
    const box = pane.querySelector(".body");
    const r = w.getBoundingClientRect(), o = box.getBoundingClientRect();
    box.scrollTop += ((r.top + r.height / 2 - o.top - o.height / 2) * box.offsetHeight) / o.height;
    w.classList.add("flash");
  }

  /* ---------- 首次启用 ---------- */
  welcome() {
    const done = this.steps ?? (this.live ? 0 : 1);
    const st = [["启用水杉", "在系统设置中打开", "启用"], ["设为默认", "从输入法列表里选择水杉", "选择"], ["选择布局", helpers.layoutName(), "更换"]];
    return `<div class="body welcome">${frond({ cls: "wel-art", n: 17 })}<h1>水杉输入法</h1><p>三步，开始输入。</p><div class="steps">${st.map(([t, d, b], i) => `<div class="step${i < done ? " done" : i === done ? " now" : ""}"><span class="step-n">${i < done ? icon("check") : i + 1}</span><span class="row-x"><span class="row-t">${t}</span><span class="row-d">${d}</span></span>${i === done ? `<button type="button" class="btn" data-step="${i}">${b}</button>` : ""}</div>`).join("")}</div><button type="button" class="btn wide" data-home ${done > 2 ? "" : "disabled"}>完成</button><button type="button" class="btn text" data-home>稍后再说</button></div>`;
  }

  /* ---------- 状态变化后只更新受影响的部分 ---------- */
  refresh(k) {
    const { scr } = this;
    if (!scr) return;
    if (k === "*") { if (this.route !== "chat") this.show(this.route, {}, 0); return; }
    for (const n of scr.querySelectorAll("[data-sub]")) n.textContent = PAGES[n.dataset.sub].sub(S, helpers);
    if (this.route === "welcome" && k === "kb.layout") this.show("welcome", {}, 0);
    if (!this.route.startsWith("p/")) return;
    for (const n of scr.querySelectorAll(`[data-toggle="${k}"]`)) n.setAttribute(n.getAttribute("role") === "switch" ? "aria-checked" : "aria-pressed", !!S[k]);
    for (const n of scr.querySelectorAll(`[data-set="${k}"]`)) n.setAttribute(n.getAttribute("role") === "radio" ? "aria-checked" : "aria-pressed", String(S[k]) === n.dataset.value);
    for (const n of scr.querySelectorAll(`[data-multi="${k}"]`)) n.setAttribute("aria-pressed", S[k].includes(n.dataset.value));
    for (const w of scr.querySelectorAll(".w[data-i]")) {
      const r = this.rows[w.dataset.i];
      const ok = shown(r);
      w.classList.toggle("off", !ok);
      w.inert = !ok;
      const d = w.querySelector("[data-d]");
      if (d) d.textContent = r.desc(S);
      const v = w.querySelector("[data-v]");
      if (v) v.textContent = r.t === "sl" ? fmt(r) : r.t === "nav" ? (r.skin ? helpers.skinName() : val(r)) : r.secret ? "••••••••" : S[r.key];
      if (r.t === "sl" && r.key === k) { const n = w.querySelector("input"); if (+n.value !== S[k]) n.value = S[k]; n.style.setProperty("--p", `${pct(r)}%`); }
      if (r.t === "custom" && (CUSTOM[r.name].live || []).some((p) => k.startsWith(p))) { const c = w.querySelector(".cus"); c.innerHTML = CUSTOM[r.name].html(); }
    }
    for (const s of scr.querySelectorAll("[data-sec]")) s.hidden = !shown(this.secs[s.dataset.sec]);
    const h = scr.querySelector("[data-hero]");
    if (h?.dataset.hero === "hwpreview" && /^(ui|hw)\./.test(k)) h.innerHTML = HEROES[h.dataset.hero]();
  }

  /* ---------- 弹层 ---------- */
  open(html, kind = "sheet", onclose) {
    this.close(true);
    this.last = this.el.contains(document.activeElement) ? document.activeElement : null;
    this.over.innerHTML = `<div class="scrim" data-close></div><div class="${kind}" role="dialog" aria-modal="true" tabindex="-1">${kind === "sheet" ? '<i class="grab"></i>' : ""}${html}</div>`;
    this.onclose = onclose;
    const box = this.over.lastElementChild;
    const first = box.querySelector("input:not([type=range]),[aria-checked=true]") || box;
    first.focus({ preventScroll: true });
    const list = first.closest(".opts,.lys,.grp");
    if (list) list.scrollTop = first.offsetTop - list.offsetTop - list.clientHeight / 2;
    if (calm.matches) return;
    this.over.firstElementChild.animate([{ opacity: 0 }, { opacity: 1 }], 200);
    box.animate(kind === "sheet" ? [{ transform: "translateY(100%)" }, { transform: "none" }] : [{ transform: "scale(.92)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: kind === "sheet" ? 340 : 220, easing: EASE });
  }
  close(now) {
    const n = [...this.over.children];
    if (!n.length) return;
    this.onclose?.();
    this.onclose = null;
    this.last?.focus?.({ preventScroll: true });
    if (now || calm.matches) { this.over.replaceChildren(); return; }
    n[0].animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "forwards" });
    n[1].inert = true;
    n[1].animate(n[1].className === "sheet" ? [{ transform: "none" }, { transform: "translateY(100%)" }] : [{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: "ease-in", fill: "forwards" }).finished.then(() => n.forEach((x) => x.remove()), () => {});
  }
  snack(msg) {
    this.el.querySelector(".snack")?.remove();
    const n = document.createElement("div");
    n.className = "snack";
    n.setAttribute("role", "status");
    n.textContent = msg;
    this.el.append(n);
    clearTimeout(this.st);
    this.st = setTimeout(() => n.remove(), 2200);
  }
  pick(r) {
    this.open(`<h2 class="sheet-t">${r.title}</h2><div class="opts" role="radiogroup">${r.options.map((o) => `<button type="button" class="opt" role="radio" aria-checked="${S[r.key] === o}" data-set="${r.key}" data-value="${o}" data-close>${`<span${r.key.startsWith("cand.font") ? ` style="font-family:'${o}',sans-serif"` : ""}>${o}</span>`}${icon("check")}</button>`).join("")}</div>`);
  }
  text(r) {
    this.open(`<h2>${r.title}</h2><label class="field"><input type="${r.secret ? "password" : "text"}" value="${esc(S[r.key])}" aria-label="${r.title}" spellcheck="false">${r.secret ? `<button type="button" class="ib" data-peek aria-label="显示">${icon("visibility_off")}</button>` : ""}</label><div class="dlg-b"><button type="button" class="btn text" data-close>取消</button><button type="button" class="btn text" data-save="${r.key}">保存</button></div>`, "dlg");
  }
  confirm([t, d, b, done], then) {
    this.open(`<h2>${t}</h2><p>${d}</p><div class="dlg-b"><button type="button" class="btn text" data-close>取消</button><button type="button" class="btn text danger" data-yes>${b}</button></div>`, "dlg");
    this.over.querySelector("[data-yes]").onclick = () => { this.close(); then?.(); if (done) this.snack(done); };
  }

  /* ---------- 事件 ---------- */
  bind() {
    this.el.addEventListener("click", (e) => {
      if (e.target.closest(".kb")) return;
      const t = e.target.closest("button,[data-close],[data-go]");
      if (!t || t.disabled) return;
      const d = t.dataset;
      if ("back" in d) return this.back();
      if ("clear" in d) { const i = this.el.querySelector(".find-i"); i.value = ""; this.find(""); return i.focus(); }
      if (d.go) { if (this.dual && d.go.startsWith("p/")) this.stack = []; this.go(d.go); if (d.hit) this.spot(d.hit); return; }
      if ("chat" in d) return this.go("chat", { panel: d.chat || null });
      if ("home" in d) return this.reset("home");
      if (d.toggle) set(d.toggle, !S[d.toggle]);
      if (d.set) set(d.set, d.value);
      const least = d.multi && this.rows.find((r) => r.key === d.multi)?.least;
      if (least && S[d.multi].includes(d.value) && S[d.multi].length <= least) this.snack("至少保留一项");
      else if (d.multi) set(d.multi, S[d.multi].includes(d.value) ? S[d.multi].filter((x) => x !== d.value) : [...S[d.multi], d.value]);
      if (d.pick) return this.pick(this.rows[d.pick]);
      if (d.text) return this.text(this.rows[d.text]);
      if (d.sheet) return this.open(SHEETS[d.sheet](d.arg));
      if (d.act) {
        const r = this.rows[d.act];
        if (r.confirm) return this.confirm(r.confirm);
        if (r.sheet) return this.open(SHEETS[r.sheet](r));
        if (r.go) return this.go(r.go);
        if (r.chat) return this.go("chat", { panel: r.chat });
        if (r.snack) this.snack(r.snack);
      }
      if (d.step) { this.steps = +d.step + 1; if (+d.step === 2) this.open(SHEETS.layouts()); else this.show("welcome", {}, 0); if (+d.step === 2) this.onclose = () => this.show("welcome", {}, 0); return; }
      if ("peek" in d) { const i = t.previousElementSibling; i.type = i.type === "text" ? "password" : "text"; return; }
      if (d.save) { const v = this.over.querySelector("input").value.trim(); if (v) set(d.save, v); this.close(); return; }
      if (d.do) CUSTOM[d.do].act?.(t, this);
      if (d.snack) this.snack(d.snack);
      if ("close" in d) this.close();
    });
    this.el.addEventListener("input", (e) => {
      const { range } = e.target.dataset;
      if (range) set(range, +e.target.value);
      if (e.target.matches(".find-i")) this.find(e.target.value);
      if (e.target.dataset.filter) CUSTOM[e.target.dataset.filter].filter(e.target, this);
    });
    this.el.tabIndex = 0;
    this.el.addEventListener("keydown", (e) => {
      const free = e.target === this.el || e.target.closest(".kb") && !e.target.matches("input");
      if (this.kb && !this.over.firstChild && free && this.kb.physical(e)) return e.preventDefault();
      if (e.key === "Escape") { e.preventDefault(); if (e.target.matches(".find-i") && e.target.value) { e.target.value = ""; this.find(""); } else this.back(); }
      if (e.key === "Enter" && e.target.matches(".dlg input,.sheet input")) this.over.querySelector("[data-save]")?.click();
      if (e.key === "Tab" && this.over.firstChild) {
        const f = [...this.over.querySelectorAll("button,input")].filter((x) => !x.disabled);
        const i = f.indexOf(document.activeElement);
        if (f.length && ((e.shiftKey && i <= 0) || (!e.shiftKey && i === f.length - 1))) { e.preventDefault(); f.at(e.shiftKey ? -1 : 0).focus(); }
      }
    });
    CUSTOM.toolbar.drag?.(this.el);
  }
}
