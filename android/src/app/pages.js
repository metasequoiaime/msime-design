/* 设置页数据：分组与顺序和桌面端设置窗口的左侧边栏一致；仅移动端才有的项目标 mobile。 */
const sw = (key, title, def, desc, when) => ({ t: "sw", key, title, def, desc, when });
const sel = (key, title, options, def = options[0], extra = {}) => ({ t: "sel", key, title, options, def, ...extra });
const seg = (key, title, options, def = options[0], extra = {}) => ({ t: "seg", key, title, options, def, ...extra });
const sl = (key, title, min, max, step, def, unit = "", extra = {}) => ({ t: "sl", key, title, min, max, step, def, unit, ...extra });
const chips = (key, title, options, def, extra = {}) => ({ t: "chips", key, title, options, def, ...extra });
const txt = (key, title, def, extra = {}) => ({ t: "txt", key, title, def, ...extra });
const act = (title, extra = {}) => ({ t: "act", title, ...extra });
const nav = (title, to, extra = {}) => ({ t: "nav", title, to, ...extra });
const custom = (name, when) => ({ t: "custom", name, when });
const sec = (title, rows, when) => ({ title, rows, when });
const syncing = (s) => s["sy.way"] !== "不启用";
const on = (key) => (s) => s[key];
const is = (key, ...v) => (s) => v.includes(s[key]);
let gramLabel = () => "";
export const setGramLabel = (fn) => (gramLabel = fn);
const gramName = () => gramLabel();
const HELP = ["蓝天小雨点", "自然码", "首右 2.0", "首右 plus", "小鹤", "拼音加加"];
const LLM = ["DeepSeek", "OpenAI", "SiliconFlow", "Groq", "MiniMax", "Moonshot Kimi", "智谱 GLM", "通义千问", "火山方舟", "OpenRouter", "Ollama", "自定义接口"];
export const LANGS = ["英语", "法语", "日语", "西班牙语", "俄语", "德语", "韩语", "泰语", "越南语", "意大利语"];
const TRSVC = ["哔哩哔哩", "腾讯云", "阿里云", "小牛翻译", "自定义 DeepLX", "AI 辅助"];
const FREQ = ["关闭", "一次置顶", "折半调频", "线性调频", "一次置前"];
const TAIL = ["关", "引导键式", "直接紧跟式"];
const helping = (s) => s["help.tail"] !== "关" || s["help.mid"] !== "关";
const PROMPT = ["自定义一", "自定义二", "自定义三"];
/** 在线翻译服务与它的凭据；中文候选和英文候选各选一家，同一家共用一份凭据 */
const trService = (k, on, name = "在线翻译服务") => {
  const at = (...v) => (s) => s[on] && v.includes(s[k]);
  return [
    sel(k, name, TRSVC, "哔哩哔哩", { when: (s) => s[on] }),
    sel("tr.model", "翻译模型", ["Index-Translate-2B", "Index-Translate-9B"], "Index-Translate-2B", { when: at("哔哩哔哩") }),
    txt("tr.txId", "SecretId", "demo-secret-id", { when: at("腾讯云") }),
    txt("tr.txKey", "SecretKey", "demo-secret-key", { secret: true, when: at("腾讯云") }),
    txt("tr.alId", "AccessKey ID", "demo-access-key", { when: at("阿里云") }),
    txt("tr.alKey", "AccessKey Secret", "demo-secret-key", { secret: true, when: at("阿里云") }),
    txt("tr.niuId", "APP ID", "demo-app-id", { when: at("小牛翻译") }),
    txt("tr.niuKey", "API Key", "demo-api-key", { secret: true, when: at("小牛翻译") }),
    txt("tr.dlUrl", "接口地址", "https://example.com/translate", { when: at("自定义 DeepLX") }),
    txt("tr.dlKey", "API Key", "demo-api-key", { secret: true, when: at("自定义 DeepLX") }),
    nav("复用 AI 联想的配置", "ai", { value: (s) => s["ai.vendor"], when: at("AI 辅助") }),
    act("测试配置", { icon: "network_wifi", snack: "连接正常", when: (s) => s[on] }),
  ];
};
const FONTS = ["Noto Sans SC", "系统默认", "思源宋体", "霞鹜文楷", "Roboto", "Roboto Mono"];

export const GROUPS = [
  ["输入", ["input", "helpcode", "ai", "translation", "shortcut", "dict"]],
  ["个性化", ["appearance", "skin", "toolbar"]],
  ["工具", ["voice", "handwriting", "tools"]],
  ["数据", ["stats", "sync"]],
  ["支持", ["help", "about", "feedback"]],
  ["其他", ["advanced"]],
];

export const PAGES = {
  input: {
    title: "输入", icon: "keyboard",
    sub: (s) => `${s["input.lang"] === "中文" ? s["input.scheme"] : "日文"} · 调频${s["input.freq"]}`,
    sections: [
      sec("", [seg("input.lang", "输入语言", ["中文", "日文"]), custom("schemes", is("input.lang", "中文"))]),
      sec("五笔", [
        sel("wb.ver", "五笔方案", ["86 五笔", "98 五笔", "新世纪五笔"]),
        sw("wb.mix", "拼音混输", false, "五笔候选在前"),
        sw("wb.code", "拼音候选显示五笔码", false, "", on("wb.mix")),
        sw("wb.z", "z 键通配", false),
        sw("wb.four", "四码唯一时自动上屏", false),
        sw("wb.five", "第五码将首选上屏", true),
        sel("wb.freq", "候选词调频", FREQ, "关闭"),
      ], (s) => s["input.lang"] === "中文" && s["input.scheme"] === "五笔"),
      sec("拼音", [
        nav("输入纠错", "typo", { value: (s) => (s["fix.set"].length ? `${s["fix.set"].length} 项` : "关闭") }),
        nav("模糊音", "fuzzy", { value: (s) => (s["fuzzy.on"] ? `${s["fuzzy.set"].length + s["fuzzy.fin"].length} 组` : "关闭") }),
      ], is("input.lang", "中文")),
      sec("候选词调频", [
        sel("input.freq", "调频方式", FREQ, "一次置前"),
        sl("input.freqN", "触发频次", 1, 6, 1, 1, " 次", { when: (s) => s["input.freq"] !== "关闭" }),
        sl("input.freqStep", "线性调频步长", 1, 6, 1, 1, "", { when: is("input.freq", "线性调频") }),
      ]),
      sec("候选操作", [
        sw("input.clear", "离开时清除未选词的拼音", false),
        sw("input.enterEn", "回车上屏英文时入库", true),
      ]),
      sec("空格与标点", [
        sw("input.space", "中英文数字间自动加空格", false),
        sw("input.spaceIn", "词条内部也加空格", false, "卡拉OK → 卡拉 OK", on("input.space")),
        seg("input.punct", "固定标点", ["跟随", "中文", "英文"]),
        sw("input.pair", "成对标点自动补全", true, "（ ） “ ” 《 》"),
      ]),
      sec("智能标点", [
        sw("pt.space", "中文标点后按空格转换", false, "转为对应的英文标点"),
        sw("pt.back", "同键转回中文", false, "2 秒内再按一次", on("pt.space")),
        sw("pt.num", "数字后直出", true, "3.14"),
        sw("pt.abc", "字母后直出", false),
      ]),
      sec("默认状态", [
        seg("input.def", "默认中英文", ["中文", "英文"]),
        seg("input.mem", "中英文状态", ["按应用记忆", "全局统一"]),
        seg("input.trad", "简繁输入", ["简体", "繁体"]),
      ]),
    ],
  },
  typo: {
    title: "输入纠错", icon: "spellcheck", parent: "input",
    sections: [
      sec("", [chips("fix.set", "", ["乱序纠错", "邻键纠错", "漏字纠错", "多字纠错"], ["乱序纠错", "邻键纠错"])]),
      sec("", [sw("fix.mark", "显示纠错标记", false, "纠错候选末尾显示 *")]),
    ],
  },
  fuzzy: {
    title: "模糊音", icon: "join_inner", parent: "input",
    sections: [
      sec("", [sw("fuzzy.on", "模糊音", true)]),
      sec("声母", [chips("fuzzy.set", "", ["z ⇄ zh", "c ⇄ ch", "s ⇄ sh", "n ⇄ l", "f ⇄ h", "r ⇄ l"], ["z ⇄ zh", "s ⇄ sh"])], on("fuzzy.on")),
      sec("韵母", [chips("fuzzy.fin", "", ["an ⇄ ang", "en ⇄ eng", "in ⇄ ing", "ian ⇄ iang", "uan ⇄ uang"], ["in ⇄ ing"])], on("fuzzy.on")),
    ],
  },
  helpcode: {
    title: "辅助码", icon: "tag",
    sub: (s) => [s["help.tail"] !== "关" || s["help.mid"] !== "关" ? "双拼" : "", s["help.qp"] && "全拼"].filter(Boolean).join("、") || "已关闭",
    sections: [
      sec("双拼", [
        seg("help.tail", "末尾辅助码", TAIL, "引导键式", { desc: (s) => ({ "引导键式": "打完整串拼音，按引导键，再敲一到两位辅助码", "直接紧跟式": "打完整串拼音，接着敲一位；要敲两位，其中一位用大写" })[s["help.tail"]] || "" }),
        chips("help.tailKey", "末尾引导键", ["; 分号", "` 反引号", "A 大写字母"], ["; 分号", "` 反引号", "A 大写字母"], { least: 1, when: is("help.tail", "引导键式") }),
        seg("help.mid", "句中辅助码", TAIL, "关", { desc: (s) => ({ "引导键式": "打到哪个字，就在那个音节后按引导键再敲辅助码", "直接紧跟式": "每个音节后直接敲辅助码，末尾辅助码由它接管" })[s["help.mid"]] || "" }),
        chips("help.midKey", "句中引导键", ["` 反引号", "; 分号", "A 大写字母"], ["` 反引号"], { least: 1, when: is("help.mid", "引导键式") }),
        chips("help.end", "两位辅助码的结束方式", ["/ 斜杠", "第二位大写"], ["/ 斜杠", "第二位大写"], { least: 1, when: is("help.mid", "直接紧跟式") }),
        sw("help.endLed", "直接辅助码尾部触发", false, "句末也能按引导键", is("help.mid", "直接紧跟式")),
        sel("help.sp", "方案", HELP, "小鹤", { when: helping }),
        sw("help.same", "候选显示辅助码", true, "", helping),
      ]),
      sec("全拼", [
        sw("help.qp", "全拼辅助码", false, "拼音后再敲字形码筛字"),
        sel("help.qps", "方案", HELP, "自然码", { when: on("help.qp") }),
        sw("help.qpSame", "候选显示辅助码", true, "", on("help.qp")),
      ]),
      sec("", [chips("help.page", "翻页后接着敲的字母当作辅助码", ["- / =", ", / .", "[ / ]", "Shift+Tab / Tab", "PageUp / PageDown"], [])], (s) => helping(s) || s["help.qp"]),
      sec("自定义辅助码", [act("辅助码方案", { desc: "选择码表，导入导出自定义辅助码", icon: "chevron_right", snack: "已打开辅助码方案" })]),
    ],
  },
  ai: {
    title: "整句与云候选", icon: "wand_stars",
    sub: (s) => [s["ai.tri"] && "Trigram", (s["ai.nn"] || s["ai.nnFast"]) && "神经网络", s["ai.cloud"] && "云候选", s["ai.on"] && "AI 联想"].filter(Boolean).join(" · "),
    sections: [
      sec("整句", [
        custom("engines"),
        nav("语法模型", "models", { value: gramName }),
      ]),
      sec("候选优化", [
        sw("ai.ctx", "上文词库重排", false, "实验"),
        sw("ai.long", "长词前缀补全", true),
        sw("ai.next", "联想下一个词", true, "上屏后在工具栏的位置列出接下来可能要打的词，只在手机上算"),
        sw("ai.dedup", "去重后补充次选", true),
        sw("ai.tag", "显示整句来源标签", false),
      ]),
      sec("云候选", [sw("ai.cloud", "云候选", true, "拼音会发送到 Google 换取一个候选")]),
      sec("AI 联想", [
        sw("ai.on", "AI 联想", false, "拼音与上文会发送给所选服务商"),
        seg("ai.mode", "联想模式", ["生成", "从候选里挑"], "生成", { when: on("ai.on") }),
        sel("ai.vendor", "服务提供商", LLM, "DeepSeek", { when: on("ai.on") }),
        txt("ai.url", "接口地址", "https://api.deepseek.com/chat/completions", { when: on("ai.on") }),
        txt("ai.model", "模型", "deepseek-v4-flash", { when: on("ai.on") }),
        txt("ai.key", "API Token", "sk-demo-000000", { secret: true, when: on("ai.on") }),
        sel("ai.prompt", "自定义提示词", PROMPT, "自定义一", { when: on("ai.on") }),
        sl("ai.n", "候选数量", 1, 10, 1, 3, " 个", { when: on("ai.on") }),
        sel("ai.think", "思考强度", ["关闭", "低", "高", "最高"], "关闭", { when: on("ai.on") }),
        sel("ai.fmt", "输出格式", ["自动", "强制 JSON", "兼容模式"], "自动", { when: on("ai.on") }),
        sel("ai.pos", "候选位置", ["首页末尾", "首选之后"], "首页末尾", { when: on("ai.on") }),
        act("测试连接", { icon: "network_wifi", snack: "连接正常 · 286 毫秒", when: on("ai.on") }),
      ]),
    ],
  },
  models: {
    title: "模型", icon: "deployed_code", parent: "ai",
    sections: [
      sec("", [custom("storage")]),
      sec("语法模型", [custom("grams")]),
      sec("整句模型", [custom("sents")]),
      sec("离线语音", [custom("asrs")]),
      sec("", [nav("网络代理", "advanced")]),
    ],
  },
  translation: {
    title: "翻译与英文候选", icon: "translate",
    sub: (s) => (s["tr.on"] ? `中文 → ${s["tr.to"]}` : "已关闭"),
    sections: [
      sec("翻译框", [
        sw("trb.on", "边打边译", false, "点工具栏的「翻译」，打的字译好写进输入框"),
        ...trService("trb.svc", "trb.on", "翻译框用的服务"),
      ]),
      sec("中文候选", [
        sw("tr.on", "中文候选翻译", true),
        sel("tr.to", "目标语种", LANGS, "英语", { when: on("tr.on") }),
        sw("tr.ipa", "显示音标", false, "", (s) => s["tr.on"] && s["tr.to"] === "英语"),
        sw("tr.pos", "显示词性", true, "", on("tr.on")),
        sw("tr.one", "只显示单条释义", false, "", on("tr.on")),
        ...trService("tr.svc", "tr.on"),
      ]),
      sec("英文候选", [
        sw("tr.en", "英文候选翻译", false),
        sel("tr.enTo", "目标语种", ["中文", ...LANGS.slice(1)], "中文", { when: on("tr.en") }),
        sw("tr.enPos", "显示词性", true, "", on("tr.en")),
        sw("tr.enOne", "只显示单条释义", false, "", on("tr.en")),
        ...trService("tr.enSvc", "tr.en"),
        sw("tr.enIpa", "英文候选显示音标", false),
        sw("tr.auto", "英文上屏后自动补空格", true),
      ]),
    ],
  },
  shortcut: {
    title: "快捷键", icon: "keyboard_command_key",
    sub: () => "手势与外接键盘",
    sections: [
      sec("手势", [
        sw("sc.voice", "长按空格语音输入", true),
        sw("sc.spaceMove", "空格滑动移动光标", true, "移动输入框里的光标，组字时移动拼写里的光标"),
        sw("sc.plainEn", "地球键切到英文后直接上屏", false, "不出候选；要英文联想，长按地球键选「英文」"),
        sel("sc.slide", "字母键滑动符号", ["关闭", "向下滑动", "向上滑动"], "向下滑动"),
        chips("sc.slideShow", "滑动输入符号时", ["弹出标签", "键面替换"], ["键面替换"]),
        sw("sc.del", "按住删除键左右滑动", true, "左滑删除，右滑还原，松手生效；关闭后按住连续删除"),
        sw("sc.enter", "长按回车换行", true),
        sw("input.dbl", "双击空格输入句号", true),
      ]),
      sec("外接键盘", [
        chips("sc.lang", "中英文切换", ["Shift", "Ctrl", "Ctrl + Alt + Space"], ["Shift"]),
        sw("sc.trad", "简繁切换", true, "Ctrl + Shift + F"),
        sw("sc.jp", "中日文切换", true, "Ctrl + Shift + R"),
        act("英文候选模式", { keys: ["Ctrl", "Shift", "E"], sheet: "keys" }),
        act("全角 / 半角", { keys: ["Ctrl", "Shift", "Space"], sheet: "keys" }),
        act("中英文标点", { keys: ["Ctrl", "."], sheet: "keys" }),
        sw("sc.commit", "Shift + Enter 提交全拼", true, "双拼方案下提交转换后的全拼"),
      ]),
      sec("外接键盘选词", [
        chips("sc.page", "翻页方式", ["- / =", ", / .", "[ / ]", "Shift+Tab / Tab", "PageUp / PageDown", "上 / 下", "左 / 右", "鼠标滚轮"], ["- / =", "PageUp / PageDown", "上 / 下"]),
        chips("sc.23", "二三候选", ["; 与 '", "左 / 右 Shift", "左 / 右 Ctrl"], []),
        sw("sc.word1", "以词定字", true, "上屏候选词的首字或末字"),
        seg("sc.word1Key", "以词定字快捷键", ["[ / ]", "- / ="], "[ / ]", { when: on("sc.word1") }),
        sw("sc.esc", "Esc 保留已选词", false),
        chips("sc.dun", "顿号", ["\\ 反斜杠", "/ 斜杠"], ["\\ 反斜杠"]),
      ]),
    ],
  },
  dict: {
    title: "词库", icon: "menu_book",
    sub: () => "全拼 412,806 条 · 用户词 2,174 条",
    fab: { icon: "add", label: "新增词条", sheet: "newword" },
    sections: [
      sec("", [custom("dictsearch")]),
      sec("词库", [custom("dicts")]),
      sec("种子词库", [
        sw("dict.a", "rime-ice", true, "12,840 条"),
        sel("dict.fmt", "词库格式", ["Rime 中州韵", "LibIME 拼音文本", "LibIME 拼音二进制"]),
        act("导入种子词库", { icon: "upload", snack: "已打开文件选择器" }),
      ]),
      sec("导入与导出", [
        act("批量导入词条", { icon: "upload", snack: "已打开文件选择器" }),
        act("导出用户词库", { icon: "download", snack: "已保存到「下载」" }),
      ]),
    ],
  },
  appearance: {
    title: "外观", icon: "palette",
    sub: (s) => `${s["ui.mode"]} · 每页 ${s["cand.n"]} 个候选`,
    hero: "keyboard",
    sections: [
      sec("主题", [seg("ui.mode", "明暗", ["跟随系统", "浅色", "深色"]), nav("皮肤", "skin", { skin: true })]),
      sec("候选栏", [
        sl("cand.n", "每页候选数", 3, 9, 1, 6, " 个"),
        sl("cand.size", "字号", 14, 26, 1, 19, " sp"),
        sel("cand.font", "中文字体", FONTS),
        sel("cand.fontEn", "英文字体", FONTS, "Roboto"),
        sel("cand.fontJa", "日文字体", FONTS),
        sw("cand.hot", "显示选中候选底色", true),
        seg("cand.badge", "AI 联想徽标", ["机器人", "小鲸鱼"]),
      ]),
      sec("预编辑", [
        seg("cand.pre", "候选栏预编辑", ["原始按键", "拼音分词", "不显示"], "拼音分词"),
        sw("cand.caret", "组字时显示光标", true, "候选栏的拼写里画出光标。关着时只在光标离开末尾后才画"),
        sw("cand.preFull", "候选栏双拼显示全拼", true, "双拼时候选栏的预编辑换成全拼", is("input.scheme", "双拼")),
        seg("cand.inline", "输入框预编辑", ["原始按键", "拼音分词", "不显示"], "拼音分词"),
        sw("cand.inlineFull", "输入框双拼显示全拼", false, "双拼时输入框里的预编辑换成全拼", is("input.scheme", "双拼")),
        sl("cand.preSize", "字号", 10, 18, 1, 13, " sp", { when: (s) => s["cand.pre"] !== "不显示" }),
      ]),
      sec("布局", [custom("layouts")]),
      sec("尺寸", [
        sl("kb.h", "键盘高度", 80, 125, 5, 100, "%"),
        sl("kb.size", "按键大小", 80, 110, 2, 100, "%"),
        sl("kb.letter", "字母大小", 70, 130, 5, 100, "%"),
        sl("kb.label", "符号与功能键大小", 70, 130, 5, 100, "%"),
        sl("kb.gx", "按键间距", 2, 10, 1, 6, " dp"),
        sl("kb.gy", "行间距", 4, 16, 1, 12, " dp"),
        sl("kb.pb", "底部留白", 0, 32, 4, 0, " dp"),
        nav("单手与悬浮", null, { chat: "size", value: (s) => s["kb.mode"] }),
        sw("kb.split", "横屏分离式键盘", true, "平板横屏时生效"),
      ]),
      sec("按键", [
        seg("kb.case", "字母键显示", ["小写", "大写"]),
        seg("kb.case9", "九宫格字母显示", ["大写", "小写"]),
        sw("kb.pop", "按键弹出预览", true),
        sw("kb.num", "数字行", false),
        sw("kb.sphint", "双拼键位提示", false),
        sw("kb.hint", "角标提示", true),
        sw("kb.shiftHint", "Shift 键显示分词符号", true, "关掉后照样能滑动分词", on("kb.hint")),
        sw("kb.glide", "滑行输入", false),
        seg("kb.pad", "数字键盘顺序", ["123 在上", "789 在上"]),
      ]),
      sec("九键", [chips("kb.nine", "九键左侧符号", ["，", "。", "？", "！", "…", "、", "：", "～", "@"], ["，", "。", "？", "！"])]),
      sec("反馈", [
        sw("kb.haptic", "按键振动", true),
        sl("kb.hapticN", "振动强度", 1, 5, 1, 2, " 级", { when: on("kb.haptic") }),
        sw("kb.sound", "按键音", false),
        sl("kb.soundN", "音量", 10, 100, 10, 40, "%", { when: on("kb.sound") }),
      ]),
    ],
  },
  skin: {
    title: "皮肤", icon: "checkroom",
    sub: (s, h) => h.skinName(),
    hero: "keyboard",
    sections: [
      sec("", [custom("skins")]),
      sec("键帽", [
        seg("kb.shape", "形状", ["圆角", "胶囊", "无边框"]),
        sl("kb.radius", "圆角", 2, 16, 1, 6, " dp", { when: is("kb.shape", "圆角") }),
        sw("kb.shadow", "键帽阴影", true),
      ]),
      sec("应用图标", [custom("appicons")]),
    ],
  },
  toolbar: {
    title: "工具栏", icon: "bottom_navigation",
    sub: (s) => `已放置 ${s["tb.items"].length} 个工具`,
    sections: [
      sec("", [custom("toolbar")]),
      sec("", [sl("tb.icon", "图标尺寸", 16, 28, 2, 22, " dp")]),
      sec("光标状态提示", [
        sw("tb.badge", "切换输入法状态时提示", true),
        sw("tb.focus", "切换输入框时提示", false),
        sel("tb.pos", "提示位置", ["左上方", "正上方", "右上方", "左下方", "正下方", "右下方"], "正上方", { when: (s) => s["tb.badge"] || s["tb.focus"] }),
      ]),
    ],
  },
  voice: {
    title: "语音输入", icon: "mic",
    sub: (s) => (s["vo.on"] ? `${s["vo.asr"]} · ${s["vo.lang"]}` : "已关闭"),
    fab: { icon: "mic", label: "试一下", chat: "voice" },
    sections: [
      sec("", [sw("vo.on", "语音输入", true), sw("sc.voice", "长按空格语音输入", true), sel("vo.lang", "识别语言", ["简体中文", "English", "自动"], "简体中文")]),
      sec("识别服务", [
        sel("vo.asr", "服务提供商", ["豆包", "OpenAI", "SiliconFlow", "Groq", "本地模型"], "豆包"),
        seg("vo.auth", "鉴权方式", ["API Key", "App ID"], "API Key", { when: is("vo.asr", "豆包") }),
        txt("vo.app", "App ID", "demo-app-id", { when: (s) => s["vo.asr"] === "豆包" && s["vo.auth"] === "App ID" }),
        txt("vo.key", "Token", "demo-0000-0000", { secret: true, when: (s) => s["vo.asr"] !== "本地模型" }),
        txt("vo.res", "Resource ID", "volc.seedasr.sauc.duration", { when: is("vo.asr", "豆包") }),
        custom("asrs", is("vo.asr", "本地模型")),
        act("测试配置", { icon: "network_wifi", snack: "连接正常", when: (s) => s["vo.asr"] !== "本地模型" }),
      ]),
      sec("豆包识别选项", [
        seg("vo.stream", "流式接口", ["整句流式", "双向流式"], "整句流式"),
        sw("vo.twice", "二遍识别", true, "句末重新识别并修正"),
        sw("vo.itn", "数字格式化", true),
        sw("vo.punc", "标点预测", true),
        sw("vo.smooth", "语义顺滑", true, "减少重复、犹豫和口头语"),
        txt("vo.words", "热词表 ID", "未填写"),
      ], is("vo.asr", "豆包")),
      sec("文本润色", [
        sw("vo.polish", "文本润色", true),
        sel("vo.pv", "服务提供商", ["SiliconFlow", "OpenAI", "DeepSeek", "Groq"], "SiliconFlow", { when: on("vo.polish") }),
        sel("vo.pt", "思考强度", ["关闭", "低", "高", "最高"], "关闭", { when: (s) => s["vo.polish"] && s["vo.pv"] === "DeepSeek" }),
        sel("vo.pstyle", "润色提示词", ["精炼整理", "忠实校对", "中翻英", "口语整理", ...PROMPT], "精炼整理", { when: on("vo.polish") }),
      ]),
      sec("录音", [
        sw("vo.beep", "开始录音时播放提示音", false),
        sw("vo.beepEnd", "结束录音时播放提示音", false),
        sw("vo.mute", "录音时静音其他声音", true),
        sel("vo.vol", "保留音量", ["静音", "10%", "20%", "30%", "40%", "50%", "60%", "70%", "80%", "90%"], "静音", { when: on("vo.mute") }),
        sw("vo.inline", "流式 inline 预编辑", true, "识别出的文字直接显示在输入框"),
      ]),
    ],
  },
  handwriting: {
    title: "手写识别板", icon: "draw",
    sub: (s) => `${s["hw.mode"]} · ${s["hw.wait"]} 毫秒`,
    hero: "hwpreview",
    fab: { icon: "draw", label: "试一下", chat: "hand" },
    sections: [
      sec("识别", [
        seg("hw.mode", "书写方式", ["单字", "行写", "叠写"], "单字"),
        sl("hw.wait", "识别等待时间", 200, 1200, 100, 600, " 毫秒"),
        seg("hw.pick", "选字方式", ["直接上屏", "复制到剪贴板"]),
        sw("hw.py", "识别后显示拼音", true),
      ]),
      sec("笔迹", [sl("hw.width", "粗细", 2, 12, 1, 6, " dp"), custom("inkcolors")]),
    ],
  },
  tools: {
    title: "实用功能", icon: "construction",
    sub: () => "剪贴板、候选混输、快捷输入",
    sections: [
      sec("剪贴板", [
        sw("tl.clip", "剪贴板管理", true, "只记录文本，关闭后立即清空"),
        sw("tl.clipHint", "工具栏显示最近复制", true, "", on("tl.clip")),
        nav("打开剪贴板", null, { chat: "clip" }),
      ]),
      sec("候选混输", [
        sw("tl.mixEn", "中英混输", true),
        sl("tl.mixN", "英文触发字符数", 1, 8, 1, 3, "", { when: on("tl.mixEn") }),
        sw("tl.mixEmoji", "emoji 混输", false),
        sw("tl.mixKao", "颜文字混输", false),
        sw("tl.mixSym", "符号混输", false, "alpha → α"),
        sw("tl.mixPhr", "快捷短语混入候选", true),
        sw("tl.mixPhrF", "快捷短语参与调频", true, "", on("tl.mixPhr")),
        sw("tl.mixDate", "日期时间混入候选", true, "rq → 当前日期"),
        sw("tl.mixDateM", "日期格式入口", true, "", on("tl.mixDate")),
      ]),
      sec("快捷输入", [custom("quick")]),
      sec("快捷短语", [act("导出快捷短语", { icon: "download", snack: "已保存到「下载」" })]),
    ],
  },
  stats: {
    title: "统计", icon: "monitoring", parentLabel: "数据",
    sub: () => "今日 6,614 字",
    sections: [sec("", [custom("stats")]), sec("记录", [sw("st.on", "启用输入统计", true, "只记录字数与时长，不记录内容"), sel("st.keep", "自动清理", ["永久保留", "保留最近 30 天", "保留最近 90 天", "保留最近 180 天", "保留最近 365 天"]), act("清空统计", { end: true, confirm: ["清空统计？", "所有历史数据都会删除，无法恢复。", "清空", "统计已清空"] })])],
  },
  // 与桌面端一致：手动上传快照、按设备恢复，没有自动同步
  sync: {
    title: "数据同步", icon: "sync",
    sub: (s) => (s["sy.way"] === "不启用" ? "未启用" : `${s["sy.way"]} · 上次上传 ${s["sy.last"]}`),
    sections: [
      sec("", [custom("upload")], syncing),
      sec("", [custom("cloud")], syncing),
      sec("同步目标", [
        custom("target"),
        txt("sy.url", "网盘地址", "https://dav.jianguoyun.com/dav", { when: is("sy.way", "WebDAV") }),
        txt("sy.user", "用户名", "demo@example.com", { when: is("sy.way", "WebDAV") }),
        txt("sy.pass", "密码", "demo-password", { secret: true, when: is("sy.way", "WebDAV") }),
        txt("sy.s3url", "服务地址", "https://s3.us-east-1.amazonaws.com", { when: is("sy.way", "S3 兼容") }),
        txt("sy.s3reg", "区域", "us-east-1", { when: is("sy.way", "S3 兼容") }),
        txt("sy.s3bkt", "存储桶", "msime-backup", { when: is("sy.way", "S3 兼容") }),
        txt("sy.s3ak", "Access Key", "demo-access-key", { when: is("sy.way", "S3 兼容") }),
        txt("sy.s3sk", "Secret Key", "demo-secret-key", { secret: true, when: is("sy.way", "S3 兼容") }),
        txt("sy.s3pre", "对象前缀", "msime", { when: is("sy.way", "S3 兼容") }),
        sw("sy.s3path", "路径风格", false, "MinIO、R2、B2 需要打开", is("sy.way", "S3 兼容")),
        custom("probe", syncing),
      ]),
      sec("快照", [
        sw("sy.on", "启用同步", true, "关闭后不再上传，不影响已上传的快照"),
        sl("sy.keep", "每台设备保留", 1, 20, 1, 5, " 份"),
        sw("sy.models", "包含已下载模型", false, "模型动辄几百 MB，通常不必同步"),
      ], syncing),
    ],
  },
  help: {
    title: "帮助", icon: "help",
    sub: () => "快速上手与使用文档",
    sections: [
      sec("快速上手", [custom("guide")]),
      sec("基本功能", [
        nav("输入方案", "input", { desc: "全拼、双拼、五笔等" }),
        nav("辅助码", "helpcode", { desc: "用形码筛选候选" }),
        nav("整句与云候选", "ai", { desc: "整句模型、云候选和 AI 联想" }),
        nav("翻译与英文候选", "translation", { desc: "给候选词附上译文" }),
      ]),
      sec("文档", [act("使用文档", { icon: "open_in_new", snack: "已在浏览器打开" }), act("常见问题（FAQ）", { icon: "open_in_new", snack: "已在浏览器打开" }), act("重新查看引导", { icon: "waving_hand", go: "welcome" })]),
    ],
  },
  about: {
    title: "关于", icon: "info",
    sub: () => "版本 2.0.0",
    sections: [
      sec("", [custom("about")]),
      sec("", [act("检查更新", { icon: "update_check", snack: "已是最新版本" }), sw("ab.auto", "自动下载更新", true)]),
      sec("", [act("官网", { icon: "open_in_new", value: "msime.app", snack: "已在浏览器打开" }), act("开源许可协议", { icon: "open_in_new", snack: "已打开许可列表" }), act("隐私政策", { icon: "open_in_new", snack: "已在浏览器打开" })]),
    ],
  },
  feedback: {
    title: "反馈", icon: "rate_review",
    sub: () => "GitHub、QQ 群、Telegram",
    sections: [
      sec("", [custom("feedback")]),
    ],
  },
  advanced: {
    title: "高级", icon: "tune",
    sub: () => "网络代理、用户数据与日志",
    sections: [
      sec("默认输入法", [
        act("设为默认", { icon: "check_circle", value: "已是默认", snack: "水杉已是默认输入法" }),
        act("系统设置", { icon: "open_in_new", snack: "已打开系统设置" }),
      ]),
      sec("网络代理", [
        seg("ad.proxy", "", ["跟随系统", "直连", "自定义"]),
        txt("ad.proxyUrl", "代理地址", "127.0.0.1:7890", { when: is("ad.proxy", "自定义") }),
      ]),
      sec("用户数据", [
        sw("ad.models", "包含已下载模型", false),
        act("导出用户数据", { icon: "download", snack: "已保存到「下载」" }),
        act("导入用户数据", { icon: "upload", confirm: ["导入用户数据？", "将被覆盖的配置、统计、皮肤和模型会先备份；词库只合并条目，不会替换现有词库。", "继续导入", "已打开文件选择器"] }),
      ]),
      sec("日志", [sw("ad.log", "诊断日志", false, "不记录按键、输入内容或候选文本"), act("导出日志", { icon: "download", snack: "已保存到「下载」" })]),
      sec("", [act("重启输入法", { icon: "restart_alt", snack: "已重新启动" })]),
    ],
  },
};

/** 所有可选工具：id → [图标, 名称] */
export const TOOLS = {
  settings: ["kb_settings", "设置"], translate: ["kb_translate", "翻译"], palette: ["kb_palette", "皮肤"], clip: ["kb_clipboard", "剪贴板"],
  trad: ["=简", "简繁"], phrases: ["short_text", "常用语"], symfull: ["kb_symbols", "符号"], punct: ["kb_punct", "中英标点"], width: ["=半", "全半角"],
  one: ["kb_onehand", "单手模式"], dict: ["kb_dict", "词库与短语"], ai: ["wand_stars", "AI 联想"], layout: ["kb_keyboard", "切换键盘"], size: ["kb_resize", "调整键盘"],
};

export function defaults() {
  const s = { "trb.from": "自动检测", "trb.to": "英语", "kb.layout": "qp26", "kb.mode": "标准", enPunct: false, full: false, "ui.skin": "season", "ui.icon": "classic", "hw.color": "skin", "q.M": false, "tl.incog": false, "tb.items": ["settings", "translate", "palette", "clip"], "input.scheme": "全拼", "ai.tri": true, "ai.uni": true, "ai.nn": false, "ai.nnFast": true, "ai.gram": "g-wx", "vo.local": "a-stream", "sy.way": "WebDAV", "sy.last": "09:42" };
  for (const p of Object.values(PAGES)) for (const g of p.sections) for (const r of g.rows) if (r.key && !(r.key in s)) s[r.key] = Array.isArray(r.def) ? [...r.def] : r.def;
  return s;
}
