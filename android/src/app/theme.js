/* 由一个种子色推出整套 Material 3 角色色值（深、浅各一套，含键盘用色），全部是明确的十六进制数值。 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

function hexToLch(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const q = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { c: Math.hypot(a, q), h: Math.atan2(q, a) };
}
function lchToRgb(L, c, h) {
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
/** 取某个色相在 M3 色调 tone（0–100）上的颜色；超出 sRGB 时只降彩度。 */
function tone(h, c, t) {
  if (t >= 100) return "#FFFFFF";
  const L = (t + 16) / 116;
  let rgb;
  for (let k = c; ; k -= 0.004) {
    rgb = lchToRgb(L, Math.max(0, k), h);
    if (k <= 0 || rgb.every((v) => v > -0.0005 && v < 1.0005)) break;
  }
  return "#" + rgb.map((v) => Math.round(clamp(toGamma(clamp(v))) * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
}

export const SKINS = [
  { id: "season", name: "随季节", seed: null },
  { id: "spring", name: "春芽", seed: "#4E9A3A" },
  { id: "summer", name: "夏荫", seed: "#17704A" },
  { id: "autumn", name: "秋杉", seed: "#B5562B" },
  { id: "winter", name: "冬雪", seed: "#3A6A8A" },
  { id: "fluent", name: "Fluent", seed: "#4B5C92" },
  { id: "willow", name: "杨柳青", seed: "#7C9A2E" },
  { id: "osmanthus", name: "秋桂", seed: "#C0922A" },
  { id: "wechat", name: "微信绿", seed: "#07A35A" },
  { id: "graphite", name: "石墨", seed: "#6B6B6B" },
];

/** 默认皮肤的键盘配色：浅色、深色，与安卓端一致 */
export const KEYBOARD = [
  { "kb-panel": "#EEEDF4", "kb-key": "#FFFFFF", "kb-key-pressed": "#DCE2F9", "kb-fn": "#CED4E9", "kb-fn-pressed": "#B9C1DB", "kb-text": "#1A1B20", "kb-hint": "#44464F" },
  { "kb-panel": "#1E1F25", "kb-key": "#38393F", "kb-key-pressed": "#404659", "kb-fn": "#404659", "kb-fn-pressed": "#4F5670", "kb-text": "#E2E2E9", "kb-hint": "#C5C6D0" },
];

export function seedOf(skin, season) {
  const id = skin === "season" ? season || "winter" : skin;
  return (SKINS.find((s) => s.id === id) || SKINS[1]).seed;
}

const cache = new Map();
/** @returns {Record<string,string>} 角色名（kebab-case）→ 十六进制 */
export function scheme(seed, dark) {
  const key = seed + dark;
  if (cache.has(key)) return cache.get(key);
  const { c, h } = hexToLch(seed);
  const gray = c < 0.012;
  const P = gray ? 0.004 : clamp(c, 0.085, 0.13);
  const S = gray ? 0.003 : 0.036;
  const N = gray ? 0 : 0.0075;
  const V = gray ? 0.002 : 0.014;
  const p = (t, k = P) => tone(h, k, t);
  const s = (t, k = S) => tone(h, k, t);
  const n = (t) => tone(h, N, t);
  const v = (t) => tone(h, V, t);
  const te = (t) => tone(h + 1.05, gray ? 0.02 : 0.062, t);
  const err = (t, k = 0.17) => tone(0.47, k, t);
  const r = dark
    ? {
        primary: p(80, P * 0.8), "on-primary": p(20), "primary-container": p(30, P * 0.72), "on-primary-container": p(90, P * 0.5),
        secondary: s(80), "on-secondary": s(20), "secondary-container": s(30), "on-secondary-container": s(90),
        tertiary: te(80), "on-tertiary": te(20), "tertiary-container": te(30), "on-tertiary-container": te(90),
        error: err(80, 0.1), "on-error": err(20), "error-container": err(30), "on-error-container": err(90, 0.05),
        surface: n(6), "surface-dim": n(6), "surface-bright": n(24),
        "surface-container-lowest": n(4), "surface-container-low": n(10), "surface-container": n(12), "surface-container-high": n(17), "surface-container-highest": n(22),
        "on-surface": n(90), "on-surface-variant": v(80), outline: v(60), "outline-variant": v(30),
        "inverse-surface": n(90), "inverse-on-surface": n(20), "inverse-primary": p(40),
        "kb-panel": n(12), "kb-key": n(24), "kb-key-pressed": s(36), "kb-fn": s(30), "kb-fn-pressed": s(37),
        "kb-accent": p(80, P * 0.8), "kb-on-accent": p(20), "kb-text": n(90), "kb-hint": v(78),
      }
    : {
        primary: p(40), "on-primary": "#FFFFFF", "primary-container": p(91, P * 0.42), "on-primary-container": p(28),
        secondary: s(40), "on-secondary": "#FFFFFF", "secondary-container": s(90), "on-secondary-container": s(28),
        tertiary: te(40), "on-tertiary": "#FFFFFF", "tertiary-container": te(90), "on-tertiary-container": te(28),
        error: err(42), "on-error": "#FFFFFF", "error-container": err(91, 0.05), "on-error-container": err(30),
        surface: n(98), "surface-dim": n(87), "surface-bright": n(98),
        "surface-container-lowest": "#FFFFFF", "surface-container-low": n(96), "surface-container": n(94), "surface-container-high": n(92), "surface-container-highest": n(90),
        "on-surface": n(10), "on-surface-variant": v(30), outline: v(50), "outline-variant": v(82),
        "inverse-surface": n(20), "inverse-on-surface": n(95), "inverse-primary": p(80, P * 0.8),
        "kb-panel": n(94), "kb-key": "#FFFFFF", "kb-key-pressed": s(90), "kb-fn": s(90), "kb-fn-pressed": s(83),
        "kb-accent": p(40), "kb-on-accent": "#FFFFFF", "kb-text": n(10), "kb-hint": v(34),
      };
  cache.set(key, r);
  return r;
}
export const cssVars = (roles) => Object.entries(roles).map(([k, v]) => `--${k}:${v}`).join(";");

/* C++ 常量导出用的分组与中文说明 */
export const ROLE_GROUPS = [
  ["主色", ["primary", "on-primary", "primary-container", "on-primary-container"]],
  ["辅助色", ["secondary", "on-secondary", "secondary-container", "on-secondary-container", "tertiary", "on-tertiary", "tertiary-container", "on-tertiary-container"]],
  ["表面", ["surface", "surface-container-lowest", "surface-container-low", "surface-container", "surface-container-high", "surface-container-highest", "on-surface", "on-surface-variant", "outline", "outline-variant", "inverse-surface", "inverse-on-surface", "inverse-primary"]],
  ["警示", ["error", "on-error", "error-container", "on-error-container"]],
  ["键盘", ["kb-panel", "kb-key", "kb-key-pressed", "kb-fn", "kb-fn-pressed", "kb-accent", "kb-on-accent", "kb-text", "kb-hint"]],
];
export const camel = (s) => s.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("");
