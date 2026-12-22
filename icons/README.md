# 图标参考稿

水杉输入法设置应用图标的独立设计参考页。

- 源码：`index.html`（Vite 入口 `icons/index.html`）
- 构建产物：`icons/app-icon-design-reference.html`（单文件，可离线双击打开）
- 资产：
  - `../assets/msime-app-icon.svg`：默认应用图标，暗色底板 `#252525`（产品设置 app 的 `msime.icns` 由此生成）
  - `../assets/msime-app-icon.png`：从 macOS 设置应用导出的 1024×1024 PNG 原图（Dock / 启动台实际使用的图标）
  - `../assets/msime-app-icon-light.svg`：白色底板 `#FFFFFF` 版本
  - `../assets/msime-logo.svg`：不带底板的品牌几何 Logo

页面展示 320 / 160 / 96 / 64 / 40 / 24 等尺寸，以及明暗底板对照和配色 token；支持 `?mode=light` 切换页面背景。

```sh
pnpm run dev # http://localhost:5173/icons/index.html
pnpm run build
```
