# Android 设计参考

## all-design-reference.html

安卓端整套界面的交互参考稿，供 Android 端实现使用。**构建产物**，双击即可离线打开；源码在 `index.html` 与 `src/app/`。画面不依赖安卓系统组件，颜色、尺寸、动效都给出明确数值，「设计规格」一节可供实现时核对尺寸与配色。

- **交互稿**：打开应用就是设置首页，键盘布局、尺寸、按键、九键和反馈设置集中在「外观」中。右侧可以跳到任意页面、布局和面板。
- **键盘布局**：全拼 26 / 9 / 14 键，小鹤、自然码、微软双拼，五笔 86，大千注音，笔画，手写，日语 9 / 26 键，英文，数字，符号。都能真实打字，词典是参考稿自带的小词典（`src/app/dict.js`），未收录的词打不出来属正常。
- **键盘面板**：展开候选、表情、剪贴板、翻译、皮肤、更多工具、语音、布局、文本编辑、AI 回复与润色、符号、键盘调节、单手、悬浮。
- **平板与折叠屏**：设置为左右双栏，键盘左右分离。
- **键盘预览**：外观和皮肤两页顶部是真键盘（与「试一试」同一个组件），改字体、字号、皮肤、键帽、布局、高度都立即反映；点一下预览进入试打。
- **手势**：长按空格语音输入，滑动空格移动光标，上滑字母输入角标，左滑或长按退格连续删除，长按逗号键打开表情，长按地球键选布局，长按回车换行。
- 地址参数：`?route=p/skin` 打开指定页面（`home`、`welcome`、`chat`、`p/<页面 id>`），`?route=chat&panel=clip` 打开指定面板。旧链接 `?route=p/screenkb` 跳到外观页。

### 源码

| 文件 | 内容 |
|---|---|
| `pages.js` | 全部设置页的数据：分组、标题、控件、选项与默认值 |
| `theme.js` | 由种子色计算 Material 3 角色色值（深浅各一套） |
| `state.js` | 设置状态与布局列表 |
| `ui.js`、`custom.js` | 手机、路由、设置行、弹层，以及统计、皮肤、词库等专用卡片 |
| `layouts.js`、`ime.js`、`panels.js`、`dict.js` | 键位、输入逻辑与手势、面板、小词典 |
| `models.js` | 可下载模型的清单、下载状态与界面（清单与 Windows C++ 版一致） |
| `sync.js` | 数据同步：手动上传、云端设备与恢复 |
| `chat.js` | 承载键盘的聊天页 |
| `main.js`、`sheet.css`、`app.css` | 总稿页面与样式 |
| `icons.js` | Material Symbols Rounded 图标（Apache-2.0） |

- 设置项以 Windows / macOS C++ 版设置页为准，手机特有的项（手势、键盘尺寸、振动、手写等）参照旧安卓版和常见手机输入法；桌面端已有的功能不要另起名目。桌面端有增删时同步修改 `pages.js`。
- 云服务、同步、更新、社区链接等都是示意，不会发出网络请求。
- 首道双拼的键位表在参考仓库里没有找到，暂未放入布局列表。

## keyboard-design-reference.html

Android 键盘的交互式界面设计参考稿，**构建产物**（单文件 HTML，双击用浏览器打开即可）。设计按 **msime-android** 仓库的实际实现还原：

- **Gboard 1:1 规格（411dp 宽）**：工具栏 52dp + 键盘 241dp（4 行 × 50dp、行缝 12dp、底部 5dp 内边距）。键宽按 10 列 35dp 单元（`(411 - 5×2 - 6×9) / 10 = 34.7dp`）、横缝 6dp、左右边距 5dp；Shift / 退格 / `?123` / 回车键权重大小 55/35，空格 157/35；圆角 6dp。
- **按键内容**（`KeyboardLayouts.qwerty()`）：
  - 第一行 `q w e r t y u i o p`，右上角数字提示 `1–0`
  - 第二行 `a s d f g h j k l`，提示 `@ # $ - & - + ( )`
  - 第三行 Shift（Material `arrow_upward` + 下划线）/ `z x c v b n m`（提示 `` ` " . : ; ! ? ``）/ 退格（Material `backspace`）
  - 第四行 `?123`（accent 色圆角键）、表情+逗号（Material `mood` 图标 + `，`）、地球（Material `language`）、`拼音` 空格、`。`、回车（Material `keyboard_return`）
- **工具栏**：按 Gboard 截图布局排列（按 699px 原稿比例缩放到 411px 面板）：表情圆钮（accent 圆底 + `mood`，点开表情面板）/ 齿轮设置 / 翻译（保留 msime-android 的 Material `translate` 文A 图标）/ 调色板（Material `palette`）/ 剪贴板（`ic_clipboard`）/ 竖分隔线 / 更多（`more_horiz`）/ 麦克风（Material `mic`）；图标颜色取文字色，分隔线取 Gboard `divider` token。
- **Material You 配色 token**（`res/values/colors.xml` 的 Gboard 真机 token）：
  - 浅色：面板 `#EEEDF4`、字母键 `#FFFFFF`、按下 `#DCE2F9`、功能键 `#DCE2F9`、按下 `#C7D0F0`、accent `#DCE2F9`、文字 `#1A1B20`、副提示 `#44464F`。
  - 深色：面板 `#1E1F25`、字母键 `#38393F`、按下 `#404659`、功能键 `#404659`、按下 `#4F5670`、accent `#404659`、文字 `#E2E2E9`、副提示 `#C5C6D0`。
- **字体**：键盘文字使用 Noto Sans SC Regular（从 msime-android 的 `noto_sans_sc_regular.ttf` 子集化出仅键盘所需字符的 woff2，约 8KB，以 data URI 内联在 `src/keyboard.css`）。
- **页面外壳**：使用公共外壳（`site/`）：键盘居中摆在画布里，标题栏提供平台导航与明暗切换；支持 `?mode=dark` / `?mode=light`。
- **交互**：所有键帽/工具栏按钮可点击并有按下态；Shift 切换大小写；`?123` / 地球 / 回车 / 工具栏 / 表情逗号点击弹出轻提示；物理键盘输入高亮对应键位（字母、数字、空格、句点、逗号、退格、回车、Shift）。
- **标点居中**：全角句号 `。` / 全角逗号 `，` 的字形墨迹在字框内偏左，`src/keyboard.css` 里分别为 `.period-key .ch { transform: translateX(6.5px) }` 与 `.emoji-comma { transform: translateX(4px) }` 做水平居中；表情逗号键的图标与 `，` 作为整体在键高内垂直居中（图标 top 9.5px、逗号 top 23.5px、水平 `translateX(4px)` 做视觉居中）。

### 源码与开发

源码在 `keyboard/index.html`、`src/keyboard.css`、`src/keyboard.js`。在仓库根目录运行 `pnpm run dev` 实时预览 <http://localhost:5173/android/keyboard/index.html>，修改后运行 `pnpm run build` 重新生成本文件。请勿直接编辑产物，改源码后重新构建。

- 同步修改时请对照 `../msime-android` 的 `KeyboardLayouts.kt`、`KeyboardView.kt`、`ThemeManager.kt` 与 `res/values{,-night}/colors.xml`。
- 图标路径全部取自 `../msime-android/app/src/main/res/drawable/*.xml`。
