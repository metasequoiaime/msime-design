/* 数据同步：手动上传快照、刷新云端设备、恢复。文案取自 Windows C++ 版 native_page_sync.cpp */
import { icon } from "./icons.js";
import { S, set } from "./state.js";
import { usedMB } from "./models.js";

const devices = [
  { name: "这台手机", icon: "mobile", me: true, at: "2026-12-18 09:42", mb: 6 },
  { name: "DESKTOP-OFFICE", icon: "computer", at: "2026-12-18 08:15", mb: 18 },
  { name: "MacBook", icon: "computer", at: "2026-12-15 21:07", mb: 17 },
];
const size = () => 6 + (S["sy.models"] ? usedMB() : 0);
/* 正在进行的事：null / {k:"pack"|"up"|"list"|"probe"|"get", p, i} */
let job = null;
let note = null;
let tested = false;
const redraw = () => {
  for (const [c, v] of [["upload", upload], ["cloud", cloud], ["probe", probe]]) document.querySelectorAll(`.cus-${c}`).forEach((n) => (n.innerHTML = v.html()));
};
const run = (k, ms, done, extra = {}) => { job = { k, p: 0, ...extra }; note = null; redraw(); setTimeout(() => { job = null; done(); redraw(); }, ms); };

export const upload = {
  live: ["sy.on", "sy.models", "sy.last"],
  html: () => {
    const me = devices[0];
    const mb = size();
    const up = job && (job.k === "pack" || job.k === "up");
    const off = !S["sy.on"];
    return `<div class="upc${up ? " busy" : ""}"><span class="upc-i">${icon(up ? "cloud" : "cloud_done")}</span><p class="upc-k">${up ? (job.k === "pack" ? "正在打包" : "正在上传") : "上次上传"}</p><p class="upc-n">${up ? (job.k === "pack" ? "配置、词条与统计" : `${(mb * job.p).toFixed(mb > 50 ? 0 : 1)} / ${mb} MB`) : note || `今天 ${S["sy.last"]}`}</p>${up ? `<div class="mbar${job.k === "pack" ? " chk" : ""}"><i style="width:${job.k === "pack" ? 100 : job.p * 100}%"></i></div>` : `<button type="button" class="btn" data-do="upload" ${off || job ? "disabled" : ""}>${icon("upload")}立即上传</button>`}<p class="upc-d">${off ? "同步已关闭，打开后才能上传。" : `备份配置、用户词条和输入统计${S["sy.models"] ? "，以及已下载的模型" : ""}，约 ${mb} MB。<br>凭据不会写进备份。`}</p></div>`;
  },
  act: (t, ph) => {
    job = { k: "pack", p: 0 };
    note = null;
    redraw();
    setTimeout(() => {
      job = { k: "up", p: 0 };
      const it = setInterval(() => {
        job.p = Math.min(1, job.p + 0.05);
        if (job.p < 1) return redraw();
        clearInterval(it);
        const d = new Date();
        const two = (n) => String(n).padStart(2, "0");
        const hm = `${two(d.getHours())}:${two(d.getMinutes())}`;
        Object.assign(devices[0], { at: `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${hm}`, mb: size() });
        job = null;
        note = "刚刚";
        set("sy.last", hm);
        redraw();
        ph.snack("已上传备份快照");
      }, 90);
    }, 700);
  },
};

export const cloud = {
  html: () => `<div class="capr"><h2 class="cap">云端设备</h2><button type="button" class="ib${job?.k === "list" ? " turn" : ""}" data-do="cloud" data-op="list" aria-label="刷新设备" ${job ? "disabled" : ""}>${icon("refresh")}</button></div><div class="grp">${devices.map((d, i) => `<div class="w"><div class="row"><span class="tile">${icon(d.icon)}</span><span class="row-x"><span class="row-t">${d.name}${d.me ? '<em class="tagl">本机</em>' : ""}</span><span class="row-d">${d.at} · ${d.mb} MB</span></span>${job?.k === "get" && job.i === i ? '<span class="row-v">正在恢复</span>' : `<button type="button" class="btn sm tonal" data-do="cloud" data-op="get" data-i="${i}" ${job ? "disabled" : ""}>恢复</button>`}</div></div>`).join("")}</div>`,
  act: (t, ph) => {
    if (t.dataset.op === "list") return run("list", 900, () => ph.snack(`已读取 ${devices.length} 台设备的备份`));
    const i = +t.dataset.i, d = devices[i];
    ph.confirm([d.me ? "从本机快照恢复？" : `从 ${d.name} 恢复？`,
      `${d.me ? "云端快照里有、本机已经丢失的词条与设置会合并回来，之后做的改动不会被冲掉。" : "词库会合并，不会替换现有词条；本机的同步设置、代理和输入统计保持不变。"}将被覆盖的皮肤和模型会先备份。`, "恢复", ""],
      () => run("get", 1500, () => ph.snack("恢复完成，输入法已重新启动"), { i }));
  },
};

export const target = {
  html: () => [["不启用", ""], ["WebDAV", "坚果云、Nextcloud 等"], ["S3 兼容", "MinIO、R2、B2、OSS 等"]].map(([n, d]) => `<button type="button" class="row mdl" role="radio" aria-checked="${S["sy.way"] === n}" data-set="sy.way" data-value="${n}"><span class="rd"></span><span class="row-x"><span class="row-t">${n}</span>${d ? `<span class="row-d">${d}</span>` : ""}</span></button>`).join(""),
};

export const probe = {
  html: () => `<button type="button" class="row" data-do="probe" ${job ? "disabled" : ""}><span class="row-x"><span class="row-t">测试连接</span>${tested ? '<span class="row-d ok">连接正常，凭据可用</span>' : ""}</span>${job?.k === "probe" ? '<span class="row-v">正在连接</span>' : icon("network_wifi", "end")}</button>`,
  act: () => run("probe", 900, () => (tested = true)),
};
