// 自绘悬停提示：下拉列表的选项、下拉框本身的文字被省略号截断时，悬停 400ms 显示完整内容。
(() => {
  const DELAY = 400;
  let timer = 0;
  let tip = null;
  let anchored = null;
  const truncatedTextOf = (target) => {
    const item = target.closest(".search-item");
    if (item) {
      const title = item.querySelector(".search-item-title");
      return title && title.scrollWidth > title.clientWidth + 1
        ? title.textContent
        : null;
    }
    const option = target.closest('[role="option"]');
    if (option) {
      const el = option.querySelector('[class*="_content_"]');
      return el && el.scrollWidth > el.clientWidth + 1 ? el.textContent : null;
    }
    const trigger = target.closest('[aria-haspopup="listbox"]');
    if (trigger) {
      const el = trigger.firstElementChild;
      return el && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) ? el.textContent : null;
    }
    return null;
  };
  const hide = () => {
    clearTimeout(timer);
    if (tip) tip.classList.remove("visible");
  };
  const show = (anchor, text) => {
    if (!tip) {
      tip = document.createElement("div");
      tip.id = "design-tip";
      document.body.appendChild(tip);
    }
    // 提示挂在 body 下，主题变量从 <html> 继承，深浅色自动跟随
    tip.textContent = text;
    // 用 CSS 锚点定位贴到被截断的文字下方：页面根节点有 zoom，自己用 getBoundingClientRect 换算会偏
    if (anchored) anchored.style.anchorName = "";
    anchored = anchor.matches(".search-item")
      ? anchor.querySelector(".search-item-title") || anchor
      : anchor.matches('[role="option"]')
        ? anchor.querySelector('[class*="_content_"]') || anchor
        : anchor.firstElementChild || anchor;
    anchored.style.anchorName = "--design-tip";
    tip.classList.add("visible");
  };
  document.addEventListener("mouseover", (e) => {
    const searchItem = e.target.closest(".search-item");
    const anchor =
      searchItem || e.target.closest('[role="option"], [aria-haspopup="listbox"]');
    if (!anchor) return hide();
    const text = truncatedTextOf(e.target);
    hide();
    if (text) timer = setTimeout(() => show(anchor, text), searchItem ? 500 : DELAY);
  });
  document.addEventListener("mousedown", hide, true);
  document.addEventListener("input", hide, true);
  document.addEventListener("scroll", hide, true);
})();
