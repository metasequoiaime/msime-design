/* 图形：水杉羽叶（对生线形小叶）与应用标志 */
export function frond({ n = 15, len = 300, cls = "" } = {}) {
  let out = "";
  const at = (t) => [20 + t * (len - 30), 100 - 46 * Math.sin(t * Math.PI * 0.62) + 26 * t];
  for (let i = 0; i < n; i++) {
    const t = 0.07 + (i / (n - 1)) * 0.9;
    const [x, y] = at(t);
    const [x2, y2] = at(t + 0.01);
    const a = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI;
    const L = (18 + 56 * Math.sin(Math.PI * (0.16 + t * 0.8)) ** 0.85) * 0.92;
    for (const side of [-1, 1]) {
      const r = a + side * (58 - 22 * t);
      out += `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)})" d="M0 0C${(L * 0.25).toFixed(1)} ${-4.4} ${(L * 0.78).toFixed(1)} ${-3.6} ${L.toFixed(1)} 0C${(L * 0.78).toFixed(1)} 3.6 ${(L * 0.25).toFixed(1)} 4.4 0 0Z"/>`;
    }
  }
  const pts = Array.from({ length: 24 }, (_, i) => at(i / 23).map((v) => v.toFixed(1)).join(" "));
  return `<svg class="frond ${cls}" viewBox="0 0 ${len} 190" aria-hidden="true"><g fill="currentColor">${out}</g><path d="M${pts.join("L")}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
}
const LOGO = { classic: ["#D4F2E7", "#A1C353", "#C02903", "#00A23A", "#747C5B"], forest: ["#1F4A38", "#A8DF8E", "#E9F5DF", "#4DA167", "#7FA98A"], vermilion: ["#F6E3D7", "#E0A458", "#8E2A1B", "#C8452F", "#9C7F6B"], sky: ["#DCEFF7", "#7CC4DE", "#2F6F96", "#3C97C2", "#7A95A3"], dusk: ["#2B2740", "#A896EF", "#F2B8C6", "#7667C9", "#8E88AE"] };
export const ICON_NAMES = { classic: "经典", forest: "林绿", sky: "天青", dusk: "暮色", vermilion: "朱砂" };
export const logo = (v = "classic") => {
  const c = LOGO[v];
  return `<svg class="logo" viewBox="263 78 896 1266" aria-hidden="true"><path d="M311 350a50 50 0 0 1 37.900-48.500L1048.900 126.500A50 50 0 0 1 1111 175V1072a50 50 0 0 1-37.900 48.500L373.100 1295.500A50 50 0 0 1 311 1247Z" fill="${c[0]}"/><path d="M428 371 1028.750 200.400V541.600Z" fill="${c[1]}"/><path d="M428 831 1028.750 660.400V1001.600Z" fill="${c[2]}" fill-opacity=".8"/><path d="M983 604 382.250 774.600V433.400Z" fill="${c[3]}"/><path d="M983 1062 382.250 1232.600V891.400Z" fill="${c[4]}" fill-opacity=".5"/></svg>`;
};
