/* 总稿页面：装配主手机、画廊、平板与规格表 */
import { S, set, subscribe, LAYOUTS, DEMO } from "./state.js";
import { KEYBOARD, SKINS, ROLE_GROUPS, scheme, seedOf, cssVars, camel } from "./theme.js";
import { GROUPS, PAGES } from "./pages.js";
import { Phone } from "./ui.js";
import { Keyboard } from "./ime.js";
import { isDark, season } from "./panels.js";

const $ = (s) => document.querySelector(s);
const root = $("#and");

/* ---------- 主题与键盘尺寸写成变量 ---------- */
function paint() {
  const dark = isDark();
  // 默认皮肤的键盘是一套固定的中性底色，不随季节变
  const r = S["ui.skin"] === "season" ? { ...scheme(seedOf("season", season()), dark), ...KEYBOARD[+dark] } : scheme(seedOf(S["ui.skin"], season()), dark);
  root.classList.toggle("dark", dark);
  root.classList.toggle("plain-hot", !S["cand.hot"]);
  root.dataset.shape = S["kb.shape"];
  root.style.cssText = `${cssVars(r)};--bg:${dark ? r["surface-dim"] : r["surface-container"]};--card:${dark ? r["surface-container-high"] : "#FFFFFF"};--pane:${dark ? r["surface-container-low"] : r["surface-container-low"]};--kbh:${S["kb.h"] / 100};--ks:${S["kb.size"] / 100};--klt:${S["kb.letter"] / 100};--klb:${S["kb.label"] / 100};--gx:${S["kb.gx"]}px;--gy:${S["kb.gy"]}px;--kr:${S["kb.shape"] === "胶囊" ? 22 : S["kb.radius"]}px;--kbpb:${S["kb.pb"]}px;--ti:${S["tb.icon"]}px;--cand:${S["cand.size"]}px;--cand-font:'${S["cand.fontEn"]}','${S["cand.font"]}','${S["cand.fontJa"]}',var(--font);--pre:${S["cand.preSize"]}px;--kb-shadow:${S["kb.shadow"] ? `0 1px 0 ${dark ? "rgb(0 0 0 / .5)" : "rgb(0 0 0 / .2)"}` : "none"};color-scheme:${dark ? "dark" : "light"}`;
}
paint();
subscribe((k) => { if (k === "*" || /^(ui|kb|tb|cand)\./.test(k)) paint(); });

/* ---------- 主手机 ---------- */
const query = new URLSearchParams(location.search);
const main = new Phone($("#main"), { live: true, route: query.get("route") || "home", opts: { panel: query.get("panel") } });
const open = (route, o) => { route === "home" ? main.reset("home") : main.reset(route, o); mark(); };
const PANEL_LIST = [["cand", "展开候选"], ["emoji", "表情"], ["kao", "颜文字"], ["symfull", "符号"], ["find=符号", "搜索符号"], ["find=表情", "搜索表情"], ["erase", "删除键滑动"], ["sym", "?123"], ["num", "数字"], ["clip", "剪贴板"], ["phrases", "常用语"], ["more", "工具"], ["layout", "切换键盘"], ["quick", "快捷模式"], ["hand", "手写"], ["voice", "语音"], ["translate", "翻译框"], ["size", "调整键盘"], ["one", "单手"]];
/* 真机还没有的设想 */
const IDEAS = [["palette", "皮肤面板"], ["edit", "文本编辑"], ["ai", "AI 回复与润色"], ["stick", "贴纸"], ["float", "悬浮"]];

function side() {
  const b = (l, a) => `<button type="button" data-j="${a}">${l}</button>`;
  $("#side").innerHTML = `<div class="jump"><h3>设置</h3>${GROUPS.map(([g, ids]) => `<b>${g}</b><div>${ids.map((i) => b(PAGES[i].title, `p/${i}`) + (i === "ai" ? b("模型", "p/models") : "")).join("")}</div>`).join("")}<b>其他</b><div>${b("首页", "home") + b("搜索", "search") + b("首次引导", "welcome")}</div></div>
  <div class="jump"><h3>键盘</h3>${["中文", "日文", "英文"].map((g) => `<b>${g}</b><div>${LAYOUTS.filter((l) => l.group === g && !l.idea).map((l) => b(l.name, `l:${l.id}`)).join("")}</div>`).join("")}<b>面板</b><div>${PANEL_LIST.map(([p, n]) => b(n, `k:${p}`)).join("")}</div><b>设想（真机还没有）</b><div>${LAYOUTS.filter((l) => l.idea).map((l) => b(l.name, `l:${l.id}`)).join("") + IDEAS.map(([p, n]) => b(n, `k:${p}`)).join("")}</div><small>点一下手机，可以直接用电脑键盘打字。</small></div>`;
}
// 「其他」与桌面端分组同名，合并到一行
side();
{
  const j = $("#side .jump");
  const bs = [...j.querySelectorAll("b")].filter((x) => x.textContent === "其他");
  if (bs.length > 1) { bs[0].nextElementSibling.append(...bs[1].nextElementSibling.children); bs[1].nextElementSibling.remove(); bs[1].remove(); }
}
let last = "home";
function jump(j) {
  last = j;
  if (j.startsWith("l:")) { set("kb.mode", "标准"); open("chat", {}); set("kb.layout", j.slice(2)); }
  else if (j.startsWith("k:")) {
    const p = j.slice(2);
    if (p !== "one") set("kb.mode", "标准");
    if (p === "one" && S["kb.mode"] !== "标准") set("kb.mode", "标准");
    open("chat", { panel: p === "cand" ? null : p });
    if (p === "cand") { if (!["qp26", "qp9", "qp14", "qp18"].includes(S["kb.layout"])) set("kb.layout", "qp26"); for (const c of { qp26: "shuishan", qp9: "74847426", qp14: "aguuagab", qp18: "shuishab" }[S["kb.layout"]]) main.kb.type(c); main.kb.openPanel("cand"); }
  } else open(j);
  mark();
}
function mark() {
  const now = main.route === "chat" ? last : main.route;
  for (const b of document.querySelectorAll("[data-j]")) b.toggleAttribute("aria-current", b.dataset.j === now);
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-j]");
  if (!b) { if (main.el.contains(e.target)) setTimeout(mark); return; }
  jump(b.dataset.j);
  if (b.closest(".thumb")) { $("#phone").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); main.el.focus({ preventScroll: true }); }
});
mark();

/* 手机尽量完整显示在一屏里 */
function fitMain() {
  const room = innerHeight - 150;
  const wide = Math.min(1, $("#phone").clientWidth / 430);
  const s = Math.min(wide, Math.max(0.78, Math.min(1, room / 910)));
  $("#mainBezel").style.transform = `scale(${s})`;
  Object.assign($(".play-dev").style, { width: `${430 * s}px`, height: `${910 * s}px` });
}

/* ---------- 画廊 ---------- */
const lazy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { lazy.unobserve(e.target); e.target._make(); } }), { rootMargin: "900px" });
const fits = [];
function thumb(box, name, j, w, h, make) {
  const f = document.createElement("figure");
  f.className = "thumb";
  f.innerHTML = `<div class="fit"><div></div></div><figcaption>${name}</figcaption><button type="button" data-j="${j}" aria-label="在手机里打开：${name}"></button>`;
  const fit = f.firstElementChild;
  fits.push({ fit, w, h });
  fit._make = () => { make(fit.firstElementChild); resize(); };
  box.append(f);
  lazy.observe(fit);
}
function resize() {
  for (const { fit, w, h } of fits) {
    const s = fit.clientWidth / w;
    const n = fit.firstElementChild;
    n.style.transform = `scale(${s})`;
    const H = h || (n.classList.contains("kb") ? n.offsetHeight + (n.classList.contains("top-pad") ? 34 : 0) : 317);
    fit.style.height = `${H * s}px`;
  }
  const t = $("#tabFit"), s = Math.min(1, t.clientWidth / 1108);
  t.style.height = `${748 * s}px`;
  t.firstElementChild.style.transform = `scale(${s})`;
}
const gp = $("#galPages");
const page = (id, name) => thumb(gp, name, id, 412, 892, (n) => new Phone(n, { route: id }));
page("welcome", "首次引导");
page("home", "首页");
page("search", "搜索");
thumb(gp, "按住删除键左滑", "k:erase", 412, 892, (n) => new Phone(n, { route: "chat", opts: { panel: "erase" } }));
for (const [, ids] of GROUPS) for (const id of ids) {
  page(`p/${id}`, PAGES[id].title);
  if (id !== "ai") continue;
  page("p/models", "模型");
  for (const [s, n] of [["g-bgw@none", "模型 · 未下载"], ["g-bgw@load", "模型 · 下载中"], ["g-wx@ready", "模型 · 使用中"], ["g-bgw@error", "模型 · 下载中断"]]) thumb(gp, n, "p/models", 412, 892, (el) => new Phone(el, { route: "p/models", opts: { sheet: s } }));
}

const kbd = (box, name, j, o) => thumb(box, name, j, 412, 0, (n) => { new Keyboard(n, { still: true, ...o }); if (n.querySelector(".pre:not([hidden])")) n.classList.add("top-pad"); });
for (const l of LAYOUTS) kbd($("#galLayouts"), l.name, `l:${l.id}`, { layout: l.id, buf: DEMO[l.id] });
kbd($("#galLayouts"), "数字", "k:num", { sub: "num" });
kbd($("#galLayouts"), "符号", "k:sym", { sub: "sym" });

const gk = $("#galPanels");
const P = (name, j, o) => kbd(gk, name, `k:${j}`, { layout: "qp26", ...o });
P("展开候选", "cand", { buf: "yi", panel: "cand" });
P("表情", "emoji", { panel: "emoji" });
P("最近使用", "emoji", { panel: "emoji", tab: "最近使用" });
P("颜文字", "kao", { panel: "kao" });
P("快捷模式", "quick", { panel: "quick" });
P("剪贴板", "clip", { panel: "clip" });
P("常用语", "clip", { panel: "clip", tab: "常用语" });
P("设想 · 皮肤", "palette", { panel: "palette" });
P("工具", "more", { panel: "more" });
P("语音输入", "voice", { panel: "voice" });
P("切换键盘", "layout", { panel: "layout" });
P("设想 · 文本编辑", "edit", { panel: "edit" });
P("符号", "symfull", { panel: "symfull" });
P("搜索 · 还没输入", "find=符号", { panel: "find=符号" });
P("搜索 · 拼音或简拼", "find=符号=jt", { panel: "find=符号=jt" });
P("搜索 · 照样子打", "find=符号=1/2", { panel: "find=符号=1/2" });
P("搜索 · 换个大类", "find=符号=mao", { panel: "find=符号=mao" });
P("搜索 · 表情", "find=表情=xiao", { panel: "find=表情=xiao" });
P("设想 · AI 回复", "ai", { panel: "ai" });
P("设想 · AI 润色", "ai", { panel: "ai", tab: "润色" });
P("调整键盘", "size", { panel: "size" });
P("翻译框 · 第一次用", "translate=offer", { panel: "translate=offer" });
P("翻译框 · 还没输入", "translate", { panel: "translate" });
P("翻译框 · 有译文", "translate==明天下午三点开会", { panel: "translate==明天下午三点开会" });
P("翻译框 · 选语言", "translate=pick=你好", { panel: "translate=pick=你好" });
P("翻译框 · 没译出来", "translate==周六去看水杉", { panel: "translate==周六去看水杉" });
P("单手", "one", { mode: "右手" });

/* ---------- 平板 ---------- */
let tabView = null;
const drawTab = (v) => {
  tabView = v;
  const n = document.createElement("div");
  n.id = "tab";
  $("#tab").replaceWith(n);
  new Phone(n, v === "设置" ? { live: true, dual: true, route: "p/appearance" } : { live: true, wide: true, route: "chat" });
  $("#tabTabs").innerHTML = ["设置", "分离键盘"].map((x) => `<button type="button" aria-pressed="${x === v}">${x}</button>`).join("");
};
$("#tabTabs").addEventListener("click", (e) => { const v = e.target.textContent; if (e.target.matches("button") && v !== tabView) drawTab(v); });
drawTab("设置");

/* ---------- 规格 ---------- */
const DIM = [
  ["键盘 · dp", [["键盘宽", "411", "KeyboardWidth"], ["工具栏高", "52", "ToolbarHeight"], ["键区高", "241", "KeyAreaHeight"], ["底部手势区", "24", "GestureInset"], ["键高", "50", "KeyHeight"], ["行间距", "12", "RowGap"], ["键间距", "6", "KeyGap"], ["左右边距", "5", "SideInset"], ["字母键宽", "34.7", "LetterKeyWidth"], ["Shift、退格、回车", "54.53", "WideKeyWidth"], ["空格", "155.65", "SpaceWidth"], ["九键功能列", "62", "NineKeyRailWidth"], ["键帽圆角", "6", "KeyRadius"]]],
  ["界面 · dp", [["页边距", "16", "PageInset"], ["顶栏高", "56", "AppBarHeight"], ["列表行最小高", "60", "RowMinHeight"], ["首页行高", "66", "NavRowHeight"], ["行内边距", "18", "RowInset"], ["分组圆角", "22", "GroupRadius"], ["行圆角", "5", "RowRadius"], ["行间隙", "2", "RowGapList"], ["图标底", "40", "IconTileSize"], ["图标底圆角", "14", "IconTileRadius"], ["弹层圆角", "28", "SheetRadius"], ["悬浮按钮高", "54", "FabHeight"], ["开关宽", "46", "SwitchWidth"], ["开关高", "27", "SwitchHeight"]]],
  ["字号 · sp", [["页面标题", "30", "TitleLarge"], ["顶栏标题", "18", "TitleSmall"], ["行标题", "15.5", "RowTitle"], ["说明", "13", "Supporting"], ["分组名", "13", "GroupLabel"], ["字母键", "22", "KeyLabel"], ["角标", "10.5", "KeyHint"], ["候选", "19", "Candidate"], ["预编辑", "13", "Preedit"]]],
  ["动效 · ms", [["页面进入", "320", "PageEnter"], ["页面退出", "160", "PageExit"], ["弹层升起", "340", "SheetIn"], ["弹层收起", "180", "SheetOut"], ["面板切换", "200", "PanelSwitch"], ["开关", "280", "SwitchMove"], ["长按", "420", "LongPress"], ["退格连删间隔", "70", "BackspaceRepeat"]]],
];
let tokSkin = null;
function tokens() {
  const id = tokSkin || (S["ui.skin"] === "season" ? season() : S["ui.skin"]);
  const L = scheme(seedOf(id), false), D = scheme(seedOf(id), true);
  $("#tokenBox").innerHTML = `<div class="tk-skins">${SKINS.slice(1).map((s) => `<button type="button" data-tk="${s.id}" aria-pressed="${s.id === id}"><i style="background:${scheme(s.seed, false).primary}"></i>${s.name}</button>`).join("")}</div>
  <div class="tk">${ROLE_GROUPS.map(([g, ks]) => `<div class="tk-g"><h3>${g}</h3><table>${ks.map((k) => `<tr><td>${camel(k)}</td><td><i style="background:${L[k]}"></i>${L[k]}</td><td><i style="background:${D[k]}"></i>${D[k]}</td></tr>`).join("")}</table></div>`).join("")}${DIM.map(([g, rows]) => `<div class="tk-g"><h3>${g}</h3><table>${rows.map(([n, v]) => `<tr><td>${n}</td><td>${v}</td></tr>`).join("")}</table></div>`).join("")}</div>`;
}
tokens();
$("#tokenBox").addEventListener("click", (e) => { const b = e.target.closest("[data-tk]"); if (b) { tokSkin = b.dataset.tk; tokens(); } });

function cpp() {
  const keys = ROLE_GROUPS.flatMap(([, k]) => k);
  const f = (k) => k.replace(/-(\w)/g, (_, c) => c.toUpperCase());
  const one = (s, d) => `inline constexpr Scheme k${camel(s.id)}${d ? "Dark" : "Light"}{${keys.map((k) => `0xFF${scheme(s.seed, d)[k].slice(1)}`).join(", ")}};`;
  const kind = { "键盘 · dp": "keyboard", "界面 · dp": "layout", "字号 · sp": "type", "动效 · ms": "motion" };
  return `// 水杉输入法 Android 设计常量，由设计参考稿导出。颜色为 0xAARRGGBB。\n#pragma once\n#include <cstdint>\n\nnamespace msime::design {\n\nstruct Scheme {\n${keys.map((k) => `    std::uint32_t ${f(k)};`).join("\n")}\n};\n\n${SKINS.slice(1).map((s) => `// ${s.name} ${s.seed}\n${one(s, false)}\n${one(s, true)}`).join("\n")}\n\n${DIM.map(([g, rows]) => `namespace ${kind[g]} {  // ${g}\n${rows.map(([n, v, c]) => `inline constexpr float k${c} = ${v.includes(".") ? v : `${v}.0`}f;  // ${n}`).join("\n")}\n}`).join("\n\n")}\n\n}  // namespace msime::design\n`;
}
window.__cpp = cpp;
$("#copyCpp").addEventListener("click", async (e) => {
  const b = e.currentTarget;
  let ok = true;
  try { await navigator.clipboard.writeText(cpp()); } catch {
    const t = document.createElement("textarea");
    t.value = cpp();
    document.body.append(t);
    t.select();
    ok = document.execCommand("copy");
    t.remove();
  }
  b.textContent = ok ? "已复制" : "复制失败";
  setTimeout(() => (b.textContent = "复制 C++ 常量"), 1500);
});

/* 开发服务器下链接指向源码入口 */
if (!location.pathname.endsWith("all-design-reference.html") && location.protocol !== "file:") $("#kbSpec").href = "./keyboard/index.html";

/* ---------- 跟随站点明暗与季节 ---------- */
let seen = "";
new MutationObserver(() => {
  const now = `${document.documentElement.dataset.theme}${season()}`;
  if (now === seen) return;
  seen = now;
  set("ui.skin", S["ui.skin"]); // 触发重绘
  tokens();
}).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-season"] });
subscribe((k) => { if (k === "ui.skin" || k === "*") tokens(); if (/^kb\./.test(k) || k === "*") requestAnimationFrame(resize); });
addEventListener("resize", () => { fitMain(); resize(); });
fitMain();
resize();
