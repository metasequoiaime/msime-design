# 水杉输入法设计参考（msime-design）

本仓库整理水杉输入法各平台的界面设计参考稿和功能设计资料，不包含产品运行时资源，也不参与各平台产品的构建。

## 本地预览与构建

工程使用 Vite 多页构建，源码在各平台目录下；各目录里的 `settings-design-reference.html` / `keyboard-design-reference.html` / `app-icon-design-reference.html` 是构建产物（单文件、可离线双击打开，已提交到仓库）。

```bash
pnpm install
pnpm run dev     # 实时预览：访问 http://localhost:5173/windows/index.html 或 /macos/index.html
pnpm run build   # 重新生成各平台参考稿单文件（含 Windows / macOS 统一组件参考稿）
```

开发时修改 `<平台>/src/` 或 `<平台>/index.html`，dev 服务器会热更新；改完运行 `pnpm run build` 同步产物。

## 内容的组织

- 各平台的设计参考稿放在对应平台目录下：源码在 `index.html` + `src/`，构建产物是单文件参考稿。Windows 与 macOS 都把全部组件集中在统一组件参考稿里：Windows 的是 `windows/all-design-reference.html`（源码 `windows/index.html`），设置窗口子稿是 `windows/settings-design-reference.html`（源码 `windows/settings/index.html` 与 `windows/src/`）；macOS 的是 `macos/all-design-reference.html`，设置窗口子稿是 `macos/settings-design-reference.html`；Android 为 `keyboard-design-reference.html`。
- 后续其他平台（macOS、Linux 等）的界面设计，以及输入法功能设计文档，都整理在本仓库。
- **Windows / macOS 参考稿使用 [Reshaped](https://reshaped.so) 的组件与主题风格**：React 组件与 Reshaped 的 `slate` 主题样式内联打包在各自的单文件 HTML 里；Reshaped 只用于设计参考稿，不是产品依赖。
- **Android 键盘参考稿**按 msime-android 的 Gboard 1:1 规格与 Material You 配色还原，内嵌 Noto Sans SC 子集字体，无外部依赖。

## 目录

| 路径 | 说明 |
|---|---|
| [`windows/index.html`](windows/index.html) | Windows 统一组件参考稿的 Vite 入口（设置、工具栏、候选窗、托盘菜单、状态提示、表情面板、屏幕键盘、手写识别板、语音输入） |
| `windows/all-design-reference.html` | Windows 统一组件参考稿构建产物，可直接双击离线打开 |
| [`windows/settings/index.html`](windows/settings/index.html)、`windows/src/` | Windows 设置窗口参考稿的 Vite 入口与源码 |
| `windows/settings-design-reference.html` | Windows 设置窗口的交互式设计参考稿构建产物，直接双击用浏览器打开 |
| [`windows/README.md`](windows/README.md) | Windows 参考稿的说明、预览参数与维护约定 |
| [`macos/index.html`](macos/index.html) | macOS 统一组件参考稿的 Vite 入口与源码（设置、工具栏、候选窗、菜单、面板、键盘、手写、语音等集中在一个界面） |
| `macos/all-design-reference.html` | macOS 统一组件参考稿构建产物，可直接双击离线打开 |
| [`macos/settings/index.html`](macos/settings/index.html)、`macos/src/` | macOS 设置窗口参考稿的 Vite 入口与源码 |
| `macos/settings-design-reference.html` | macOS 设置窗口的交互式设计参考稿构建产物，标题栏按 macOS 样式显示 |
| [`macos/README.md`](macos/README.md) | macOS 参考稿的说明与维护约定 |
| [`index.html`](index.html) | dev 预览总入口页 |
| [`android/index.html`](android/index.html)、`android/src/` | Android 键盘参考稿的 Vite 入口与源码 |
| `android/keyboard-design-reference.html` | Android 键盘设计参考稿构建产物（深色 / 浅色可切换，411dp 宽 Gboard 规格） |
| [`android/README.md`](android/README.md) | Android 键盘参考稿的说明与维护约定 |
| [`windows/toolbar/index.html`](windows/toolbar/index.html) | Windows 悬浮工具栏默认设计稿源码（悬浮工具栏） |
| `windows/floating-toolbar-design-reference.html` | Windows 悬浮工具栏默认设计稿构建产物 |
| [`macos/toolbar/index.html`](macos/toolbar/index.html) | macOS 悬浮工具栏默认设计稿源码 |
| `macos/floating-toolbar-design-reference.html` | macOS 悬浮工具栏默认设计稿构建产物 |
| [`assets/fluent-icons/`](assets/fluent-icons/README.md) | 悬浮工具栏用到的 Segoe Fluent Icons 转 SVG 图标 |
| [`icons/index.html`](icons/index.html) | 水杉设置应用图标参考稿源码（暗色 / 白色底板、品牌 Logo 与尺寸对照） |
| `icons/app-icon-design-reference.html` | 应用图标参考稿构建产物（`assets/msime-app-icon.svg` 等） |
| [`assets/msime-app-icon.svg`](assets/msime-app-icon.svg) | 设置应用图标（暗色底板 `#252525`） |
| [`assets/msime-app-icon-light.svg`](assets/msime-app-icon-light.svg) | 设置应用图标（白色底板 `#FFFFFF`） |
