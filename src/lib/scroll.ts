/**
 * Cuộn mượt tới phần tử, chừa khoảng cho navbar + thanh mục lục dính (khớp scroll-padding-top).
 * Dùng window.scrollTo thay cho element.scrollIntoView({ behavior: "smooth" }) vì cách sau
 * có thể bị bỏ qua trên một số trình duyệt khi trang có nhiều lớp overflow.
 */
export function scrollToElement(el: HTMLElement, offset = 128) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const top = Math.max(0, window.scrollY + el.getBoundingClientRect().top - offset);
  window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
}
