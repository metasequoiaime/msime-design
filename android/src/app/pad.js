/** 空格触控板：键面的字全部隐去，整块键盘左右移字、上下换行；组字时只左右移拼写里的光标 */
const LINE = 26;
const WIDE = /[⺀-\uffff]/;

export class Pad {
  constructor(kb, e, [dx, dy]) {
    this.kb = kb;
    this.x = e.clientX;
    this.y = e.clientY;
    this.t = e.timeStamp;
    this.across = this.down = 0;
    kb.el.classList.add("pad-on");
    this.walk(dx, dy, 1);
  }
  stride(d) {
    if (this.kb.st.buf) return 12;
    const s = [...(this.kb.host?.t || "")];
    return WIDE.test(s[d < 0 ? this.kb.host.p - 1 : this.kb.host.p] || "") ? 15 : 9;
  }
  move(e) {
    const dx = e.clientX - this.x, dy = e.clientY - this.y, dt = e.timeStamp - this.t;
    this.x = e.clientX;
    this.y = e.clientY;
    this.t = e.timeStamp;
    const speed = dt > 0 ? Math.max(Math.abs(dx), Math.abs(dy)) / dt : 0;
    this.walk(dx, dy, 1 + 1.2 * Math.max(0, Math.min(1, (speed - 0.35) / 1.25)));
  }
  walk(dx, dy, gain) {
    const { kb } = this;
    if (Math.abs(dy) > Math.abs(dx) * 1.3) {
      for (this.down += dy; Math.abs(this.down) >= LINE;) { const d = Math.sign(this.down); this.down -= d * LINE; if (!kb.st.buf) kb.host?.line(d); }
      return;
    }
    this.across += dx * gain;
    for (let d, w; (d = Math.sign(this.across)) && Math.abs(this.across) >= (w = this.stride(d));) { this.across -= d * w; kb.st.buf ? kb.seek(d) : kb.host?.move(d); }
  }
  end() { this.kb.el.classList.remove("pad-on"); }
}
