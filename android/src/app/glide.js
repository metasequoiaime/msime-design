/* 字母键轻扫输入符号：进度跟着手指走，键面与气泡各自可开可关，参数与安卓端一致。 */
import { S } from "./state.js";

const START = 10, LETTER = { reach: 28, back: 20, steep: 2 }, SHIFT = { reach: 18, back: 13, steep: 1 }, FOLLOW = 60, RETURN = 30, LINGER = 70;
const DRIFT = 0.34, SHRINK = 0.4, FADE = 1.4, TAG_FROM = 0.45;
const live = new Map();
const mix = (a, b, t) => a + (b - a) * t;
const shows = (name) => S["sc.slideShow"].includes(name);
export const slideWay = () => ({ 向下滑动: 1, 向上滑动: -1 })[S["sc.slide"]] || 0;

export class Glide {
  static of(ime, n) {
    const id = n.dataset.k;
    const old = live.get(ime)?.get(id);
    if (old) return old.again(n);
    return new Glide(ime, n);
  }
  constructor(ime, n) {
    Object.assign(this, { ime, n, shown: 0, v: 0, target: 0, w: FOLLOW, typed: false, leaves: Infinity, armed: false, ended: false });
    this.reset(n);
  }
  again(n) { this.reset(n); this.typed = false; this.armed = this.ended = false; return this; }
  reset(n) {
    this.n = n;
    this.way = slideWay();
    this.tag = null;
    this.along = 0;
    this.shift = ["shift", "'"].includes(n.dataset.k);
    this.go = this.shift ? SHIFT : LETTER;
  }
  /** Shift 键滑出去了却没滑到位：松手什么也不做 */
  get halfway() { return this.shift && !this.armed && this.along >= SHIFT.back; }
  move(dx, dy) {
    const along = (this.along = dy * this.way);
    if (this.armed && along >= this.go.back) return true;
    const p = Math.max(0, Math.min(1, (along - START) / (this.go.reach - START), dx ? along / (Math.abs(dx) * this.go.steep) : 1));
    this.armed = p === 1;
    if (!p && !this.shown && !this.target) return false;
    this.target = p;
    this.w = FOLLOW;
    this.typed = false;
    this.leaves = Infinity;
    this.showTag(p);
    this.wake();
    return true;
  }
  showTag(p) {
    const { ime } = this;
    if (p ? !shows("弹出标签") : !S["kb.pop"]) { ime.pop?.remove(); ime.pop = this.tag = null; }
    if (!p || !shows("弹出标签")) return;
    if (!ime.pop) ime.preview(this.n, true);
    if (this.tag === ime.pop) return;
    this.tag = ime.pop;
    const em = document.createElement("em");
    em.textContent = this.n.dataset.hint;
    this.tag.append(em);
  }
  /** 松手或取消；气泡停一会儿再收 */
  end(typed) {
    if (this.ended) return;
    this.ended = true;
    const { tag, ime } = this;
    if (tag && ime.pop === tag) { ime.fadePop(); ime.pop = null; }
    this.typed = typed;
    if (typed) this.target = 1;
    else { this.target = 0; this.w = RETURN; }
    if (this.shown || this.target) this.wake();
  }
  wake() {
    const mine = live.get(this.ime) || live.set(this.ime, new Map()).get(this.ime);
    if (mine.get(this.n.dataset.k) === this) return;
    mine.set(this.n.dataset.k, this);
    let last = performance.now();
    const tick = (now) => {
      this.step(Math.min(64, Math.max(0, now - last)) / 1000, now);
      last = now;
      this.paint();
      if (!this.target && !this.shown && !this.v) { mine.delete(this.n.dataset.k); this.clear(); } else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  step(dt, now) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { if (this.typed) { this.typed = false; this.target = 0; } this.shown = this.target; this.v = 0; return; }
    const off = this.shown - this.target, pull = this.v + off * this.w, decay = Math.exp(-this.w * dt);
    this.shown = this.target + (off + pull * dt) * decay;
    this.v = (this.v - pull * this.w * dt) * decay;
    if (Math.abs(this.shown - this.target) < 0.004 && Math.abs(this.v) < 0.05) { this.shown = this.target; this.v = 0; }
    if (!this.typed) return;
    if (this.leaves === Infinity && this.shown >= 0.98) this.leaves = now + LINGER;
    if (now >= this.leaves) { this.typed = false; this.target = 0; this.w = RETURN; }
  }
  /** 上屏后键区可能整个重画，按键名找回新的那一个 */
  face() {
    if (!this.n.isConnected) this.n = this.ime.area.querySelector(`[data-k="${CSS.escape(this.n.dataset.k)}"]`) || this.n;
    const cap = this.n.querySelector(".cap-k"), c = cap.querySelector(".c");
    let h = cap.querySelector(".h");
    if (!h) { h = document.createElement("span"); h.className = "h ghost"; h.textContent = this.n.dataset.hint; cap.append(h); }
    if (this.measured !== h) {
      h.style.translate = h.style.scale = "";
      const a = cap.getBoundingClientRect(), b = h.getBoundingClientRect(), unit = b.width / h.offsetWidth || 1;
      this.measured = h;
      this.dx = (a.left + a.width / 2 - b.left - b.width / 2) / unit;
      this.dy = (a.top + a.height / 2 - b.top - b.height / 2) / unit;
      this.grow = parseFloat(getComputedStyle(c).fontSize) / parseFloat(getComputedStyle(h).fontSize);
    }
    return { cap, c, h };
  }
  paint() {
    const p = this.shown, q = Math.max(0, Math.min(1, p));
    if (this.tag) {
      const b = this.tag.querySelector("b"), em = this.tag.querySelector("em");
      b.style.cssText = `translate:0 ${p * DRIFT * 54 * this.way}px;scale:${1 - SHRINK * p};opacity:${Math.max(0, 1 - p * FADE)}`;
      em.style.cssText = `translate:0 ${(p - 1) * DRIFT * 54 * this.way}px;scale:${mix(TAG_FROM, 1, p)};opacity:${q}`;
    }
    if (!shows("键面替换")) return this.clear();
    const { cap, c, h } = this.face();
    cap.style.overflow = "hidden";
    c.style.translate = `0 ${p * DRIFT * cap.offsetHeight * this.way}px`;
    c.style.scale = 1 - SHRINK * p;
    c.style.opacity = Math.max(0, 1 - p * FADE);
    h.style.translate = `${this.dx * p}px ${this.dy * p}px`;
    h.style.scale = mix(1, this.grow, p);
    h.style.color = `color-mix(in srgb, var(--kb-text) ${q * 100}%, var(--kb-hint))`;
    if (h.classList.contains("ghost")) h.style.opacity = q;
  }
  clear() {
    const cap = this.n.querySelector(".cap-k"), c = cap?.querySelector(".c"), h = cap?.querySelector(".h");
    if (!cap) return;
    cap.style.overflow = "";
    c.style.translate = c.style.scale = c.style.opacity = "";
    if (h?.classList.contains("ghost")) h.remove();
    else if (h) h.style.translate = h.style.scale = h.style.color = "";
    this.measured = null;
  }
}
