// Android 键盘参考稿交互（按 msime-android 设计）：明暗切换、按键按压反馈、Shift 大小写、工具栏轻提示
const root = document.documentElement;
const params = new URLSearchParams(location.search);
const themeToggle = document.getElementById("themeToggle");
const themeLabel = document.getElementById("themeLabel");
const toastEl = document.getElementById("toast");

let theme = params.get("mode") === "light" ? "light" : "dark";
let shift = false;

let toastTimer = 0;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 1300);
}

function flash(btn) {
  if (!btn) return;
  btn.classList.add("is-pressed");
  clearTimeout(btn._flashTimer);
  btn._flashTimer = setTimeout(() => btn.classList.remove("is-pressed"), 130);
}

function visibleScreen() {
  return document.querySelector(root.dataset.theme === "dark" ? ".screen.dark" : ".screen.light");
}

function setShift(on) {
  shift = on;
  for (const key of document.querySelectorAll(".key[data-letter]")) {
    const ch = key.querySelector(".ch");
    if (ch) ch.textContent = shift ? key.dataset.letter.toUpperCase() : key.dataset.letter;
  }
}

function setTheme(next, updateUrl = true) {
  theme = next;
  root.dataset.theme = theme;
  themeLabel.textContent = theme === "dark" ? "浅色" : "深色";
  themeToggle.setAttribute("aria-label", theme === "dark" ? "切换到浅色主题" : "切换到深色主题");
  if (updateUrl) {
    const url = new URL(location.href);
    url.searchParams.set("mode", theme);
    history.replaceState(null, "", url);
  }
}

document.addEventListener("click", (event) => {
  const btn = event.target.closest("button");
  if (!btn) return;

  if (btn === themeToggle) {
    setTheme(theme === "dark" ? "light" : "dark");
    return;
  }

  if (btn.classList.contains("tb-btn")) {
    showToast(btn.dataset.label || "");
    flash(btn);
    return;
  }

  if (!btn.classList.contains("key")) return;

  const action = btn.dataset.action;
  if (action === "shift") {
    setShift(!shift);
    flash(btn);
    return;
  }
  if (action === "symbols") {
    showToast("符号与数字键盘");
    flash(btn);
    return;
  }
  if (action === "globe") {
    showToast("切换输入语言");
    flash(btn);
    return;
  }
  if (action === "enter") {
    showToast("回车");
    flash(btn);
    return;
  }
  if (btn.dataset.insert === "，") {
    showToast("表情与逗号");
  }
  flash(btn);
});

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const screen = visibleScreen();
  if (!screen) return;
  const key = event.key;

  if (key === "Shift") {
    event.preventDefault();
    if (!event.repeat) {
      setShift(!shift);
      flash(screen.querySelector('[data-action="shift"]'));
    }
    return;
  }
  if (key === "Backspace") {
    event.preventDefault();
    flash(screen.querySelector('[data-action="backspace"]'));
    return;
  }
  if (key === "Enter") {
    event.preventDefault();
    showToast("回车");
    flash(screen.querySelector('[data-action="enter"]'));
    return;
  }
  if (key === " " || key === "Spacebar") {
    event.preventDefault();
    flash(screen.querySelector(".key.space"));
    return;
  }
  if (key === "." || key === "。") {
    event.preventDefault();
    flash(screen.querySelector('[data-insert="。"]'));
    return;
  }
  if (key === "," || key === "，") {
    event.preventDefault();
    flash(screen.querySelector('[data-insert="，"]'));
    return;
  }
  if (/^[a-zA-Z]$/.test(key)) {
    const btn = screen.querySelector(`.key[data-letter="${key.toLowerCase()}"]`);
    if (btn) {
      event.preventDefault();
      flash(btn);
    }
    return;
  }
  if (/^[0-9]$/.test(key)) {
    const btn = Array.from(screen.querySelectorAll(".key")).find(
      (b) => b.querySelector(".hint")?.textContent === key,
    );
    if (btn) {
      event.preventDefault();
      flash(btn);
    }
  }
});

setTheme(theme, false);
setShift(false);
