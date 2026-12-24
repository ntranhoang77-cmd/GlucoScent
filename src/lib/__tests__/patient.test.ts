import { describe, expect, it, vi } from "vitest";
import { patient } from "../patient";

vi.stubGlobal("navigator", { onLine: true });

describe("patient", () => {
  it("thử lại khi hỏng rồi trả về kết quả", async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error("mạng")).mockRejectedValueOnce(new Error("mạng")).mockResolvedValue("xong");
    await expect(patient(load, [1, 1, 1])).resolves.toBe("xong");
    expect(load).toHaveBeenCalledTimes(3);
  });

  it("hết các lần thử thì báo hỏng", async () => {
    const load = vi.fn().mockRejectedValue(new Error("mạng"));
    await expect(patient(load, [1, 1])).rejects.toThrow("mạng");
    expect(load).toHaveBeenCalledTimes(3);
  });
});
