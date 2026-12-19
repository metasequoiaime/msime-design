import { copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// 各平台的设置参考稿入口；构建时每个入口都会重新生成
// <platform>/settings-design-reference.html 单文件参考稿。
const platforms = ["windows", "macos"];
const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  // 多页应用：不做 SPA history 回退，直接按路径访问各平台入口
  appType: "mpa",
  base: "./",
  build: {
    outDir: "dist",
    // 单文件内联：不需要 modulepreload（否则会残留指向外部 chunk 的 link）
    modulePreload: false,
    // 参考稿要求单文件、离线双击可开：所有资源内联
    assetsInlineLimit: 100000000,
    chunkSizeWarningLimit: 100000000,
    cssCodeSplit: false,
    rollupOptions: {
      input: Object.fromEntries(
        platforms.map((p) => [p, `${p}/index.html`]),
      ),
    },
  },
  plugins: [
    viteSingleFile(),
    {
      name: "publish-reference-artifacts",
      closeBundle: {
        sequential: true,
        handler() {
          for (const p of platforms) {
            copyFileSync(
              `${root}dist/${p}/index.html`,
              `${root}${p}/settings-design-reference.html`,
            );
            console.log(`已生成 ${p}/settings-design-reference.html`);
          }
        },
      },
    },
  ],
});
