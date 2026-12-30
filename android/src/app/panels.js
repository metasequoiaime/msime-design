/* 工具栏各按钮对应的面板 */
import { icon } from "./icons.js";
import { S, LAYOUTS, layoutOf, esc } from "./state.js";
import { SKINS, scheme, seedOf } from "./theme.js";
import { TOOLS } from "./pages.js";
import { renderKeys } from "./layouts.js";
import { frond } from "./art.js";

export const isDark = () => (S["ui.mode"] === "深色" ? true : S["ui.mode"] === "浅色" ? false : document.documentElement.dataset.theme === "dark");
export const season = () => document.documentElement.dataset.season;

const EMOJI = {
  history: ["最近", "😊 😂 🌲 🍁 👍 ❤️ 🎉 🙏 😄 🥰 ☕️ 🌧️ 📷 🚄 ✨ 😌"],
  sentiment_satisfied: ["笑脸", "😀 😃 😄 😁 😆 😅 🤣 😂 🙂 🙃 😉 😊 😇 🥰 😍 🤩 😘 😗 😚 😋 😛 😜 🤪 🤗 🤭 🤫 🤔 😐 😑 😶 😏 😒 🙄 😬 😌 😔 😪 🤤 😴 😷 🤒 🥵 🥶 😵 🤯 🥳 😎 🤓 🧐 😕 😟 🙁 😮 😲 😳 🥺 😨 😥 😢 😭 😱 😖 😞 😓 😩 😫 🥱 😤"],
  waving_hand: ["手势", "👋 🤚 ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 👐 🤲 🤝 🙏 ✍️ 💪 👀"],
  pets: ["自然", "🌲 🌳 🌴 🌱 🌿 ☘️ 🍀 🍃 🍂 🍁 🌾 🌺 🌻 🌹 🌷 🌼 🌸 💐 🍄 🐶 🐱 🐭 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🦆 🦉 🐝 🦋 🐌 🐢 🐟 🐳 🌙 ⭐️ 🌈 ☀️ ⛅️ 🌧️ ❄️ 🌊"],
  restaurant: ["食物", "🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🍒 🍑 🥭 🍍 🥝 🍅 🥑 🥦 🌽 🥕 🍞 🥐 🧀 🍳 🥞 🍔 🍟 🍕 🌮 🍜 🍝 🍣 🍱 🥟 🍚 🍦 🍰 🎂 🍫 🍬 ☕️ 🍵 🧋 🍺 🍷"],
  directions_car: ["出行", "🚗 🚕 🚌 🚑 🚒 🚲 🛵 🚄 🚇 ✈️ 🚀 ⛵️ 🚢 🗺️ 🗻 🏕️ 🏖️ 🏞️ 🏠 🏢 🏫 ⛩️ 🌉 🎡"],
  sports_soccer: ["活动", "⚽️ 🏀 🏈 ⚾️ 🎾 🏐 🏓 🏸 🥊 ⛳️ 🎣 🎽 🛹 ⛸️ 🎿 🏆 🎮 🎲 🎨 🎬 🎤 🎧 🎹 🎸"],
  emoji_objects: ["物品", "⌚️ 📱 💻 ⌨️ 🖥️ 📷 🎥 📞 💡 🔦 📚 📖 ✏️ 🖊️ 📎 📌 ✂️ 🔑 🔒 🔨 🧭 ⏰ 🎁 🎈 🎉 💌 📦 🧪 💊 🧸"],
  favorite: ["符号", "❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 💕 💯 ✅ ❌ ❓ ❗️ ⭕️ 🚫 ♻️ ⚠️ 🔔 🎵 ➕ ➖ ✖️ ➗ 💤 💬"],
};
const EMOJI_WORD = { 笑: "😀 😄 😂 🤣 😊", 哭: "😭 😢 🥺", 树: "🌲 🌳 🌴 🎄 🌱 🌿", 叶: "🍃 🍂 🍁 🌿 ☘️", 爱: "❤️ 🥰 😍 😘 💕", 好: "👍 👌 💯 ✅", 雨: "🌧️ ☔️ 🌈", 雪: "❄️ ☃️ 🥶", 猫: "🐱 😺", 狗: "🐶 🐕", 茶: "🍵 🧋", 咖啡: "☕️", 谢: "🙏 🤝", 车: "🚗 🚄 🚌 🚲", 花: "🌸 🌹 🌺 🌻 🌷 🌼" };
const KAO = ["(๑•̀ㅂ•́)و✧", "(｡･ω･｡)", "╮(╯▽╰)╭", "(╯°□°)╯︵ ┻━┻", "ヾ(≧▽≦*)o", "(≧∇≦)ﾉ", "(´･ω･`)", "_(:з」∠)_", "(ಥ_ಥ)", "o(*￣▽￣*)ブ", "(。-ω-)zzz", "ʕ•ᴥ•ʔ", "(*/ω＼*)", "( •̀ ω •́ )✧", "(=^･ω･^=)", "¯\\_(ツ)_/¯"];
const STICK = ["收到", "好耶", "晚安", "辛苦了", "在路上", "好的呀", "哈哈哈", "加油"];
const SYMS = { 常用: "，。？！、；：…—～·（）《》「」『』【】“”‘’￥@#%&*", 数学: "＋－×÷＝≠≈≤≥＜＞±√∞∑∏∫∂∆∇∈∉∩∪⊂⊃∀∃∴∵∠⊥∥°′″", 箭头: "←↑→↓↔↕↖↗↘↙⇐⇒⇑⇓⇔↩↪⤴⤵➜", 序号: "①②③④⑤⑥⑦⑧⑨⑩ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ㈠㈡㈢㈣㈤", 单位: "℃℉㎡㎥㎝㎞㎏㎎￥$€£¥₩‰％", 希腊: "αβγδεζηθικλμνξοπρστυφχψωΓΔΘΛΞΠΣΦΨΩ", 图形: "★☆●○■□◆◇▲△▼▽◀▶♠♥♣♦♪♫✓✗" };

export const CLIPS = [
  { t: "南京林业大学 水杉大道，地铁 3 号线新庄站 1 号口出", at: "刚刚", pin: true },
  { t: "https://msime.app", at: "2 分钟前", kind: "link" },
  { t: "周六上午 9 点，新庄站集合", at: "18 分钟前" },
  { t: "829919142", at: "1 小时前", kind: "tag" },
  { t: "水杉是落叶乔木，羽状复叶对生，秋季转为红褐色。", at: "昨天" },
  { t: "验证码 402 118", at: "昨天", kind: "lock" },
];
export const PHRASE = [["dz", "江苏省南京市玄武区龙蟠路"], ["yx", "hello@example.com"], ["hy", "好的，我看一下，稍后回复你。"], ["ls", "我在路上了，大概十分钟到。"], ["xx", "谢谢，辛苦了！"]];
export const REPLIES = { 高情商: ["好呀，跟你去看水杉，天气都不重要了。", "九点没问题，辛苦你张罗。", "一直想去，被你先说出来了。"], 暖心关怀: ["好，早上冷，记得多穿点。", "没问题，路上别着急，我等你。", "周六见，今晚早点休息。"], 幽默风趣: ["冲！杉树红了不等人 🍁", "九点？那我八点半就醒。", "相机已充电，人还没醒 😂"], 委婉拒绝: ["周六有点事，下次一定约我。", "这周怕是赶不上了，多拍几张给我看。", "想去，可惜排不开，你们玩得开心。"] };

const head = (t, extra = "", bk = "abc") => `<div class="ph-h"><button type="button" class="ti bk" data-k="${bk}" aria-label="返回键盘">${icon("chevron_left")}</button><span class="ph-ht">${t}</span>${extra}</div>`;
const tabs = (list, cur, k) => `<div class="tabs" role="tablist">${list.map((t) => `<button type="button" role="tab" aria-selected="${t === cur}" data-k="${k}" data-ins="${t}">${t}</button>`).join("")}</div>`;
const tb = (i, k, label, on) => `<button type="button" class="ti${on ? " on" : ""}" data-k="${k}" aria-label="${label}">${icon(i)}</button>`;

/* 更多工具：[图标, 名称, 动作]；动作为 @键 时是开关 */
export const MORE = [
  ["mood", "表情", "emoji"], ["draw", "手写", "hand"], ["text_fields", "文本编辑", "edit"], ["wand_stars", "AI 回复", "ai"],
  ["dialpad", "数字", "num"], ["emoji_symbols", "符号", "sym"], ["height", "键盘调节", "size"], ["language", "布局", "layout"],
  ["pan_tool", "单手", "one"], ["picture_in_picture", "悬浮", "float"], ["font_download", "繁体", "@input.trad=繁体"], ["short_text", "全角", "@full"],
  ["domino_mask", "隐私模式", "@tl.incog"], ["join_inner", "模糊音", "@fuzzy.on"], ["mobile_vibrate", "振动", "@kb.haptic"], ["volume_up", "按键音", "@kb.sound"],
  ["menu_book", "词库", ">p/dict"], ["monitoring", "统计", ">p/stats"], ["bottom_navigation", "工具栏", ">p/toolbar"], ["settings", "设置", ">home"],
];
export const isOn = (a) => { const [k, v] = a.slice(1).split("="); return v ? S[k] === v : !!S[k]; };

const cap = (c) => `<span style="background:${c}"></span>`;
/** 皮肤缩略图：迷你键盘 */
export function skinMini(id, dark = isDark()) {
  const c = scheme(seedOf(id, season()), dark);
  const r = (n, cls = "") => `<i class="${cls}">${cap(c["kb-key"]).repeat(n)}</i>`;
  return `<span class="mini" style="background:${c["kb-panel"]}"><i class="mt"><span style="background:${c.primary}"></span></i>${r(7)}${r(6, "in")}<i>${cap(c["kb-fn"])}${cap(c["kb-key"]).repeat(1).replace("<span", '<span class="sp"')}${cap(c["kb-accent"])}</i></span>`;
}

export const PANELS = {
  cand: (k) => {
    const f = k.st.filter || "全部";
    const list = k.st.cands.map((c, i) => ({ ...c, i })).filter((c) => (f === "单字" ? [...c.w].length === 1 : f === "词组" ? [...c.w].length > 1 : true));
    return `<div class="cg"><div class="cg-l">${list.map((c) => `<button type="button" class="cd" data-k="cand" data-ins="${c.i}">${esc(c.w)}</button>`).join("")}</div><div class="cg-r">${["全部", "词组", "单字"].map((x) => `<button type="button" class="cf${x === f ? " on" : ""}" data-k="filter" data-ins="${x}">${x}</button>`).join("")}<button type="button" class="cf" data-k="back" aria-label="退格">${icon("backspace")}</button></div></div>`;
  },
  emoji: (k) => {
    const t = k.st.tab || "表情";
    const cat = k.st.cat || "history";
    const body = t === "颜文字" ? `<div class="kao">${KAO.map((x) => `<button type="button" data-k="ins" data-ins="${esc(x)}">${esc(x)}</button>`).join("")}</div>`
      : t === "贴纸" ? `<div class="stk-g">${STICK.map((x, i) => `<button type="button" class="stk s${i % 4}" data-k="sticker" data-ins="${x}">${frond({ n: 9 })}<b>${x}</b></button>`).join("")}</div>`
        : `<div class="em-g">${(k.st.find ? Object.entries(EMOJI_WORD).filter(([w]) => w.includes(k.st.find) || k.st.find.includes(w)).map(([, v]) => v).join(" ") || "" : EMOJI[cat][1]).split(" ").filter(Boolean).map((e) => `<button type="button" data-k="ins" data-ins="${e}">${e}</button>`).join("")}</div>`;
    return `${head("", tabs(["表情", "颜文字", "贴纸"], t, "tab") + tb("backspace", "back", "退格"))}<div class="pb">${t === "表情" ? `<label class="em-s">${icon("search")}<input type="text" placeholder="搜索表情" aria-label="搜索表情" value="${esc(k.st.find || "")}" data-emoji></label>` : ""}${body}</div>${t === "表情" ? `<div class="cats">${Object.keys(EMOJI).map((c) => `<button type="button" class="${c === cat && !k.st.find ? "on" : ""}" data-k="cat" data-ins="${c}" aria-label="${EMOJI[c][0]}">${icon(c)}</button>`).join("")}</div>` : ""}`;
  },
  clip: (k) => {
    const t = k.st.tab || "剪贴板";
    const list = k.clips;
    return `${head("", tabs(["剪贴板", "常用语"], t, "tab") + tb("delete", "clipclear", "清空"))}<div class="pb">${t === "常用语"
      ? `<div class="phr">${PHRASE.map(([c, w]) => `<button type="button" data-k="ins" data-ins="${esc(w)}"><kbd>${c}</kbd><span>${w}</span></button>`).join("")}</div>`
      : S["tl.clip"] && list.length ? `<div class="clips">${list.map((c, i) => `<div class="clip${c.pin ? " pin" : ""}"><button type="button" class="clip-t" data-k="${c.kind === "lock" ? "ins" : "ins"}" data-ins="${esc(c.t)}">${c.kind === "link" ? icon("link") : ""}${esc(c.t)}</button><span class="clip-f">${c.at}<button type="button" class="${c.pin ? "on" : ""}" data-k="clippin" data-ins="${i}" aria-label="${c.pin ? "取消固定" : "固定"}">${icon(c.pin ? "keep_fill" : "keep")}</button><button type="button" data-k="clipdel" data-ins="${i}" aria-label="删除">${icon("close")}</button></span></div>`).join("")}</div>`
        : `<div class="empty">${frond()}<p>${S["tl.clip"] ? "复制的内容会出现在这里" : "剪贴板历史已关闭"}</p>${S["tl.clip"] ? "" : '<button type="button" class="btn" data-k="toggle" data-ins="tl.clip">开启</button>'}</div>`}</div>`;
  },
  palette: () => `${head("皮肤", tb("tune", "go", "皮肤设置").replace('data-k="go"', 'data-k="go" data-ins="p/skin"'))}<div class="pb"><div class="sk-r">${SKINS.map((s) => `<button type="button" class="skc" aria-pressed="${S["ui.skin"] === s.id}" data-k="skin" data-ins="${s.id}">${skinMini(s.id)}<span>${s.name}</span></button>`).join("")}</div><div class="pl"><div class="seg">${[["跟随系统", "brightness_auto"], ["浅色", "light_mode"], ["深色", "dark_mode"]].map(([o, i]) => `<button type="button" role="radio" aria-checked="${S["ui.mode"] === o}" data-k="mode" data-ins="${o}">${icon(i, "keep-i")}<span>${o.slice(0, 2)}</span></button>`).join("")}</div><div class="seg">${["圆角", "胶囊", "无边框"].map((o) => `<button type="button" role="radio" aria-checked="${S["kb.shape"] === o}" data-k="shape" data-ins="${o}"><span>${o}</span></button>`).join("")}</div></div></div>`,
  more: () => `${head("工具", tb("edit", "go", "编辑工具栏").replace('data-k="go"', 'data-k="go" data-ins="p/toolbar"'))}<div class="pb"><div class="mr">${MORE.map(([i, n, a]) => `<button type="button" class="mt-b${a[0] === "@" && isOn(a) ? " on" : ""}" ${a[0] === "@" ? `aria-pressed="${isOn(a)}"` : ""} data-k="more-do" data-ins="${a}"><span>${icon(i)}</span>${n}</button>`).join("")}</div></div>`,
  voice: (k) => `${head("", `<button type="button" class="pill" data-k="vlang">${icon("language")}${S["vo.lang"]}</button><button type="button" class="pill${S["vo.polish"] ? " on" : ""}" data-k="vpolish">${icon("wand_stars")}${S["vo.polish"] ? S["vo.pstyle"] : "不润色"}</button>`)}<div class="vo ${k.st.vo || "on"}"><p class="vo-s">${{ on: "正在聆听", think: "正在润色", done: "已完成", pause: "轻点继续" }[k.st.vo || "on"]}</p><div class="wave" aria-hidden="true">${Array.from({ length: 27 }, (_, i) => `<i style="--i:${i};--h:${(0.25 + 0.75 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.45))).toFixed(2)}"></i>`).join("")}</div><div class="vo-b">${tb("backspace", "back", "退格")}<button type="button" class="vo-m" data-k="vtoggle" aria-label="${(k.st.vo || "on") === "on" ? "完成" : "继续说"}">${icon((k.st.vo || "on") === "on" ? "stop_fill" : "mic_fill")}</button>${tb("keyboard_return", "enter", "发送")}</div></div>`,
  layout: () => `${head("语言与布局", tb("tune", "go", "屏幕键盘设置").replace('data-k="go"', 'data-k="go" data-ins="p/screenkb"'))}<div class="pb"><div class="lys">${LAYOUTS.map((l) => `<button type="button" class="ly" aria-pressed="${S["kb.layout"] === l.id}" data-k="layoutset" data-ins="${l.id}">${glyph(l.id)}<span>${l.name}</span></button>`).join("")}</div></div>`,
  edit: (k) => {
    const b = (i, n, a, on) => `<button type="button" class="ed${on ? " on" : ""}" data-k="${a}">${icon(i)}<span>${n}</span></button>`;
    return `${head("文本编辑")}<div class="edp"><div class="dpad">${["up", "left", "right", "down"].map((d) => `<button type="button" class="dp ${d}" data-k="${d}" aria-label="${{ up: "上", left: "左", right: "右", down: "下" }[d]}">${icon(`keyboard_arrow_${d}`)}</button>`).join("")}<button type="button" class="dp mid${k.host?.selecting ? " on" : ""}" data-k="selmode">选择</button></div><div class="eds">${b("select_all", "全选", "all")}${b("content_copy", "复制", "copy")}${b("content_cut", "剪切", "cut")}${b("content_paste", "粘贴", "paste")}${b("first_page", "句首", "home")}${b("last_page", "句尾", "end")}${b("undo", "撤销", "undo")}${b("redo", "重做", "redo")}${b("backspace", "删除", "back")}</div></div>`;
  },
  ai: (k) => {
    const t = k.st.tab || "回复";
    const tone = k.st.tone || "高情商";
    const list = t === "回复" ? REPLIES[tone] : k.polish();
    return `${head("", tabs(["回复", "润色"], t, "tab") + tb("refresh", "aire", "换一批"))}<div class="pb ai"><div class="chips">${(t === "回复" ? Object.keys(REPLIES) : ["精炼整理", "忠实校对", "口语整理", "中翻英"]).map((x) => `<button type="button" class="chip" aria-pressed="${x === (t === "回复" ? tone : k.st.pol || "精炼整理")}" data-k="${t === "回复" ? "tone" : "pol"}" data-ins="${x}">${icon("check")}${x}</button>`).join("")}</div>${list.length ? list.map((x) => `<button type="button" class="ai-c" data-k="aiput" data-ins="${esc(x)}"><span>${esc(x)}</span>${icon("arrow_upward")}</button>`).join("") : '<p class="ai-e">先在输入框里写点什么，再来润色。</p>'}</div>`;
  },
  symfull: (k) => {
    const c = k.st.scat || "常用";
    return `${head("符号", tb("backspace", "back", "退格"))}<div class="syp"><div class="syc">${Object.keys(SYMS).map((x) => `<button type="button" class="${x === c ? "on" : ""}" data-k="scat" data-ins="${x}">${x}</button>`).join("")}</div><div class="syg">${[...SYMS[c]].map((x) => `<button type="button" data-k="ins" data-ins="${esc(x)}">${esc(x)}</button>`).join("")}</div></div>`;
  },
};
/** 布局示意图：按行列数画出的小键盘 */
export function glyph(id) {
  const R = (y, n, x0 = 2, w = 44, h = 4) => Array.from({ length: n }, (_, i) => { const u = w / n; return `<rect x="${(x0 + i * u + 0.6).toFixed(2)}" y="${y}" width="${(u - 1.2).toFixed(2)}" height="${h}" rx="1"/>`; }).join("");
  const std = R(4, 10) + R(10, 9, 4, 40) + R(16, 9) + `<rect x="12" y="22" width="24" height="4" rx="1"/>` + R(22, 2, 2, 9) + R(22, 2, 37, 9);
  const g = { qp9: 3, st: 3, jp9: 3 }[id];
  let s = std;
  if (g) s = [4, 10, 16].map((y) => R(y, 3, 11, 26)).join("") + `<rect x="2.600" y="4" width="7" height="16" rx="1" opacity=".5"/>` + [4, 10, 16].map((y) => `<rect x="38.400" y="${y}" width="7" height="4" rx="1" opacity=".5"/>`).join("") + R(22, 4);
  if (id === "qp14") s = R(4, 5) + R(10, 5) + R(16, 5) + `<rect x="12" y="22" width="24" height="4" rx="1"/>` + R(22, 2, 2, 9) + R(22, 2, 37, 9);
  if (id === "zy") s = R(3, 11, 2, 44, 3) + R(8, 10, 2, 44, 3) + R(13, 10, 2, 44, 3) + R(18, 11, 2, 44, 3) + `<rect x="12" y="23" width="24" height="3" rx="1"/>` + R(23, 2, 2, 9, 3) + R(23, 2, 37, 9, 3);
  if (id === "hand") s = `<rect x="2.600" y="4" width="35" height="16" rx="2" opacity=".35"/><path d="M10 14c4-7 7-7 6-2s3 4 6-1 5-1 4 2" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/>` + [4, 10, 16].map((y) => `<rect x="39" y="${y}" width="6.500" height="4" rx="1"/>`).join("") + R(22, 4);
  const t = { "sp-xh": "鹤", "sp-zrm": "自", "sp-ms": "微", wb: "五", zy: "", jp26: "あ", jp9: "", en: "En" }[id];
  return `<svg class="gly" viewBox="0 0 48 30" aria-hidden="true"><g fill="currentColor">${s}</g>${t ? `<circle cx="40" cy="6" r="7" class="gb"/><text x="40" y="8.800" text-anchor="middle">${t}</text>` : ""}</svg>`;
}
export { layoutOf, renderKeys, TOOLS };
