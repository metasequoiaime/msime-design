/* 宿主：一个聊天页，用来承载键盘 */
import { icon } from "./icons.js";
import { S, esc } from "./state.js";
import { Keyboard } from "./ime.js";
import { playErase, Erase } from "./erase.js";
import { frond, logo } from "./art.js";

export const chatScreen = () => `<header class="bar chat-h"><button type="button" class="ib" data-back aria-label="返回">${icon("arrow_back")}</button><span class="ava">${logo()}</span><span class="row-x"><b>周末看树</b><small>3 人</small></span></header>
  <div class="body msgs"><time>今天 9:32</time><p class="msg"><em>苏小凡Channel</em>水杉红了，周六去水杉园走走？</p><p class="msg"><em>拉面</em>九点广华站集合怎么样</p><p class="msg pic">${frond({ n: 17 })}</p></div>
  <div class="composer"><button type="button" class="ib" data-kbp="emoji" aria-label="表情">${icon("mood")}</button><div class="inp" role="textbox" aria-label="消息" aria-multiline="true"></div><button type="button" class="send" aria-label="发送">${icon("send_fill")}</button></div>
  <div class="kb-slot"></div>`;

class Host {
  constructor(phone, scr) {
    Object.assign(this, { phone, scr, t: "", p: 0, a: null, pre: "", preAt: null, past: [], next: [], selecting: false, cut: 0, gone: "" });
    this.inp = scr.querySelector(".inp");
    this.draw();
  }
  save() { this.past.push([this.t, this.p]); this.next = []; if (this.past.length > 60) this.past.shift(); }
  get range() { return this.a === null || this.a === this.p ? null : [Math.min(this.a, this.p), Math.max(this.a, this.p)]; }
  draw() {
    const s = [...this.t];
    const r = this.range;
    const x = (a, b) => esc(s.slice(a, b).join(""));
    const mid = this.pre && this.preAt !== null, here = `<i class="caret${this.cut ? " still" : ""}"></i>`;
    const pre = mid ? `<u>${esc(this.pre.slice(0, this.preAt))}</u>${here}<u>${esc(this.pre.slice(this.preAt))}</u>` : this.pre ? `<u>${esc(this.pre)}</u>` : "";
    const at = this.p - this.cut;
    this.inp.innerHTML = s.length === this.cut && !pre ? `<i class="caret"></i><span class="ph0">消息</span>` : r ? `${x(0, r[0])}<mark>${x(...r)}</mark>${x(r[1])}` : `${x(0, at)}${pre}${mid ? "" : here}${x(this.p)}`;
    this.scr.querySelector(".send").classList.toggle("on", s.length > 0);
    const c = this.inp.querySelector(".caret");
    if (c) this.inp.scrollTop = c.offsetTop - 30;
  }
  insert(t) { if (!t) return; this.save(); const s = [...this.t]; const [a, b] = this.range || [this.p, this.p]; s.splice(a, b - a, ...t); this.t = s.join(""); this.p = a + [...t].length; this.a = null; this.selecting = false; this.draw(); }
  replace(t) { this.save(); this.t = t; this.p = [...t].length; this.a = null; this.draw(); }
  back() { const s = [...this.t]; const r = this.range || (this.p ? [this.p - 1, this.p] : null); if (!r) return; this.save(); s.splice(r[0], r[1] - r[0]); this.t = s.join(""); this.p = r[0]; this.a = null; this.draw(); }
  before() { return [...this.t].slice(0, this.p).join(""); }
  /** 滑动途中光标前少掉 n 个字，往回滑再放回来；erase 记成一步可撤销的删除 */
  peel(n) { this.cut = n; this.draw(); }
  erase(n) { this.cut = 0; if (n) { this.a = this.p - n; this.back(); } else this.draw(); }
  prev() { return [...this.t][this.p - 1]; }
  move(d) { if (!this.selecting) this.a = null; this.p = Math.max(0, Math.min([...this.t].length, this.p + d)); this.draw(); }
  /** 光标上下换一行，落到横向最近的字；已在首行或末行时到头 */
  line(d) {
    const from = this.inp.querySelector(".caret").getBoundingClientRect();
    const mid = from.top + from.height / 2;
    const walker = document.createTreeWalker(this.inp, NodeFilter.SHOW_TEXT);
    const spots = [];
    let i = 0;
    for (let n; (n = walker.nextNode());) for (let o = 0; o < n.data.length; i++) {
      const len = n.data.codePointAt(o) > 0xffff ? 2 : 1;
      const r = document.createRange();
      r.setStart(n, o);
      r.setEnd(n, (o += len));
      const b = r.getBoundingClientRect();
      const y = b.top + b.height / 2;
      if ((y - mid) * d > from.height / 2) spots.push([y, b.left, i], [y, b.right, i + 1]);
    }
    if (!this.t) return;
    const near = Math.min(...spots.map((s) => Math.abs(s[0] - mid)));
    const row = spots.filter((s) => Math.abs(s[0] - mid) < near + from.height / 2).sort((a, b) => Math.abs(a[1] - from.left) - Math.abs(b[1] - from.left));
    this.move((row[0]?.[2] ?? (d < 0 ? 0 : [...this.t].length)) - this.p);
  }
  toggleSel() { this.selecting = !this.selecting; this.a = this.selecting ? this.p : null; this.draw(); }
  all() { this.a = 0; this.p = [...this.t].length; this.selecting = this.p > 0; this.draw(); }
  copy() { const r = this.range; return r ? [...this.t].slice(...r).join("") : ""; }
  undo() { const x = this.past.pop(); if (x) { this.next.push([this.t, this.p]); [this.t, this.p] = x; this.a = null; this.draw(); } }
  redo() { const x = this.next.pop(); if (x) { this.past.push([this.t, this.p]); [this.t, this.p] = x; this.draw(); } }
  inline(t, at = null) { if (t === this.pre && at === this.preAt) return; this.pre = t; this.preAt = at; this.draw(); }
  enter() { this.send(); }
  add(html, cls = "") { const m = this.scr.querySelector(".msgs"); m.insertAdjacentHTML("beforeend", `<p class="msg me ${cls}">${html}</p>`); m.scrollTop = 1e6; }
  send() { const t = this.t.trim(); if (!t) return; this.add(esc(t)); this.t = ""; this.p = 0; this.a = null; this.past = []; this.draw(); }
  sticker(t) { this.add(`${frond({ n: 9 })}<b>${t}</b>`, "stk"); }
  hide() { this.scr.classList.add("no-kb"); }
  show() { this.scr.classList.remove("no-kb"); }
  badge(t) { if (!S["tb.badge"]) return; const n = document.createElement("span"); n.className = "badge-t"; n.textContent = t; this.scr.querySelector(".composer").append(n); setTimeout(() => n.remove(), 800); }
}

export function mountChat(phone, scr, o) {
  const host = new Host(phone, scr);
  const m = scr.querySelector(".msgs");
  m.scrollTop = 1e6;
  const erase = o.panel === "erase";
  if (erase) { o.panel = null; o.text ||= "周六九点水杉园门口见，记得带相机 See you then"; }
  if (o.text) host.insert(o.text);
  const el = document.createElement("div");
  scr.querySelector(".kb-slot").append(el);
  phone.kb = new Keyboard(el, { host, phone, still: !phone.live, panel: null, layout: phone.live ? undefined : o.layout, buf: o.buf || "" });
  if (o.panel) phone.kb.openPanel(o.panel);
  if (erase && phone.live) playErase(phone.kb);
  if (erase && !phone.live) requestAnimationFrame(() => { const er = Erase.begin(phone.kb, el.querySelector('[data-k="back"]'), 0); er?.move(-160 * er.z); });
  o.panel = null;
  new ResizeObserver(() => { m.scrollTop = 1e6; }).observe(m);
  if (!phone.live) return;
  scr.querySelector(".inp").addEventListener("click", () => host.show());
  scr.querySelector(".send").addEventListener("click", () => { phone.kb.flush(); host.send(); });
  scr.querySelector("[data-kbp]").addEventListener("click", () => { host.show(); phone.kb.openPanel("emoji"); });
  // 悬浮键盘拖动
  const f = el.querySelector(".kb-foot");
  f.addEventListener("pointerdown", (e) => { if (S["kb.mode"] !== "悬浮") return; f.setPointerCapture(e.pointerId); const z = el.getBoundingClientRect().width / el.offsetWidth; const x0 = e.clientX - (el._x || 0) * z, y0 = e.clientY - (el._y || 0) * z; f.onpointermove = (v) => { el._x = Math.max(-34, Math.min(34, (v.clientX - x0) / z)); el._y = Math.max(-290, Math.min(70, (v.clientY - y0) / z)); el.style.translate = `${el._x}px ${el._y}px`; }; f.onpointerup = () => { f.onpointermove = null; }; });
}
