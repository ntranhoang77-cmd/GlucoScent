/** Các quãng nghỉ giữa những lần thử tải lại (mili giây). */
const WAITS = [600, 1800, 4000];
/** Khi người dùng đang ngồi đợi (trợ lý, quét ảnh): báo sớm hơn. */
export const BRIEF = [500, 1500];

const rest = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const online = () =>
  navigator.onLine === false ? new Promise<void>((done) => window.addEventListener("online", () => done(), { once: true })) : undefined;

/** Tải gói mã của một phần trang: rớt mạng thì đợi có mạng rồi thử lại, hết các lần thử mới báo hỏng (SafePart lo phần còn lại). */
export async function patient<T>(load: () => Promise<T>, waits: readonly number[] = WAITS): Promise<T> {
  for (const wait of waits) {
    try {
      return await load();
    } catch {
      await rest(wait);
      await online();
    }
  }
  return load();
}
