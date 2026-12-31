/* 表情、颜文字、符号的搜索：拼音、简拼、中文、英文都认，符号还能照样子打出来（-> 找 →） */
import { icon } from "./icons.js";
import { esc } from "./state.js";

export const SCOPES = ["表情", "颜文字", "符号"];

/* 字｜名称｜拼音｜英文与别名｜照样子打｜同族 */
const T = {
  符号: `→|右箭头|you jian tou|right arrow|->|箭头
←|左箭头|zuo jian tou|left arrow|<-|箭头
↑|上箭头|shang jian tou|up arrow|^\\||箭头
↓|下箭头|xia jian tou|down arrow|\\|v|箭头
↔|左右箭头|zuo you jian tou|both arrow|<->|箭头
⇒|双线箭头|shuang xian jian tou|double arrow implies|=>|箭头
⇔|等价箭头|deng jia jian tou|iff equivalent|<=>|箭头
↩|回车箭头|hui che jian tou|return enter|<-'|箭头
➜|粗箭头|cu jian tou|bold arrow|-->|箭头
↗|右上箭头|you shang jian tou|up right|/^|箭头
✓|对勾|dui gou|check tick yes|v|勾叉
✔|粗对勾|cu dui gou|check bold|vv|勾叉
✗|叉|cha|cross no|x|勾叉
✘|粗叉|cu cha|cross bold|xx|勾叉
☑|勾选框|gou xuan kuang|checkbox|[v]|勾叉
☐|空选框|kong xuan kuang|checkbox empty|[]|勾叉
★|实心星|shi xin xing|star black|*|星
☆|空心星|kong xin xing|star white|(*)|星
✦|四角星|si jiao xing|sparkle|+*|星
※|米字号|mi zi hao|reference note|x:|星
①|圈一|quan yi|circled one 1|(1)|圈号
②|圈二|quan er|circled two 2|(2)|圈号
③|圈三|quan san|circled three 3|(3)|圈号
④|圈四|quan si|circled four 4|(4)|圈号
⑤|圈五|quan wu|circled five 5|(5)|圈号
½|二分之一|er fen zhi yi|half|1/2|分数
⅓|三分之一|san fen zhi yi|third|1/3|分数
¼|四分之一|si fen zhi yi|quarter|1/4|分数
¾|四分之三|si fen zhi san|three quarters|3/4|分数
²|上标二|shang biao er|squared superscript|^2|上标
³|上标三|shang biao san|cubed superscript|^3|上标
ⁿ|上标 n|shang biao|superscript n|^n|上标
℃|摄氏度|she shi du|celsius|oC|单位
°|度|du|degree|o|单位
㎡|平方米|ping fang mi|square meter|m2|单位
‰|千分号|qian fen hao|permille|%0|单位
￥|人民币|ren min bi huo bi|yuan rmb|Y=|货币
$|美元|mei yuan huo bi|dollar|S\\||货币
€|欧元|ou yuan huo bi|euro|C=|货币
£|英镑|ying bang huo bi|pound|L-|货币
₿|比特币|bi te bi huo bi|bitcoin|B\\||货币
≠|不等号|bu deng hao|not equal|!=|比较
≈|约等号|yue deng hao|approximately|~=|比较
≤|小于等于|xiao yu deng yu|less equal|<=|比较
≥|大于等于|da yu deng yu|greater equal|>=|比较
±|正负号|zheng fu hao|plus minus|+-|数学
×|乘号|cheng hao|times multiply|x|数学
÷|除号|chu hao|divide|:-|数学
√|根号|gen hao|square root|v/|数学
∞|无穷|wu qiong da|infinity|oo|数学
∑|求和|qiu he|sum sigma|E|数学
π|圆周率|yuan zhou lv pai|pi|TT|希腊
α|阿尔法|a er fa|alpha|a|希腊
β|贝塔|bei ta|beta|B|希腊
Ω|欧米伽|ou mi jia|omega ohm|O_|希腊
©|版权|ban quan|copyright|(c)|标记
®|注册商标|zhu ce shang biao|registered|(r)|标记
™|商标|shang biao|trademark|tm|标记
§|章节号|zhang jie hao|section|SS|标记
…|省略号|sheng lve hao|ellipsis|...|标点
——|破折号|po zhe hao|dash|--|标点
「」|直角引号|zhi jiao yin hao|corner quote|[_]|引号
『』|双直角引号|shuang zhi jiao yin hao|corner quote double|[[]]|引号
《》|书名号|shu ming hao|book title|<<>>|引号
♪|音符|yin fu|music note|d|图形
♥|红心|hong xin|heart|<3|图形`,
  表情: `😂|笑哭|xiao ku|joy laugh tears|:'D|笑
🤣|笑翻|xiao fan|rofl laugh|xD|笑
😊|微笑|wei xiao|smile blush|:)|笑
😄|大笑|da xiao|laugh grin|:D|笑
😉|眨眼|zha yan|wink|;)|笑
😘|飞吻|fei wen|kiss|:*|爱
🥰|喜欢|xi huan|love|<3|爱
❤️|红心|hong xin ai|heart love|<3|爱
😭|大哭|da ku|cry sob|T_T|哭
😢|流泪|liu lei ku|cry tear|:'(|哭
😅|尴尬|gan ga han|sweat|^^'|无语
🙄|翻白眼|fan bai yan|roll eyes|-_-|无语
😮|惊讶|jing ya|wow surprised|:o|惊讶
👍|赞|zan hao|thumbs up good|+1|手势
👌|好的|hao de|ok|ok|手势
🙏|拜托|bai tuo xie xie|please thanks pray|m(__)m|手势
💪|加油|jia you|strong muscle||手势
🎉|庆祝|qing zhu|party tada||节日
🎂|生日蛋糕|sheng ri dan gao|birthday cake||节日
🌲|水杉|shui shan shu|tree evergreen||植物
🍁|红叶|hong ye|maple leaf||植物
🐱|猫|mao|cat|=^.^=|动物
🐶|狗|gou|dog|U.U|动物
☕️|咖啡|ka fei|coffee||吃喝
🍵|茶|cha|tea||吃喝
➡️|右箭头|you jian tou|right arrow|->|箭头
⬅️|左箭头|zuo jian tou|left arrow|<-|箭头
💰|钱袋|qian dai|money bag|$|物品`,
  颜文字: `(≧▽≦)|开心|kai xin|happy|:D|开心
(๑•̀ㅂ•́)و✧|加油|jia you|fighting|o/|开心
o(*￣▽￣*)ブ|得意|de yi|proud||开心
(ಥ_ಥ)|哭|ku|cry|T_T|难过
(´･ω･\`)|委屈|wei qu|sad|:(|难过
╮(╯▽╰)╭|无奈|wu nai|shrug||无语
¯\\_(ツ)_/¯|耸肩|song jian|shrug|\\_/|无语
(╯°□°)╯︵ ┻━┻|掀桌|xian zhuo|flip table|(/|生气
(*/ω＼*)|害羞|hai xiu|shy||害羞
ʕ•ᴥ•ʔ|小熊|xiao xiong|bear||动物
(=^･ω･^=)|猫|mao|cat|=^|动物
(。-ω-)zzz|睡觉|shui jiao|sleep zzz|zz|睡`,
};
const DB = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v.split("\n").map((l) => {
  const [w, name, py, en, draw, kin] = l.replaceAll("\\|", "\0").split("|").map((x) => x.replaceAll("\0", "|"));
  return { w, name, py: py.split(" "), en: en.split(" "), draw, kin };
})]));
const HINTS = { 符号: ["箭头", "勾叉", "圈号", "货币", "分数", "上标", "引号"], 表情: ["笑", "爱", "哭", "手势", "动物", "节日"], 颜文字: ["开心", "难过", "无语", "害羞", "动物"] };
const RECENT = { 符号: ["→", "✓", "℃"], 表情: ["😊", "🌲", "👍"], 颜文字: ["(≧▽≦)"] };

function score(x, q) {
  if (x.draw && x.draw.toLowerCase() === q) return 100;
  if (x.name === q || x.w === q || x.kin === q) return 90;
  if (x.name.includes(q)) return 80;
  if (x.draw && (q.length > 1 || !/[a-z0-9]/.test(q))) { const at = x.draw.toLowerCase().indexOf(q); if (at >= 0) return at ? 65 : 78; }
  for (let i = 0; i < x.py.length; i++) {
    const rest = x.py.slice(i);
    if (rest.join("").startsWith(q)) return (i ? 60 : 70) + (rest.join("") === q ? 5 : 0);
    if (q.length > 1 && rest.map((s) => s[0]).join("").startsWith(q)) return i ? 45 : 50;
  }
  return x.en.some((w) => w.startsWith(q)) ? 40 : 0;
}
export function search(scope, raw) {
  const q = raw.trim().toLowerCase();
  const all = DB[scope];
  if (!q) return { hits: [], kin: [] };
  const hits = all.map((x, i) => [score(x, q), i, x]).filter(([s]) => s).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(([, , x]) => x);
  const near = hits.length && hits.length < 6 ? all.filter((x) => x.kin === hits[0].kin && !hits.includes(x)) : [];
  return { hits, kin: near };
}

const cell = (x, hot) => `<button type="button" class="fc${hot ? " hot" : ""}" data-k="fput" data-ins="${esc(x.w)}" aria-label="${x.name}"><span>${esc(x.w)}</span><small>${x.name}</small></button>`;
const byGlyph = (scope, w) => DB[scope].find((x) => x.w === w);

export function field({ scope, q }) {
  const hint = scope === "符号" ? "拼音、名称，或照样子打 1/2" : "拼音、名称或英文";
  return `<div class="ff"><button type="button" class="ti" data-k="fback" aria-label="回到${scope}面板">${icon("arrow_back")}</button><div class="ff-i">${icon("search")}<span class="ff-t">${esc(q)}<i class="caret"></i>${q ? "" : `<span class="ph0">${hint}</span>`}</span>${q ? `<button type="button" class="ff-x" data-k="fclear" aria-label="清空">${icon("close")}</button>` : ""}</div><button type="button" class="ff-s" data-k="fscope" aria-label="换个大类搜，现在是${scope}">${scope}</button></div>`;
}
export function results({ scope, q }) {
  if (!q) return `<div class="cs fr">${RECENT[scope].map((w) => cell(byGlyph(scope, w))).join("")}<i class="fsep"></i>${HINTS[scope].map((h) => `<button type="button" class="fh" data-k="fword" data-ins="${h}">${h}</button>`).join("")}</div>`;
  const { hits, kin } = search(scope, q);
  if (hits.length) return `<div class="cs fr">${hits.map((x, i) => cell(x, !i)).join("")}${kin.length ? `<i class="fsep"></i>${kin.map((x) => cell(x)).join("")}` : ""}</div>`;
  const other = SCOPES.filter((s) => s !== scope).map((s) => [s, search(s, q).hits]).filter(([, h]) => h.length);
  return `<div class="cs fr"><span class="none">${other.length ? `${scope}里没有` : "没有找到，换个说法试试"}</span>${other.map(([s, h]) => `<button type="button" class="fh to" data-k="fscope" data-ins="${s}">${s}里有 ${h.slice(0, 3).map((x) => esc(x.w)).join(" ")}</button>`).join("")}</div>`;
}
