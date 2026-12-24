/**
 * Khóa cuộn trang phía sau khi có hộp thoại chiếm màn hình (html[data-modal] trong globals.css).
 * Gọi lại sau mỗi lần mở, đóng hoặc gỡ hộp thoại.
 * Không dùng html:has(dialog:modal) vì luật đó bắt trình duyệt dò lại cả trang mỗi khi có chữ thay đổi.
 */
export function syncScrollLock() {
  document.documentElement.toggleAttribute("data-modal", document.querySelector("dialog:modal") !== null);
}
