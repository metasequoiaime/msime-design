# Windows 设计参考

## all-design-reference.html（统一组件参考稿）

Windows 端全部组件的统一设计参考稿：源码在 `windows/index.html`，运行 `pnpm run build` 生成 `windows/all-design-reference.html`（单文件 HTML，可直接双击离线打开）。也可以用 `pnpm run dev` 实时预览 <http://localhost:5173/windows/index.html>。

一个界面内集中展示并联动深浅色主题：

- **设置窗口**：内嵌 `settings-design-reference.html?embed=1`，19 个设置页面完整可交互（859 × 693 设计尺寸，页面按 1.1 倍预览）。
- **悬浮工具栏**：6 项默认布局（输入状态、全角 / 半角、中英文标点、简 / 繁、表情、设置），Fluent 外观，196 × 35。
- **候选窗**：Fluent 皮肤竖排 / 横排两种排列，6 个候选；首行是 15px 的 preedit 与光标，候选字 18px。字号、行高、配色、圆角和阴影与设置窗口外观页的候选窗预览一致，改一处时同步另一处。候选项有悬停和按下效果，点击后模拟上屏：窗口收起，稍后恢复。
- **托盘菜单**：悬浮工具栏开关、输入方案子菜单（全拼 / 双拼 / 五笔；原生仅在装有注音词库时才显示注音）、表情 / 符号面板、手写识别板、屏幕键盘、语音输入、设置、关于。主菜单宽 122，子菜单按内容收紧、勾号在右侧，行高 22、左右内边距 4px、字号 12px、图标 14px。可悬停和点击（模拟）：悬停「输入方案」展开子菜单，开关联动本页的悬浮工具栏，点选其他项后菜单收起再重新出现。图标取自 MSIME-Windows 的 `tray_menu_presenter.cpp`；尺寸是重新设计的紧凑方案，原生目前仍是 200 / 120 宽、行高 36。
- **光标状态提示**：中 / 英 / 繁与标点双槽位徽标，30px 高，标点提示为 64px 标点槽加 30px 模式槽，配色跟随皮肤；参考稿画成 6px 圆角，原生目前是直角。
- **表情面板与二级页面**：主面板 440 × 500，6 个顶部分类标签（图标使用 Segoe Fluent Icons）、搜索框、表情与颜文字预览分组；另设 6 个 440 × 500 二级页面（表情分类、颜文字分组、贴纸 / GIF 空状态、剪贴板未开启 / 已开启），统一带返回按钮并可切换子分类。
- **符号面板**：独立 760 × 500 宽版窗口，标题栏与设置窗口一致（窗口标题「符号面板」，右上角 Windows 风格最小化 / 最大化 / 关闭按钮，使用 Segoe Fluent Icons Chrome 图标）；左侧 15 个分类侧边栏模仿设置窗口（13px 小图标、紧凑留白、左侧 3×16 胶囊指示条并带切换动画、无分类标题），右侧搜索框、单击复制 / 多选组合模式与 8 列符号卡片网格；每张卡片展示符号与 Unicode 码位，支持分类切换、搜索过滤、点击复制与多选组合。
- **屏幕键盘**：760 × 280，Reshaped 风格重新设计；5 行紧凑布局、4px 键距、修饰键淡色底，支持 Shift / Caps / Ctrl / Win / Alt 状态切换与按键反馈。
- **手写识别板**：680 × 380，Reshaped 风格重新设计；左侧书写画布（可直接书写、撤销、重写），右侧 4 × 3 候选网格，点击候选直接上屏（可在设置里改为复制）。
- **语音输入浮层与结果卡片**：聆听 78 × 32、处理 / 识别 112 × 40、操作条 142 × 40、转录 420 × 112、结果卡片 390 × 172，规格对照 MSIME-Windows 的 `wave_overlay.cpp` 与 `voice_result_card.cpp`。
- 支持参数：`?mode=dark` / `?mode=light`、`?page=<id>`（设置窗口初始页面）。

## settings-design-reference.html

Windows 设置窗口的交互式设计参考稿，**构建产物**，单文件 HTML，直接双击用浏览器打开即可。

- **源码与开发**：源码在 `settings/index.html` + `src/`（`main.js`、`theme.css`、`overrides.css`、`tip.js`）。在仓库根目录运行 `pnpm run dev` 实时预览 <http://localhost:5173/windows/settings/index.html>，修改后运行 `pnpm run build` 重新生成本文件（Vite 多页构建 + `vite-plugin-singlefile` 内联打包，同时生成 `windows/all-design-reference.html`）。请勿直接编辑本文件，改源码后重新构建。
- **设计风格来自 [Reshaped](https://reshaped.so)**：React 组件与 Reshaped 的 `slate` 主题样式内联打包在文件里，页面里使用的 `View`、`Card`、`Button`、`Select`、`Switch`、`Checkbox`、`Radio`、`Table` 等都是 Reshaped 的组件风格；`src/overrides.css` 只放对它的局部尺寸、间距和颜色调整。Reshaped 只用于参考稿，不是产品依赖，原生设置窗口也不链接它。
- 原生设置窗口（MSIME-Windows 仓库的 `server/src/settings/native/`）按这份参考稿对齐，配色与字号 token 由该仓库的 `native_settings_theme.h` 引用。**实际界面以原生实现为准**：改设置页元素、文案或皮肤时，同步这份 HTML，使每个页面和元素与真实设置窗口一致。
- 页面顶部的站点标题栏（`site/`）只用于预览，不属于真实窗口；被统一参考稿内嵌（`?embed=1`）时隐藏标题栏并去掉外边距。
- 皮肤页按皮肤清单生成：内置皮肤取 MSIME-Windows 仓库的 `skins/default/<id>/skin.toml`，官方贴图皮肤和外部皮肤取 `skins/<id>/skin.toml`；页面列出随包分发的皮肤，并额外包含仓库里的 `anime-demo` 演示皮肤（其余素材授权未核实的演示皮肤不列出）。预览的配色、圆角、边框、背景和挂件来自各皮肤的清单，候选文字与辅助码示例与原生预览一致。
- 页面里用到的图标以 lucide 兜底；Windows 上检测到 `Segoe Fluent Icons` / `Segoe MDL2 Assets` 时按原生实现使用同套图标字形。

### 预览参数

| URL 参数 | 作用 |
|---|---|
| `?page=<id>` | 打开指定页面：`input`、`helpcode`、`ai`、`translation`、`shortcut`、`dict`、`appearance`、`skin`、`toolbar`、`voice`、`screenkb`、`handwriting`、`tools`、`stats`、`sync`、`help`、`about`、`feedback`、`advanced` |
| `?mode=dark` | 深色模式（`light` 为浅色；默认跟随标题栏的选择） |
| `?open=<n>` | 自动展开内容区第 n 个下拉框，便于看下拉状态 |
| `?embed=1` | 嵌入统一组件参考稿时隐藏站点标题栏并去掉外边距 |
| `?full` / `?sb` | 调试用：页面高度自适应 / 显示滚动条 |

页面顺序与分组：输入 / 个性化 / 工具 / 数据 / 支持 / 其他，和原生设置窗口侧栏一致。

### 维护

- 新增或修改设置项时，同时更新 MSIME-Windows 的 `installer/default_config/config.default.toml`、`server/assets/config/config.toml`、`server/src/settings/settings_app.cpp` 的读写映射，以及这里的参考稿。
- 新增或修改皮肤时，把 MSIME-Windows `skins/` 里的清单和素材更新后，同步更新本文件的皮肤数据与预览；参考稿必须能反映随包皮肤的实际名称、说明、版本和外观。
- 设置窗口窗口尺寸、1.1 倍页面缩放、标题栏和控件规格统一在 `src/overrides.css` 与 `src/theme.css` 的自定义规则里，改尺寸时先和原生默认窗口大小核对。
- 手写识别板、屏幕键盘、表情面板（含二级页面）与独立符号面板为按设置窗口的 Reshaped 风格重新设计的方案，尺寸与交互在 `windows/index.html` 中维护。

## floating-toolbar-design-reference.html

Windows 悬浮工具栏的默认设计稿（单文件 HTML，由 `toolbar/index.html` 构建）。默认 6 项：输入状态（中/英/日）、全角/半角、中英文标点、简/繁、表情、设置；图标来自 `assets/fluent-icons/`（Segoe Fluent Icons 转 SVG），工具栏采用 Fluent 主题颜色、35px 高、8px 圆角；图标槽位 22px，视觉图标缩为 20px。页面支持明暗切换与点击状态图标切换状态。
