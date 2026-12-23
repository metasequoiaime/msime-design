# Segoe Fluent Icons → SVG

悬浮工具栏用到的 Segoe Fluent Icons 字形已转为独立 SVG（`viewBox="0 0 2048 2048"`，`fill="currentColor"`，可直接内联或作为图片使用）。源字形取自 Windows 11 的 `C:\Windows\Fonts\SegoeIcons.ttf`（Segoe Fluent Icons），供设计参考稿离线复用，不依赖系统字体。

| 文件 | 码位 | 用途 / 回退文字 |
|---|---|---|
| `status-ja.svg` | U+E7DE | 输入状态：日文（日） |
| `status-cn.svg` | U+E982 | 输入状态：中文（中） |
| `status-en.svg` | U+E983 | 输入状态：英文（英） |
| `width-half.svg` | U+EC46 | 半角（半） |
| `width-full.svg` | U+F138 | 全角（全） |
| `punct-en.svg` | U+F110 | 英文标点（,） |
| `punct-cn.svg` | U+F111 | 中文标点（。） |
| `script-simp.svg` | U+E88D | 简体（简） |
| `script-trad.svg` | U+E88C | 繁体（繁） |
| `recent.svg` | U+F6B8 | 表情面板：最近 |
| `emoji.svg` | U+E76E | 表情面板 / 悬浮工具栏：表情（表） |
| `sticker.svg` | U+F4AA | 表情面板：贴纸 |
| `gif.svg` | U+F4A9 | 表情面板：GIF |
| `kaomoji.svg` | U+ED59 | 表情面板：颜文字 |
| `symbols.svg` | U+F6BA | 表情面板：符号 |
| `clipboard.svg` | U+E77F | 表情面板：剪贴板 |
| `search.svg` | U+E721 | 表情面板：搜索 |
| `chrome-minimize.svg` | U+E921 | 符号面板标题栏：最小化（ChromeMinimize） |
| `chrome-maximize.svg` | U+E922 | 符号面板标题栏：最大化（ChromeMaximize） |
| `chrome-close.svg` | U+E8BB | 符号面板标题栏：关闭（ChromeClose） |
| `keyboard.svg` | U+E765 | 屏幕键盘（键） |
| `handwriting.svg` | U+EE56 | 手写（手） |
| `settings.svg` | U+E713 | 设置（设） |

设计稿位置：

- `windows/toolbar/index.html` → 构建产物 `windows/floating-toolbar-design-reference.html`
- `macos/toolbar/index.html` → 构建产物 `macos/floating-toolbar-design-reference.html`
