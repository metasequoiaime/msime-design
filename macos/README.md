# macOS 设计参考

## settings-design-reference.html

从 Windows 设置窗口参考稿中拆出的 macOS 版交互式设计参考稿，**构建产物**（单文件 HTML，用浏览器打开即可）；窗口标题栏按 macOS 样式固定显示红黄绿交通灯，不再切换 Windows 标题栏。

- **字体**：正文与标题使用 `--apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "PingFang SC", …`，英文走 macOS 首选的 SF，中文走苹方（PingFang SC）；等宽字体优先 `SF Mono`。定义在 `src/theme.css` 的 `--rs-font-family-body` / `--rs-font-family-monospace`。
- **窗口与字号**：按原生 macOS 设置窗口 1:1 点布局（窗口 859×693 点、侧栏 200px、标题栏 32px），字号与 macOS 系统设置一致（页面标题 20 / 正文与侧栏 13 / 次要说明 11），不再套用 Windows 4K 150% 的 1.1 倍缩放。
- **源码与开发**：源码在本目录的 `index.html` + `src/`。在仓库根目录运行 `pnpm run dev` 实时预览 <http://localhost:5173/macos/index.html>，修改后运行 `pnpm run build` 重新生成本文件。请勿直接编辑本文件，改源码后重新构建。
- **设计风格来自 [Reshaped](https://reshaped.so)**：React 组件与 Reshaped 的 `slate` 主题样式内联打包在文件里，页面里使用的组件均为 Reshaped 风格；`src/overrides.css` 对应原来的 `<style id="design-overrides">`，只放对它的局部尺寸、间距和颜色调整。Reshaped 只用于设计参考稿，不是产品依赖。
- 参考稿顶部的「参考稿预览」工具条（深浅色切换）只用于预览，不属于真实窗口。
- 支持与 Windows 参考稿相同的页面和预览参数：`?page=<id>`、`?mode=dark`、`?open=<n>`、`?full`、`?sb`。

### 维护

- 其他 macOS 专属页面和交互设计继续放在本目录；跨平台共用的功能设计后续在仓库根 README 的索引中登记。

## floating-toolbar-design-reference.html

macOS 悬浮工具栏的默认设计稿（单文件 HTML，由 `toolbar/index.html` 构建）。布局与图标与 Windows 版一致（`assets/fluent-icons/` 的 Segoe Fluent Icons 转 SVG），采用 macOS 的纯色表面与纯色背景（深色 `#1c1c1e` / 浅色 `#e8e8ed`）、轻描边、SF / 苹方字体与圆角风格；工具栏高 30px，图标槽位 18px、视觉图标 16px（图标比槽位小一圈）；支持明暗切换与点击状态图标切换状态。
