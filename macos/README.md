# macOS 设计参考

## settings-design-reference.html

从 Windows 设置窗口参考稿中拆出的 macOS 版交互式设计参考稿，单文件 HTML，用浏览器打开即可；窗口标题栏按 macOS 样式固定显示红黄绿交通灯，不再切换 Windows 标题栏。

- **设计风格来自 [Reshaped](https://reshaped.so)**：React 组件与 Reshaped 的 `slate` 主题样式内联打包在文件里，页面里使用的组件均为 Reshaped 风格；文件末尾的 `<style id="design-overrides">` 只放对它的局部尺寸、间距和颜色调整。Reshaped 只用于设计参考稿，不是产品依赖。
- 参考稿顶部的「参考稿预览」工具条（深浅色切换）只用于预览，不属于真实窗口。
- 支持与 Windows 参考稿相同的页面和预览参数：`?page=<id>`、`?mode=dark`、`?open=<n>`、`?full`、`?sb`。

### 维护

- 其他 macOS 专属页面和交互设计继续放在本目录；跨平台共用的功能设计后续在仓库根 README 的索引中登记。
