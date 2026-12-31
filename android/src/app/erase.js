/* 按住删除键：拉出一条滑轨，左滑直接删、右滑直接还原 */
import { icon } from "./icons.js";
import { S } from "./state.js";

const NOTCH = 13;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const EASE = "cubic-bezier(.2,0,0,1)";

/** 光标前的文字从后往前切成一份一份：汉字、标点、表情一个一份，英文和数字整词一份（连同词后的空格） */
export function units(text) {
  const parts = text.match(/[\p{Script=Latin}\p{N}'’_-]+\s*|\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*|[\s\S]/gu) || [];
  let end = 0;
  return parts.reverse().map((p) => {
    const n = [...p].length;
    const cost = /^[\p{Script=Latin}\p{N}]/u.test(p) && n > 1 ? Math.min(4, Math.max(2, Math.round(n / 2))) : 1;
    end += cost;
    return { n, at: end - cost * 0.4 };
  });
}

export class Erase {
  /** 没有可删的，或该走连续退格（选区、手写笔迹、翻译框）时返回 null */
  static begin(kb, key, x) {
    const { host, st } = kb;
    if (kb.find || kb.trOn || host?.range || kb.ink?.length) return null;
    if (kb.layout === "en" && st.buf) { host?.insert(st.buf); st.buf = ""; kb.recalc(); }
    if (!key.isConnected) key = kb.area.querySelector('[data-k="back"]');
    const list = st.buf ? [...st.buf].map((_, i) => ({ n: 1, at: i + 0.6 })) : units(host?.before() || "");
    return list.length ? new Erase(kb, key, x, list) : null;
  }
  constructor(kb, key, x, list) {
    Object.assign(this, { kb, x, list, count: 0, extra: 0, buf: kb.st.buf, pick: kb.st.pick });
    const main = kb.area.parentElement;
    const a = main.getBoundingClientRect(), r = key.getBoundingClientRect(), g = kb.area.getBoundingClientRect();
    const z = (this.z = a.width / main.offsetWidth || 1);
    // 同一行里和删除键一样高的键才让位，九宫格左边竖着的读音栏不盖
    const row = [...kb.area.querySelectorAll(".k")].map((k) => k.getBoundingClientRect()).filter((q) => Math.abs(q.top - r.top) < 3 && Math.abs(q.height - r.height) < 3);
    const wide = r.left - Math.min(...row.map((q) => q.left)) > r.width * 2;
    const left = ((wide ? Math.min(...row.map((q) => q.left)) : g.left + 5 * z) - a.left) / z;
    this.w = r.width / z;
    this.max = (r.left - a.left) / z - left;
    const el = (this.el = document.createElement("div"));
    el.className = "ruler";
    el.style.cssText = `left:${left}px;top:${(r.top - a.top) / z}px;width:${this.max + this.w}px;height:${r.height / z}px;--w:${this.w}px`;
    const ticks = Array.from({ length: Math.floor((this.max + this.w - 8) / NOTCH) }, (_, i) => `<i${i % 4 === 1 ? ' class="l"' : ""} style="right:${(i + 1) * NOTCH - 1}px"></i>`).join("");
    el.innerHTML = `<span class="ru-e"></span>${ticks}<span class="ru-k">${icon("backspace")}</span>`;
    main.append(el);
    this.knob = el.lastElementChild;
    if (!kb.still) el.animate([{ clipPath: `inset(0 0 0 ${this.max}px round 6px)` }, { clipPath: "inset(0 round 6px)" }], { duration: calm() ? 0 : 200, easing: EASE });
    this.slide(0);
  }
  /** 手指到了哪里 */
  move(x) {
    this.slide((this.x - x) / this.z);
    const edge = this.d >= this.max - 1;
    if (edge && !this.run) this.run = setInterval(() => { this.extra += Math.min(NOTCH * 2, 5 + this.extra / 30); this.slide(this.max); }, 60);
    if (!edge && this.run) { clearInterval(this.run); this.run = 0; }
  }
  slide(d) {
    this.d = Math.max(0, Math.min(this.max, d));
    this.el.style.setProperty("--d", `${this.d}px`);
    const total = this.list.at(-1).at * NOTCH;
    this.extra = Math.min(this.extra, Math.max(0, total + NOTCH - this.max));
    // 推到最左边以后多删的，往回滑时按比例还回来，回到起点一定全部还原
    const far = (this.d * (this.max + this.extra)) / this.max / NOTCH;
    let n = 0;
    while (n < this.list.length && this.list[n].at <= far) n++;
    if (n === this.count) return;
    this.count = n;
    navigator.userActivation?.hasBeenActive && S["kb.haptic"] && navigator.vibrate?.(4);
    this.show();
  }
  get chars() { return this.list.slice(0, this.count).reduce((s, u) => s + u.n, 0); }
  show() {
    const { kb } = this;
    if (!this.buf) return kb.host?.peel(this.chars);
    kb.st.buf = this.buf.slice(0, this.buf.length - this.count);
    kb.st.pick = this.count ? null : this.pick;
    kb.recalc();
  }
  end(keep = true) {
    const { kb } = this;
    clearInterval(this.run);
    if (!keep) { this.count = 0; this.show(); }
    if (this.buf) { kb.recalc(); if (!kb.st.buf && kb.st.panel === "cand") kb.closePanel(); } else kb.host?.erase(this.chars);
    const t = { duration: calm() ? 0 : 200, easing: EASE, fill: "forwards" };
    this.knob.animate([{ transform: `translateX(${-this.d}px)` }, { transform: "none" }], t);
    this.el.animate([{ clipPath: "inset(0 round 6px)" }, { clipPath: `inset(0 0 0 ${this.max}px round 6px)` }], t).onfinish = () => this.el.remove();
  }
}

/** 自动演示一遍：按住、左滑、右滑还一点、松手。碰一下手机就停 */
export function playErase(kb) {
  const key = kb.area.querySelector('[data-k="back"]');
  if (!key) return;
  const r = key.getBoundingClientRect();
  let er = null, raf = 0;
  const dot = document.createElement("i");
  dot.className = "touch";
  const steps = [[500, 0], [450, 0], [1300, 215], [500, 215], [900, 110], [700, 110]];
  const stop = (keep) => { cancelAnimationFrame(raf); er?.end(keep); er = null; key.classList.remove("down"); dot.remove(); kb.el.removeEventListener("pointerdown", halt, true); kb.demoStop = null; };
  const halt = () => stop(false);
  kb.demoStop = halt;
  kb.el.addEventListener("pointerdown", halt, true);
  const t0 = performance.now();
  const tick = (now) => {
    if (!kb.el.isConnected) return stop(false);
    let t = now - t0, from = 0, i = 0;
    while (i < steps.length && t >= steps[i][0]) { t -= steps[i][0]; from = steps[i][1]; i++; }
    if (i === steps.length) return stop(true);
    if (i >= 1 && !dot.isConnected) { key.append(dot); key.classList.add("down"); }
    if (i >= 2 && !er) { er = Erase.begin(kb, key, 0); if (!er) return stop(false); er.knob.append(dot); }
    const p = t / steps[i][0], e = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
    er?.move(-(from + (steps[i][1] - from) * e) * er.z);
    raf = requestAnimationFrame(tick);
  };
  if (r.width) raf = requestAnimationFrame(tick);
}
