# 水杉输入法设计参考（msime-design）

本仓库整理水杉输入法各平台的界面设计参考稿和功能设计资料，不包含产品运行时资源，也不参与各平台产品的构建。

## 本地预览与构建

工程使用 Vite 多页构建，源码在各平台目录下，`settings-design-reference.html` 是构建产物（单文件、可离线双击打开，已提交到仓库）。

```bash
pnpm install
pnpm run dev     # 实时预览：访问 http://localhost:5173/windows/index.html 或 /macos/index.html
pnpm run build   # 重新生成各平台的 settings-design-reference.html 单文件
```

开发时修改 `<平台>/src/` 下的 main.js / theme.css / overrides.css / tip.js 或 `<平台>/index.html`，dev 服务器会热更新；改完运行 `pnpm run build` 同步产物。

## 内容的组织

- 各平台的设计参考稿放在对应平台目录下：源码在 `index.html` + `src/`，构建产物是 `settings-design-reference.html`。
- 后续其他平台（macOS、Linux 等）的界面设计，以及输入法功能设计文档，都整理在本仓库。
- **设计参考稿目前使用 [Reshaped](https://reshaped.so) 的组件与主题风格**：React 组件与 Reshaped 的 `slate` 主题样式内联打包在各自的单文件 HTML 里；Reshaped 只用于设计参考稿，不是产品依赖。

## 目录

| 路径 | 说明 |
|---|---|
| [`windows/index.html`](windows/index.html)、`windows/src/` | Windows 设置窗口参考稿的 Vite 入口与源码 |
| `windows/settings-design-reference.html` | Windows 设置窗口的交互式设计参考稿构建产物，直接双击用浏览器打开 |
| [`windows/README.md`](windows/README.md) | Windows 参考稿的说明、预览参数与维护约定 |
| [`macos/index.html`](macos/index.html)、`macos/src/` | macOS 设置窗口参考稿的 Vite 入口与源码 |
| `macos/settings-design-reference.html` | macOS 设置窗口的交互式设计参考稿构建产物，标题栏按 macOS 样式显示 |
| [`macos/README.md`](macos/README.md) | macOS 参考稿的说明与维护约定 |
| [`index.html`](index.html) | dev 预览总入口页 |
| `android/` | Android 平台设计目录，目前为空，后续补充 |
