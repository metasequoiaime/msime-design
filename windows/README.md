# Windows 设计参考

## settings-design-reference.html

Windows 设置窗口的交互式设计参考稿，**构建产物**，单文件 HTML，直接双击用浏览器打开即可。

- **源码与开发**：源码在本目录的 `index.html` + `src/`（`main.js`、`theme.css`、`overrides.css`、`tip.js`）。在仓库根目录运行 `pnpm run dev` 实时预览 <http://localhost:5173/windows/index.html>，修改后运行 `pnpm run build` 重新生成本文件（Vite 多页构建 + `vite-plugin-singlefile` 内联打包，同时生成 `macos/settings-design-reference.html`）。请勿直接编辑本文件，改源码后重新构建。
- **设计风格来自 [Reshaped](https://reshaped.so)**：React 组件与 Reshaped 的 `slate` 主题样式内联打包在文件里，页面里使用的 `View`、`Card`、`Button`、`Select`、`Switch`、`Checkbox`、`Radio`、`Table` 等都是 Reshaped 的组件风格；`src/overrides.css` 对应原来的 `<style id="design-overrides">`，只放对它的局部尺寸、间距和颜色调整。Reshaped 只用于这份参考稿，不是产品依赖，原生设置窗口也不链接它。
- 原生设置窗口（MSIME-Windows 仓库的 `server/src/settings/native/`）按这份参考稿对齐，配色与字号 token 由该仓库的 `native_settings_theme.h` 引用。**实际界面以原生实现为准**：改设置页元素、文案或皮肤时，同步这份 HTML，使每个页面和元素与真实设置窗口一致。
- 参考稿顶部的「参考稿预览」工具条（Windows/macOS、深浅色）只用于预览，不属于真实窗口。
- 皮肤页按皮肤清单生成：内置皮肤取 MSIME-Windows 仓库的 `skins/default/<id>/skin.toml`，官方贴图皮肤和外部皮肤取 `skins/<id>/skin.toml`；页面列出随包分发的皮肤，并额外包含仓库里的 `anime-demo` 演示皮肤（其余素材授权未核实的演示皮肤不列出）。预览的配色、圆角、边框、背景和挂件来自各皮肤的清单，候选文字与辅助码示例与原生预览一致。
- 页面里用到的图标以 lucide 兜底；Windows 上检测到 `Segoe Fluent Icons` / `Segoe MDL2 Assets` 时按原生实现使用同套图标字形。

### 预览参数

| URL 参数 | 作用 |
|---|---|
| `?page=<id>` | 打开指定页面：`input`、`helpcode`、`ai`、`translation`、`shortcut`、`dict`、`appearance`、`skin`、`toolbar`、`voice`、`screenkb`、`handwriting`、`tools`、`stats`、`sync`、`help`、`about`、`feedback`、`advanced` |
| `?mode=dark` | 深色模式（默认跟随参考稿自己的浅色系统值） |
| `?open=<n>` | 自动展开内容区第 n 个下拉框，便于看下拉状态 |
| `?full` / `?sb` | 调试用：页面高度自适应 / 显示滚动条 |

页面顺序与分组：输入 / 个性化 / 工具 / 数据 / 支持 / 其他，和原生设置窗口侧栏一致。

### 维护

- 新增或修改设置项时，同时更新 MSIME-Windows 的 `installer/default_config/config.default.toml`、`server/assets/config/config.toml`、`server/src/settings/settings_app.cpp` 的读写映射，以及这里的参考稿。
- 新增或修改皮肤时，把 MSIME-Windows `skins/` 里的清单和素材更新后，同步更新本文件的皮肤数据与预览；参考稿必须能反映随包皮肤的实际名称、说明、版本和外观。
- 设置窗口窗口尺寸、1.1 倍页面缩放、标题栏和控件规格统一在 `src/overrides.css` 与 `src/theme.css` 的自定义规则里，改尺寸时先和原生默认窗口大小核对。

## floating-toolbar-design-reference.html

Windows 悬浮工具栏的默认设计稿（单文件 HTML，由 `toolbar/index.html` 构建）。默认 6 项：输入状态（中/英/日）、全角/半角、中英文标点、简/繁、表情、设置；图标来自 `assets/fluent-icons/`（Segoe Fluent Icons 转 SVG），工具栏采用 Fluent 主题颜色、35px 高、8px 圆角；图标槽位 22px，视觉图标缩为 20px。页面支持明暗切换与点击状态图标切换状态。
