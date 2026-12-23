/**
 * Thông số viên nén GlucoScent (kích thước tổng thể), nằm gọn trong giới hạn vỏ 65 × 65 × 30 mm.
 * Chỉ cần sửa ở đây: mô hình 3D, hình minh họa, ảnh chia sẻ, bảng thông số và trợ lý AI đều lấy số từ tệp này.
 */
export const TABLET_SPEC = {
  outerDiameterMm: 50,
  innerDiameterMm: 15,
  heightMm: 22,
  /** Bo tròn cạnh (chỉ dùng cho mô hình 3D). */
  bevelMm: 2,
  /** Khối lượng ước tính, hiển thị kèm dấu "~". */
  weightG: 57,
  /** Số lần xả tối đa cho mỗi viên. */
  maxFlushes: 500,
} as const;
