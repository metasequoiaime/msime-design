/*
 * 可下载的模型：清单、状态与三种视图。清单与 Windows C++ 版一致
 *（collocation_model.cpp、native_page_input.cpp、local_asr_catalog.h）。
 * 状态：none 未下载 / load 下载中 / check 校验中 / ready 就绪 / update 有新版本 / error 失败
 */
import { icon } from "./icons.js";
import { S, set } from "./state.js";

export const MODELS = {
  "g-wx": { kind: "gram", name: "万象 LTS", size: 390, license: "CC BY 4.0", tag: "万象", pick: true, about: "收录搭配最多，整句最准。" },
  "g-bgw": { kind: "gram", name: "八股文 · 词级", size: 197, license: "LGPL", tag: "八股", about: "体积与效果折中。" },
  "g-bgwc": { kind: "gram", name: "八股文 · 词级紧凑", size: 39, license: "LGPL", tag: "八股", about: "体积小，适合存储紧张的手机。" },
  "g-moqi": { kind: "gram", name: "白霜", size: 7, license: "GPL-3.0", tag: "墨奇", note: "实验", about: "体积最小，实验性收录。" },
  lm: { kind: "sent", name: "Trigram", size: 35, license: "LGPL-2.1", tag: "Trigram", key: "ai.tri", about: "用三元语言模型生成整句，也用来给神经网络的备选句打分。" },
  nn: { kind: "sent", name: "神经网络 · 效果优先", size: 26, license: "Apache-2.0", tag: "神经D", key: "ai.nn", about: "结合已上屏的前文，从备选句里挑最合适的一句。" },
  "a-stream": { kind: "asr", name: "中英流式", size: 134, license: "Apache-2.0", ram: "0.5 GB", src: "X-ASR", pick: true, about: "边说边出字，中英夹杂识别好，占用内存最少。" },
  "a-off": { kind: "asr", name: "中英整句", size: 137, license: "Apache-2.0", ram: "0.6 GB", src: "X-ASR", about: "说完一句出一句，比流式更准。" },
  "a-sense": { kind: "asr", name: "快速整句", size: 163, license: "FunASR 1.1", ram: "0.9 GB", src: "SenseVoice", about: "速度最快，支持中、英、日、韩、粤语。" },
  "a-nano": { kind: "asr", name: "高精度", size: 842, license: "Apache-2.0", ram: "1.5 GB", src: "Fun-ASR-Nano", about: "专有名词与中英夹杂最准，速度较慢，适合大内存手机。" },
};
const KEY = { gram: "ai.gram", asr: "vo.local" };
const KINDS = [["gram", "语法模型"], ["sent", "整句模型"], ["asr", "离线语音"]];
const st = Object.fromEntries(Object.keys(MODELS).map((id) => [id, { s: "none", mb: 0 }]));
for (const id of ["g-wx", "lm", "a-stream"]) st[id] = { s: "ready", mb: MODELS[id].size };
st["a-stream"].s = "update";
const has = (id) => ["ready", "update"].includes(st[id].s) || st[id].old;
export const gramName = () => MODELS[S["ai.gram"]]?.name || "不使用";
const size = (n) => (n >= 1000 ? `${(n / 1024).toFixed(1)} GB` : `${n} MB`);

/* ---------- 文字与控件 ---------- */
const state = (id, long) => {
  const m = MODELS[id], x = st[id];
  const base = [m.note, size(m.size), m.src].filter(Boolean).join(" · ");
  return { none: base, load: `${Math.round(x.mb)} / ${m.size} MB`, check: "正在校验", ready: long ? base : m.key ? "" : base, update: "有新版本", error: "下载中断，点按重试" }[x.s];
};
const R = 17, C = 2 * Math.PI * R;
const ring = (p, spin) => `<svg class="rg${spin ? " spin" : ""}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="${R}"/><circle class="v" cx="20" cy="20" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - p)}"/></svg>`;
const op = (id, o, label, html, cls = "") => `<button type="button" class="mc ${cls}" data-do="models" data-id="${id}" data-op="${o}" aria-label="${label}${MODELS[id].name}">${html}</button>`;
function control(id) {
  const m = MODELS[id], x = st[id];
  if (x.s === "load") return op(id, "stop", "取消下载", ring(x.mb / m.size) + icon("close"), "on");
  if (x.s === "check") return `<span class="mc on">${ring(0.3, true)}</span>`;
  if (x.s === "error") return op(id, "get", "重试下载", icon("refresh"), "bad");
  if (x.s === "none") return op(id, "get", "下载", icon("download"));
  return x.s === "update" ? op(id, "get", "更新", icon("sync")) : "";
}
const body = (id, extra = "") => `<button type="button" class="mdl-b" data-sheet="model" data-arg="${id}">${extra}<span class="row-x"><span class="row-t">${MODELS[id].name}${MODELS[id].pick ? '<em class="tagl">推荐</em>' : ""}</span><span class="row-d" data-md>${state(id, true)}</span></span></button>`;

const VIEW = {
  /** 整句开关：没有模型时是下载按钮，下好后变成开关 */
  engine: (id) => (has(id) && st[id].s !== "load" && st[id].s !== "check"
    ? `<button type="button" class="row" role="switch" aria-checked="${!!S[MODELS[id].key]}" data-toggle="${MODELS[id].key}"><span class="row-x"><span class="row-t">${MODELS[id].name}</span></span><span class="sw"><i>${icon("check")}</i></span></button>`
    : `<div class="row mdl">${body(id)}${control(id)}</div>`),
  /** 列表行：能单选的在左侧放圆点 */
  row: (id) => {
    const k = KEY[MODELS[id].kind];
    const lead = !k ? `<span class="mk${has(id) ? " ok" : ""}">${has(id) ? icon("check_circle_fill") : icon("deployed_code")}</span>`
      : has(id) ? `<button type="button" class="rd" role="radio" aria-checked="${S[k] === id}" data-set="${k}" data-value="${id}" aria-label="使用${MODELS[id].name}"></button>` : '<span class="rd nil"></span>';
    return `<div class="row mdl">${lead}${body(id)}${control(id)}</div>`;
  },
  sheet: (id) => {
    const m = MODELS[id], x = st[id], k = KEY[m.kind];
    const b = (o, t, i, cls) => `<button type="button" class="btn ${cls}" data-do="models" data-id="${id}" data-op="${o}">${i ? icon(i) : ""}${t}</button>`;
    const act = x.s === "load" || x.s === "check"
      ? `<div class="mbar${x.s === "check" ? " chk" : ""}"><i style="width:${(x.mb / m.size) * 100}%"></i></div><div class="mbar-t"><span data-md>${state(id)}</span><span data-mp>${x.s === "check" ? "" : `${Math.round((x.mb / m.size) * 100)}%`}</span></div>${x.s === "load" ? b("stop", "取消", "", "tonal wide2") : ""}`
      : !has(id) || x.s === "error" ? `${x.s === "error" ? `<p class="merr">${icon("error")}下载中断，请检查网络</p>` : ""}${b("get", x.s === "error" ? "重试" : `下载 ${size(m.size)}`, "download", "wide2")}<div class="mtwo">${b("web", "浏览器下载", "open_in_new", "tonal")}${b("file", "导入文件", "file_open", "tonal")}</div>`
        : `${x.s === "update" ? b("get", `更新 ${size(m.size)}`, "sync", "wide2") : ""}${k ? (S[k] === id ? `<p class="mok">${icon("check_circle_fill")}使用中</p>` : b("use", "使用这个模型", "", x.s === "update" ? "tonal wide2" : "wide2")) : `<p class="mok">${icon("check_circle_fill")}已下载</p>`}${b("del", "删除模型", "", "text danger wide2")}`;
    return `<h2>${m.name}</h2><p class="msh-d">${m.about}</p><dl class="mfact"><div><dt>大小</dt><dd>${size(m.size)}</dd></div><div><dt>${m.ram ? "运行内存" : "来源标签"}</dt><dd>${m.ram || m.tag}</dd></div><div><dt>许可</dt><dd>${m.license}</dd></div></dl>${act}`;
  },
};
const wrap = (v, id) => `<div data-mv="${v}" data-mid="${id}"${v === "sheet" ? ' class="msh"' : ""}>${VIEW[v](id)}</div>`;
const list = (kind) => Object.keys(MODELS).filter((id) => MODELS[id].kind === kind).map((id) => wrap("row", id)).join("");

/* ---------- 供页面使用 ---------- */
export const engines = () => {
  const sw = (k, t) => `<button type="button" class="row" role="switch" aria-checked="${!!S[k]}" data-toggle="${k}"><span class="row-x"><span class="row-t">${t}</span></span><span class="sw"><i>${icon("check")}</i></span></button>`;
  return `${wrap("engine", "lm")}${sw("ai.uni", "Unigram")}${wrap("engine", "nn")}${sw("ai.nnFast", "神经网络 · 速度优先")}`;
};
export const gramList = () => `<div class="row mdl"><button type="button" class="rd" role="radio" aria-checked="${S["ai.gram"] === "none"}" data-set="ai.gram" data-value="none" aria-label="不使用语法模型"></button><button type="button" class="mdl-b" data-set="ai.gram" data-value="none"><span class="row-t">不使用</span></button></div>${list("gram")}`;
export const sentList = () => list("sent");
export const asrList = () => list("asr");
/** id 可写成「模型@状态」，画廊用来展示某个固定状态 */
export function modelSheet(arg) {
  const [id, s] = arg.split("@");
  if (!s) return wrap("sheet", id);
  const keep = st[id];
  st[id] = { s, mb: s === "load" ? MODELS[id].size * 0.42 : s === "none" ? 0 : MODELS[id].size };
  const html = `<div class="msh">${VIEW.sheet(id)}</div>`;
  st[id] = keep;
  return html;
}
export const usedMB = () => Object.keys(MODELS).filter(has).reduce((a, id) => a + MODELS[id].size, 0);
export function storage() {
  const used = KINDS.map(([k, n]) => [n, Object.keys(MODELS).filter((id) => MODELS[id].kind === k && has(id)).reduce((a, id) => a + MODELS[id].size, 0)]);
  const sum = used.reduce((a, [, v]) => a + v, 0);
  return `<div class="stg"><div class="stg-n"><span class="tile">${icon("hard_drive")}</span><span class="row-x"><b>${size(sum)}</b><small>已用 · 可用 64.2 GB</small></span></div><div class="stg-b">${used.map(([, v], i) => (v ? `<i class="s${i}" style="flex-grow:${v}"></i>` : "")).join("")}</div><div class="stg-l">${used.map(([n, v], i) => `<span><i class="s${i}"></i>${n}<b>${v ? size(v) : "无"}</b></span>`).join("")}</div></div>`;
}

/* ---------- 下载过程（示意） ---------- */
const each = (sel, fn) => document.querySelectorAll(sel).forEach(fn);
function draw(id) {
  each(`[data-mid="${id}"]`, (n) => {
    const had = n.contains(document.activeElement) && document.activeElement;
    n.innerHTML = VIEW[n.dataset.mv](id);
    if (had) (n.querySelector(had.dataset.op ? "[data-op]" : ".mdl-b,.row") || n.closest("[role=dialog]"))?.focus?.({ preventScroll: true });
  });
  each(".cus-storage", (n) => (n.innerHTML = storage()));
}
function tick(id) {
  const p = st[id].mb / MODELS[id].size;
  each(`[data-mid="${id}"]`, (n) => {
    const c = n.querySelector(".rg .v"), d = n.querySelector("[data-md]"), b = n.querySelector(".mbar i"), t = n.querySelector("[data-mp]");
    if (c) c.setAttribute("stroke-dashoffset", C * (1 - p));
    if (d) d.textContent = state(id, true);
    if (b) b.style.width = `${p * 100}%`;
    if (t) t.textContent = `${Math.round(p * 100)}%`;
  });
}
function finish(id, ph, msg) {
  const m = MODELS[id], first = !st[id].old;
  st[id] = { s: "check", mb: m.size, old: st[id].old };
  draw(id);
  st[id].t = setTimeout(() => {
    st[id] = { s: "ready", mb: m.size };
    // 首次下好就直接用上
    const k = KEY[m.kind];
    if (first && m.key) set(m.key, true);
    if (first && k && !(MODELS[S[k]] && has(S[k]))) set(k, id);
    draw(id);
    ph.snack(`${m.name}${msg}`);
  }, 900);
}
export function act(t, ph) {
  const { id, op: o } = t.dataset;
  const m = MODELS[id], x = st[id];
  if (o === "get") {
    st[id] = { s: "load", mb: 0, old: has(id) };
    st[id].t = setInterval(() => {
      st[id].mb = Math.min(m.size, st[id].mb + Math.max(m.size / 70, 0.6));
      if (st[id].mb >= m.size) { clearInterval(st[id].t); finish(id, ph, st[id].old ? "已更新" : "已就绪"); } else tick(id);
    }, 80);
  } else if (o === "stop") {
    clearInterval(x.t);
    st[id] = x.old ? { s: "update", mb: m.size } : { s: "none", mb: 0 };
  } else if (o === "web") return ph.snack("已在浏览器打开下载页");
  else if (o === "file") return finish(id, ph, "已导入");
  else if (o === "use") { set(KEY[m.kind], id); ph.close(); return ph.snack(`正在使用${m.name}`); }
  else if (o === "del") {
    return ph.confirm(["删除模型？", `将释放 ${size(m.size)}，之后可以重新下载。`, "删除", "模型已删除"], () => {
      st[id] = { s: "none", mb: 0 };
      if (m.key) set(m.key, false);
      if (S[KEY[m.kind]] === id) set(KEY[m.kind], "none");
      draw(id);
    });
  }
  draw(id);
}
export { VIEW };
