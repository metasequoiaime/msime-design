# Android 设计参考

## keyboard-design-reference.html

Android 键盘的交互式界面设计参考稿，**构建产物**（单文件 HTML，双击用浏览器打开即可）。设计按 **msime-android** 仓库的实际实现还原：

- **Gboard 1:1 规格（411dp 宽）**：工具栏 52dp + 键盘 241dp（4 行 × 50dp、行缝 12dp、底部 5dp 内边距）。键宽按 10 列 35dp 单元（`(411 - 5×2 - 6×9) / 10 = 34.7dp`）、横缝 6dp、左右边距 5dp；Shift / 退格 / `?123` / 回车键权重大小 55/35，空格 157/35；圆角 6dp。
- **按键内容**（`KeyboardLayouts.qwerty()`）：
  - 第一行 `q w e r t y u i o p`，右上角数字提示 `1–0`
  - 第二行 `a s d f g h j k l`，提示 `@ # $ - & - + ( )`
  - 第三行 Shift（Material `arrow_upward` + 下划线）/ `z x c v b n m`（提示 `` ` " . : ; ! ? ``）/ 退格（Material `backspace`）
  - 第四行 `?123`（accent 色圆角键）、表情+逗号（Material `mood` 图标 + `，`）、地球（Material `language`）、`拼音` 空格、`。`、回车（Material `keyboard_return`）
- **工具栏**：按 Gboard 截图布局排列（按 699px 原稿比例缩放到 411px 面板）：返回圆钮（accent 圆底 + `chevron_left`）/ 齿轮设置 / 翻译（保留 msime-android 的 Material `translate` 文A 图标）/ 调色板（Material `palette`）/ 剪贴板（`ic_clipboard`）/ 竖分隔线 / 更多（`more_horiz`）/ 麦克风（Material `mic`）；图标颜色取文字色，分隔线取 Gboard `divider` token。
- **Material You 配色 token**（`res/values/colors.xml` 的 Gboard 真机 token）：
  - 浅色：面板 `#EEEDF4`、字母键 `#FFFFFF`、按下 `#DCE2F9`、功能键 `#DCE2F9`、按下 `#C7D0F0`、accent `#DCE2F9`、文字 `#1A1B20`、副提示 `#44464F`。
  - 深色：面板 `#1E1F25`、字母键 `#38393F`、按下 `#404659`、功能键 `#404659`、按下 `#4F5670`、accent `#404659`、文字 `#E2E2E9`、副提示 `#C5C6D0`。
- **字体**：键盘文字使用 Noto Sans SC Regular（从 msime-android 的 `noto_sans_sc_regular.ttf` 子集化出仅键盘所需字符的 woff2，约 8KB，以 data URI 内联在 `src/keyboard.css`）。
- **页面外壳**：延续 Windows 参考稿样式：键盘居中、外部纯色背景（深色 `#282828`、浅色 `#f7f7f7`），顶部「参考稿预览」+ 明/暗切换小按钮；支持 `?mode=dark` / `?mode=light`。
- **交互**：所有键帽/工具栏按钮可点击并有按下态；Shift 切换大小写；`?123` / 地球 / 回车 / 工具栏 / 表情逗号点击弹出轻提示；物理键盘输入高亮对应键位（字母、数字、空格、句点、逗号、退格、回车、Shift）。
- **标点居中**：全角句号 `。` / 全角逗号 `，` 的字形墨迹在字框内偏左，`src/keyboard.css` 里分别为 `.period-key .ch { transform: translateX(6.5px) }` 与 `.emoji-comma { transform: translateX(4px) }` 做水平居中；表情逗号键的图标与 `，` 作为整体在键高内垂直居中（图标 top 9.5px、逗号 top 23.5px、水平 `translateX(4px)` 做视觉居中）。

### 源码与开发

源码在本目录的 `index.html`、`src/keyboard.css`、`src/keyboard.js`。在仓库根目录运行 `pnpm run dev` 实时预览 <http://localhost:5173/android/index.html>，修改后运行 `pnpm run build` 重新生成本文件。请勿直接编辑产物，改源码后重新构建。

- 同步修改时请对照 `../msime-android` 的 `KeyboardLayouts.java`、`KeyboardView.java`、`ThemeManager.java` 与 `res/values{,-night}/colors.xml`。
- 图标路径全部取自 `../msime-android/app/src/main/res/drawable/*.xml`。
