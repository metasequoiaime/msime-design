/* 各键盘布局的键位渲染。宽度单位为 dp（411 宽时的数值），横向按比例伸缩。 */
import { icon } from "./icons.js";
import { S, layoutOf, esc } from "./state.js";
import { GROUP14, KANA_KEYS, WUBI_ROOTS, ZHUYIN_ROWS, shuangpinKeys } from "./dict.js";

const HINT = Object.fromEntries("q1 w2 e3 r4 t5 y6 u7 i8 o9 p0 a@ s# d¥ f% g& h* j( k) l\" z~ x… c、 v? b! n- m/".split(" ").map((x) => [x[0], x.slice(1)]));
const W = 34.7, F = 54.53;

export function key(k, face, { w = W, cls = "", hint = "", sub = "", label = "", ins = "", flick = "" } = {}) {
  return `<button type="button" tabindex="-1" class="k ${cls}" style="flex-grow:${w}" data-k="${esc(k)}"${ins ? ` data-ins="${esc(ins)}"` : ""}${hint ? ` data-hint="${esc(hint)}"` : ""}${flick ? ` data-flick="${flick}"` : ""}${label ? ` aria-label="${label}"` : ""}><span class="cap-k"><span class="c">${face}</span>${hint && S["kb.hint"] ? `<span class="h">${esc(hint)}</span>` : ""}${sub}</span></button>`;
}
const row = (x, cls = "") => `<div class="kr ${cls}">${x}</div>`;
const back = (w = F) => key("back", icon("backspace"), { w, cls: "fn ic", label: "退格" });
const enter = (w = F, cls = "") => key("enter", icon("keyboard_return"), { w, cls: `acc ic ${cls}`, label: "回车" });
const globe = (cls = "") => key("globe", icon("language"), { cls: `ic ${cls}`, label: "切换语言，长按选择布局" });
const comma = (c = "，") => key("emoji", `${icon("mood")}<b>${c}</b>`, { cls: "fn emo", label: "逗号，长按打开表情", ins: c });
const spaceKey = (name, split) => {
  const one = (n) => key("space", n, { w: split ? 100 : 155.65, cls: "space", ins: " ", label: "空格，长按语音输入，滑动移动光标" });
  return split ? `${one(name)}<i class="gap"></i>${one("")}` : one(name);
};
const bottom = (name, { split, cn = true } = {}) => row(key("sym", "?123", { w: F, cls: "fn sm", label: "数字与符号" }) + comma(cn ? "，" : ",") + globe() + spaceKey(name, split) + key("dot", cn ? "。" : ".", { cls: "fn dot", ins: cn ? "。" : "." }) + enter());

function letters(st, name, deco = () => ({}), { split, cn = true, semi } = {}) {
  const up = st.shift ? (c) => c.toUpperCase() : (c) => c;
  const cut = (s) => [...s].map((c, i, a) => (split && i === Math.ceil(a.length / 2) ? '<i class="gap"></i>' : "") + key(c, up(c), { hint: HINT[c], ...deco(c) })).join("");
  const num = S["kb.num"] ? row([..."1234567890"].map((c) => key(c, c, { ins: c, cls: "num" })).join(""), "nums") : "";
  return num + row(cut("qwertyuiop")) + row(cut("asdfghjkl") + (semi ? key(";", ";", deco(";")) : ""), semi ? "" : "r2") + row(key("shift", icon("shift"), { w: F, cls: `fn ic${st.shift ? " on" : ""}`, label: "Shift" }) + cut("zxcvbnm") + back()) + bottom(name, { split, cn });
}

/** 三列主键 + 左右功能列 */
function pad(left, mid, right, foot, cls = "") {
  return `<div class="pad ${cls}">${left}<div class="pad-m">${mid.map((r) => row(r)).join("")}</div><div class="pad-r">${right}</div>${foot}</div>`;
}
const rail = (items) => `<div class="rail">${items.map(([t, d, on]) => `<button type="button" tabindex="-1" class="rl${on ? " on" : ""}" ${d}>${t}</button>`).join("")}</div>`;
const symRail = () => rail(S["kb.nine"].map((c) => [esc(c), `data-k="ins" data-ins="${esc(c)}"`]));
const padFoot = (name) => `<div class="pad-f">${row(key("sym", "?123", { w: 62, cls: "fn sm", label: "数字与符号" }) + key("emoji", icon("mood"), { w: 46, cls: "fn ic", ins: "，", label: "表情" }) + key("space", name, { w: 150, cls: "space", ins: " ", label: "空格" }) + key("globe", icon("language"), { w: 46, cls: "ic", label: "切换语言，长按选择布局" }))}</div>`;

const nineKey = (n, t) => key(n, t, { w: 80, hint: n, cls: "t9" });

export const RENDER = {
  qp26: (st, o) => letters(st, "拼音", undefined, o),
  qp9: (st) => pad(
    st.sides?.length ? rail(st.sides.map((s) => [s, `data-k="side" data-ins="${s}"`, st.pick === s])) : symRail(),
    [key("'", "分词", { w: 80, hint: "1", cls: "t9 cn" }) + nineKey("2", "ABC") + nineKey("3", "DEF"), nineKey("4", "GHI") + nineKey("5", "JKL") + nineKey("6", "MNO"), nineKey("7", "PQRS") + nineKey("8", "TUV") + nineKey("9", "WXYZ")],
    key("back", icon("backspace"), { cls: "fn ic", label: "退格" }) + key("clear", "重输", { cls: "fn sm" }) + enter(1, "tall"),
    padFoot("拼音"),
  ),
  qp14: (st) => {
    const g = (a) => GROUP14.slice(...a).map((x) => key(x[0], `<span class="duo">${[...x.toUpperCase()].map((c) => `<i>${c}</i>`).join("")}</span>`, { w: 74 })).join("");
    return row(g([0, 5])) + row(g([5, 10])) + row(g([10, 14]) + back(74)) + bottom("拼音");
  },
  wb: (st, o) => letters(st, "五笔", (c) => ({ sub: WUBI_ROOTS[c] ? `<span class="f">${WUBI_ROOTS[c].slice(0, 3)}</span>` : "" }), o),
  zy: () => {
    const r = ZHUYIN_ROWS.map((line, i) => row(line.map(([k, z]) => key(k, z, { hint: i ? "" : "", cls: "ˇˋˊ˙".includes(z) ? "fn zy" : "zy" })).join("") + (i === 3 ? back(44) : ""), i ? "" : ""));
    return r.join("") + bottom("注音");
  },
  st: () => {
    const k = (n, g, name) => key(n, g, { w: 80, cls: "t9 stk", sub: `<span class="f">${name}</span>` });
    return pad(symRail(), [k("1", "一", "横") + k("2", "丨", "竖") + k("3", "丿", "撇"), k("4", "丶", "点") + k("5", "乛", "折") + k("*", "＊", "通配"), key("ins", "，", { w: 80, ins: "，" }) + key("ins", "。", { w: 80, ins: "。" }) + key("ins", "？", { w: 80, ins: "？" })],
      key("back", icon("backspace"), { cls: "fn ic", label: "退格" }) + key("clear", "重输", { cls: "fn sm" }) + enter(1, "tall"), padFoot("笔画"));
  },
  hand: () => `<div class="hw"><canvas class="hw-c"></canvas><span class="hw-tip">在此书写</span><div class="hw-r">${key("back", icon("backspace"), { cls: "fn ic", label: "退格" })}${key("undo", icon("undo"), { cls: "fn ic", label: "撤销一笔" })}${key("clear", "重写", { cls: "fn sm" })}</div></div>` + bottom("手写"),
  jp9: () => {
    const k = (i) => key(KANA_KEYS[i][0], KANA_KEYS[i][0], { w: 80, cls: "t9 kana", flick: KANA_KEYS[i][1] });
    return pad(`<div class="pad-r">${key("sym", "?123", { cls: "fn sm" })}${key("emoji", icon("mood"), { cls: "fn ic", ins: "、", label: "表情" })}${key("left", icon("keyboard_arrow_left"), { cls: "fn ic", label: "光标左移" })}${key("globe", icon("language"), { cls: "fn ic", label: "切换语言，长按选择布局" })}</div>`,
      [k(0) + k(1) + k(2), k(3) + k(4) + k(5), k(6) + k(7) + k(8), key("daku", "゛゜小", { w: 80, cls: "sm" }) + k(9) + key("kuten", "、。?!", { w: 80, cls: "sm", flick: "、。？！…" })],
      key("back", icon("backspace"), { cls: "fn ic", label: "退格" }) + key("space", "空白", { cls: "fn sm", ins: "　" }) + enter(1, "tall"), "", "p4");
  },
  jp26: (st, o) => letters(st, "日本語", (c) => (c === "l" ? { hint: "ー" } : {}), o),
  en: (st, o) => letters(st, "English", undefined, { ...o, cn: false }),
  num: () => {
    const order = S["kb.pad"] === "789 在上" ? ["789", "456", "123"] : ["123", "456", "789"];
    return pad(rail(["+", "−", "×", "÷", "%", "/"].map((c) => [c, `data-k="ins" data-ins="${c}"`])), order.map((r) => [...r].map((c) => key("ins", c, { w: 80, ins: c, cls: "big-n" })).join("")),
      key("back", icon("backspace"), { cls: "fn ic", label: "退格" }) + key("space", icon("space_bar"), { cls: "fn ic", ins: " ", label: "空格" }) + enter(1, "tall"),
      `<div class="pad-f">${row(key("abc", "返回", { w: 62, cls: "fn sm" }) + key("symfull", "符号", { w: 80, cls: "fn sm" }) + key("ins", "0", { w: 80, ins: "0", cls: "big-n" }) + key("ins", ".", { w: 80, ins: "." }))}</div>`);
  },
  sym: (st) => {
    const page = [["1234567890", "@#¥%&-+()", "*\"':;!?"], ["~`|•√π÷×¶∆", "£€$¢^°={}", "\\©®™✓[]"]][st.symPage || 0];
    const r = (s) => [...s].map((c) => key("ins", esc(c), { ins: c })).join("");
    return row(r(page[0])) + row(r(page[1]), "r2") + row(key("sympage", st.symPage ? "?123" : "=\\<", { w: F, cls: "fn sm" }) + r(page[2]) + back()) +
      row(key("abc", "ABC", { w: F, cls: "fn sm" }) + key("ins", "，", { ins: "，", cls: "fn" }) + key("num", icon("dialpad"), { cls: "ic", label: "数字键盘" }) + key("space", "", { w: 155.65, cls: "space", ins: " ", label: "空格" }) + key("symfull", "更多", { cls: "fn sm" }) + enter());
  },
};
for (const id of ["sp-xh", "sp-zrm", "sp-ms"]) {
  RENDER[id] = (st, o) => {
    const l = layoutOf(id);
    const m = shuangpinKeys(l.sp);
    return letters(st, l.short, (c) => (S["kb.sphint"] && m[c] ? { sub: `<span class="f${m[c].fin.length > 6 ? " two" : ""}">${m[c].fin.replace("ue ve", "ue").replace("ve", "üe").replace(/^v /, "ü ").replace(" ", m[c].fin.length > 6 ? "<br>" : " ")}</span>${m[c].ini ? `<span class="z">${m[c].ini}</span>` : ""}` } : {}), { ...o, semi: l.sp === "微软" });
  };
}
export const rowsOf = (id) => (id === "zy" ? 5 : S["kb.num"] && !["qp9", "qp14", "st", "hand", "jp9", "num", "sym"].includes(id) ? 4.8 : 4);
/** 仅键区（用于画廊、布局选择） */
export const renderKeys = (id, st = {}, o) => `<div class="keys l-${id}" style="--rows:${rowsOf(id)}">${RENDER[id](st, o)}</div>`;
