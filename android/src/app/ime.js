/* 键盘：状态机、候选、手势与面板。每种布局都可真实打字。 */
import { icon } from "./icons.js";
import { S, set, subscribe, layoutOf, esc, DEMO } from "./state.js";
import { TOOLS, LANGS } from "./pages.js";
import { INK } from "./custom.js";
import { segment, lookup, readings, guess, phrasePy, toTrad, decodeShuangpin, decodeZhuyin, ZHUYIN_ROWS, wubi, stroke, romaji, japanese, dakuten, english, rank } from "./dict.js";
import { renderKeys, rowsOf } from "./layouts.js";
import { PANELS, CLIPS, isOn } from "./panels.js";

/** AI 联想徽标 */
const BOT = { 机器人: icon("smart_toy"), 小鲸鱼: `<svg class="mi" viewBox="0 0 24 24"><path d="M3 11.500c0 4.700 3.600 8 8.500 8 4.600 0 8-2.700 8-6.700 0-1.800 1.400-2.300 2.300-4-1.700.5-2.700.1-3.300-.7-.7-.9-.8-1.900-.7-3-1.500.8-2.200 2-2 3.500-1.200-1-3-1.600-5-1.600-4.600 0-7.800 1.700-7.800 4.500Zm5 1.700a1.100 1.100 0 1 1 0-2.200 1.100 1.100 0 0 1 0 2.200Z"/></svg>` };
/** 候选译文（示意，只收常见几个） */
const GLOSS = { 水杉: "metasequoia", 水: "water", 睡: "sleep", 谁: "who", 税: "tax", 随: "follow", 你好: "hello", 你: "you", 米: "rice", 泥: "mud", 江: "river", 一: "one" };
const ZKEY = Object.fromEntries(ZHUYIN_ROWS.flat());
const KEEP_KEYS = new Set(["cand"]); // 占用键区、保留候选栏的面板
const LIT = { 1: "一", 2: "丨", 3: "丿", 4: "丶", 5: "乛", "*": "＊" };

export function voiceText() {
  return { raw: ["周六我", "大概九点到，", "然后我们", "先去看水杉，", "嗯，再去", "吃饭吧"], out: "周六我九点左右到，我们先去看水杉，再去吃饭。" };
}
const TRANS = {
  明天下午三点开会: { 英语: "The meeting is at 3 p.m. tomorrow.", 日语: "明日の午後3時に会議があります。", 韩语: "내일 오후 3시에 회의가 있습니다.", 法语: "La réunion a lieu demain à 15 h.", 德语: "Die Besprechung ist morgen um 15 Uhr.", 西班牙语: "La reunión es mañana a las 15:00.", 俄语: "Совещание завтра в 15:00.", 泰语: "พรุ่งนี้มีประชุมบ่ายสามโมง", 越南语: "Ngày mai họp lúc 3 giờ chiều.", 意大利语: "La riunione è domani alle 15:00." },
  你好: { 英语: "Hello", 日语: "こんにちは", 韩语: "안녕하세요", 法语: "Bonjour", 德语: "Hallo", 西班牙语: "Hola", 俄语: "Привет", 泰语: "สวัสดี", 越南语: "Xin chào", 意大利语: "Ciao" },
  谢谢: { 英语: "Thank you", 日语: "ありがとう", 韩语: "감사합니다", 法语: "Merci", 德语: "Danke", 西班牙语: "Gracias", 俄语: "Спасибо", 泰语: "ขอบคุณ", 越南语: "Cảm ơn", 意大利语: "Grazie" },
  水杉: { 英语: "Metasequoia", 日语: "メタセコイア", 韩语: "메타세쿼이아", 法语: "Métaséquoia", 德语: "Urweltmammutbaum", 西班牙语: "Metasecuoya", 俄语: "Метасеквойя", 泰语: "เมทาซีคัวยา", 越南语: "Thủy sam", 意大利语: "Metasequoia" },
  我在路上: { 英语: "I'm on my way", 日语: "向かっています", 韩语: "가는 중이에요", 法语: "Je suis en route", 德语: "Ich bin unterwegs", 西班牙语: "Voy en camino", 俄语: "Я в пути", 泰语: "กำลังเดินทาง", 越南语: "Tôi đang trên đường", 意大利语: "Sono per strada" },
};

export class Keyboard {
  constructor(el, { host = null, phone = null, still = false, layout, panel, buf = "", sub, tab, mode, demo = false } = {}) {
    Object.assign(this, { el, host, phone, still, fixed: layout, mode, demo });
    this.clips = CLIPS.map((c) => ({ ...c }));
    this.st = { buf: "", shift: 0, cands: [], pick: null, panel: null, sub: sub || null, tr: "" };
    el.classList.add("kb");
    el.innerHTML = `<div class="kb-ext" hidden></div><div class="kb-main"><div class="pre" hidden></div><div class="kb-top"></div><div class="kb-area"></div><div class="kb-panel" hidden></div></div><div class="gut" hidden></div><div class="kb-foot"><i></i></div>`;
    for (const n of ["ext", "top", "area", "panel"]) this[n] = el.querySelector(`.kb-${n}`);
    this.pre = el.querySelector(".pre");
    this.gut = el.querySelector(".gut");
    this.off = subscribe((k) => this.changed(k));
    this.st.buf = buf;
    this.layoutChanged();
    if (panel) this.openPanel(panel);
    if (tab) { this.st.tab = tab; this.drawPanel(); }
    if (!still) this.bind();
  }
  destroy() { this.off(); this.stopVoice(); clearTimeout(this.hwt); clearInterval(this.rep); clearTimeout(this.long); document.removeEventListener("pointerup", this.up); document.removeEventListener("pointercancel", this.up); }
  get layout() { return this.st.sub || this.fixed || S["kb.layout"]; }

  changed(k) {
    if (k === "*" || /^(kb|input|ui)\./.test(k)) this.layoutChanged(k === "kb.layout" || k === "*");
    else if (/^(tb|cand|tr|ai)\./.test(k)) this.drawTop();
    if (this.st.panel && PANELS[this.st.panel] && !k.startsWith("vo.")) this.drawPanel();
    if (k === "tr.to") this.drawExt();
  }
  layoutChanged(drop) {
    if (drop) { this.st.buf = ""; this.st.pick = null; if (!this.fixed) this.st.sub = null; }
    if (this.demo) this.st.buf = DEMO[this.layout] || "";
    const m = this.mode || (this.still || this.phone?.wide ? "标准" : S["kb.mode"]);
    this.el.dataset.mode = { 标准: "full", 左手: "left", 右手: "right", 悬浮: "float" }[m];
    this.gut.hidden = m !== "左手" && m !== "右手";
    this.gut.innerHTML = `<button type="button" data-k="unmode" aria-label="恢复全宽">${icon("expand_content")}</button><button type="button" data-k="flip" aria-label="换到另一侧">${icon(m === "左手" ? "keyboard_arrow_right" : "keyboard_arrow_left")}</button>`;
    this.compute();
    this.draw();
  }

  /* ---------- 计算候选 ---------- */
  compute() {
    const { st } = this;
    const L = this.layout;
    st.sides = null;
    st.preedit = "";
    st.segs = null;
    if (L === "hand") return;
    if (!st.buf) { st.cands = []; return; }
    const spell = (mode, segs) => {
      st.segs = segs;
      st.cands = lookup(segs, mode, st.pick);
      const py = phrasePy(st.cands[0]?.w);
      st.preedit = segs.map((s, i) => (mode === "full" ? s.k : i === 0 && st.pick ? st.pick : py?.[i] && s.ok ? py[i] : py?.[i] ? py[i].slice(0, s.k.length) : guess(s.k, mode))).join("'");
    };
    if (L === "qp26") spell("full", segment(st.buf.toLowerCase(), "full"));
    else if (L === "qp9") {
      spell("nine", segment(st.buf, "nine"));
      const f = st.segs[0]?.k;
      if (f) { const r = readings(f, "nine"); const more = []; for (let n = f.length - 1; n > 0; n--) more.push(...readings(f.slice(0, n), "nine")); st.sides = [...r, ...more].slice(0, 9); }
    } else if (L === "qp14") spell("fourteen", segment(st.buf, "fourteen"));
    else if (L.startsWith("sp-")) {
      const d = decodeShuangpin(layoutOf(L).sp, st.buf);
      spell("full", d.map((x) => ({ k: x.s, ok: !x.part && !x.bad })));
      st.len = d.map((x) => (x.part ? 1 : 2));
      st.preedit = d.map((x) => x.s).join("'");
    } else if (L === "zy") {
      const z = [...st.buf].map((c) => ZKEY[c]).join("");
      const d = decodeZhuyin(z);
      spell("full", d.map((x) => ({ k: x.s, ok: !x.part && !x.bad })));
      st.len = d.map((x) => x.len);
      st.preedit = z;
    } else if (L === "wb") { st.cands = wubi(st.buf); st.preedit = st.buf; }
    else if (L === "st") { st.cands = stroke(st.buf); st.preedit = [...st.buf].map((c) => LIT[c]).join(""); }
    else if (L === "jp26") { const k = romaji(st.buf); st.cands = japanese(k.replace(/[a-z]+$/, "") || k); st.preedit = k; }
    else if (L === "jp9") { st.cands = japanese(st.buf); st.preedit = st.buf; }
    else if (L === "en") { st.cands = english(st.buf); st.preedit = ""; }
    if (S["input.trad"] === "繁体" && !/^(jp|en)/.test(L)) st.cands = st.cands.map((c) => ({ ...c, w: toTrad(c.w) }));
  }
  get composing() { return !!this.st.buf || (this.layout === "hand" && this.st.cands.length > 0); }

  /* ---------- 绘制 ---------- */
  draw() { this.drawArea(); this.drawTop(); }
  drawArea() {
    const { st } = this;
    if (st.panel && KEEP_KEYS.has(st.panel)) { this.area.innerHTML = `<div class="area-p">${PANELS[st.panel](this)}</div>`; return; }
    const wide = this.phone?.wide && S["kb.split"];
    this.area.innerHTML = renderKeys(this.layout, st, { split: wide });
    this.el.style.setProperty("--rows", rowsOf(this.layout));
    if (this.layout === "hand") this.mountInk();
  }
  drawTop() {
    const { st } = this;
    const comp = this.composing && (st.cands.length || st.preedit);
    this.pre.hidden = !(this.composing && st.panel !== "cand" && st.preedit && S["cand.pre"] !== "不显示");
    this.pre.textContent = st.preedit || "";
    if (this.composing || st.panel === "cand") {
      const list = st.cands.slice(0, S["cand.n"]);
      const gloss = (c) => (S["tr.on"] && S["tr.to"] === "英语" && GLOSS[c.w]) || "";
      const any = list.some(gloss); // 只要有一个带译文，其余也留出那一行，中文才对得齐
      this.top.className = "kb-top cands";
      this.top.innerHTML = `<div class="cs">${st.panel === "cand" ? `<span class="cs-p">${esc(st.preedit)}</span>` : comp && list.length ? list.map((c, i) => `<button type="button" class="ca${i ? "" : " hot"}" data-k="cand" data-ins="${i}"><span class="cw">${esc(c.w)}</span>${gloss(c) || any ? `<small class="gloss">${gloss(c) || "&nbsp;"}</small>` : ""}${i === 1 && this.demo ? BOT[S["cand.badge"]] : ""}${c.note || (this.layout === "wb" && c.note) ? `<small>${c.note}</small>` : ""}${S["ai.tag"] && c.tag ? `<small>${c.tag}</small>` : ""}</button>`).join("") : `<span class="none">无候选，按退格修改</span>`}</div><button type="button" class="ti ex${st.panel === "cand" ? " on" : ""}" data-k="expand" aria-label="${st.panel === "cand" ? "收起候选" : "展开候选"}">${icon("keyboard_arrow_down")}</button>`;
    } else {
      this.top.className = "kb-top";
      const items = S["tb.items"];
      this.top.innerHTML = `<button type="button" class="ti bk" data-k="tool" data-ins="emoji" aria-label="表情">${icon("mood")}</button>${items.map((id) => `<button type="button" class="ti" data-k="tool" data-ins="${id}" aria-label="${TOOLS[id][1]}" title="${TOOLS[id][1]}">${icon(TOOLS[id][0])}</button>`).join("")}<i class="sep"></i><button type="button" class="ti" data-k="tool" data-ins="more" aria-label="更多工具">${icon("more_horiz")}</button><button type="button" class="ti" data-k="tool" data-ins="voice" aria-label="语音输入">${icon("mic_fill")}</button>`;
    }
    this.host?.inline?.(this.layout === "en" ? st.buf : S["cand.inline"] === "不显示" ? "" : S["cand.inline"] === "原始按键" ? st.buf : st.preedit);
  }
  drawPanel() {
    const p = this.st.panel;
    if (!p || !PANELS[p]) return;
    if (KEEP_KEYS.has(p)) return this.drawArea();
    const y = this.panel.querySelector(".pb,.syg")?.scrollTop;
    const x = this.panel.querySelector(".sk-r")?.scrollLeft;
    const same = this.panel.dataset.p === p;
    this.panel.dataset.p = p;
    this.panel.innerHTML = PANELS[p](this);
    if (same && y) this.panel.querySelector(".pb,.syg").scrollTop = y;
    if (same && x) this.panel.querySelector(".sk-r").scrollLeft = x;
  }

  /* ---------- 面板 ---------- */
  openPanel(p) {
    const { st } = this;
    if (p === "float" || p === "one") { set("kb.mode", p === "float" ? (S["kb.mode"] === "悬浮" ? "标准" : "悬浮") : S["kb.mode"] === "右手" || S["kb.mode"] === "左手" ? "标准" : "右手"); return this.closePanel(); }
    if (p === "num" || p === "sym" || p === "hand") { this.closePanel(); st.sub = p; st.buf = ""; st.cands = []; this.compute(); return this.draw(); }
    if (p === "translate") p = "trans";
    this.closePanel();
    if (p === "trans") { this.trOn = true; if (this.still || !st.tr) st.tr = "明天下午三点开会"; return this.drawExt(); }
    if (p === "size") return this.sizer();
    Object.assign(st, { panel: p, tab: null, find: "" });
    if (!KEEP_KEYS.has(p)) {
      this.panel.hidden = false;
      this.top.hidden = this.area.hidden = this.pre.hidden = true;
      this.panel.dataset.p = "";
      if (!this.still) this.panel.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 200, easing: "cubic-bezier(.2,0,0,1)" });
    }
    this.drawPanel();
    this.drawTop();
    if (!KEEP_KEYS.has(p)) this.pre.hidden = true;
    if (p === "voice") this.startVoice();
  }
  closePanel() {
    this.stopVoice();
    this.st.panel = null;
    this.panel.hidden = true;
    this.top.hidden = this.area.hidden = false;
    this.el.querySelector(".sizer")?.remove();
    this.draw();
  }
  drawExt() {
    this.ext.hidden = !this.trOn;
    this.el.classList.toggle("has-ext", !!this.trOn);
    if (!this.trOn) return;
    const { tr } = this.st;
    const to = S["tr.to"];
    const hit = TRANS[tr.replace(/[。！？]$/, "")]?.[to];
    this.res = hit || "";
    this.ext.innerHTML = `<div class="tr-h"><button type="button" class="ti" data-k="trclose" aria-label="关闭翻译">${icon("close")}</button><span class="pill">中文</span>${icon("arrow_forward", "tr-a")}<button type="button" class="pill on" data-k="trto">${to}${icon("arrow_drop_down")}</button><span class="sp"></span>${tr ? `<button type="button" class="ti" data-k="trclear" aria-label="清空">${icon("backspace")}</button>` : ""}</div><div class="tr-b"><p class="tr-i">${esc(tr) || '<span class="ph0">输入要翻译的内容</span>'}<i class="caret"></i></p><div class="tr-o"><p>${hit ? esc(hit) : tr ? '<span class="ph0">参考稿未收录这句的译文</span>' : ""}</p>${hit ? `<button type="button" class="btn sm" data-k="trput">插入</button>` : ""}</div></div>`;
  }
  sizer() {
    const s = document.createElement("div");
    s.className = "sizer";
    const seg = () => ["标准", "左手", "右手", "悬浮"].map((m) => `<button type="button" role="radio" aria-checked="${S["kb.mode"] === m}" data-k="mode-set" data-ins="${m}"><span>${m}</span></button>`).join("");
    s.innerHTML = `<button type="button" class="sz-h" aria-label="拖动调整高度"></button><div class="sz-c"><div class="seg">${seg()}</div><label><span>高度</span><input class="slider" type="range" min="80" max="125" step="5" value="${S["kb.h"]}" data-sz="kb.h"><output></output></label><label><span>间距</span><input class="slider" type="range" min="2" max="10" step="1" value="${S["kb.gx"]}" data-sz="kb.gx"><output></output></label><div class="sz-b"><button type="button" class="btn text" data-k="szreset">重置</button><button type="button" class="btn" data-k="abc">完成</button></div></div>`;
    this.el.querySelector(".kb-main").append(s);
    const sync = () => { for (const i of s.querySelectorAll("[data-sz]")) { const v = S[i.dataset.sz]; i.value = v; i.style.setProperty("--p", `${((v - i.min) / (i.max - i.min)) * 100}%`); i.nextElementSibling.textContent = v + (i.dataset.sz === "kb.h" ? "%" : ""); } s.querySelector(".seg").innerHTML = seg(); };
    sync();
    this.sync = sync;
    if (this.still) return;
    s.addEventListener("input", (e) => { set(e.target.dataset.sz, +e.target.value); sync(); });
    const h = s.querySelector(".sz-h");
    h.addEventListener("pointerdown", (e) => { h.setPointerCapture(e.pointerId); const y = e.clientY, v = S["kb.h"]; h.onpointermove = (m) => { const n = Math.min(125, Math.max(80, Math.round((v + (y - m.clientY) / 2.4) / 5) * 5)); if (n !== S["kb.h"]) { set("kb.h", n); sync(); } }; h.onpointerup = () => { h.onpointermove = null; }; });
    h.addEventListener("keydown", (e) => { const d = { ArrowUp: 5, ArrowDown: -5 }[e.key]; if (d) { e.preventDefault(); set("kb.h", Math.min(125, Math.max(80, S["kb.h"] + d))); sync(); } });
  }

  /* ---------- 输入 ---------- */
  out(t) {
    if (this.trOn) { this.st.tr += t; this.drawExt(); } else this.host?.insert(t);
  }
  commit(i = 0) {
    const { st } = this;
    const c = st.cands[i];
    if (!c) return;
    const L = this.layout;
    this.out(c.w + (L === "en" && S["tr.auto"] ? " " : ""));
    if (L === "hand") { this.clearInk(); }
    else if (st.segs && c.n < st.segs.length) {
      const cut = st.len && (L === "zy" || L.startsWith("sp-")) ? st.len.slice(0, c.n).reduce((a, b) => a + b, 0) : st.segs[c.n].at;
      st.buf = st.buf.slice(cut).replace(/^'/, "");
    } else st.buf = "";
    st.pick = null;
    if (st.panel === "cand" && !st.buf) return this.closePanel(), this.recalc();
    this.recalc();
  }
  recalc() {
    const had = !!this.st.sides;
    this.compute();
    this.drawTop();
    if (this.st.panel === "cand" || (this.layout === "qp9" && (had || this.st.sides))) this.drawArea();
    if (this.st.panel && !KEEP_KEYS.has(this.st.panel)) this.top.hidden = true;
  }
  type(c) { this.st.buf += c; this.st.pick = null; this.recalc(); }
  flush() { if (this.composing) { if (this.layout === "en") { this.out(this.st.buf); this.st.buf = ""; } else { let g = 12; while (this.st.buf && this.st.cands.length && g--) this.commit(0); this.st.buf = ""; } this.recalc(); } }

  press(k, ins = "") {
    const { st, host, phone } = this;
    const L = this.layout;
    const go = {
      back: () => {
        if (L === "hand" && this.ink?.length) return this.clearInk(), this.recalc();
        if (st.buf) { st.buf = st.buf.slice(0, -1); st.pick = null; this.recalc(); if (!st.buf && st.panel === "cand") this.closePanel(); return; }
        if (this.trOn) { st.tr = [...st.tr].slice(0, -1).join(""); return this.drawExt(); }
        host?.back();
      },
      clear: () => { if (L === "hand") { this.clearInk(); return this.recalc(); } st.buf = ""; this.recalc(); },
      undo: () => { if (L === "hand" && !st.panel) { this.ink.pop(); this.drawInk(); this.recognize(); } else host?.undo(); },
      redo: () => host?.redo(),
      shift: () => { st.shift = st.shift ? 0 : 1; this.drawArea(); },
      space: () => { if (st.buf || (L === "hand" && st.cands.length)) { if (st.cands.length) this.commit(0); } else { const now = Date.now(); if (S["input.dbl"] && now - (this.sp0 || 0) < 320 && host?.prev?.() === " ") { host.back(); this.out(L === "en" ? "." : "。"); this.sp0 = 0; } else { this.out(ins || " "); this.sp0 = now; } } },
      enter: () => { if (st.buf) { this.out(["jp9", "zy", "st"].includes(L) ? st.preedit : L === "qp9" || L === "qp14" ? st.preedit.replace(/'/g, "") : L === "jp26" ? st.preedit : st.buf); st.buf = ""; return this.recalc(); } if (this.trOn) return this.press("trput"); host?.enter(); },
      sym: () => { this.flush(); st.sub = "sym"; st.symPage = 0; this.compute(); this.draw(); },
      num: () => { st.sub = "num"; this.draw(); },
      sympage: () => { st.symPage = st.symPage ? 0 : 1; this.drawArea(); },
      symfull: () => this.openPanel("symfull"),
      abc: () => { if (st.panel || this.el.querySelector(".sizer")) return this.closePanel(); st.sub = null; this.layoutChanged(); },
      globe: () => { if (st.sub) { st.sub = null; return this.layoutChanged(); } if (S["kb.layout"] === "en") set("kb.layout", this.cn || "qp26"); else { this.cn = S["kb.layout"]; set("kb.layout", "en"); } host?.badge?.(S["kb.layout"] === "en" ? "EN" : "中"); },
      emoji: () => { this.flush(); this.out(ins); },
      dot: () => { this.flush(); this.out(ins); },
      ins: () => { this.flush(); this.out(ins); },
      side: () => { const f = ins; const seg = st.segs[0]; const n = f.length; if (n < seg.k.length) st.buf = `${st.buf.slice(0, n)}'${st.buf.slice(n)}`; st.pick = f; this.recalc(); },
      cand: () => this.commit(+ins),
      expand: () => (st.panel === "cand" ? this.closePanel() : this.openPanel("cand")),
      filter: () => { st.filter = ins; this.drawArea(); },
      hide: () => host?.hide(),
      tool: () => { if (ins === "settings") return phone?.reset("home"); this.openPanel(ins === "layout" ? "layout" : ins); },
      tab: () => { st.tab = ins; this.drawPanel(); }, cat: () => { st.cat = ins; st.find = ""; this.drawPanel(); }, scat: () => { st.scat = ins; this.drawPanel(); },
      tone: () => { st.tone = ins; this.drawPanel(); }, pol: () => { st.pol = ins; this.drawPanel(); },
      aire: () => { const b = this.panel.querySelectorAll(".ai-c"); b.forEach((x) => x.parentElement.prepend(x)); this.panel.querySelector(".ai .chips") && this.panel.querySelector(".ai").prepend(this.panel.querySelector(".ai .chips")); },
      aiput: () => { if (st.tab === "润色") host?.replace(ins); else host?.insert(ins); this.closePanel(); },
      sticker: () => host?.sticker(ins),
      clippin: () => { const c = this.clips[+ins]; c.pin = !c.pin; this.clips.sort((a, b) => !!b.pin - !!a.pin); this.drawPanel(); },
      clipdel: () => { this.clips.splice(+ins, 1); this.drawPanel(); },
      clipclear: () => { const n = this.clips.filter((c) => !c.pin).length; this.clips = this.clips.filter((c) => c.pin); this.drawPanel(); if (n) phone?.snack(`已清空 ${n} 条，固定的保留`); },
      toggle: () => set(ins, !S[ins]),
      skin: () => set("ui.skin", ins), mode: () => set("ui.mode", ins), shape: () => set("kb.shape", ins),
      go: () => phone?.go(ins),
      "more-do": () => { if (ins[0] === ">") return ins === ">home" ? phone?.reset("home") : phone?.go(ins.slice(1)); if (ins[0] === "@") { const [key, v] = ins.slice(1).split("="); set(key, v ? (isOn(ins) ? "简体" : v) : !S[key]); return; } this.openPanel(ins); },
      layoutset: () => { set("kb.layout", ins); this.closePanel(); },
      vlang: () => phone?.pick({ key: "vo.lang", title: "识别语言", options: ["简体中文", "English", "自动"] }),
      vpolish: () => { set("vo.polish", !S["vo.polish"]); this.drawPanel(); },
      vtoggle: () => (this.vt ? this.endVoice() : this.startVoice()),
      left: () => host?.move(-1), right: () => host?.move(1), up: () => host?.move(-18), down: () => host?.move(18),
      home: () => host?.move(-1e4), end: () => host?.move(1e4),
      selmode: () => { host?.toggleSel(); this.drawPanel(); }, all: () => { host?.all(); this.drawPanel(); },
      copy: () => { const t = host?.copy(); if (t) { this.clips.unshift({ t, at: "刚刚" }); phone?.snack("已复制"); } }, cut: () => { const t = host?.copy(); if (t) { this.clips.unshift({ t, at: "刚刚" }); host.back(); } },
      paste: () => host?.insert(this.clips[0]?.t || ""),
      trclose: () => { this.trOn = false; st.tr = ""; this.drawExt(); }, trclear: () => { st.tr = ""; this.drawExt(); },
      trto: () => phone?.pick({ key: "tr.to", title: "目标语种", options: LANGS }),
      trput: () => { if (!this.res) return; host?.insert(this.res); this.trOn = false; st.tr = ""; this.drawExt(); },
      "mode-set": () => { set("kb.mode", ins); if (ins === "悬浮") this.closePanel(); else this.sync?.(); }, unmode: () => set("kb.mode", "标准"), flip: () => set("kb.mode", S["kb.mode"] === "左手" ? "右手" : "左手"),
      szreset: () => { set("kb.h", 100); set("kb.gx", 6); set("kb.mode", "标准"); this.sync(); },
      daku: () => { if (st.buf) { st.buf = st.buf.slice(0, -1) + dakuten(st.buf.at(-1)); this.recalc(); } },
      kuten: () => { this.flush(); this.out("、"); },
    }[k];
    if (go) return go();
    // 其余为可拼写的键
    if (L === "jp9") { st.buf += ins || k; return this.recalc(); }
    if (L === "en" || L === "jp26" || this.st.shift) {
      const c = st.shift ? k.toUpperCase() : k;
      if (st.shift) { st.shift = 0; this.drawArea(); }
      if (/[a-z]/i.test(k) && L !== "en" && c !== k) { this.flush(); return this.out(c); }
      return /[a-z']/i.test(k) ? this.type(c) : this.out(k);
    }
    if (L === "zy" && !ZKEY[k]) return;
    if (/[0-9]/.test(k) && !["qp9", "zy", "st"].includes(L)) { this.flush(); return this.out(k); }
    if (k === "'" && !st.buf) return this.out("“");
    if (k === ";" && !(L === "sp-ms" && st.buf.length % 2)) { this.flush(); return this.out("；"); }
    if (L.startsWith("sp-") && k === "'") return;
    this.type(k);
  }
  hold(k, ins) {
    if (k === "space") { if (!S["sc.voice"]) return false; this.openPanel("voice"); return true; }
    if (k === "emoji") return this.openPanel("emoji"), true;
    if (k === "globe") return this.openPanel("layout"), true;
    if (k === "enter" && S["sc.enter"]) return this.out("\n"), true;
    if (k === "back") { this.rep = setInterval(() => this.press("back"), 70); return true; }
    if (ins) { this.flush(); this.out(ins); return true; }
    return false;
  }

  /* ---------- 指针 ---------- */
  bind() {
    let cur = null;
    this.up = (e) => {
      if (!cur) return;
      const c = cur;
      cur = null;
      clearTimeout(this.long);
      clearInterval(this.rep);
      c.n.classList.remove("down");
      this.pop?.remove();
      this.pop = null;
      if (e.type === "pointercancel" || c.used) return;
      this.press(c.n.dataset.k, c.alt || c.n.dataset.ins || (c.n.dataset.flick ? c.n.dataset.flick[0] : ""));
    };
    this.el.addEventListener("pointerdown", (e) => {
      const n = e.target.closest(".k");
      if (!n || e.button) return;
      e.preventDefault();
      this.phone?.el.focus({ preventScroll: true });
      if (cur) this.up({ type: "pointerup" });
      cur = { n, x: e.clientX, y: e.clientY, used: false, steps: 0 };
      n.classList.add("down");
      this.preview(n);
      if (S["kb.haptic"] && e.pointerType === "touch") navigator.vibrate?.(4 + S["kb.hapticN"] * 3);
      this.long = setTimeout(() => { if (cur && !cur.alt && !cur.steps && this.hold(n.dataset.k, n.dataset.hint)) { cur.used = true; n.classList.remove("down"); this.pop?.remove(); } }, 420);
    });
    document.addEventListener("pointerup", this.up);
    document.addEventListener("pointercancel", this.up);
    this.el.addEventListener("pointermove", (e) => {
      if (!cur || cur.used) return;
      const dx = e.clientX - cur.x, dy = e.clientY - cur.y;
      const { k, hint, flick } = cur.n.dataset;
      if (flick) {
        const i = Math.hypot(dx, dy) < 14 ? 0 : Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 3) : dy < 0 ? 2 : 4;
        cur.alt = flick[i] || flick[0];
        if (this.pop) this.pop.querySelectorAll("i").forEach((x, j) => x.classList.toggle("on", j === i));
        if (k === "kuten" && i) cur.alt = flick[i];
        return;
      }
      if (k === "space" && S["sc.spaceMove"] && (Math.abs(dx) > 14 || cur.steps)) { const s = Math.trunc(dx / 9); if (s !== cur.steps) { this.host?.move(s - cur.steps); cur.steps = s || 0.1; } clearTimeout(this.long); cur.slid = true; return; }
      if (k === "back" && S["sc.del"] && dx < -26 * (cur.steps + 1)) { cur.steps++; clearTimeout(this.long); this.press("back"); cur.slid = true; return; }
      if (hint && S["sc.up"]) { const on = dy < -18; if (on !== !!cur.hint) { cur.hint = on; if (this.pop) this.pop.firstChild.textContent = on ? hint : cur.n.querySelector(".c").textContent; } }
    });
    // 上滑与滑动结束的收尾先于通用抬起处理
    this.el.addEventListener("pointerup", () => { if (!cur) return; if (cur.slid) cur.used = true; if (cur.hint) { cur.used = true; this.flush(); this.out(cur.n.dataset.hint); } if (cur.n.dataset.k === "kuten" && cur.alt) { cur.used = true; this.flush(); this.out(cur.alt); } }, true);
    this.el.addEventListener("click", (e) => {
      const n = e.target.closest("[data-k]");
      if (!n || (n.classList.contains("k") && e.detail)) return;
      this.press(n.dataset.k, n.dataset.ins);
    });
    this.el.addEventListener("input", (e) => {
      if (!("emoji" in e.target.dataset)) return;
      this.st.find = e.target.value.trim();
      const p = e.target.selectionStart;
      if (e.isComposing) return;
      this.drawPanel();
      const i = this.panel.querySelector("[data-emoji]");
      i.focus();
      i.setSelectionRange(p, p);
    });
    this.el.addEventListener("compositionend", (e) => e.target.dispatchEvent(new Event("input", { bubbles: true })));
  }
  preview(n) {
    this.pop?.remove();
    this.pop = null;
    const f = n.dataset.flick;
    if (!f && (!S["kb.pop"] || n.matches(".fn,.acc,.ic,.space,.sm"))) return;
    const a = this.el.getBoundingClientRect(), b = n.getBoundingClientRect(), z = a.width / this.el.offsetWidth;
    const p = document.createElement("div");
    p.className = `pop${f ? " flick" : ""}`;
    p.innerHTML = f ? [...f].map((c, i) => `<i class="p${i}${i ? "" : " on"}">${c}</i>`).join("") : `<b>${n.querySelector(".c").innerHTML}</b>`;
    p.style.left = `${(b.left - a.left + b.width / 2) / z}px`;
    p.style.top = `${(b.top - a.top + (f ? b.height / 2 : 0)) / z}px`;
    this.el.append(p);
    this.pop = p;
  }
  /** 电脑键盘输入（手机获得焦点时） */
  physical(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return false;
    const L = this.layout;
    const map = { Backspace: "back", Enter: "enter", " ": "space", ArrowLeft: "left", ArrowRight: "right" };
    let k = map[e.key];
    let n = k && this.area.querySelector(`[data-k="${k}"]`);
    if (!k && e.key.length === 1) {
      const c = e.key.toLowerCase();
      if (this.composing && L !== "zy" && /[1-9]/.test(c) && !["qp9", "st"].includes(L)) { this.commit(+c - 1); return true; }
      if (L === "qp9" && /[a-z]/.test(c)) k = String("abc|def|ghi|jkl|mno|pqrs|tuv|wxyz".split("|").findIndex((g) => g.includes(c)) + 2);
      else if (L === "qp14" && /[a-z]/.test(c)) k = ["qw", "er", "ty", "ui", "op", "as", "df", "gh", "jk", "l", "zx", "cv", "bn", "m"].find((g) => g.includes(c))[0];
      else if (L === "st") k = { h: "1", s: "2", p: "3", n: "4", z: "5" }[c] || c;
      else k = c;
      n = this.area.querySelector(`[data-k="${CSS.escape(k)}"]`) || [...this.area.querySelectorAll("[data-ins]")].find((x) => x.dataset.ins === k);
      if (!n) { if (/[,.?!]/.test(c)) { this.flush(); this.out(L === "en" ? c : { ",": "，", ".": "。", "?": "？", "!": "！" }[c]); return true; } return false; }
      if (e.shiftKey && /[a-z]/.test(c) && !this.st.shift) this.st.shift = 1;
    }
    if (!k || (this.st.panel && !["back", "enter", "left", "right"].includes(k))) return false;
    if (n) { n.classList.add("down"); setTimeout(() => n.classList.remove("down"), 110); }
    this.press(n?.dataset.k || k, n?.dataset.ins || (n?.dataset.flick ? n.dataset.flick[0] : ""));
    return true;
  }

  /* ---------- 语音 ---------- */
  startVoice() {
    this.st.vo = "on";
    this.drawPanel();
    if (this.still) return;
    const { raw } = voiceText();
    let i = 0;
    this.said = "";
    clearInterval(this.vt);
    this.vt = setInterval(() => { if (i >= raw.length) return this.endVoice(); this.said += raw[i++]; this.host?.inline(this.said); }, 620);
  }
  endVoice() {
    clearInterval(this.vt);
    this.vt = null;
    const done = (t) => { this.host?.inline(""); if (t) this.host?.insert(t); this.said = ""; this.st.vo = "pause"; if (this.st.panel === "voice") this.drawPanel(); };
    if (!this.said) return done("");
    if (!S["vo.polish"]) return done(this.said);
    this.st.vo = "think";
    this.drawPanel();
    this.vp = setTimeout(() => done(voiceText().out), 900);
  }
  stopVoice() { if (this.vt || this.vp) { clearInterval(this.vt); clearTimeout(this.vp); this.vt = this.vp = null; if (this.said) { this.host?.inline(""); this.host?.insert(this.said); this.said = ""; } } }
  polish() {
    const t = this.host?.t?.trim() || (this.still ? "我周六九点到，然后一起去看水杉" : "");
    if (!t) return [];
    const end = /[。！？!?.]$/.test(t) ? "" : "。";
    const p = this.st.pol || "精炼整理";
    if (p === "中翻英") return ["I'll be there at nine on Saturday, then let's go see the metasequoias."];
    const base = t.replace(/然后|嗯|吧|那个/g, "").replace(/，，/g, "，");
    return { 精炼整理: [base + end, base.replace(/我们/g, "") + end], 忠实校对: [t + end], 口语整理: [`${base}哈`, `${base}～`] }[p].filter((x, i, a) => a.indexOf(x) === i);
  }

  /* ---------- 手写 ---------- */
  mountInk() {
    const c = this.area.querySelector("canvas");
    this.ink = this.still ? [[[50, 62], [160, 58]], [[105, 28], [106, 130]], [[103, 62], [82, 92], [52, 112]], [[108, 62], [130, 90], [162, 110]]].map((s) => s.map(([x, y]) => [x + 60, y + 6])) : [];
    if (this.still) { this.st.cands = ["木", "本", "术", "林", "水", "杉"].map((w) => ({ w, n: 1 })); this.st.buf = ""; }
    const fit = () => { c.width = c.clientWidth * 2 || 660; c.height = c.clientHeight * 2 || 340; this.drawInk(); };
    fit();
    if (!c.clientWidth) requestAnimationFrame(fit);
    if (this.still) { new ResizeObserver(fit).observe(c); return; }
    let s = null;
    const at = (e) => { const r = c.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * c.clientWidth, ((e.clientY - r.top) / r.height) * c.clientHeight]; };
    c.onpointerdown = (e) => { e.preventDefault(); c.setPointerCapture(e.pointerId); clearTimeout(this.hwt); if (this.fresh) { this.commit(0); this.fresh = false; } s = [at(e)]; this.ink.push(s); this.drawInk(); };
    c.onpointermove = (e) => { if (s) { s.push(at(e)); this.drawInk(); } };
    c.onpointerup = () => { if (!s) return; s = null; this.recognize(); this.hwt = setTimeout(() => { if (this.st.cands.length && S["hw.pick"] === "直接上屏" && S["hw.mode"] !== "单字") this.fresh = true; }, S["hw.wait"]); };
  }
  drawInk() {
    const c = this.area.querySelector("canvas");
    if (!c) return;
    const g = c.getContext("2d");
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    const ink = INK[S["hw.color"]][1];
    g.strokeStyle = ink[0] === "#" ? ink : getComputedStyle(this.el).getPropertyValue("--kb-text") || "#000";
    g.lineCap = g.lineJoin = "round";
    g.lineWidth = S["hw.width"];
    for (const s of this.ink) { g.beginPath(); g.moveTo(...s[0]); if (s.length === 1) g.lineTo(s[0][0] + 0.1, s[0][1]); for (let i = 1; i < s.length - 1; i++) g.quadraticCurveTo(...s[i], (s[i][0] + s[i + 1][0]) / 2, (s[i][1] + s[i + 1][1]) / 2); g.lineTo(...s.at(-1)); g.stroke(); }
    this.area.querySelector(".hw-tip")?.classList.toggle("off", this.ink.length > 0);
  }
  clearInk() { this.ink = []; this.st.cands = []; this.drawInk(); }
  /** 把每一笔归为横竖撇点折，再查笔画表 */
  recognize() {
    const kind = (s) => {
      const a = s[0], b = s.at(-1), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      const bend = Math.max(...s.map(([x, y]) => Math.abs((x - a[0]) * dy - (y - a[1]) * dx) / d));
      if (bend > Math.max(14, d * 0.28)) return "5";
      const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (ang > -40 && ang < 22) return "1";
      if (ang >= 70 && ang < 108) return "2";
      return ang >= 108 || ang < -120 ? "3" : "4";
    };
    const code = this.ink.map(kind).join("");
    let r = code ? stroke(code) : [];
    if (!r.length && code) r = stroke("*".repeat(code.length)).slice(0, 8);
    this.st.cands = r.slice(0, 16).map((x) => ({ w: x.w, n: 1 }));
    this.drawTop();
  }
}
export { rank };
