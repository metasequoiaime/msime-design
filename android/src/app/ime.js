/* 键盘：状态机、候选、手势与面板。每种布局都可真实打字。 */
import { icon } from "./icons.js";
import { S, set, subscribe, layoutOf, esc, DEMO } from "./state.js";
import { TOOLS } from "./pages.js";
import { INK } from "./custom.js";
import { segment, lookup, readings, guess, phrasePy, toTrad, decodeShuangpin, decodeZhuyin, ZHUYIN_ROWS, wubi, stroke, romaji, japanese, GROUP18, dakuten, english, rank, nextWords } from "./dict.js";
import { renderKeys, rowsOf } from "./layouts.js";
import { PANELS, CLIPS, isOn } from "./panels.js";

/** AI 联想徽标 */
const BOT = { 机器人: icon("smart_toy"), 小鲸鱼: `<svg class="mi" viewBox="0 0 24 24"><path d="M3 11.500c0 4.700 3.600 8 8.500 8 4.600 0 8-2.700 8-6.700 0-1.800 1.400-2.300 2.300-4-1.700.5-2.700.1-3.300-.7-.7-.9-.8-1.900-.7-3-1.500.8-2.200 2-2 3.500-1.200-1-3-1.600-5-1.600-4.600 0-7.800 1.700-7.800 4.500Zm5 1.700a1.100 1.100 0 1 1 0-2.200 1.100 1.100 0 0 1 0 2.200Z"/></svg>` };
/** 候选译文（示意，只收常见几个） */
const GLOSS = { 水杉: "metasequoia", 水: "water", 睡: "sleep", 谁: "who", 税: "tax", 随: "follow", 你好: "hello", 你: "you", 米: "rice", 泥: "mud", 江: "river", 一: "one" };
const ZKEY = Object.fromEntries(ZHUYIN_ROWS.flat());
import { field, results, SCOPES } from "./find.js";
import { Erase, Slide } from "./erase.js";
import { Glide, slideWay } from "./glide.js";
import { Pad } from "./pad.js";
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

const row = (t) => { const s = t.replace(/[。！？]$/, ""); return Object.entries(TRANS).find(([zh, x]) => zh === s || Object.values(x).includes(t)); };
const translate = (t, to) => { const r = row(t); return r ? (to === "中文" ? r[0] : r[1][to]) : ""; };
/** 按文字认语种，分不清的拉丁字母算英语；与真机一致 */
const tongue = (t) => [["日语", /[\u3040-\u30ff]/], ["韩语", /[\uac00-\ud7af]/], ["泰语", /[\u0e00-\u0e7f]/], ["俄语", /[\u0400-\u04ff]/], ["中文", /[\u4e00-\u9fff]/], ["越南语", /[ăđơưạ-ỹ]/i], ["英语", /[a-z]/i]].find(([, r]) => r.test(t))?.[0] || "";

export class Keyboard {
  constructor(el, { host = null, phone = null, still = false, layout, panel, buf = "", sub, tab, mode, demo = false } = {}) {
    Object.assign(this, { el, host, phone, still, fixed: layout, mode, demo });
    this.clips = CLIPS.map((c) => ({ ...c }));
    this.recent = [];
    this.st = { buf: "", at: null, shift: 0, cands: [], pick: null, panel: null, sub: sub || null, tr: "" };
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
  destroy() { this.demoStop?.(); this.off(); this.stopVoice(); clearTimeout(this.hwt); clearInterval(this.rep); clearTimeout(this.long); document.removeEventListener("pointerup", this.up); document.removeEventListener("pointercancel", this.up); }
  get layout() { return this.st.sub || this.fixed || S["kb.layout"]; }

  changed(k) {
    if (k === "*" || /^(kb|input|ui)\./.test(k)) this.layoutChanged(k === "kb.layout" || k === "*");
    else if (/^(tb|cand|tr|ai)\./.test(k)) this.drawTop();
    if (this.st.panel && PANELS[this.st.panel] && !k.startsWith("vo.")) this.drawPanel();
    if (k.startsWith("trb.")) this.drawTop();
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

  /** 某一处的预编辑：样式三选一，双拼另有「显示全拼」 */
  shownPreedit(style, full) {
    const { st } = this;
    if (style === "不显示") return "";
    if (!this.layout.startsWith("sp-")) return style === "原始按键" ? st.buf : st.preedit;
    const split = full ? st.preedit : st.typed;
    return style === "原始按键" ? split.replaceAll("'", "") : split;
  }
  /* ---------- 计算候选 ---------- */
  compute() {
    const { st } = this;
    const L = this.layout;
    st.sides = null;
    st.preedit = st.typed = "";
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
    else if (L === "qp18") spell("eighteen", segment(st.buf, "eighteen"));
    else if (L.startsWith("sp-")) {
      const d = decodeShuangpin(layoutOf(L).sp, st.buf);
      spell("full", d.map((x) => ({ k: x.s, ok: !x.part && !x.bad })));
      st.len = d.map((x) => (x.part ? 1 : 2));
      st.preedit = d.map((x) => x.s).join("'");
      let from = 0;
      st.typed = st.len.map((n) => st.buf.slice(from, (from += n))).join("'");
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
  get translating() { return !!this.trOn && this.trOn !== "offer" && (S["trb.on"] || this.still); }
  get composing() { return !!this.st.buf || (this.layout === "hand" && this.st.cands.length > 0); }

  /* ---------- 绘制 ---------- */
  draw() { this.drawArea(); this.drawTop(); }
  drawArea() {
    const { st } = this;
    if (st.panel && KEEP_KEYS.has(st.panel)) { this.area.innerHTML = `<div class="area-p">${PANELS[st.panel](this)}</div>`; return; }
    const wide = this.phone?.wide && S["kb.split"];
    this.busy = !!st.buf;
    this.area.innerHTML = renderKeys(this.layout, st, { split: wide });
    this.el.style.setProperty("--rows", rowsOf(this.layout));
    if (this.layout === "hand") this.mountInk();
  }
  /** 组字光标画在显示串的哪里：逐键对应；双拼显示全拼时，音节中间落在声母后面 */
  caretIn(shown) {
    const { st } = this;
    if (st.at === null) return shown.length;
    const bare = (t) => t.replaceAll("'", "").toLowerCase();
    const walk = (keys, text) => { let i = 0; for (const c of keys) { if (c === "'") { if (text[i] === "'") i++; continue; } while (text[i] === "'") i++; if (i < text.length) i++; } return i; };
    const head = st.buf.slice(0, st.at);
    if (bare(st.buf) === bare(shown)) return walk(head, shown);
    const split = (st.typed || st.buf).split("'"), full = shown.split("'");
    let left = bare(head).length, pos = 0;
    for (let i = 0; i < split.length && i < full.length; i++) {
      if (left <= split[i].length) return pos + (left === split[i].length ? full[i].length : left ? (/^[zcs]h/.test(full[i]) ? 2 : 1) : 0);
      left -= split[i].length;
      pos += full[i].length + 1;
    }
    return shown.length;
  }
  /** 组字光标左右移 d 个键，碰到头尾就停 */
  seek(d) {
    const { st } = this;
    const to = Math.max(0, Math.min(st.buf.length, (st.at ?? st.buf.length) + d));
    st.at = to === st.buf.length ? null : to;
    this.drawTop();
  }
  drawTop() {
    if (this.find) return this.drawFind();
    const { st } = this;
    const comp = this.composing && (st.cands.length || st.preedit);
    const above = this.composing && st.preedit ? this.shownPreedit(S["cand.pre"], S["cand.preFull"]) : "";
    this.pre.hidden = !above;
    const at = above ? this.caretIn(above) : 0;
    if (above && (S["cand.caret"] || st.at !== null)) this.pre.innerHTML = `${esc(above.slice(0, at))}<i class="caret"></i>${esc(above.slice(at))}`;
    else this.pre.textContent = above;
    if (st.panel === "cand") {
      const all = this.candList(), pages = Math.max(1, Math.ceil(all.length / 20));
      st.page = Math.min(st.page || 0, pages - 1);
      const go = (d, i, n) => `<button type="button" class="ti" data-k="page" data-ins="${d}"${st.page + d < 0 || st.page + d >= pages ? " disabled" : ""} aria-label="${n}">${icon(i)}</button>`;
      this.top.className = "kb-top cands cx";
      this.top.innerHTML = `${go(-1, "chevron_left", "上一页")}<span class="cx-n">${st.page + 1} / ${pages}</span>${go(1, "chevron_right", "下一页")}<span class="sp"></span><span class="cx-f">${["全部", "单字"].map((x) => `<button type="button" class="${x === (st.filter || "全部") ? "on" : ""}" data-k="filter" data-ins="${x}">${x}</button>`).join("")}</span><button type="button" class="ti" data-k="back" aria-label="退格">${icon("backspace")}</button><button type="button" class="ti" data-k="expand" aria-label="收起候选">${icon("keyboard_arrow_down")}</button>`;
    } else if (this.composing) {
      const list = st.cands.slice(0, S["cand.n"]);
      const gloss = (c) => (S["tr.on"] && S["tr.to"] === "英语" && GLOSS[c.w]) || "";
      const any = list.some(gloss); // 只要有一个带译文，其余也留出那一行，中文才对得齐
      this.top.className = `kb-top cands${(S["tr.on"] && S["tr.to"] === "英语") || this.layout === "wb" ? " noted" : ""}`;
      this.top.innerHTML = `<div class="cs">${comp && list.length ? list.map((c, i) => `<button type="button" class="ca${i ? "" : " hot"}" data-k="cand" data-ins="${i}"><span class="cw">${esc(c.w)}</span>${gloss(c) || any ? `<small class="gloss">${gloss(c) || "&nbsp;"}</small>` : ""}${i === 1 && this.demo ? BOT[S["cand.badge"]] : ""}${c.note || (this.layout === "wb" && c.note) ? `<small>${c.note}</small>` : ""}${S["ai.tag"] && c.tag ? `<small>${c.tag}</small>` : ""}</button>`).join("") : `<span class="none">无候选，按退格修改</span>`}</div><button type="button" class="ti ex${st.panel === "cand" ? " on" : ""}" data-k="expand" aria-label="${st.panel === "cand" ? "收起候选" : "展开候选"}">${icon("keyboard_arrow_down")}</button>`;
    } else if (st.next) {
      this.top.className = "kb-top cands";
      this.top.innerHTML = `<div class="cs">${st.next.map((w, i) => `<button type="button" class="ca" data-k="next" data-ins="${i}"><span class="cw">${esc(w)}</span></button>`).join("")}</div><button type="button" class="ti ex" data-k="next" data-ins="-1" aria-label="关闭">${icon("close")}</button>`;
    } else {
      this.top.className = "kb-top";
      const items = S["tb.items"];
      this.top.innerHTML = `<button type="button" class="ti" data-k="tool" data-ins="emoji" aria-label="表情">${icon("kb_mood")}</button>${items.map((id) => `<button type="button" class="ti" data-k="tool" data-ins="${id}" aria-label="${TOOLS[id][1]}" title="${TOOLS[id][1]}">${icon(TOOLS[id][0])}</button>`).join("")}<i class="sep"></i><button type="button" class="ti" data-k="tool" data-ins="more" aria-label="更多工具">${icon("kb_more")}</button><button type="button" class="ti" data-k="hide" aria-label="收起键盘">${icon("kb_hide")}</button>`;
    }
    const inline = this.layout === "en" ? st.buf : this.shownPreedit(S["cand.inline"], S["cand.inlineFull"]);
    if (this.trOn) { this.pre.hidden = true; this.drawExt(); }
    this.host?.inline?.(this.trOn ? this.res : inline, this.trOn || !inline || st.at === null ? null : this.caretIn(inline));
  }
  candList() { const { st } = this; return st.cands.map((c, i) => ({ ...c, i })).filter((c) => (st.filter === "单字" ? [...c.w].length === 1 : true)); }
  candPage() { const p = this.st.page || 0; return this.candList().slice(p * 20, p * 20 + 20); }
  drawPanel() {
    const p = this.st.panel;
    if (!p || !PANELS[p]) return;
    if (KEEP_KEYS.has(p)) return this.drawArea();
    const y = this.panel.querySelector(".pb")?.scrollTop;
    const x = this.panel.querySelector(".sk-r")?.scrollLeft;
    const same = this.panel.dataset.p === p;
    this.panel.dataset.p = p;
    this.panel.innerHTML = PANELS[p](this);
    if (same && y) this.panel.querySelector(".pb").scrollTop = y;
    if (same && x) this.panel.querySelector(".sk-r").scrollLeft = x;
  }

  /* ---------- 面板 ---------- */
  openPanel(p) {
    const { st } = this;
    if (p === "float" || p === "one") { set("kb.mode", p === "float" ? (S["kb.mode"] === "悬浮" ? "标准" : "悬浮") : S["kb.mode"] === "右手" || S["kb.mode"] === "左手" ? "标准" : "右手"); return this.closePanel(); }
    if (p === "num" || p === "sym" || p === "hand") { this.closePanel(); st.sub = p; st.buf = ""; st.cands = []; this.compute(); return this.draw(); }
    let tab = null;
    if (p === "symfull") { p = "emoji"; tab = "符号"; }
    if (p === "kao") { p = "emoji"; tab = "颜文字"; }
    if (p === "phrases") { p = "clip"; tab = "常用语"; }
    if (p.startsWith("translate")) {
      const [, how = "", said = ""] = p.split("=");
      if (this.trOn && !how) return this.closeTranslate();
      this.flush();
      this.closePanel();
      this.trOn = how === "offer" ? "offer" : true;
      st.tr = said;
      this.drawTop();
      return how === "pick" ? this.openPanel("trlang") : undefined;
    }
    this.closePanel();
    if (p === "size") return this.sizer();
    if (p.startsWith("find")) { const [, scope = "符号", q = ""] = p.split("="); return this.openFind(scope, q); }
    Object.assign(st, { panel: p, tab, find: "", page: 0 });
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
  openFind(scope, q = "") {
    if (!/^(qp26|sp-|en)/.test(this.layout)) { this.st.sub = this.findSub = "en"; }
    this.st.buf = "";
    this.find = { scope, q };
    this.compute();
    this.draw();
    if (!this.still) this.ext.animate([{ transform: "translateY(48px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 220, easing: "cubic-bezier(.2,0,0,1)" });
  }
  closeFind() {
    this.find = null;
    this.findSub = null;
    this.st.sub = null;
    this.ext.hidden = true;
    this.el.classList.remove("has-ext", "finding");
  }
  drawFind() {
    this.ext.hidden = false;
    this.el.classList.add("has-ext", "finding");
    this.ext.innerHTML = field(this.find);
    this.pre.hidden = true;
    this.top.className = "kb-top cands";
    this.top.innerHTML = results(this.find);
  }
  findKey(k, ins) {
    const f = this.find;
    const act = {
      fback: () => { const { scope } = f; this.closeFind(); this.openPanel(scope === "符号" ? "symfull" : "emoji"); if (scope === "颜文字") { this.st.tab = scope; this.drawPanel(); } },
      fclear: () => { f.q = ""; },
      fscope: () => { f.scope = ins || SCOPES[(SCOPES.indexOf(f.scope) + 1) % SCOPES.length]; },
      fword: () => { f.q = ins; },
      fput: () => { this.host?.insert(ins); this.phone?.live && this.top.querySelector(`[data-ins="${CSS.escape(ins)}"]`)?.animate([{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], 180); },
      back: () => { if (!f.q) return act.fback(); f.q = [...f.q].slice(0, -1).join(""); },
      space: () => { if (f.q) act.enter(); },
      enter: () => { const w = this.top.querySelector(".fc.hot")?.dataset.ins; if (w) act.fput(ins = w); },
      sym: () => { this.st.sub = "sym"; this.st.symEn = true; this.drawArea(); }, symlock: () => {},
      abc: () => { this.st.sub = this.findSub; this.drawArea(); }, num: () => { this.st.sub = "num"; this.drawArea(); },
      emoji: () => { f.scope = "表情"; }, symfull: () => { f.scope = "符号"; }, shift: () => {}, globe: () => {}, hide: () => { this.closeFind(); this.draw(); this.host?.hide?.(); },
    };
    const run = act[k];
    if (run) run(); else f.q += (k === "ins" ? ins : k).toLowerCase();
    if (this.find && k !== "fput" && k !== "enter") this.drawFind();
  }
  closePanel() {
    if (this.find) this.closeFind();
    this.stopVoice();
    this.st.panel = null;
    this.panel.hidden = true;
    this.top.hidden = this.area.hidden = false;
    this.el.querySelector(".sizer")?.remove();
    this.draw();
  }
  drawExt() {
    const { st } = this;
    this.ext.hidden = !this.trOn;
    this.el.classList.toggle("has-ext", !!this.trOn);
    this.res = "";
    const done = this.translating && !!st.tr;
    if (done !== !!st.done) { st.done = done; this.drawArea(); }
    if (!this.trOn) return;
    if (!S["trb.on"] && !this.still || this.trOn === "offer") {
      const b = (k, n, c = "") => `<button type="button" class="tr-p${c}" data-k="${k}">${n}</button>`;
      this.ext.innerHTML = `<div class="tr-n"><p>打进翻译框的文字会发给哔哩哔哩（index-translate.bilibili.com）翻译，译文写进输入框。</p><div>${b("trclose", "不用了")}${b("trother", "换一家")}${b("traccept", "开启", " on")}</div></div>`;
      return;
    }
    const t = st.tr.trim();
    const from = S["trb.from"], to = S["trb.to"];
    const seen = from === "自动检测" ? tongue(t) : from;
    this.res = !t ? "" : seen === to ? st.tr : translate(t, to);
    const lost = !!t && !this.res;
    const name = from === "自动检测" && seen ? `${seen} · 自动` : from;
    const pick = (k, n, label) => `<span class="tr-c"><button type="button" class="tr-l" data-k="${k}" aria-label="${label}，${n}">${n}${icon("arrow_drop_down")}</button></span>`;
    const pre = st.buf ? `<u>${esc(this.layout === "en" ? st.buf : st.preedit)}</u>` : "";
    this.ext.innerHTML = `<div class="tr-h"><button type="button" class="ti" data-k="trclose" aria-label="关闭翻译">${icon("arrow_back")}</button>${pick("trfrom", name, "源语言")}<button type="button" class="ti sw2" data-k="trswap" aria-label="互换两种语言">${icon("swap_horiz")}</button>${pick("trto", to, "目标语言")}<span class="ti"></span></div><div class="tr-b"><p>${esc(st.tr)}${pre}<i class="caret"></i>${st.tr || pre ? "" : '<span class="ph0">输入要翻译的文字</span>'}</p>${lost ? `<button type="button" class="tr-p" data-k="trretry">重试</button>` : ""}${st.tr || pre ? `<button type="button" class="ti" data-k="trclear" aria-label="清空">${icon("close")}</button>` : ""}</div>`;
    const p = this.ext.querySelector(".tr-b p");
    p.scrollLeft = p.scrollWidth;
  }
  closeTranslate() {
    const { res } = this;
    this.trOn = false;
    this.st.tr = this.st.buf = "";
    this.host?.inline?.("");
    if (res) this.host?.insert(res);
    this.recalc();
    this.drawExt();
  }
  /** 调整键盘：键盘变淡，上下两个把手分别管键盘高度和底部抬高 */
  sizer() {
    const s = document.createElement("div");
    s.className = "sizer";
    s.innerHTML = `<button type="button" class="sz-h" data-sz="kb.h" aria-label="拖动调整键盘高度"><i></i>键盘高度</button><div class="sz-b"><button type="button" data-k="szreset">恢复默认</button><button type="button" data-k="abc">完成</button></div><button type="button" class="sz-h lift" data-sz="kb.pb" aria-label="拖动调整底部抬高"><i></i>底部抬高</button>`;
    this.el.querySelector(".kb-main").append(s);
    if (this.still) return;
    const range = { "kb.h": [80, 125, 5, 2.4], "kb.pb": [0, 32, 4, 1] };
    const put = (k, v) => { const [lo, hi, step] = range[k]; const n = Math.min(hi, Math.max(lo, Math.round(v / step) * step)); if (n !== S[k]) set(k, n); };
    for (const h of s.querySelectorAll(".sz-h")) {
      const k = h.dataset.sz;
      h.addEventListener("pointerdown", (e) => { h.setPointerCapture(e.pointerId); const y = e.clientY, v = S[k]; h.onpointermove = (m) => put(k, v + (y - m.clientY) / range[k][3]); h.onpointerup = () => { h.onpointermove = null; }; });
      h.addEventListener("keydown", (e) => { const d = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); put(k, S[k] + d * range[k][2]); } });
    }
  }
  out(t) {
    if (this.find) return this.findKey("ins", t);
    if (this.translating) { this.st.tr += t; this.drawTop(); } else this.host?.insert(t);
  }
  suggest(w) { this.st.next = S["ai.next"] ? nextWords(w) : null; }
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
    st.at = null;
    st.pick = null;
    if (!st.buf && !["en", "jp9", "jp26"].includes(L)) this.suggest(c.w);
    if (st.panel === "cand" && !st.buf) return this.closePanel(), this.recalc();
    this.recalc();
  }
  recalc() {
    if (!this.st.buf) this.st.at = null;
    const had = !!this.st.sides;
    this.compute();
    this.drawTop();
    const busy = !!this.st.buf;
    if (busy !== this.busy && !this.st.panel) this.drawArea();
    if (this.st.panel === "cand" || (this.layout === "qp9" && (had || this.st.sides))) this.drawArea();
    if (this.st.panel && !KEEP_KEYS.has(this.st.panel)) this.top.hidden = true;
  }
  type(c) {
    const { st } = this;
    const at = st.at ?? st.buf.length;
    st.buf = st.buf.slice(0, at) + c + st.buf.slice(at);
    if (st.at !== null) st.at += c.length;
    st.pick = null;
    this.recalc();
  }
  flush() { if (this.composing) { if (this.layout === "en") { this.out(this.st.buf); this.st.buf = ""; } else { let g = 12; while (this.st.buf && this.st.cands.length && g--) this.commit(0); this.st.buf = ""; } this.recalc(); } }

  press(k, ins = "") {
    if (this.find) return this.findKey(k, ins);
    const { st, host, phone } = this;
    const L = this.layout;
    if (st.next && k !== "next") { st.next = null; this.drawTop(); }
    const go = {
      next: () => { const w = st.next?.[+ins]; if (w) this.out(w); w ? this.suggest(w) : (st.next = null); this.drawTop(); },
      back: () => {
        if (L === "hand" && this.ink?.length) return this.clearInk(), this.recalc();
        if (st.buf) { const at = st.at ?? st.buf.length; if (!at) return; st.buf = st.buf.slice(0, at - 1) + st.buf.slice(at); if (st.at !== null) st.at = at - 1; st.pick = null; this.recalc(); if (!st.buf && st.panel === "cand") this.closePanel(); return; }
        if (this.translating && st.tr) { st.tr = [...st.tr].slice(0, -1).join(""); return this.drawTop(); }
        host?.back();
      },
      clear: () => { if (L === "hand") { this.clearInk(); return this.recalc(); } st.buf = ""; this.recalc(); },
      undo: () => { if (L === "hand" && !st.panel) { this.ink.pop(); this.drawInk(); this.recognize(); } else host?.undo(); },
      redo: () => host?.redo(),
      // 单击只大写下一个字母，再按一下取消；400 毫秒内连按两下才锁定
      shift: () => { const now = Date.now(); const twice = now - (this.cap0 || 0) <= 400; this.cap0 = twice || st.shift === 2 ? 0 : now; st.shift = twice ? 2 : st.shift ? 0 : 1; this.drawArea(); },
      space: () => { if (st.buf || (L === "hand" && st.cands.length)) { if (st.cands.length) this.commit(0); } else { const now = Date.now(); if (S["input.dbl"] && now - (this.sp0 || 0) < 320 && host?.prev?.() === " ") { host.back(); this.out(L === "en" ? "." : "。"); this.sp0 = 0; } else { this.out(ins || " "); this.sp0 = now; } } },
      enter: () => { if (st.buf) { this.out(["jp9", "zy", "st"].includes(L) ? st.preedit : L === "qp9" || L === "qp14" || L === "qp18" ? st.preedit.replace(/'/g, "") : L === "jp26" ? st.preedit : st.buf); st.buf = ""; return this.recalc(); } if (this.translating && st.tr) return this.press("trput"); host?.enter(); },
      sym: () => { this.flush(); st.symEn = L === "en"; st.sub = "sym"; st.symLock = false; this.compute(); this.draw(); },
      num: () => { st.sub = "num"; this.draw(); },
            symfull: () => this.openPanel("symfull"),
      abc: () => { if (st.panel === "emoji") st.sub = null;
        if (st.panel || this.el.querySelector(".sizer")) return this.closePanel(); st.sub = null; this.layoutChanged(); },
      globe: () => { if (st.sub) { st.sub = null; return this.layoutChanged(); } if (S["kb.layout"] === "en") set("kb.layout", this.cn || "qp26"); else { this.cn = S["kb.layout"]; st.plain = true; set("kb.layout", "en"); } host?.badge?.(S["kb.layout"] === "en" ? "EN" : "中"); },
      emoji: () => { this.flush(); this.out(ins); },
      dot: () => { this.flush(); this.out(ins); },
      ins: () => {
        this.flush();
        this.out(ins);
        if (st.panel === "emoji" && ins) { this.recent = [ins, ...this.recent.filter((x) => x !== ins)].slice(0, 32); if (st.tab === "符号" && !st.symLock) { st.sub = null; this.closePanel(); } }
        else if (st.sub === "sym" && !st.symLock && !/[0-9]/.test(ins)) { st.sub = null; this.layoutChanged(); }
      },
      "quick-do": () => { this.closePanel(); phone?.snack(`参考稿没有接引擎：${ins} 开头即进入这个模式`); },
      lang: () => { this.closeMenu(); if (ins === "sys") return this.imeCard(); if (ins === "中文") return set("kb.layout", this.cn || "qp26"); if (!["en", "jp26"].includes(S["kb.layout"])) this.cn = S["kb.layout"]; st.plain = false; set("kb.layout", ins === "英文" ? "en" : "jp26"); },
      side: () => { const f = ins; const seg = st.segs[0]; const n = f.length; if (n < seg.k.length) st.buf = `${st.buf.slice(0, n)}'${st.buf.slice(n)}`; st.pick = f; this.recalc(); },
      cand: () => this.commit(+ins),
      expand: () => (st.panel === "cand" ? this.closePanel() : this.openPanel("cand")),
      filter: () => { st.filter = ins; st.page = 0; this.drawTop(); this.drawArea(); },
      page: () => { st.page = (st.page || 0) + +ins; this.drawTop(); this.drawArea(); },
      hide: () => { if (this.trOn) this.closeTranslate(); host?.hide(); },
      tool: () => {
        const page = { settings: "home", palette: "p/skin", ai: "p/ai", dict: "p/dict" }[ins];
        if (page) return page === "home" ? phone?.reset("home") : phone?.go(page);
        if (ins === "trad") return set("input.trad", S["input.trad"] === "繁体" ? "简体" : "繁体");
        if (ins === "punct" || ins === "width") return set(ins === "punct" ? "enPunct" : "full", !S[ins === "punct" ? "enPunct" : "full"]);
        this.openPanel(ins);
      },
      tab: () => { st.tab = ins; this.drawPanel(); }, cat: () => { st.cat = ins; st.find = ""; this.drawPanel(); }, scat: () => { st.scat = ins; this.drawPanel(); },
      symlock: () => { st.symLock = !st.symLock; st.panel ? this.drawPanel() : this.drawArea(); },
      find: () => { const scope = ["符号", "颜文字"].includes(st.tab) ? st.tab : "表情"; this.closePanel(); this.openFind(scope); },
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
      layoutset: () => { this.closePanel(); if (ins === "hand") return this.openPanel("hand"); set("kb.layout", ins); },
      vlang: () => phone?.pick({ key: "vo.lang", title: "识别语言", options: ["简体中文", "English", "自动"] }),
      vpolish: () => { set("vo.polish", !S["vo.polish"]); this.drawPanel(); },
      vtoggle: () => (this.vt ? this.endVoice() : this.startVoice()),
      left: () => host?.move(-1), right: () => host?.move(1), up: () => host?.move(-18), down: () => host?.move(18),
      home: () => host?.move(-1e4), end: () => host?.move(1e4),
      selmode: () => { host?.toggleSel(); this.drawPanel(); }, all: () => { host?.all(); this.drawPanel(); },
      copy: () => { const t = host?.copy(); if (t) { this.clips.unshift({ t, at: "刚刚" }); phone?.snack("已复制"); } }, cut: () => { const t = host?.copy(); if (t) { this.clips.unshift({ t, at: "刚刚" }); host.back(); } },
      paste: () => host?.insert(this.clips[0]?.t || ""),
      trclose: () => this.closeTranslate(), trclear: () => { st.tr = st.buf = ""; this.recalc(); this.drawTop(); },
      trfrom: () => { this.side = "from"; this.openPanel("trlang"); }, trto: () => { this.side = "to"; this.openPanel("trlang"); },
      trset: () => { const [me, other] = this.side === "from" ? ["trb.from", "trb.to"] : ["trb.to", "trb.from"]; const old = S[me]; if (S[other] === ins) set(other, old === "自动检测" ? (ins === "中文" ? "英语" : "中文") : old); set(me, ins); this.closePanel(); },
      trswap: () => { const { res } = this; const to = S["trb.to"], from = S["trb.from"] === "自动检测" ? tongue(st.tr) || (to === "中文" ? "英语" : "中文") : S["trb.from"]; if (res) st.tr = res; set("trb.from", to); set("trb.to", from === to ? (to === "中文" ? "英语" : "中文") : from); },
      trretry: () => phone?.snack("参考稿未收录这句的译文"), trother: () => phone?.go("p/translation"), traccept: () => { this.trOn = true; set("trb.on", true); this.drawTop(); },
      trput: () => { if (!this.res) return; const { res } = this; st.tr = ""; this.res = ""; host?.inline(""); host?.insert(res); this.drawTop(); },
      "mode-set": () => { set("kb.mode", ins); if (ins === "悬浮") this.closePanel(); else this.sync?.(); }, unmode: () => set("kb.mode", "标准"), flip: () => set("kb.mode", S["kb.mode"] === "左手" ? "右手" : "左手"),
      szreset: () => { set("kb.h", 100); set("kb.pb", 0); },
      daku: () => { if (st.buf) { st.buf = st.buf.slice(0, -1) + dakuten(st.buf.at(-1)); this.recalc(); } },
      kuten: () => { this.flush(); this.out("、"); },
    }[k];
    if (go) return go();
    // 其余为可拼写的键
    if (L === "jp9") { st.buf += ins || k; return this.recalc(); }
    if (L === "en" || L === "jp26" || this.st.shift) {
      const c = st.shift ? k.toUpperCase() : k;
      this.cap0 = 0;
      if (st.shift === 1) { st.shift = 0; this.drawArea(); }
      if (/[a-z]/i.test(k) && L !== "en" && c !== k) { this.flush(); return this.out(c); }
      if (L === "en" && st.plain && S["sc.plainEn"]) return this.out(c);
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
    if (this.find) { if (k !== "back") return false; this.rep = setInterval(() => { if (this.find?.q) this.press("back"); }, 70); return true; }
    if (k === "space") { if (!S["sc.voice"]) return false; this.openPanel("voice"); return true; }
    if (k === "globe") return this.langMenu(), true;
    if (k === "enter" && S["sc.enter"]) return this.out("\n"), true;
    if (k === "back") { this.rep = setInterval(() => this.press("back"), 70); return true; }
    return false;
  }
  /** 长按地球键：小菜单的左下角贴住地球键的右上角，右边放不下就换到左边；「其他输入法」换成屏幕正中的卡片 */
  langMenu() {
    this.closeMenu();
    const m = document.createElement("div");
    m.className = "lmenu";
    m.innerHTML = [["中文", "中文"], ["日文", "日文"], ["英文", "英文"], ["其他输入法", "sys"]].map(([n, v]) => `<button type="button" data-k="lang" data-ins="${v}">${n}</button>`).join("");
    this.el.append(m);
    const a = this.el.getBoundingClientRect(), r = this.area.querySelector('[data-k="globe"]').getBoundingClientRect(), z = a.width / this.el.offsetWidth || 1;
    const fits = (r.right - a.left) / z + m.offsetWidth <= this.el.offsetWidth;
    m.classList.toggle("left", !fits);
    m.style.left = `${((fits ? r.right : r.left) - a.left) / z}px`;
    m.style.top = `${(r.top - a.top) / z}px`;
    this.menu = m;
  }
  /** 切换输入法：背后压暗，列出已启用的输入法，点一项或点外面收起 */
  imeCard() {
    this.closeMenu();
    const m = document.createElement("div");
    m.className = "lpick";
    m.innerHTML = `<div class="lcard" role="dialog" aria-label="切换输入法"><h3>切换输入法</h3>${[["水杉输入法", "杉"], ["Gboard", "G"]].map(([n, i], k) => `<button type="button" data-ime="${n}"${k ? "" : ' class="on" aria-current="true"'}><i>${i}</i><span>${n}</span>${k ? "" : icon("check")}</button>`).join("")}<p><button type="button" class="lo" data-ime="">管理输入法</button></p></div>`;
    m.addEventListener("pointerdown", (e) => { if (e.target === m) { e.preventDefault(); this.closeMenu(); } });
    m.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ime]");
      if (!b) return;
      this.closeMenu();
      if (!b.classList.contains("on")) this.phone?.snack(b.dataset.ime ? `切换到 ${b.dataset.ime}` : "打开系统的输入法设置");
    });
    (this.phone?.view.closest(".ph") || this.el).append(m);
    this.menu = m;
  }
  closeMenu() { this.menu?.remove(); this.menu = null; }
  /** 长按字母：弹出角标符号和大写，手指左右挪选，松手上屏。长按逗号键：单手、表情、设置三个圆钮，默认选中间的表情 */
  choices(cur) {
    const { n } = cur, { k, hint } = n.dataset;
    if (k === "emoji") return this.toolPop(cur), true;
    if (!hint || k.length !== 1 || k === "'") return false;
    const list = /[a-z]/.test(k) ? [hint, k.toUpperCase()] : [hint];
    this.pop?.remove();
    const a = this.el.getBoundingClientRect(), b = n.getBoundingClientRect(), z = a.width / this.el.offsetWidth, w = 42 * list.length + 8;
    const p = (this.pop = document.createElement("div"));
    p.className = "alts";
    p.innerHTML = list.map((c, i) => `<i class="${i ? "" : "on"}">${esc(c)}</i>`).join("");
    const left = Math.max(4, Math.min(this.el.offsetWidth - w - 4, (b.left - a.left) / z));
    p.style.cssText = `left:${left}px;top:${(b.top - a.top) / z - 56}px`;
    this.el.append(p);
    cur.alts = { list, i: 0, x: a.left + (left + 4) * z, z };
    return true;
  }
  toolPop(cur) {
    const list = [["one", "kb_onehand"], ["emoji", "kb_mood"], ["settings", "kb_settings"]];
    this.pop?.remove();
    const a = this.el.getBoundingClientRect(), b = cur.n.getBoundingClientRect(), z = a.width / this.el.offsetWidth, w = 42 * 3 + 8;
    const p = (this.pop = document.createElement("div"));
    p.className = "alts tools";
    p.innerHTML = list.map(([, i], j) => `<i class="${j === 1 ? "on" : ""}">${icon(i)}</i>`).join("");
    const left = Math.max(4, Math.min(this.el.offsetWidth - w - 4, (b.left + b.width / 2 - a.left) / z - w / 2));
    p.style.cssText = `left:${left}px;top:${(b.top - a.top) / z - 58}px`;
    this.el.append(p);
    cur.alts = { list, i: 1, x: a.left + (left + 4) * z, z, tool: true };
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
      c.glide?.end(false);
      this.fadePop();
      this.pop = null;
      if (c.alts) { if (e.type === "pointercancel") return; const v = c.alts.list[c.alts.i]; if (c.alts.tool) return this.press("tool", v[0]); this.flush(); this.out(v); return; }
      c.wipe?.end(e.type !== "pointercancel");
      if (c.erase) return c.erase.end(e.type !== "pointercancel");
      if (c.wipe) return;
      c.pad?.end();
      if (e.type === "pointercancel" || c.used) return;
      this.wiped = null;
      this.press(c.n.dataset.k, c.alt || c.n.dataset.ins || (c.n.dataset.flick ? c.n.dataset.flick[0] : ""));
    };
    this.el.addEventListener("pointerdown", (e) => {
      if (this.menu && !e.target.closest(".lmenu, .lcard")) this.closeMenu();
      const n = e.target.closest(".k");
      if (!n || e.button) return;
      e.preventDefault();
      this.phone?.el.focus({ preventScroll: true });
      if (cur) this.up({ type: "pointerup" });
      cur = { n, x: e.clientX, y: e.clientY, used: false, steps: 0 };
      n.classList.add("down");
      if (["back", "space"].includes(n.dataset.k)) try { this.el.setPointerCapture(e.pointerId); } catch { /* 合成事件没有可捕获的指针 */ }
      this.preview(n);
      if (S["kb.haptic"] && e.pointerType === "touch") navigator.vibrate?.(4 + S["kb.hapticN"] * 3);
      this.long = setTimeout(() => { if (!cur) return; if (n.dataset.k === "back" && S["sc.del"]) { if (cur.wipe) return; if (this.wiped) { cur.wipe = new Slide(this, n, cur.y, 1, true); return; } if (this.erase(cur, cur.at ?? cur.x)) { cur.wipe = new Slide(this, n, cur.y, -1, true); return; } } if (!cur.alt && !cur.steps && !cur.hint && this.choices(cur)) return; if (!cur.alt && !cur.steps && this.hold(n.dataset.k, n.dataset.hint)) { cur.used = true; n.classList.remove("down"); this.pop?.remove(); } }, n.dataset.k === "back" ? 320 : 420);
    });
    document.addEventListener("pointerup", this.up);
    document.addEventListener("pointercancel", this.up);
    this.el.addEventListener("pointermove", (e) => {
      if (!cur || cur.used) return;
      cur.at = e.clientX;
      const dx = e.clientX - cur.x, dy = e.clientY - cur.y;
      const { k, hint, flick } = cur.n.dataset;
      if (flick) {
        const i = Math.hypot(dx, dy) < 14 ? 0 : Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 3) : dy < 0 ? 2 : 4;
        cur.alt = flick[i] || flick[0];
        if (this.pop) this.pop.querySelectorAll("i").forEach((x, j) => x.classList.toggle("on", j === i));
        if (k === "kuten" && i) cur.alt = flick[i];
        return;
      }
      if (k === "space" && S["sc.spaceMove"] && !this.find) { if (!cur.pad && (Math.abs(dx) > 16 || Math.abs(dy) > 24)) { clearTimeout(this.long); cur.pad = new Pad(this, e, Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx) * (Math.abs(dx) - 16), 0] : [0, Math.sign(dy) * (Math.abs(dy) - 24)]); cur.slid = true; } else cur.pad?.move(e); return; }
      if (cur.alts) { const t = cur.alts; t.i = Math.max(0, Math.min(t.list.length - 1, Math.floor((e.clientX - t.x) / (42 * t.z)))); this.pop?.querySelectorAll("i").forEach((x, j) => x.classList.toggle("on", j === t.i)); return; }
      if (cur.wipe) {
        // 往左和往上先滑哪边就算哪边
        if (!cur.erase || Math.abs(dy) > Math.abs(dx)) {
          cur.wipe.move(e.clientY);
          if (cur.wipe.heading && cur.erase) { cur.erase.end(false); cur.erase = null; }
          return;
        }
        cur.erase.move(e.clientX);
        if (cur.erase.count || dx < -12) { cur.wipe.end(false); cur.wipe = null; }
        return;
      }
      if (cur.erase) return cur.erase.move(e.clientX);
      if (k === "back" && S["sc.del"] && Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)) {
        const dir = dy < 0 ? -1 : 1;
        if (dir > 0 ? !this.wiped : !this.st.buf && !this.host?.before()) return;
        clearTimeout(this.long);
        this.pop?.remove();
        cur.wipe = new Slide(this, cur.n, cur.y, dir, false);
        return cur.wipe.move(e.clientY);
      }
      if (k === "back" && S["sc.del"] && dx < -12) { if (this.erase(cur, cur.x)) cur.erase.move(e.clientX); return; }
      if (hint && slideWay()) { const g = (cur.glide ||= Glide.of(this, cur.n)); if (g.move(dx, dy)) clearTimeout(this.long); cur.hint = g.armed; }
    });
    // 上滑与滑动结束的收尾先于通用抬起处理
    this.el.addEventListener("pointerup", () => { if (!cur) return; cur.pad?.end(); if (cur.slid || cur.glide?.halfway) cur.used = true; cur.glide?.end(cur.hint); if (cur.hint) { cur.used = true; if (["shift", "'"].includes(cur.n.dataset.k) && st.buf) this.press("'"); else { this.flush(); this.out(cur.n.dataset.hint); } } if (cur.n.dataset.k === "kuten" && cur.alt) { cur.used = true; this.flush(); this.out(cur.alt); } }, true);
    this.el.addEventListener("click", (e) => {
      const n = e.target.closest("[data-k]");
      if (!n || (n.classList.contains("k") && e.detail)) return;
      this.press(n.dataset.k, n.dataset.ins);
    });
  }
  /** 开始按住删除键的滑动；返回 false 时照旧连续退格 */
  erase(cur, x) {
    const er = Erase.begin(this, cur.n, x);
    if (!er) return false;
    clearTimeout(this.long);
    cur.erase = er;
    return true;
  }
  /** 气泡至少露面 120 毫秒，抬手后再用 80 毫秒淡出；长按备选立即收起 */
  fadePop() {
    const p = this.pop;
    if (!p || !p.shownAt) return p?.remove();
    this.fading?.remove();
    this.fading = p;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => { p.style.transition = "opacity 80ms linear"; p.style.opacity = 0; setTimeout(() => p.remove(), still ? 0 : 80); }, Math.max(0, 120 - (performance.now() - p.shownAt)));
  }
  preview(n, always = false) {
    this.pop?.remove();
    this.fading?.remove();
    this.pop = null;
    const f = n.dataset.flick;
    if (!f && (!(always || S["kb.pop"]) || n.matches(".fn,.acc,.ic,.space,.sm"))) return;
    const a = this.el.getBoundingClientRect(), b = n.getBoundingClientRect(), z = a.width / this.el.offsetWidth;
    const p = document.createElement("div");
    p.className = `pop${f ? " flick" : ""}`;
    if (!f) p.shownAt = performance.now();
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
      else if (L === "qp18" && /[a-z]/.test(c)) k = GROUP18.find((g) => g.includes(c))[0];
      else if (L === "st") k = { h: "1", s: "2", p: "3", n: "4", z: "5" }[c] || c;
      else k = c;
      n = this.area.querySelector(`[data-k="${CSS.escape(k)}"]`) || [...this.area.querySelectorAll("[data-ins]")].find((x) => x.dataset.ins === k);
      if (!n) { if (/[,.?!]/.test(c)) { this.flush(); this.out(L === "en" ? c : { ",": "，", ".": "。", "?": "？", "!": "！" }[c]); return true; } return false; }
      if (e.shiftKey && /[a-z]/.test(c) && !this.st.shift) this.st.shift = 1;
    }
    if (this.find && !n && e.key.length === 1) { this.press("ins", e.key); return true; }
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
