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
- **所有页面共用一套外壳**（`site/`），风格与主站 [msime.app](https://msime.app) 一致：常驻顶部的标题栏（点 logo 回首页、平台导航、外观面板：主题亮 / 暗 / 跟随系统，季节皮肤自动 / 春 / 夏 / 秋 / 冬，与主站相同；季节只影响页面外壳，不影响参考稿组件）、标题栏下一层的组件导航（在 `site/site.js` 的 `COMPONENTS` 维护，单独的设置窗口和工具栏页同样显示）、页面标题、卡片外框和画布底色。页面里用 `<site-header page="…">` 引入，新增页面时在 `site/site.js` 的 `PAGES` 登记。标题栏、组件导航与正文共用 `--site-width`，左右边缘对齐。外壳变量一律带 `--site-` 前缀，标题栏用 Shadow DOM 隔离，不影响参考稿组件本身的样式。
- 页面上只放组件标题和尺寸，不写大段说明；规格与交互细节写在各平台的 README。
- 明暗主题各页共用，默认跟随系统，点标题栏右侧按钮切换后会记住；`?mode=dark` / `?mode=light` 可临时指定。
- **Windows / macOS 参考稿使用 [Reshaped](https://reshaped.so) 的组件与主题风格**：React 组件与 Reshaped 的 `slate` 主题样式内联打包在各自的单文件 HTML 里；Reshaped 只用于设计参考稿，不是产品依赖。
- **Android 参考稿**是给 C++ 版安卓端用的整套界面（设置、键盘布局、键盘面板、平板双栏、颜色与尺寸规格），原生 JS 编写，无外部依赖；皮肤默认随站点季节变化。
- **Android 键盘标注稿**按 msime-android 的 Gboard 1:1 规格与 Material You 配色还原，内嵌 Noto Sans SC 子集字体，无外部依赖。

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
| [`index.html`](index.html) | 总览首页，可直接双击打开 |
| [`site/`](site/) | 公共外壳：标题栏、主题、与主站一致的配色 token，构建时内联进各参考稿 |
| [`android/index.html`](android/index.html)、`android/src/app/` | Android 界面参考稿的 Vite 入口与源码 |
| `android/all-design-reference.html` | Android 界面参考稿构建产物，可直接双击离线打开 |
| [`android/keyboard/index.html`](android/keyboard/index.html)、`android/src/keyboard.*` | Android 26 键标注稿的 Vite 入口与源码 |
| `android/keyboard-design-reference.html` | Android 键盘设计参考稿构建产物（深色 / 浅色可切换，411dp 宽 Gboard 规格） |
| `android/key-slide-design-reference.html` | Android 按键轻扫动画的交互稿（手写单文件，无构建步骤）：可拖动、自动演示、慢放，「弹出标签」「键面替换」可多选 |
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
