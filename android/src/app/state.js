/* 所有手机、键盘共用的一份设置状态 */
import { defaults } from "./pages.js";
import { SKINS } from "./theme.js";

export const S = defaults();
const subs = new Set();
export const subscribe = (fn) => (subs.add(fn), () => subs.delete(fn));

export const LAYOUTS = [
  { id: "qp26", name: "全拼 26 键", short: "拼音", group: "中文", scheme: "全拼" },
  { id: "qp9", name: "全拼 9 键", short: "拼音", group: "中文", scheme: "全拼" },
  { id: "qp14", name: "全拼 14 键", short: "拼音", group: "中文", scheme: "全拼" },
  { id: "qp18", name: "全拼 18 键", short: "拼音", group: "中文", scheme: "全拼" },
  { id: "sp-xh", name: "小鹤双拼", short: "小鹤双拼", group: "中文", scheme: "双拼", sp: "小鹤" },
  { id: "sp-zrm", name: "自然码双拼", short: "自然码", group: "中文", scheme: "双拼", sp: "自然码" },
  { id: "sp-ms", name: "微软双拼", short: "微软双拼", group: "中文", scheme: "双拼", sp: "微软" },
  { id: "wb", name: "五笔 86", short: "五笔", group: "中文", scheme: "五笔" },
  { id: "zy", name: "大千注音", short: "注音", group: "中文", scheme: "注音" },
  { id: "st", name: "笔画", short: "笔画", group: "中文", scheme: "笔画", idea: true },
  { id: "hand", name: "手写", short: "手写", group: "中文", scheme: "手写" },
  { id: "jp9", name: "日语 9 键", short: "日本語", group: "日文", idea: true },
  { id: "jp26", name: "日语 26 键", short: "日本語", group: "日文" },
  { id: "en", name: "英文 26 键", short: "English", group: "英文" },
];
/** 预览与画廊里每种布局正在输入的示例按键 */
export const DEMO = { qp26: "shuishan", qp9: "74847426", qp14: "aguuagab", qp18: "shuishab", "sp-xh": "uvuj", "sp-zrm": "uvuj", "sp-ms": "uvuj", wb: "ii", zy: "gjo3g0", st: "123", jp9: "すぎ", jp26: "sugi", en: "metase", hand: "" };
export const layoutOf = (id) => LAYOUTS.find((l) => l.id === id) || LAYOUTS[0];
const FIRST = { 全拼: "qp26", 双拼: "sp-xh", 五笔: "wb", 注音: "zy", 笔画: "st", 手写: "hand" };

export function set(key, value) {
  S[key] = value;
  if (key === "kb.layout") {
    const l = layoutOf(value);
    if (l.scheme) S["input.scheme"] = l.scheme;
    if (l.group !== "英文") S["input.lang"] = l.group;
  }
  if (key === "input.scheme" && layoutOf(S["kb.layout"]).scheme !== value) S["kb.layout"] = FIRST[value];
  if (key === "input.lang") {
    if (value === "日文" && layoutOf(S["kb.layout"]).group !== "日文") S["kb.layout"] = "jp26";
    if (value === "中文" && layoutOf(S["kb.layout"]).group === "日文") S["kb.layout"] = FIRST[S["input.scheme"]] || "qp26";
  }
  for (const fn of [...subs]) fn(key, value);
}
export const helpers = {
  skinName: () => SKINS.find((s) => s.id === S["ui.skin"]).name,
  layoutName: () => layoutOf(S["kb.layout"]).name,
};
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
