/* 设置页里的专用卡片、预览与弹层 */
import { icon } from "./icons.js";
import { S, set, LAYOUTS, esc, helpers } from "./state.js";
import { SKINS } from "./theme.js";
import { TOOLS } from "./pages.js";
import { frond, logo, ICON_NAMES } from "./art.js";
import { glyph, skinMini } from "./panels.js";
import { renderKeys } from "./layouts.js";
import * as M from "./models.js";
import * as Y from "./sync.js";

const line = (lead, t, d, end = "", attr = "") => `<${attr ? "button type=\"button\"" : "div"} class="row" ${attr}>${lead}<span class="row-x"><span class="row-t">${t}</span>${d ? `<span class="row-d">${d}</span>` : ""}</span>${end}</${attr ? "button" : "div"}>`;
const tile = (i) => `<span class="tile">${icon(i)}</span>`;
const ago = (v) => v.toLocaleString("en-US");

/** 笔迹颜色 */
export const INK = { skin: ["跟随皮肤", "var(--kb-text)"], black: ["黑色", "#000000"], white: ["白色", "#FFFFFF"], blue: ["蓝色", "#2F6BFF"] };

/* ---------- 顶部预览 ---------- */
export const HEROES = {
  candpreview: () => {
    const v = S["cand.dir"] === "纵向";
    const all = [["水杉", "dawn redwood"], ["水", "water"], ["睡", "sleep"], ["谁", "who"], ["税", "tax"], ["随", "follow"], ["岁", "age"], ["碎", "broken"], ["虽", "although"]].slice(0, S["cand.n"]);
    const bot = S["cand.badge"] === "小鲸鱼" ? `<svg class="mi" viewBox="0 0 24 24"><path d="M3 11.500c0 4.700 3.600 8 8.500 8 4.600 0 8-2.700 8-6.700 0-1.800 1.400-2.300 2.300-4-1.700.5-2.700.1-3.300-.7-.7-.9-.8-1.900-.7-3-1.500.8-2.200 2-2 3.500-1.200-1-3-1.600-5-1.600-4.600 0-7.800 1.700-7.800 4.500Zm5 1.700a1.100 1.100 0 1 1 0-2.200 1.100 1.100 0 0 1 0 2.200Z"/></svg>` : icon("smart_toy");
    return `<div class="cp${v ? " v" : ""}" style="font-size:${S["cand.size"]}px;font-family:'${S["cand.font"]}',var(--font)">${S["cand.pre"] !== "不显示" ? `<span class="cp-p" style="font-size:${S["cand.preSize"]}px">shui'shan</span>` : ""}<div class="cp-l">${all.map(([w, t], i) => `<span class="${i ? "" : "hot"}">${w}${S["tr.on"] ? `<small>${t}</small>` : ""}${i === all.length - 1 ? bot : ""}</span>`).join("")}</div></div>`;
  },
  kbpreview: () => `<div class="kbp" inert><div class="kb still">${renderKeys(S["kb.layout"], {})}</div></div>`,
  hwpreview: () => `<svg class="hwp" viewBox="0 0 320 130" aria-hidden="true" style="color:${INK[S["hw.color"]][1]}"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${S["hw.width"]}"><path d="M56 48c20-2 40-6 62-8M88 18c2 30 0 60 1 92M86 46c-8 22-22 38-38 50M92 50c8 12 18 20 32 28M166 22c-10 12-22 20-36 28M172 48c-12 16-26 26-44 34M180 74c-16 20-34 32-60 38"/><path d="M214 70c12-34 22-44 24-28s-8 40 4 34 14-34 22-32-2 26 8 26 14-10 20-18" opacity=".35"/></g></svg>`,
};

/* ---------- 统计 ---------- */
const DAYS = [["12-12", 5208], ["12-13", 2960], ["12-14", 3841], ["12-15", 4875], ["12-16", 6410], ["12-17", 7122], ["12-18", 6614]];
const HOURS = [120, 0, 0, 0, 0, 0, 0, 80, 310, 620, 760, 540, 210, 260, 580, 690, 720, 510, 180, 240, 330, 280, 134, 50];
const KIND = [["中文", 574458, 76], ["英文", 103950, 14], ["标点", 71064, 9], ["数字", 8644, 1], ["其他", 1853, 0.2]];
const heat = Array.from({ length: 18 * 7 }, (_, i) => { const v = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1; return i > 122 ? -1 : v < 0.12 ? 0 : Math.round(v * (i % 7 > 4 ? 4200 : 7800)); });
let range = "今日";
let seln = 6;
function stats() {
  const t = range === "今日";
  const max = 8000;
  const kpi = t ? [["1 小时 41 分", "活跃时间"], ["59", "字/分"], ["79%", "首词命中"]] : [["196 天", "使用天数"], ["62", "平均字/分"], ["86%", "首词命中"]];
  const hm = Math.max(...HOURS);
  return `<div class="card st-top"><div class="seg">${["今日", "累计"].map((x) => `<button type="button" role="radio" aria-checked="${x === range}" data-do="stats" data-value="${x}"><span>${x}</span></button>`).join("")}</div><p class="st-n">${t ? "6,614" : "759,969"}<small>字</small></p><p class="st-d">${t ? "比昨天少 508 字" : "日均 3,877 字 · 最长连续 21 天"}</p><div class="kpi">${kpi.map(([a, b]) => `<span><b>${a}</b>${b}</span>`).join("")}</div></div>
  <div class="card"><h3>近 7 日<output>${DAYS[seln][0].replace("-", " 月 ")} 日 · ${ago(DAYS[seln][1])} 字</output></h3><div class="bars" style="--max:${max}">${[8000, 4000].map((g) => `<i class="gl" style="bottom:calc(20px + ${g / max} * 104px)"><s>${g / 1000}k</s></i>`).join("")}${DAYS.map(([d, v], i) => `<button type="button" data-do="stats" data-day="${i}" class="${i === seln ? "on" : ""}" aria-label="${d}，${ago(v)} 字"><i style="height:${(v / max) * 104}px"></i><span>${+d.slice(3)}</span></button>`).join("")}</div></div>
  <div class="card"><h3>时段</h3><div class="hours">${HOURS.map((v, i) => `<i style="height:${Math.max(2, (v / hm) * 52)}px" title="${i}:00 · ${v} 字"></i>`).join("")}</div><div class="hx"><span>0</span><span>6</span><span>12</span><span>18</span><span>24 时</span></div></div>
  <div class="card"><h3>活跃日历<output>近 18 周</output></h3><div class="heat">${heat.map((v) => (v < 0 ? "<i class=\"nil\"></i>" : `<i class="l${v === 0 ? 0 : v < 2000 ? 1 : v < 4000 ? 2 : v < 6000 ? 3 : 4}" title="${ago(v)} 字"></i>`)).join("")}</div><div class="hx"><span>少</span><span class="lg"><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i></span><span>多</span></div></div>
  <div class="card"><h3>字符构成<output>累计</output></h3><div class="hb">${KIND.map(([n, v, p]) => `<span>${n}</span><i><b style="width:${(v / KIND[0][1]) * 100}%"></b></i><span class="num">${ago(v)}</span>`).join("")}</div></div>
  <div class="card"><h3>按日明细</h3><table><thead><tr><th>日期</th><th>字数</th><th>字/分</th></tr></thead><tbody>${[...DAYS].reverse().map(([d, v], i) => `<tr><td>${d}</td><td>${ago(v)}</td><td>${[59, 64, 61, 58, 63, 55, 60][i]}</td></tr>`).join("")}</tbody></table></div>`;
}

const WORDS = [["水杉", "shui shan", 128], ["水杉输入法", "shui shan shu ru fa", 64], ["双拼", "shuang pin", 52], ["辅助码", "fu zhu ma", 37], ["候选栏", "hou xuan lan", 21], ["中山植物园", "zhong shan zhi wu yuan", 12], ["新庄", "xin zhuang", 9], ["羽状复叶", "yu zhuang fu ye", 4]];
const wordRows = (q = "") => WORDS.filter(([w, p]) => !q || w.includes(q) || p.replaceAll(" ", "").startsWith(q) || p.includes(q)).map(([w, p, n]) => line("", w, p, `<span class="row-v">${n}</span>`)).join("") || `<p class="nores">没有这个词，可以新增。</p>`;
const QUICK = [["K", "快捷短语", "Kdz → 江苏省南京市…"], ["T", "日期时间", "T → 2026 年 12 月 18 日"], ["V", "数字与计算", "V123 → 壹佰贰拾叁"], ["U", "部件拆字", "Umushan → 杉"], ["E", "表情", "Eshu → 🌲"], ["M", "颜文字", "Mhaixiu → (*/ω＼*)"], ["S", "符号", "Sjt → → ← ↑ ↓"], ["J", "超级简拼", "Jnh → 你好"], ["Y", "临时英文", "Yhello → hello"], ["R", "中日临时切换", "Rsushi → 寿司"]];
const CHANNELS = [
  ["GH", "GitHub Issues", "适合提交可复现的问题、功能建议和开发讨论。", "github.com/metasequoiaime/MSIME-Windows/issues", "查看 Issues"],
  ["QQ", "QQ 交流群", "适合中文用户进行日常交流、测试反馈和使用讨论。", "群号：829919142", "复制群号", "829919142"],
  ["TG", "Telegram 群组", "面向国际用户和开发者的即时讨论频道。", "t.me/msimegroup", "打开群组"],
];

export const CUSTOM = {
  schemes: {
    live: ["input.", "kb.layout"],
    html: () => {
      const list = [["全拼", "nihao"], ["双拼", "nihc"], ["五笔", "wqvb"], ["注音", "ㄋㄧˇ"], ["笔画", "丿丨丿"], ["手写", "直接写"]];
      const sub = { 全拼: LAYOUTS.filter((l) => l.scheme === "全拼"), 双拼: LAYOUTS.filter((l) => l.scheme === "双拼") }[S["input.scheme"]];
      return `<div class="pad16"><span class="row-t">输入方案</span><div class="sch">${list.map(([n, e]) => `<button type="button" role="radio" aria-checked="${S["input.scheme"] === n}" data-set="input.scheme" data-value="${n}"><b>${n}</b><small>${e}</small></button>`).join("")}</div>${sub ? `<div class="chips">${sub.map((l) => `<button type="button" class="chip" aria-pressed="${S["kb.layout"] === l.id}" data-set="kb.layout" data-value="${l.id}">${icon("check")}${l.name.replace("全拼 ", "").replace("双拼", "")}</button>`).join("")}</div>` : ""}</div>`;
    },
  },
  models: { act: M.act },
  engines: { html: M.engines },
  storage: { html: M.storage },
  grams: { html: M.gramList },
  sents: { html: M.sentList },
  asrs: { html: M.asrList },
  dictsearch: { html: () => `<label class="find-b">${icon("search")}<input type="text" placeholder="查询词条或拼音" aria-label="查询词条" data-filter="dictsearch"></label><div class="find-o"></div>`, filter: (i) => { i.closest(".cus").querySelector(".find-o").innerHTML = i.value.trim() ? wordRows(i.value.trim()) : ""; } },
  dicts: { html: () => [["language_pinyin", "全拼词库", "412,806 条"], ["language_chinese_wubi", "五笔词库", "86,934 条"], ["match_case", "英文词库", "52,310 条"], ["short_text", "字母词库", "1,268 条"], ["language_japanese_kana", "日语词库", "198,442 条"], ["person", "用户词库", "2,174 条"]].map(([i, n, c]) => line(tile(i), n, c, icon("chevron_right", "end"), `data-sheet="entries" data-arg="${n}"`)).join("") },
  skins: { live: ["ui."], html: () => `<div class="skins">${SKINS.map((s) => `<button type="button" class="skc" aria-pressed="${S["ui.skin"] === s.id}" data-set="ui.skin" data-value="${s.id}">${skinMini(s.id)}<span>${s.name}</span></button>`).join("")}</div>` },
  appicons: { live: ["ui.icon"], html: () => `<div class="aic">${Object.entries(ICON_NAMES).map(([k, n]) => `<button type="button" aria-pressed="${S["ui.icon"] === k}" data-set="ui.icon" data-value="${k}">${logo(k)}<span>${n}</span></button>`).join("")}</div>` },
  toolbar: {
    live: ["tb.items", "tb.icon", "tb.show"],
    html: () => {
      const on = S["tb.items"];
      return `<div class="tb-pv${S["tb.show"] ? "" : " dim"}" style="--ti:${S["tb.icon"]}px"><span class="ti bk">${icon("chevron_left")}</span>${on.map((k) => `<span class="ti">${icon(TOOLS[k][0])}</span>`).join("")}<i class="sep"></i><span class="ti">${icon("more_horiz")}</span><span class="ti">${icon("mic_fill")}</span></div>
      <div class="tb-l">${on.map((k) => `<div class="row" data-item="${k}"><button type="button" class="ib drag" aria-label="拖动排序，方向键移动">${icon("drag_indicator")}</button><span class="tb-ic">${icon(TOOLS[k][0])}</span><span class="row-x"><span class="row-t">${TOOLS[k][1]}</span></span><button type="button" class="ib" data-do="toolbar" data-rm="${k}" aria-label="移除${TOOLS[k][1]}">${icon("close")}</button></div>`).join("")}</div>
      <div class="tb-a">${Object.keys(TOOLS).filter((k) => !on.includes(k)).map((k) => `<button type="button" class="chip" data-do="toolbar" data-put="${k}">${icon("add", "show")}${TOOLS[k][1]}</button>`).join("")}</div>`;
    },
    act: (t, ph) => { const on = S["tb.items"]; if (t.dataset.rm) set("tb.items", on.filter((x) => x !== t.dataset.rm)); else if (on.length >= 6) ph.snack("最多放置 6 个工具"); else set("tb.items", [...on, t.dataset.put]); },
    drag: (root) => {
      root.addEventListener("pointerdown", (e) => {
        const h = e.target.closest(".drag");
        if (!h) return;
        e.preventDefault();
        const rowEl = h.closest(".row"), list = rowEl.parentElement, z = rowEl.getBoundingClientRect().height / rowEl.offsetHeight, H = rowEl.offsetHeight + 2;
        const rows = [...list.children], from = rows.indexOf(rowEl), y = e.clientY;
        let to = from;
        rowEl.classList.add("lift");
        const mv = (m) => { const d = (m.clientY - y) / z; to = Math.max(0, Math.min(rows.length - 1, from + Math.round(d / H))); rowEl.style.transform = `translateY(${d}px)`; rows.forEach((r, i) => { if (r !== rowEl) r.style.transform = `translateY(${i > from && i <= to ? -H : i < from && i >= to ? H : 0}px)`; }); };
        const up = () => { document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); const a = [...S["tb.items"]]; a.splice(to, 0, a.splice(from, 1)[0]); set("tb.items", a); };
        document.addEventListener("pointermove", mv);
        document.addEventListener("pointerup", up);
        document.addEventListener("pointercancel", up);
      });
      root.addEventListener("keydown", (e) => { const h = e.target.closest?.(".drag"); const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!h || !d) return; e.preventDefault(); const k = h.closest("[data-item]").dataset.item; const a = [...S["tb.items"]]; const i = a.indexOf(k), j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; set("tb.items", a); root.querySelector(`[data-item="${k}"] .drag`).focus(); });
    },
  },
  layouts: { live: ["kb.layout", "input."], html: () => ["中文", "日文", "英文"].map((g) => `<div class="lyg"><h3>${g}</h3><div class="lys">${LAYOUTS.filter((l) => l.group === g).map((l) => `<button type="button" class="ly" aria-pressed="${S["kb.layout"] === l.id}" data-set="kb.layout" data-value="${l.id}">${glyph(l.id)}<span>${l.name}</span></button>`).join("")}</div></div>`).join("") },
  inkcolors: { live: ["hw.color"], html: () => `<div class="row"><span class="row-x"><span class="row-t">颜色</span><span class="row-d">${INK[S["hw.color"]][0]}</span></span><span class="dots">${Object.entries(INK).map(([k, [n, v]]) => `<button type="button" role="radio" aria-checked="${S["hw.color"] === k}" data-set="hw.color" data-value="${k}" aria-label="${n}" style="--c:${v}"></button>`).join("")}</span></div>` },
  quick: { live: ["q."], html: () => QUICK.map(([k, n, e]) => `<button type="button" class="row" role="switch" aria-checked="${S[`q.${k}`] !== false}" data-do="quick" data-id="${k}"><kbd class="qk">${k}</kbd><span class="row-x"><span class="row-t">${n}</span><span class="row-d">${e}</span></span><span class="sw"><i>${icon("check")}</i></span></button>`).join(""), act: (t) => set(`q.${t.dataset.id}`, S[`q.${t.dataset.id}`] === false) },
  stats: { html: stats, act: (t, ph) => { if (t.dataset.value) range = t.dataset.value; if (t.dataset.day) seln = +t.dataset.day; ph.scr.querySelector(".cus-stats").innerHTML = stats(); } },
  upload: Y.upload,
  cloud: Y.cloud,
  target: Y.target,
  probe: Y.probe,
  guide: { html: () => `<div class="gd">${[["swipe", "滑动空格", "移动光标", ""], ["swipe_up", "上滑按键", "输入角标符号", ""], ["mic", "长按空格", "语音输入", "voice"], ["language", "长按地球", "切换布局", "layout"]].map(([i, a, b, c]) => `<button type="button" data-chat="${c}">${icon(i)}<b>${a}</b><small>${b}</small></button>`).join("")}</div>` },
  about: { live: ["ui.icon"], html: () => `<div class="ab">${frond({ cls: "ab-art", n: 17 })}${logo(S["ui.icon"])}<b>水杉输入法</b><small>版本 2.0.0</small></div>` },
  feedback: {
    // 与 Windows C++ 版 native_page_feedback.cpp 的内容一致
    html: () => `<div class="fb-c"><small>反馈与交流</small><h3>告诉我们你的想法</h3><p>遇到问题或有功能建议时，可以通过以下渠道提交和交流。</p></div>${CHANNELS.map(([k, t, d, l, a, copy]) => `<div class="fb-c ch"><span class="tile">${k}</span><span class="row-x"><span class="row-t">${t}</span><span class="row-d">${d}</span><code>${l}</code></span><button type="button" class="btn sm tonal" data-do="feedback"${copy ? ` data-copy="${copy}"` : ""}>${a}</button></div>`).join("")}<div class="fb-c"><b>提交问题时建议附上</b><p>系统版本、输入方案、复现步骤、相关截图，以及 Debug 输出中的关键日志。</p></div>`,
    act: (t, ph) => {
      if (!t.dataset.copy) return ph.snack("已在浏览器打开");
      navigator.clipboard?.writeText(t.dataset.copy).catch(() => {});
      t.textContent = "已复制";
      setTimeout(() => (t.textContent = "复制群号"), 1600);
    },
  },
};

/* ---------- 弹层内容 ---------- */
const form = (t, fields, btn) => `<h2 class="sheet-t">${t}</h2><div class="fm">${fields}</div><div class="sh-b">${btn}</div>`;
export const SHEETS = {
  newword: () => form("新增词条", `<label class="field"><input type="text" placeholder="词" aria-label="词" id="nw"></label><label class="field"><input type="text" placeholder="拼音，空格分隔" aria-label="拼音"></label>`, `<button type="button" class="btn text" data-close>取消</button><button type="button" class="btn" data-snack="已加入用户词库" data-close>添加</button>`),
  model: M.modelSheet,
  keys: (r) => `<h2 class="sheet-t">${r.title}</h2><div class="kcap"><span class="kbds">${r.keys.map((k) => `<kbd>${k}</kbd>`).join("<i>+</i>")}</span><p>按下新的组合键</p></div><div class="sh-b"><button type="button" class="btn text" data-snack="已停用" data-close>停用</button><button type="button" class="btn" data-close>完成</button></div>`,
  layouts: () => `<h2 class="sheet-t">选择布局</h2><div class="lys pad16">${LAYOUTS.map((l) => `<button type="button" class="ly" aria-pressed="${S["kb.layout"] === l.id}" data-set="kb.layout" data-value="${l.id}" data-close>${glyph(l.id)}<span>${l.name}</span></button>`).join("")}</div>`,
  entries: (n) => `<h2 class="sheet-t">${n}</h2><div class="grp in">${wordRows()}</div><div class="sh-b"><button type="button" class="btn" data-close>完成</button></div>`,
};
export { helpers };
