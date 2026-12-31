/** Mạng tiết kiệm dữ liệu hoặc rất chậm: không tự tải phần nặng (mô hình 3D, video), đợi người xem bấm. */
export function isFrugal() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(connection?.saveData) || /2g/.test(connection?.effectiveType ?? "");
}
