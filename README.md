# 水杉输入法设计参考（msime-design）

本仓库整理水杉输入法各平台的界面设计参考稿和功能设计资料，不包含产品运行时资源，也不参与各平台产品的构建。

## 内容的组织

- 各平台的设计参考稿放在对应平台目录下，文件名按页面或功能命名。
- 后续其他平台（macOS、Linux 等）的界面设计，以及输入法功能设计文档，都整理在本仓库。
- **设计参考稿目前使用 [Reshaped](https://reshaped.so) 的组件与主题风格**：React 组件与 Reshaped 的 `slate` 主题样式内联打包在各自的单文件 HTML 里；Reshaped 只用于设计参考稿，不是产品依赖。

## 目录

| 路径 | 说明 |
|---|---|
| [`windows/settings-design-reference.html`](windows/settings-design-reference.html) | Windows 设置窗口的交互式设计参考稿，直接双击用浏览器打开 |
| [`windows/README.md`](windows/README.md) | Windows 参考稿的说明、预览参数与维护约定 |
| [`macos/settings-design-reference.html`](macos/settings-design-reference.html) | macOS 设置窗口的交互式设计参考稿，标题栏按 macOS 样式显示 |
| [`macos/README.md`](macos/README.md) | macOS 参考稿的说明与维护约定 |
| `android/` | Android 平台设计目录，目前为空，后续补充 |
