/**
 * Thông số viên nén GlucoScent — kích thước tổng thể đã gồm lớp vỏ,
 * nằm gọn trong giới hạn vỏ 65 × 65 × 30 mm.
 * Dùng chung cho mô hình 3D, bảng thông số và trợ lý AI.
 */
export const TABLET_SPEC = {
  outerDiameterMm: 60,
  innerDiameterMm: 20,
  heightMm: 25,
  /** Bo tròn cạnh (chỉ dùng cho mô hình 3D). */
  bevelMm: 2,
  /** Khối lượng ước tính, hiển thị kèm dấu "~". */
  weightG: 90,
  /** Số lần xả tối đa cho mỗi viên. */
  maxFlushes: 500,
} as const;
