import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// 各设计参考稿入口；构建时每个入口都会重新生成对应目录下的单文件参考稿。
const pages = [
  { name: "windows", entry: "windows/index.html", artifact: "windows/all-design-reference.html" },
  { name: "windows-settings", entry: "windows/settings/index.html", artifact: "windows/settings-design-reference.html" },
  { name: "macos", entry: "macos/index.html", artifact: "macos/all-design-reference.html" },
  { name: "macos-settings", entry: "macos/settings/index.html", artifact: "macos/settings-design-reference.html" },
  { name: "android", entry: "android/index.html", artifact: "android/all-design-reference.html" },
  { name: "android-keyboard", entry: "android/keyboard/index.html", artifact: "android/keyboard-design-reference.html" },
  {
    name: "windows-toolbar",
    entry: "windows/toolbar/index.html",
    artifact: "windows/floating-toolbar-design-reference.html",
  },
  {
    name: "macos-toolbar",
    entry: "macos/toolbar/index.html",
    artifact: "macos/floating-toolbar-design-reference.html",
  },
  {
    name: "icons",
    entry: "icons/index.html",
    artifact: "icons/app-icon-design-reference.html",
  },
];
// 首页只进 dist，仓库里直接用源码 index.html
const home = { name: "home", entry: "index.html" };
const root = fileURLToPath(new URL(".", import.meta.url));

/**
 * 构建时先把公共外壳（site/site.css、site/site.js）原样内联进页面：
 * site.js 要在 <head> 里同步执行，不能走 Vite 的模块打包。
 */
function inlineSiteShell() {
  const read = (name) => readFileSync(resolve(root, "site", name), "utf8");
  return {
    name: "inline-site-shell",
    apply: "build",
    transformIndexHtml: {
      order: "pre",
      handler: (html) =>
        html
          .replace(/<link rel="stylesheet" href="[./]*site\/site\.css" \/>/, () => `<style>\n${read("site.css")}</style>`)
          .replace(/<script src="[./]*site\/site\.js"><\/script>/, () => `<script>\n${read("site.js")}</script>`),
    },
  };
}

/**
 * 把每个入口自己的 CSS 与 JS（Vite 按入口分片产出）分别内联回对应的 index.html，
 * 生成可离线双击打开的单文件参考稿，同时避免多个入口的样式互相串入。
 */
function inlinePerEntrySingleFile() {
  return {
    name: "inline-per-entry-single-file",
    enforce: "post",
    closeBundle() {
      for (const p of pages) {
        const distHtml = resolve(root, "dist", p.entry);
        let html = readFileSync(distHtml, "utf8");

        // 内联本入口的样式表
        html = html.replace(
          /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,
          (_m, href) => {
            const cssPath = resolve(dirname(distHtml), href);
            return `<style>${readFileSync(cssPath, "utf8")}</style>`;
          },
        );

        // 移除 modulepreload（单文件内联后无外部 chunk）
        html = html.replace(/<link rel="modulepreload"[^>]*>\s*/g, "");

        // 内联本入口的模块脚本
        html = html.replace(
          /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g,
          (_m, src) => {
            const jsPath = resolve(dirname(distHtml), src);
            return `<script type="module" crossorigin>\n${readFileSync(jsPath, "utf8")}\n</script>`;
          },
        );

        const artifact = resolve(root, p.artifact);
        writeFileSync(distHtml, html);
        writeFileSync(artifact, html);
        // dist 里也放一份产物：统一参考稿的 iframe 按产物文件名引用设置窗口
        mkdirSync(dirname(resolve(root, "dist", p.artifact)), { recursive: true });
        writeFileSync(resolve(root, "dist", p.artifact), html);
        console.log(`已生成 ${p.artifact}`);
      }
    },
  };
}

export default defineConfig({
  // 多页应用：不做 SPA history 回退，直接按路径访问各平台入口
  appType: "mpa",
  base: "./",
  build: {
    outDir: "dist",
    // 单文件内联：不需要 modulepreload（否则会残留指向外部 chunk 的 link）
    modulePreload: false,
    // 所有资源（字体、图标）内联进各自的产物
    assetsInlineLimit: 100000000,
    chunkSizeWarningLimit: 100000000,
    rollupOptions: {
      input: Object.fromEntries([home, ...pages].map((p) => [p.name, p.entry])),
    },
  },
  plugins: [inlineSiteShell(), inlinePerEntrySingleFile()],
});
