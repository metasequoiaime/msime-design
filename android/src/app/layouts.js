/* 各键盘布局的键位渲染。宽度单位为 dp（411 宽时的数值），横向按比例伸缩。 */
import { icon } from "./icons.js";
import { S, layoutOf, esc } from "./state.js";
import { GROUP14, GROUP18, KANA_KEYS, WUBI_ROOTS, ZHUYIN_ROWS, shuangpinKeys } from "./dict.js";

const HINT = Object.fromEntries("q1 w2 e3 r4 t5 y6 u7 i8 o9 p0 a@ s# d$ f- g& h* j+ k( l) z` x\" c\\ v: b; n! m?".split(" ").map((x) => [x[0], x.slice(1)]));
/* 中文标点状态下角标与数字页换成对应的中文标点；括号、冒号这类字面偏在一边的，键面仍画半角，上屏是全角 */
const CN = { ",": "，", ".": "。", "?": "？", "!": "！", ";": "；", ":": "：", '"': "“", "\\": "、", "(": "（", ")": "）" };
const HALF = { "？": "?", "！": "!", "；": ";", "：": ":", "（": "(", "）": ")", "，": ",", };
export const mark = (c, cn = true) => (cn && !S.enPunct && CN[c]) || c;
const half = (c) => HALF[c] || c;
const W = 34.7, F = 54.53;

export function key(k, face, { w = W, cls = "", hint = "", sub = "", label = "", ins = "", flick = "" } = {}) {
  return `<button type="button" tabindex="-1" class="k ${cls}${/^[A-Za-zぁ-んァ-ヶ]{1,4}$/.test(face) ? " lt" : ""}" style="flex-grow:${w}" data-k="${esc(k)}"${ins ? ` data-ins="${esc(ins)}"` : ""}${hint ? ` data-hint="${esc(hint)}"` : ""}${flick ? ` data-flick="${flick}"` : ""}${label ? ` aria-label="${label}"` : ""}><span class="cap-k"><span class="c">${face}</span>${hint && S["kb.hint"] && (S["kb.shiftHint"] || !["shift", "'"].includes(k)) ? `<span class="h">${esc(half(hint))}</span>` : ""}${sub}</span></button>`;
}
const row = (x, cls = "") => `<div class="kr ${cls}">${x}</div>`;
const back = (w = F) => key("back", icon("backspace"), { w, cls: "fn ic", label: "退格" });
const enter = (w = F, st = {}) => (st.buf ? key("enter", "确定", { w, cls: "acc sm", label: "确定" }) : st.done ? key("enter", "完成", { w, cls: "acc sm", label: "完成" }) : key("enter", icon("keyboard_return"), { w, cls: "acc ic", label: "回车" }));
const globe = (w = W) => key("globe", icon("language"), { w, cls: "fn ic", label: "切换中英文，长按选语言或其他输入法" });
const comma = (c = "，") => key("emoji", `${icon("mood")}<b>${half(c)}</b>`, { cls: "emo", label: "逗号，长按选单手模式、表情、设置", ins: c });
const spaceFace = (n) => (n && S["sc.voice"] ? icon("kb_mic") : "") + n;
const spaceKey = (name, split) => {
  const one = (n) => key("space", spaceFace(n), { w: split ? 100 : 155.65, cls: "space", ins: " ", label: "空格，长按语音输入，滑动移动光标" });
  return split ? `${one(name)}<i class="gap"></i>${one("")}` : one(name);
};
const bottom = (name, st, { split, cn = true, jp } = {}) => {
  const dot = jp && !S.enPunct ? "。" : mark(".", cn), com = jp && !S.enPunct ? "、" : mark(",", cn);
  return row(key("sym", "?123", { w: F, cls: "fn sm", label: "数字与符号" }) + globe() + (jp ? key("ins", half(com), { cls: "dot", ins: com }) : comma(com)) + spaceKey(name, split) + key("dot", dot, { cls: `dot${dot === "." ? " en" : ""}`, ins: dot }) + enter(F, st));
};

function letters(st, name, deco = () => ({}), { split, cn = true, semi, jp, py } = {}) {
  const up = st.shift || S["kb.case"] === "大写" ? (c) => c.toUpperCase() : (c) => c;
  const cut = (s) => [...s].map((c, i, a) => (split && i === Math.ceil(a.length / 2) ? '<i class="gap"></i>' : "") + key(c, up(c), { hint: !cn && c === "c" ? "/" : HINT[c] && mark(HINT[c], cn), ...deco(c) })).join("");
  const num = S["kb.num"] ? row([..."1234567890"].map((c) => key(c, c, { ins: c, cls: "num" })).join(""), "nums") : "";
  const tenth = semi ? key(";", ";", deco(";")) : jp ? key("-", "ー") : "";
  const quote = jp ? "" : "'";
  const first = py && st.buf ? key("'", "分词", { w: F, hint: quote, cls: "fn sm" }) : key("shift", icon("shift"), { w: F, hint: quote, cls: `fn ic${st.shift ? " on" : ""}${st.shift === 2 ? " lock" : ""}`, label: "Shift，滑动分词" });
  return num + row(cut("qwertyuiop")) + row(cut("asdfghjkl") + tenth, tenth ? "" : "r2") + row(first + cut("zxcvbnm") + back()) + bottom(name, st, { split, cn, jp });
}

/** 三列主键 + 左右功能列 */
function pad(left, mid, right, foot, cls = "") {
  return `<div class="pad ${cls}">${left}<div class="pad-m">${mid.map((r) => row(r)).join("")}</div><div class="pad-r">${right}</div>${foot}</div>`;
}
const rail = (items) => `<div class="rail">${items.map(([t, d, on]) => `<button type="button" tabindex="-1" class="rl${on ? " on" : ""}" ${d}>${t}</button>`).join("")}</div>`;
const symRail = () => rail(S["kb.nine"].map((c) => [esc(c), `data-k="ins" data-ins="${esc(c)}"`]));
const padFoot = (name) => `<div class="pad-f">${row(key("sym", "?123", { w: 62, cls: "fn sm", label: "数字与符号" }) + key("emoji", icon("mood"), { w: 46, cls: "fn ic", ins: "，", label: "表情" }) + key("space", spaceFace(name), { w: 150, cls: "space", ins: " ", label: "空格" }) + key("globe", icon("language"), { w: 46, cls: "ic", label: "切换语言，长按选语言或其他输入法" }))}</div>`;

const nineKey = (n, t) => key(n, S["kb.case9"] === "小写" ? t.toLowerCase() : t, { w: 80, hint: n, cls: "t9" });

const spaceKeyOf = (name, w) => key("space", spaceFace(name), { w, cls: "space", ins: " ", label: "空格，长按语音输入，滑动移动光标" });
/** 九宫格与数字九宫格：左栏、九个主键、右栏三键，底下一整行 */
const nine = (left, mid, right, foot) => `<div class="pad nine">${left}<div class="pad-m">${[0, 3, 6].map((i) => row(mid.slice(i, i + 3).join(""))).join("")}</div><div class="pad-r">${right}</div><div class="pad-f">${row(foot)}</div></div>`;
/** 14 键与 18 键：一个键上两个字母 */
const grouped = (st, all, cuts) => {
  const g = (i) => all.slice(cuts[i], cuts[i + 1]).map((x) => key(x[0], S["kb.case"] === "大写" ? x.toUpperCase() : x)).join("");
  return row(g(0)) + row(g(1)) + row(key("'", st.buf ? "分词" : "'", { w: F, cls: "fn sm" }) + g(2) + back()) + bottom("拼音", st);
};

export const RENDER = {
  qp26: (st, o) => letters(st, "拼音", undefined, { ...o, py: true }),
  qp9: (st) => nine(
    st.sides?.length ? rail(st.sides.map((s) => [s, `data-k="side" data-ins="${s}"`, st.pick === s])) : symRail(),
    [st.buf ? key("'", "分词", { w: 80, hint: "1", cls: "t9 cn" }) : key("ins", S.enPunct ? ",.?!" : "，。?!", { w: 80, hint: "1", ins: mark(","), cls: "t9" }), nineKey("2", "ABC"), nineKey("3", "DEF"), nineKey("4", "GHI"), nineKey("5", "JKL"), nineKey("6", "MNO"), nineKey("7", "PQRS"), nineKey("8", "TUV"), nineKey("9", "WXYZ")],
    back() + (st.buf ? key("clear", "重输", { cls: "fn sm" }) : key("ins", "换行", { cls: "fn sm", ins: "\n" })) + key("ins", "0", { cls: "fn side", ins: "0" }),
    key("symfull", "符", { w: 55, cls: "fn sm" }) + key("num", "123", { w: 55, cls: "fn sm n123" }) + spaceKeyOf("拼音", 141) + globe(55) + enter(67, st),
  ),
  qp14: (st) => grouped(st, GROUP14, [0, 5, 10, 14]),
  qp18: (st) => grouped(st, GROUP18, [0, 7, 13, 18]),
  wb: (st, o) => letters(st, "五笔", undefined, o),
  zy: (st) => {
    const com = mark(","), dot = mark(".");
    return ZHUYIN_ROWS.map((line) => row(line.map(([k, z]) => key(k, z, { cls: "zy", sub: `<span class="f">${k}</span>` })).join(""))).join("") +
      row(key("globe", '中<small>En</small>', { w: 1.2, cls: "fn sm zh", label: "切换中英文，长按选语言或其他输入法" }) + key("symfull", "符", { w: 1.1, cls: "fn sm" }) + key("emoji", `${icon("mood")}<b>${half(com)}</b>`, { w: 1, cls: "emo", ins: com, label: "逗号，长按选单手模式、表情、设置" }) + spaceKeyOf("注音", 2.6) + key("dot", dot, { w: 1, cls: `dot${dot === "." ? " en" : ""}`, ins: dot }) + enter(1.3, st) + back(1.4));
  },
  st: () => {
    const k = (n, g, name) => key(n, g, { w: 80, cls: "t9 stk", sub: `<span class="f">${name}</span>` });
    return pad(symRail(), [k("1", "一", "横") + k("2", "丨", "竖") + k("3", "丿", "撇"), k("4", "丶", "点") + k("5", "乛", "折") + k("*", "＊", "通配"), key("ins", "，", { w: 80, ins: "，" }) + key("ins", "。", { w: 80, ins: "。" }) + key("ins", "？", { w: 80, ins: "？" })],
      key("back", icon("backspace"), { cls: "fn ic", label: "退格" }) + key("clear", "重输", { cls: "fn sm" }) + key("enter", icon("keyboard_return"), { w: 1, cls: "acc ic tall", label: "回车" }), padFoot("笔画"));
  },
  hand: () => `<div class="hw"><canvas class="hw-c"></canvas><span class="hw-tip">在此书写</span><div class="hw-r">${key("back", "退格", { cls: "sm" })}${key("clear", "清空", { cls: "sm" })}${key("enter", "回车", { cls: "sm" })}</div></div>` + row(key("abc", "键盘", { w: 68, cls: "sm" }) + key("ins", "，", { w: 44, ins: "，" }) + key("space", "空格", { w: 142, cls: "space", ins: " " }) + ["。", "？", "！"].map((c) => key("ins", half(c), { w: 44, ins: c })).join("")),
  jp9: () => {
    const k = (i) => key(KANA_KEYS[i][0], KANA_KEYS[i][0], { w: 80, cls: "t9 kana", flick: KANA_KEYS[i][1] });
    return pad(`<div class="pad-r">${key("sym", "?123", { cls: "fn sm" })}${key("emoji", icon("mood"), { cls: "fn ic", ins: "、", label: "表情" })}${key("left", icon("keyboard_arrow_left"), { cls: "fn ic", label: "光标左移" })}${key("globe", icon("language"), { cls: "fn ic", label: "切换语言，长按选语言或其他输入法" })}</div>`,
      [k(0) + k(1) + k(2), k(3) + k(4) + k(5), k(6) + k(7) + k(8), key("daku", "゛゜小", { w: 80, cls: "sm" }) + k(9) + key("kuten", "、。?!", { w: 80, cls: "sm", flick: "、。？！…" })],
      key("back", icon("backspace"), { cls: "fn ic", label: "退格" }) + key("space", "空白", { cls: "fn sm", ins: "　" }) + key("enter", icon("keyboard_return"), { w: 1, cls: "acc ic tall", label: "回车" }), "", "p4");
  },
  jp26: (st, o) => letters(st, "日本語", undefined, { ...o, jp: true }),
  en: (st, o) => letters(st, "English", undefined, { ...o, cn: false }),
  num: (st) => {
    const order = S["kb.pad"] === "789 在上" ? "789456123" : "123456789";
    const side = (c) => key("ins", c, { cls: "fn side", ins: c });
    return nine(rail(["%", "/", "-", "+", "*"].map((c) => [c, `data-k="ins" data-ins="${c}"`])), [...order].map((c) => key("ins", c, { w: 80, ins: c, cls: "big-n" })), back() + side(".") + side("@"),
      key("symfull", "符", { w: 55, cls: "fn sm" }) + key("abc", "返回", { w: 83, cls: "fn sm" }) + key("ins", "0", { w: 83, ins: "0", cls: "big-n" }) + key("space", "", { w: 83, cls: "space", ins: " ", label: "空格" }) + enter(67, st));
  },
  /* 数字与符号页：打一个符号就回字母，锁定后留在这一页 */
  sym: (st) => {
    const cn = !st.symEn;
    const m = (c) => { const x = mark(c, cn); return key("ins", esc(half(x)), { ins: x, cls: /[。、“]/.test(x) ? "cnp" : "" }); };
    const r = (s) => [...s].map((c) => key("ins", esc(c), { ins: c })).join("");
    return row(r("1234567890")) + row(r("-/") + [...":;()$"].map(m).join("") + r("@") + m('"') + r("#")) +
      row(key("symfull", "符", { w: 1.5, cls: "fn sm", label: "全部符号" }) + [...".,\\?!"].map((c) => m(c).replace("flex-grow:34.7", "flex-grow:1")).join("") + key("ins", ".", { w: 1, ins: "." }) + back(1.5)) +
      row(key("abc", "字母", { w: 1.2, cls: "fn sm" }) + key("num", "123", { w: 1, cls: "fn sm n123", label: "数字键盘" }) + key("ins", "+", { w: 1, ins: "+" }) + key("space", "", { w: 2.6, cls: "space", ins: " ", label: "空格" }) + key("ins", "=", { w: 1, ins: "=" }) + key("ins", "%", { w: 1, ins: "%" }) + key("symlock", "锁定", { w: 1, cls: `fn sm${st.symLock ? " on" : ""}` }) + enter(1.2, st));
  },
};
for (const id of ["sp-xh", "sp-zrm", "sp-ms"]) {
  RENDER[id] = (st, o) => {
    const l = layoutOf(id);
    const m = shuangpinKeys(l.sp);
    return letters(st, l.short, (c) => (S["kb.sphint"] && m[c] ? { sub: `<span class="f${m[c].fin.length > 6 ? " two" : ""}">${m[c].fin.replace("ue ve", "ue").replace("ve", "üe").replace(/^v /, "ü ").replace(" ", m[c].fin.length > 6 ? "<br>" : " ")}</span>${m[c].ini ? `<span class="z">${m[c].ini}</span>` : ""}` } : {}), { ...o, py: true, semi: l.sp === "微软" });
  };
}
export const rowsOf = (id) => (id === "zy" ? 5 : S["kb.num"] && !["qp9", "qp14", "qp18", "st", "hand", "jp9", "num", "sym"].includes(id) ? 4.8 : 4);
/** 仅键区（用于画廊、布局选择） */
export const renderKeys = (id, st = {}, o) => `<div class="keys l-${id}" style="--rows:${rowsOf(id)}">${(RENDER[id] || RENDER.qp26)(st, o)}</div>`;
