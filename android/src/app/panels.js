/* 工具栏各按钮对应的面板 */
import { icon } from "./icons.js";
import { S, LAYOUTS, layoutOf, esc } from "./state.js";
import { SKINS, scheme, seedOf } from "./theme.js";
import { TOOLS, LANGS } from "./pages.js";
import { renderKeys } from "./layouts.js";
import { frond } from "./art.js";

export const isDark = () => (S["ui.mode"] === "深色" ? true : S["ui.mode"] === "浅色" ? false : document.documentElement.dataset.theme === "dark");
export const season = () => document.documentElement.dataset.season;

const EMOJI = {
  sentiment_satisfied: ["表情", "😀 😃 😄 😁 😆 😅 🤣 😂 🙂 🙃 😉 😊 😇 🥰 😍 🤩 😘 😗 😚 😋 😛 😜 🤪 🤗 🤭 🤫 🤔 😐 😑 😶 😏 😒 🙄 😬 😌 😔 😪 🤤 😴 😷 🤒 🥵 🥶 😵 🤯 🥳 😎 🤓 🧐 😕 😟 🙁 😮 😲 😳 🥺 😨 😥 😢 😭 😱 😖 😞 😓 😩 😫 🥱 😤"],
  waving_hand: ["人物", "👋 🤚 ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 👐 🤲 🤝 🙏 ✍️ 💪 👀"],
  pets: ["动物", "🌲 🌳 🌴 🌱 🌿 ☘️ 🍀 🍃 🍂 🍁 🌾 🌺 🌻 🌹 🌷 🌼 🌸 💐 🍄 🐶 🐱 🐭 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🦆 🦉 🐝 🦋 🐌 🐢 🐟 🐳 🌙 ⭐️ 🌈 ☀️ ⛅️ 🌧️ ❄️ 🌊"],
  restaurant: ["食物", "🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🍒 🍑 🥭 🍍 🥝 🍅 🥑 🥦 🌽 🥕 🍞 🥐 🧀 🍳 🥞 🍔 🍟 🍕 🌮 🍜 🍝 🍣 🍱 🥟 🍚 🍦 🍰 🎂 🍫 🍬 ☕️ 🍵 🧋 🍺 🍷"],
  directions_car: ["旅行", "🚗 🚕 🚌 🚑 🚒 🚲 🛵 🚄 🚇 ✈️ 🚀 ⛵️ 🚢 🗺️ 🗻 🏕️ 🏖️ 🏞️ 🏠 🏢 🏫 ⛩️ 🌉 🎡"],
  sports_soccer: ["活动", "⚽️ 🏀 🏈 ⚾️ 🎾 🏐 🏓 🏸 🥊 ⛳️ 🎣 🎽 🛹 ⛸️ 🎿 🏆 🎮 🎲 🎨 🎬 🎤 🎧 🎹 🎸"],
  emoji_objects: ["物品", "⌚️ 📱 💻 ⌨️ 🖥️ 📷 🎥 📞 💡 🔦 📚 📖 ✏️ 🖊️ 📎 📌 ✂️ 🔑 🔒 🔨 🧭 ⏰ 🎁 🎈 🎉 💌 📦 🧪 💊 🧸"],
  favorite: ["符号", "❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 💕 💯 ✅ ❌ ❓ ❗️ ⭕️ 🚫 ♻️ ⚠️ 🔔 🎵 ➕ ➖ ✖️ ➗ 💤 💬"],
};
const RECENT = "😊 → 👍 ° (｡･ω･｡) √ 🌲 ① ❤️ ￥ 🎉 ℃".split(" ");
const KAO = ["(๑•̀ㅂ•́)و✧", "(｡･ω･｡)", "╮(╯▽╰)╭", "(╯°□°)╯︵ ┻━┻", "ヾ(≧▽≦*)o", "(≧∇≦)ﾉ", "(´･ω･`)", "_(:з」∠)_", "(ಥ_ಥ)", "o(*￣▽￣*)ブ", "(。-ω-)zzz", "ʕ•ᴥ•ʔ", "(*/ω＼*)", "( •̀ ω •́ )✧", "(=^･ω･^=)", "¯\\_(ツ)_/¯"];
const STICK = ["收到", "好耶", "晚安", "辛苦了", "在路上", "好的呀", "哈哈哈", "加油"];
const SYMS = {
  常用: "， 。 ？ ！ 、 ： ； …… “” ‘’ （） 《》 【】 「」 —— ～ · @ # ￥ % & * + - = / _ 『』 〔〕 |",
  标点: "〈 〉 「 」 『 』 〔 〕 ［ ］ ｛ ｝ ﹏ ﹋ ° ℃ ‰ § № ※ → ← ↑ ↓ ↔ ↕",
  数学: "＋ － × ÷ ＝ ≠ ≈ ≤ ≥ ＜ ＞ ± ∓ ∞ √ ∝ ∠ ⊥ ∥ △ ▲ ▽ ▼ ○ ● ◎ ◇ ◆ □ ■ ☆ ★ ∑ ∏ ∫ π α β γ δ θ λ μ σ φ ω",
  序号: "① ② ③ ④ ⑤ ⑥ ⑦ ⑧ ⑨ ⑩ ⑪ ⑫ ⑬ ⑭ ⑮ ⑯ ⑰ ⑱ ⑲ ⑳ ⑴ ⑵ ⑶ ⑷ ⑸ ⑹ ⑺ ⑻ ⑼ ⑽ Ⅰ Ⅱ Ⅲ Ⅳ Ⅴ Ⅵ Ⅶ Ⅷ Ⅸ Ⅹ ⒈ ⒉ ⒊ ⒋ ⒌ ⒍ ⒎ ⒏ ⒐ ⒑",
  单位: "℃ ℉ ° ′ ″ ㎜ ㎝ ㎞ ㎡ ㎎ ㎏ ㏄ ㏎ ％ ‰ ㎎ ㎏ ＄ ￥ € ￡ ¥ £ ¢ ₩ ₽",
  箭头: "← ↑ → ↓ ↔ ↕ ↖ ↗ ↘ ↙ ⇐ ⇑ ⇒ ⇓ ⇔ ⇕ ➔ ➜ ➤ ➢ ➣ ▶ ▷ ◀ ◁ ▲ ▼ ◆ ◇ ★ ☆",
  字母: "α β γ δ ε ζ η θ ι κ λ μ ν ξ ο π ρ σ τ υ φ χ ψ ω Α Β Γ Δ Ε Ζ Η Θ Ι Κ Λ Μ Ν Ξ Ο Π Ρ Σ Τ Υ Φ Χ Ψ Ω",
  假名: "あ い う え お か き く け こ さ し す せ そ た ち つ て と な に ぬ ね の は ひ ふ へ ほ ま み む め も や ゆ よ ら り る れ ろ わ を ん ア イ ウ エ オ カ キ ク ケ コ サ シ ス セ ソ タ チ ツ テ ト ナ ニ ヌ ネ ノ ハ ヒ フ ヘ ホ マ ミ ム メ モ ヤ ユ ヨ ラ リ ル レ ロ ワ ヲ ン",
};

export const CLIPS = [
  { t: "南京林业大学 水杉大道，地铁 3 号线广华站 1 号口出", at: "刚刚", pin: true },
  { t: "https://msime.app", at: "2 分钟前", kind: "link" },
  { t: "周六上午 9 点，广华站集合", at: "18 分钟前" },
  { t: "829919142", at: "1 小时前", kind: "tag" },
  { t: "水杉是落叶乔木，羽状复叶对生，秋季转为红褐色。", at: "昨天" },
  { t: "验证码 402 118", at: "昨天", kind: "lock" },
];
export const PHRASE = [["dz", "江苏省南京市玄武区龙蟠路"], ["yx", "hello@example.com"], ["hy", "好的，我看一下，稍后回复你。"], ["ls", "我在路上了，大概十分钟到。"], ["xx", "谢谢，辛苦了！"]];
export const REPLIES = { 高情商: ["好呀，跟你去看水杉，天气都不重要了。", "九点没问题，辛苦你张罗。", "一直想去，被你先说出来了。"], 暖心关怀: ["好，早上冷，记得多穿点。", "没问题，路上别着急，我等你。", "周六见，今晚早点休息。"], 幽默风趣: ["冲！杉树红了不等人 🍁", "九点？那我八点半就醒。", "相机已充电，人还没醒 😂"], 委婉拒绝: ["周六有点事，下次一定约我。", "这周怕是赶不上了，多拍几张给我看。", "想去，可惜排不开，你们玩得开心。"] };

const head = (t, extra = "", bk = "abc") => `<div class="ph-h"><button type="button" class="ti bk" data-k="${bk}" aria-label="返回键盘">${icon("chevron_left")}</button><span class="ph-ht">${t}</span>${extra}</div>`;
const tabs = (list, cur, k) => `<div class="tabs" role="tablist">${list.map((t) => `<button type="button" role="tab" aria-selected="${t === cur}" data-k="${k}" data-ins="${t}">${t}</button>`).join("")}</div>`;
const tb = (i, k, label, on) => `<button type="button" class="ti${on ? " on" : ""}" data-k="${k}" aria-label="${label}">${icon(i)}</button>`;

/* 功能菜单，与安卓端同序：[图标, 名称, 动作]；动作为 @键 时是开关，名称和图标跟着当前状态变 */
export const MORE = () => [
  ["kb_clipboard", "剪贴板", "clip"], ["kb_mood", "表情", "emoji"], ["kb_symbols", "符号", "symfull"], ["kb_keyboard", "切换键盘", "layout"],
  ["kb_settings", "设置", ">home"], ["kb_onehand", "单手模式", "one"], ["kb_resize", "调整键盘", "size"],
  S["input.trad"] === "繁体" ? ["=繁", "繁体", "@input.trad=繁体"] : ["=简", "简体", "@input.trad=繁体"],
  S.enPunct ? ["kb_punct_en", "英文标点", "@enPunct"] : ["kb_punct", "中文标点", "@enPunct"], [S.full ? "=全" : "=半", S.full ? "全角" : "半角", "@full"],
  ["kb_hand", "手写", "hand"], ["search", "快捷模式", "quick"], ["kb_dict", "词库与短语", ">p/dict"],
];
export const isOn = (a) => { const [k, v] = a.slice(1).split("="); return k !== "enPunct" && (v ? S[k] === v : !!S[k]); };
/* 快捷模式：[名称, 触发字母, 例子] */
const QUICKS = [["数字与算式", "V", "V123"], ["快捷短语", "K", "Kyx"], ["日期时间", "T", "Trq、T12/25"], ["拆字", "U", "Uririri → 晶"], ["符号", "S", "Sxl → α"], ["临时英文", "Y", "Yhello"]];
/* 切换键盘：画出行列的小键盘，或一个字 */
const sketch = (rows) => `<svg class="mi" viewBox="0 0 24 24" aria-hidden="true">${rows.map((n, y) => { const u = Math.min(22 / rows[0], 7.3), x0 = 12 - (u * n) / 2, h = 4.4; return Array.from({ length: n }, (_, i) => `<rect x="${(x0 + i * u + 0.4).toFixed(2)}" y="${4.4 + y * 5.4}" width="${(u - 0.8).toFixed(2)}" height="${h}" rx=".5"/>`).join(""); }).join("")}</svg>`;
const BOARDS = [["qp26", "26键", sketch([10, 9, 7])], ["qp9", "九宫格", sketch([3, 3, 3])], ["qp14", "14键", sketch([5, 5, 4])], ["qp18", "18键", sketch([7, 6, 5])], ["sp-xh", "小鹤双拼", "=双"], ["wb", "五笔", "=五"], ["zy", "注音", "=注"], ["hand", "手写", "kb_hand"]];

const cap = (c) => `<span style="background:${c}"></span>`;
/** 皮肤缩略图：迷你键盘 */
export function skinMini(id, dark = isDark()) {
  const c = scheme(seedOf(id, season()), dark);
  const r = (n, cls = "") => `<i class="${cls}">${cap(c["kb-key"]).repeat(n)}</i>`;
  return `<span class="mini" style="background:${c["kb-panel"]}"><i class="mt"><span style="background:${c.primary}"></span></i>${r(7)}${r(6, "in")}<i>${cap(c["kb-fn"])}${cap(c["kb-key"]).repeat(1).replace("<span", '<span class="sp"')}${cap(c["kb-accent"])}</i></span>`;
}

export const PANELS = {
  cand: (k) => {
    const list = k.candPage();
    return `<div class="cg">${list.map((c) => `<button type="button" class="cd${c.i ? "" : " hot"}" data-k="cand" data-ins="${c.i}">${esc(c.w)}</button>`).join("")}</div>`;
  },
  /* 最近使用、表情、颜文字、符号合在一个面板 */
  emoji: (k) => {
    const t = k.st.tab || "表情";
    const sym = t === "符号";
    const cats = t === "表情" ? Object.keys(EMOJI).map((c) => [c, EMOJI[c][0]]) : sym ? Object.keys(SYMS).map((c) => [c, c]) : [];
    const cur = (sym ? k.st.scat : k.st.cat) || cats[0]?.[0];
    const put = (x) => `<button type="button" data-k="ins" data-ins="${esc(x)}">${esc(x)}</button>`;
    const body = t === "颜文字" ? `<div class="kao">${KAO.map(put).join("")}</div>`
      : t === "最近使用" ? (k.still || k.recent.length ? `<div class="em-g re">${[...k.recent, ...RECENT].map(put).join("")}</div>` : '<p class="em-n">还没有最近使用</p>')
        : `<div class="${sym ? "em-g sy" : "em-g"}">${(sym ? SYMS[cur] : EMOJI[cur][1]).split(" ").filter(Boolean).map(put).join("")}</div>`;
    const foot = [["abc", "ABC"], ...(sym ? [["symlock", "锁定", k.st.symLock]] : []), ...(t === "最近使用" ? [] : [["find", "搜索"]]), ["back", "删除"]];
    return `<div class="ptabs" role="tablist">${["最近使用", "表情", "颜文字", "符号"].map((x) => `<button type="button" role="tab" aria-selected="${x === t}" data-k="tab" data-ins="${x}">${x}</button>`).join("")}</div>${cats.length ? `<div class="pcats">${cats.map(([c, n]) => `<button type="button" class="${c === cur ? "on" : ""}" data-k="${sym ? "scat" : "cat"}" data-ins="${c}">${n}</button>`).join("")}</div>` : ""}<div class="pb">${body}</div><div class="pf">${foot.map(([a, n, on]) => `<button type="button" class="${on ? "on" : ""}" data-k="${a}">${n}</button>`).join("")}</div>`;
  },
  stick: () => `${head("贴纸")}<div class="pb"><div class="stk-g">${STICK.map((x, i) => `<button type="button" class="stk s${i % 4}" data-k="sticker" data-ins="${x}">${frond({ n: 9 })}<b>${x}</b></button>`).join("")}</div></div>`,
  trlang: (k) => { const from = k.side === "from", now = S[from ? "trb.from" : "trb.to"]; return `${head(from ? "源语言" : "目标语言")}<div class="pb"><div class="tr-g">${[...(from ? ["自动检测"] : []), "中文", ...LANGS].map((n) => `<button type="button" aria-pressed="${n === now}" data-k="trset" data-ins="${n}">${n}</button>`).join("")}</div></div>`; },
  quick: () => `${head("快捷模式")}<div class="pb"><div class="qk-g">${QUICKS.map(([n, c, e]) => `<button type="button" data-k="quick-do" data-ins="${c}"><b>${n} ${c}</b><small>例 ${e}</small></button>`).join("")}</div></div>`,
  clip: (k) => {
    const t = k.st.tab || "剪贴板";
    const list = k.clips;
    return `${head("", tabs(["剪贴板", "常用语"], t, "tab") + tb("delete", "clipclear", "清空"))}<div class="pb">${t === "常用语"
      ? `<div class="phr">${PHRASE.map(([c, w]) => `<button type="button" data-k="ins" data-ins="${esc(w)}"><kbd>${c}</kbd><span>${w}</span></button>`).join("")}</div>`
      : S["tl.clip"] && list.length ? `<div class="clips">${list.map((c, i) => `<div class="clip${c.pin ? " pin" : ""}"><button type="button" class="clip-t" data-k="${c.kind === "lock" ? "ins" : "ins"}" data-ins="${esc(c.t)}">${c.kind === "link" ? icon("link") : ""}${esc(c.t)}</button><span class="clip-f">${c.at}<button type="button" class="${c.pin ? "on" : ""}" data-k="clippin" data-ins="${i}" aria-label="${c.pin ? "取消固定" : "固定"}">${icon(c.pin ? "keep_fill" : "keep")}</button><button type="button" data-k="clipdel" data-ins="${i}" aria-label="删除">${icon("close")}</button></span></div>`).join("")}</div>`
        : `<div class="empty">${frond()}<p>${S["tl.clip"] ? "复制的内容会出现在这里" : "剪贴板历史已关闭"}</p>${S["tl.clip"] ? "" : '<button type="button" class="btn" data-k="toggle" data-ins="tl.clip">开启</button>'}</div>`}</div>`;
  },
  palette: () => `${head("皮肤", tb("tune", "go", "皮肤设置").replace('data-k="go"', 'data-k="go" data-ins="p/skin"'))}<div class="pb"><div class="sk-r">${SKINS.map((s) => `<button type="button" class="skc" aria-pressed="${S["ui.skin"] === s.id}" data-k="skin" data-ins="${s.id}">${skinMini(s.id)}<span>${s.name}</span></button>`).join("")}</div><div class="pl"><div class="seg">${[["跟随系统", "brightness_auto"], ["浅色", "light_mode"], ["深色", "dark_mode"]].map(([o, i]) => `<button type="button" role="radio" aria-checked="${S["ui.mode"] === o}" data-k="mode" data-ins="${o}">${icon(i, "keep-i")}<span>${o.slice(0, 2)}</span></button>`).join("")}</div><div class="seg">${["圆角", "胶囊", "无边框"].map((o) => `<button type="button" role="radio" aria-checked="${S["kb.shape"] === o}" data-k="shape" data-ins="${o}"><span>${o}</span></button>`).join("")}</div></div></div>`,
  more: () => `${head("工具", tb("kb_edit", "go", "编辑工具栏").replace('data-k="go"', 'data-k="go" data-ins="p/toolbar"'))}<div class="pb"><div class="mr">${MORE().map(([i, n, a]) => `<button type="button" class="mt-b${a[0] === "@" && isOn(a) ? " on" : ""}" ${a[0] === "@" ? `aria-pressed="${isOn(a)}"` : ""} data-k="more-do" data-ins="${a}"><span>${icon(i)}</span>${n}</button>`).join("")}</div></div>`,
  voice: (k) => `${head("", `<button type="button" class="pill" data-k="vlang">${icon("language")}${S["vo.lang"]}</button><button type="button" class="pill${S["vo.polish"] ? " on" : ""}" data-k="vpolish">${icon("wand_stars")}${S["vo.polish"] ? S["vo.pstyle"] : "不润色"}</button>`)}<div class="vo ${k.st.vo || "on"}"><p class="vo-s">${{ on: "正在聆听", think: "正在润色", done: "已完成", pause: "轻点继续" }[k.st.vo || "on"]}</p><div class="wave" aria-hidden="true">${Array.from({ length: 27 }, (_, i) => `<i style="--i:${i};--h:${(0.25 + 0.75 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.45))).toFixed(2)}"></i>`).join("")}</div><div class="vo-b">${tb("backspace", "back", "退格")}<button type="button" class="vo-m" data-k="vtoggle" aria-label="${(k.st.vo || "on") === "on" ? "完成" : "继续说"}">${icon((k.st.vo || "on") === "on" ? "stop_fill" : "mic_fill")}</button>${tb("keyboard_return", "enter", "发送")}</div></div>`,
  layout: () => `${head("切换键盘")}<div class="pb"><div class="mr">${BOARDS.map(([id, n, i]) => `<button type="button" class="mt-b${S["kb.layout"] === id ? " on" : ""}" aria-pressed="${S["kb.layout"] === id}" data-k="layoutset" data-ins="${id}"><span>${i[0] === "<" ? i : icon(i)}</span>${n}</button>`).join("")}</div></div>`,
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
};
/** 布局示意图：按行列数画出的小键盘 */
export function glyph(id) {
  const R = (y, n, x0 = 2, w = 44, h = 4) => Array.from({ length: n }, (_, i) => { const u = w / n; return `<rect x="${(x0 + i * u + 0.6).toFixed(2)}" y="${y}" width="${(u - 1.2).toFixed(2)}" height="${h}" rx="1"/>`; }).join("");
  const std = R(4, 10) + R(10, 9, 4, 40) + R(16, 9) + `<rect x="12" y="22" width="24" height="4" rx="1"/>` + R(22, 2, 2, 9) + R(22, 2, 37, 9);
  const g = { qp9: 3, st: 3, jp9: 3 }[id];
  let s = std;
  if (g) s = [4, 10, 16].map((y) => R(y, 3, 11, 26)).join("") + `<rect x="2.600" y="4" width="7" height="16" rx="1" opacity=".5"/>` + [4, 10, 16].map((y) => `<rect x="38.400" y="${y}" width="7" height="4" rx="1" opacity=".5"/>`).join("") + R(22, 4);
  if (id === "qp18") s = R(4, 7) + R(10, 6, 5, 38) + R(16, 5, 8, 32) + `<rect x="12" y="22" width="24" height="4" rx="1"/>` + R(22, 2, 2, 9) + R(22, 2, 37, 9);
  if (id === "qp14") s = R(4, 5) + R(10, 5) + R(16, 5) + `<rect x="12" y="22" width="24" height="4" rx="1"/>` + R(22, 2, 2, 9) + R(22, 2, 37, 9);
  if (id === "zy") s = R(3, 11, 2, 44, 3) + R(8, 10, 2, 44, 3) + R(13, 10, 2, 44, 3) + R(18, 11, 2, 44, 3) + `<rect x="12" y="23" width="24" height="3" rx="1"/>` + R(23, 2, 2, 9, 3) + R(23, 2, 37, 9, 3);
  if (id === "hand") s = `<rect x="2.600" y="4" width="35" height="16" rx="2" opacity=".35"/><path d="M10 14c4-7 7-7 6-2s3 4 6-1 5-1 4 2" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/>` + [4, 10, 16].map((y) => `<rect x="39" y="${y}" width="6.500" height="4" rx="1"/>`).join("") + R(22, 4);
  const t = { "sp-xh": "鹤", "sp-zrm": "自", "sp-ms": "微", wb: "五", zy: "", jp26: "あ", jp9: "", en: "En" }[id];
  return `<svg class="gly" viewBox="0 0 48 30" aria-hidden="true"><g fill="currentColor">${s}</g>${t ? `<circle cx="40" cy="6" r="7" class="gb"/><text x="40" y="8.800" text-anchor="middle">${t}</text>` : ""}</svg>`;
}
export { layoutOf, renderKeys, TOOLS };
