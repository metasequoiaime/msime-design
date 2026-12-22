# macOS 设计参考

## all-design-reference.html（统一组件参考稿）

macOS 端全部组件的集中设计参考稿：源码在 `macos/index.html`，运行 `pnpm run build` 生成 `macos/all-design-reference.html`（单文件 HTML，可直接双击离线打开）。也可以用 `pnpm run dev` 实时预览 <http://localhost:5173/macos/index.html>。

一个界面内按 1:1 点尺寸集中展示并联动深浅色主题：

- **设置窗口**：内嵌 `settings-design-reference.html?embed=1`，19 个设置页面完整可交互（859 × 693 点）。
- **悬浮工具栏**：161 × 30 点、6 项默认布局、30 点高 / 8 点圆角 / 18 点图标槽位 / 16 点图标。
- **候选窗**：Fluent 竖排 160 × 234 点与默认横向 456 × 56 点两种排列，24 点行高、6 点行圆角、左侧 3 点选中条。
- **光标状态提示**：30 点高徽标（中 / 英 / 全 / 半 / 繁 / 简及标点双槽位）。
- **表情面板**：440 × 500 点，Reshaped 卡片风格；紧凑搜索框、最近 / 表情 / 颜文字 3 个分类标签（图标使用 Segoe Fluent Icons）、8 列表情网格与 4 列颜文字网格，支持分类切换、搜索过滤和点击复制。
- **符号面板**：440 × 500 点，独立符号选择面板；常用 / 箭头 / 数学 / 标点 / 货币 / 序号 / 形状 / 更多 / 剪贴板分页，8 列符号网格，支持分类切换、搜索过滤和点击复制。
- **屏幕键盘**：760 × 280 点，5 行紧凑布局、标题 26 点、外边距 6 点、键间距 3.5 点、键高 46.8 点。
- **手写识别板**：720 × 440 点，左侧 286 点书写画布、右侧 4 × 3 候选格与画布上下对齐、底部撤销 / 重写按钮。
- **语音输入浮层与结果卡片**：紧凑聆听态 78 × 32、处理 / 识别态 112 × 40、转录态 340 × 100、操作条 142 × 40、结果卡片 340 × 161 点。
- 支持参数：`?mode=dark` / `?mode=light`。

所有尺寸、间距、圆角、字号和颜色均按 `msime-macos` 原生 C++ 渲染常量同步；主题切换同时更新内嵌设置窗口的 `mode`。面板类工具（表情 / 符号 / 屏幕键盘 / 手写识别板 / 语音浮层）统一采用 Reshaped 默认 slate 蓝强调色与中性表面，不再使用旧紫色系；面板标签底部选中条为 16 × 3 点水平胶囊，与设置侧栏的 `.nav-indicator` 同款。

### 后续 TODO

- 表情面板暂不包含贴纸（表情包）和 GIF，后续再接入。

## settings-design-reference.html（设置窗口子参考稿）

设置窗口的独立交互式设计参考稿（859 × 693 点，标题栏按 macOS 样式固定显示红黄绿交通灯）。源码在 `macos/settings/index.html` + `macos/src/`，`macos/src/overrides.css` 负责局部尺寸与颜色对齐。

- **字体与字号**：SF / 苹方；页面标题 20、正文与侧栏 13、次要说明 11。
- **设计风格来自 [Reshaped](https://reshaped.so)**：React 组件与 Reshaped 的 `slate` 主题样式内联打包；Reshaped 只用于设计参考稿，不是产品依赖。
- 参考稿顶部的「参考稿预览」工具条只用于预览；被统一参考稿内嵌（`?embed=1`）时会隐藏该工具条并去掉外边距。
- 支持参数：`?page=<id>`、`?mode=dark`、`?open=<n>`、`?full`、`?sb`、`?embed=1`。

## floating-toolbar-design-reference.html

独立保留的 macOS 悬浮工具栏参考稿（由 `toolbar/index.html` 构建）；统一参考稿中已包含同步后的工具栏组件与深浅色样式。

### 维护

- macOS 专属组件都统一维护在 `macos/index.html`；设置窗口继续维护在 `macos/settings/index.html` 与 `macos/src/`，改动后执行 `pnpm run build` 同步所有构建产物。
