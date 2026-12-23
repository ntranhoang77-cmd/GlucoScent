import { expandShorthand, plainVi } from "../text";
import type { SourceId } from "./sources";

/**
 * Đọc chỉ số người dùng TỰ CUNG CẤP (HbA1c, đường huyết, BMI, vòng eo) và so với ngưỡng đã công bố.
 * Không chẩn đoán, không tư vấn thuốc. Không liên quan tới màu nước: màu nước không bao giờ đổi ra chỉ số.
 */
export type NumberAnswer = { text: string; label: string; sources: SourceId[]; next: string[]; doctor: boolean };

type When = "fasting" | "after" | "unknown";
type Person = { pregnant: boolean; diagnosed: boolean; child: boolean };

const MGDL_PER_MMOL = 18;
const num = (s: string) => Number(s.replace(",", "."));
const vi = (n: number, digits = 1) => new Intl.NumberFormat("vi-VN", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);
const both = (mgdl: number) => `${Math.round(mgdl)} mg/dL (${vi(mgdl / MGDL_PER_MMOL)} mmol/L)`;

const NOT_DIAGNOSIS = "Đây là so sánh với ngưỡng tham khảo, không phải chẩn đoán. Bác sĩ thường cần ít nhất hai kết quả bất thường để kết luận.";

/** Bỏ các con số không phải chỉ số: type 1/2, giờ, tuổi, cân nặng, ngày tháng… */
function clean(text: string) {
  return ` ${plainVi(expandShorthand(text))} `
    // "7 chấm 2", "7 phẩy 5" là số thập phân; "20 chấm" là 20.
    .replace(/(\d{1,2})\s*(?:cham|phay)\s*(\d)(?!\d)/g, "$1.$2")
    .replace(/(\d)\s*cham\b/g, "$1 ")
    .replace(/\b(?:type|tuyp|tip|typ|loai)\s*[12]\b/g, " ")
    .replace(/\bmuc\s*(?:mau\s*)?[0-4](?:\s*\/\s*4)?(?![\d.,])/g, " ")
    .replace(/\d+(?:[.,]\d+)?\s*(?:gio|tieng|phut|tuoi|lan|ngay|tuan|thang|nam|kg|kilogam|can|cm|nguoi|vien|goi|dong|nghin|trieu|k|h|g|gam|gram|ml|lit)\b/g, " ")
    .replace(/\b(?:tuan|thang|nam|ngay|tuoi)\s*(?:thu\s*)?\d+\b/g, " ");
}

function whenOf(q: string): When {
  if (/\b(sau (?:khi )?(?:an|bua)|sau bua|vua an|an xong|an com xong)\b/.test(q)) return "after";
  if (/\b(luc doi|khi doi|bung doi|doi bung|nhin an|nhin doi|chua an|truoc (?:khi )?an|truoc bua|sang som|ngu day|(?:huyet|duong|mau|glucose|do) doi)\b|\bdoi (?:la |do |duoc |:\s*)*$/.test(q)) return "fasting";
  return "unknown";
}

function personOf(q: string): Person {
  return {
    pregnant: /\b(mang thai|mang bau|co bau|bau|thai ky|co thai|me bau|ba bau)\b/.test(q),
    diagnosed:
      /\b((?:bi|mac|co|co benh|benh nhan|nguoi) (?:tieu duong|dai thao duong)|dang (?:uong|dung) thuoc|tiem insulin|dang dieu tri)\b/.test(q) &&
      !/\b(?:co|la|thi|da|lieu|vay|coi)\b(?: phai| la| bi| mac| duoc| coi| xem| da)*(?: benh)? (?:tieu duong|dai thao duong)(?: type \d)?(?: \w+){0,2} ?(?:khong|chua|ha|roi)\b/.test(q),
    child: /\b(be|con (?:toi|minh|em|trai|gai)|tre em|chau)\b/.test(q),
  };
}

function readA1c(q: string): number | null {
  const m = q.match(/\b(?:hb\s?a1c|a1c)\b[^\d]{0,30}(\d{1,3}(?:[.,]\d{1,2})?)\s*(mmol\/mol)?/) ?? q.match(/(\d{1,2}(?:[.,]\d{1,2})?)\s*%?\s*(?:hb\s?a1c|a1c)\b/);
  if (!m) return null;
  const value = num(m[1]);
  if (m[2]) return value >= 20 && value <= 150 ? 0.09148 * value + 2.152 : null;
  return value >= 3 && value <= 20 ? value : null;
}

const UNIT = /(\d{1,3}(?:[.,]\d{1,2})?)\s*(mg\s*\/?\s*dl|mg\s*%|mmol(?:\s*\/?\s*l(?:it)?)?|mg)\b/g;
const BARE =
  /\b(?:duong huyet|duong mau|duong trong mau|glucose|glucozo|chi so duong|chi so tieu duong|chi so|muc duong|do duong|thu duong|test duong|luong duong|tieu duong|duong)(?:\s*[:=]?\s*(?:(?:cua|toi|minh|em|me|bo|ba|ong|chong|vo|con|be|la|do|duoc|ra|len|xuong|toi|tan|den|con|dang|bi|co|khoang|tam|hon|gan|luc|khi|doi|sau|truoc|an|bua|com|sang|buoi|toi|trua|nay|hom|qua|day|ngu|moi|vua|bat|ky|cao|thap|tut|tang|giam|thu|ket|qua|xet|nghiem|huyet|test|nhin|may)\s+){0,7}|\s*[:=]\s*)(?<![\d.,/])(\d{1,3}(?:[.,]\d{1,2})?)(?![\d/]|[.,]\d)/g;
/** Sau con số là hết câu, dấu câu hoặc từ hỏi/đánh giá, không phải danh từ được đếm ("ăn 2 quả"). */
const NOT_COUNTING =
  /^\s*(?:$|[?!.,;:)]|(?:thi|co|la|sao|cao|thap|sau|truoc|luc|khi|nghia|nguy|binh|on|phai|nen|khong|duoc|va|hay|roi|vay|ha|a|buoi|sang|toi|trua|chieu|do|nhu|the|bi|dang|van|da|chua|het|muc|tro|minh|em|bac|voi|con|nay|kia|hom|vua|bao|o|cho|uong|dau|tuc|nhung|ma|mg|mmol|an|bat|xuong|len|lien|gan|on|tot|xau|qua|nhe|nhi|a|day)\b)/;

/** Làm tròn về mg/dL để hai đơn vị cho cùng kết luận (5,1 mmol/L = 92 mg/dL, 11,1 = 200). */
function toMgdl(value: number, unit?: string): number | null {
  if (unit?.startsWith("mmol")) return value >= 1 && value <= 55 ? Math.round(value * MGDL_PER_MMOL) : null;
  if (unit) return value >= 18 && value <= 990 ? value : null;
  if (value >= 1.5 && value <= 35) return Math.round(value * MGDL_PER_MMOL);
  return value >= 36 && value <= 900 ? value : null;
}

/** Các chỉ số đường huyết có trong câu, kèm thời điểm đo nếu người dùng có nói. */
function readGlucose(q: string): Array<{ mgdl: number; when: When }> {
  const found: Array<{ mgdl: number; when: When }> = [];
  const add = (raw: string, unit: string | undefined, at: number) => {
    const mgdl = toMgdl(num(raw), unit);
    if (mgdl === null) return;
    // Thời điểm nằm gần con số nhất: "lúc đói 110, sau ăn 160".
    const near = q.slice(Math.max(0, at - 28), at);
    found.push({ mgdl, when: whenOf(near) !== "unknown" ? whenOf(near) : whenOf(q.slice(at, at + 28)) });
  };
  for (const m of q.matchAll(UNIT)) add(m[1], m[2], m.index);
  if (!found.length) {
    // Số không kèm đơn vị: chỉ nhận khi đứng ngay sau từ chỉ đường huyết và không đếm vật gì ("đường huyết đói 7.2 có sao").
    for (const m of q.matchAll(BARE)) {
      if (found.length < 2 && NOT_COUNTING.test(q.slice(m.index + m[0].length))) add(m[1], undefined, m.index + m[0].length - m[1].length);
    }
    const second = found.length === 1 ? q.match(/\b(?:sau (?:khi )?an|truoc (?:khi )?an|luc doi|khi doi)(?: \w+){0,3}? (\d{1,3}(?:[.,]\d{1,2})?)(?![\d/])/g)?.at(-1) : undefined;
    const value = second?.match(/[\d.,]+$/)?.[0];
    if (value && toMgdl(num(value)) !== found[0].mgdl) add(value, undefined, q.lastIndexOf(value));
  }
  const whole = whenOf(q);
  return found.slice(0, 2).map((f) => ({ ...f, when: f.when === "unknown" && found.length === 1 ? whole : f.when }));
}

const LOW_STEPS =
  "- Còn tỉnh và nuốt được: ăn hoặc uống ngay **15 g đường** (khoảng nửa ly nước trái cây hoặc nước ngọt có đường), đợi 15 phút rồi đo lại, vẫn dưới 70 thì lặp lại.\n- **Lơ mơ, co giật hoặc không nuốt được: gọi 115 ngay**, không đổ gì vào miệng.";
const URGENT = "**Nếu có nôn, đau bụng, thở nhanh sâu, hơi thở mùi trái cây, lơ mơ hoặc mệt lả: gọi 115 ngay.**";

function explainGlucose({ mgdl, when }: { mgdl: number; when: When }, who: Person): string {
  const timing = when === "fasting" ? " lúc đói" : when === "after" ? " sau ăn" : "";
  const head = (verdict: string) => `**${both(mgdl)}${timing}:** ${verdict}`;
  if (mgdl < 54) return `${head("**rất thấp, cần xử trí ngay**.")}\n${LOW_STEPS}`;
  if (mgdl < 70) return `${head("**hạ đường huyết** (dưới 70 mg/dL).")}\n${LOW_STEPS}`;
  if (mgdl >= 300)
    return `${head("**rất cao**.")}\n- ${URGENT}\n- Đo lại ngay. Nếu vẫn từ 300 mg/dL trở lên, hãy đến cơ sở y tế trong hôm nay, kể cả khi bạn thấy khỏe.\n- Uống nước lọc, không tự uống thêm thuốc.`;

  if (who.pregnant) {
    if (when === "fasting" && mgdl >= 92) return `${head("đã **tới ngưỡng nghi ngờ tiểu đường thai kỳ** (lúc đói từ 92 mg/dL, tức 5,1 mmol/L).")}\n- Hãy báo bác sĩ sản khoa sớm để được làm nghiệm pháp dung nạp đường.\n- Đừng tự nhịn ăn, bé vẫn cần đủ dinh dưỡng.`;
    return `${head(mgdl >= 140 ? "**khá cao với mẹ bầu**, bạn nên báo bác sĩ sản khoa sớm." : "chưa vượt ngưỡng cảnh báo thường dùng.")}\n- Ngưỡng trong thai kỳ chặt hơn bình thường, bác sĩ sản khoa sẽ đặt mục tiêu riêng cho bạn.\n- Vẫn cần làm nghiệm pháp dung nạp đường ở tuần 24–28.`;
  }

  if (who.diagnosed) {
    const goal = when === "after" ? "dưới 180 mg/dL (2 giờ sau khi bắt đầu ăn)" : when === "fasting" ? "80–130 mg/dL (trước ăn)" : "80–130 mg/dL trước ăn, dưới 180 mg/dL sau ăn 2 giờ";
    const high = when === "after" ? mgdl >= 180 : when === "fasting" ? mgdl > 130 : mgdl >= 180;
    return `${head(high ? "**cao hơn mục tiêu thường gặp**." : "nằm trong mục tiêu thường gặp của người đang điều trị.")}\n- Mục tiêu tham khảo: ${goal}. Hãy theo mức bác sĩ đặt cho bạn.\n${high ? "- Ghi lại chỉ số vài ngày. Nếu cao lặp lại, hãy báo bác sĩ, đừng tự tăng thuốc." : "- Tiếp tục ăn uống, dùng thuốc và theo dõi như hiện tại."}${mgdl >= 240 ? `\n- Trên 240 mg/dL quá một ngày thì gọi bác sĩ. ${URGENT}` : ""}`;
  }

  if (when === "fasting") {
    if (mgdl < 100) return `${head("**bình thường** (lúc đói dưới 100 mg/dL).")}\n- Tiếp tục ăn uống lành mạnh, vận động đều.\n- Có nguy cơ thì xét nghiệm lại sau 1–3 năm.`;
    if (mgdl < 126) return `${head("nằm trong **khoảng tiền tiểu đường** (100–125 mg/dL).")}\n- Đây là lúc dễ đưa về bình thường nhất: giảm 5–7% cân nặng nếu thừa cân, vận động 150 phút mỗi tuần, bớt nước ngọt và chất bột đường.\n- Nên đi xét nghiệm HbA1c để kiểm tra lại.`;
    return `${head("đã **tới ngưỡng tiểu đường** (lúc đói từ 126 mg/dL).")}\n- Hãy đi khám Nội tiết trong vài ngày tới để xét nghiệm lại, kèm HbA1c.\n- ${URGENT}`;
  }
  if (when === "after") {
    if (mgdl < 140) return `${head("**bình thường** (2 giờ sau ăn dưới 140 mg/dL).")}\n- Nếu muốn biết chắc hơn, hãy đo thêm lúc đói hoặc xét nghiệm HbA1c.`;
    if (mgdl < 200) return `${head("**cao hơn bình thường** (2 giờ sau ăn nên dưới 140 mg/dL).")}\n- Mới ăn xong dưới 2 giờ thì chỉ số cao hơn là chuyện thường, bạn đo lại đúng 2 giờ sau khi bắt đầu ăn.\n- Nếu vẫn cao, hãy xét nghiệm đường huyết lúc đói và HbA1c.`;
    return `${head("**cao rõ** (từ 200 mg/dL).")}\n- Hãy đi khám trong vài ngày tới để xét nghiệm đường huyết lúc đói và HbA1c; đi sớm hơn nếu bạn khát nhiều, tiểu nhiều, sụt cân.\n- ${URGENT}`;
  }
  if (mgdl >= 200) return `${head("**vượt ngưỡng 200 mg/dL**, cao dù đo lúc nào.")}\n- Nếu kèm khát nhiều, tiểu nhiều, sụt cân thì đi khám ngay hôm nay. Nếu không, hãy khám trong vài ngày tới để xét nghiệm lại, kèm HbA1c.\n- ${URGENT}`;
  if (mgdl >= 126) return `${head("ý nghĩa tùy lúc đo.")}\n- **Lúc đói:** đã chạm ngưỡng tiểu đường (từ 126 mg/dL), cần đi xét nghiệm lại sớm.\n- **2 giờ sau ăn:** ${mgdl < 140 ? "vẫn trong mức bình thường (dưới 140)" : "cao hơn bình thường (nên dưới 140)"}.\nBạn đo lúc đói hay sau ăn?`;
  if (mgdl >= 100) return `${head("ý nghĩa tùy lúc đo.")}\n- **Lúc đói:** hơi cao, nằm trong khoảng tiền tiểu đường (100–125 mg/dL).\n- **Sau ăn 2 giờ:** bình thường (dưới 140 mg/dL).\nBạn đo lúc đói hay sau ăn?`;
  return `${head("**bình thường**, dù đo lúc đói hay sau ăn.")}\n- Có nguy cơ thì vẫn nên xét nghiệm định kỳ.`;
}

function explainA1c(percent: number, who: Person): string {
  const value = `**HbA1c ${vi(percent)}%**`;
  const mean = 28.7 * percent - 46.7;
  const average = `- Tương ứng đường huyết trung bình khoảng ${both(mean)} trong 3 tháng gần nhất.`;
  if (who.diagnosed) {
    return `${value} ${percent < 7 ? "đạt mục tiêu thường gặp (dưới 7%)" : "**cao hơn mục tiêu thường gặp** (dưới 7%)"}. Bác sĩ có thể đặt mục tiêu khác cho bạn.\n${average}\n${percent < 7 ? "- Giữ nhịp hiện tại và tái khám đúng hẹn, đừng tự giảm thuốc." : `- Hãy xem lại bữa ăn, vận động, giờ uống thuốc và hẹn bác sĩ ${percent >= 9 ? "**sớm trong vài ngày tới**" : "ở lần khám gần nhất"}.`}`;
  }
  if (percent < 5.7) return `${value} là **bình thường** (dưới 5,7%).\n${average}\n- Có nguy cơ thì xét nghiệm lại sau 1–3 năm.`;
  if (percent < 6.5) return `${value} nằm trong **khoảng tiền tiểu đường** (5,7–6,4%).\n${average}\n- Đây là lúc dễ đưa về bình thường nhất: giảm 5–7% cân nặng nếu thừa cân, vận động 150 phút mỗi tuần, bớt nước ngọt và chất bột đường.\n- Hỏi bác sĩ lịch xét nghiệm lại.`;
  return `${value} đã **tới ngưỡng tiểu đường** (từ 6,5% trở lên).\n${average}\n- Hãy khám Nội tiết ${percent >= 9 ? "**ngay trong vài ngày tới**" : "sớm"} để xét nghiệm xác nhận và được hướng dẫn.\n- Nếu bạn đang điều trị rồi: mục tiêu thường gặp là dưới 7%.`;
}

function convert(q: string): NumberAnswer | null {
  if (!/\b(doi|quy doi|bang bao nhieu|sang|chuyen|ra)\b/.test(q)) return null;
  const m = [...q.matchAll(UNIT)][0];
  if (!m || !/mg.*mmol|mmol.*mg/.test(q)) return null;
  const value = num(m[1]);
  const fromMmol = m[2].startsWith("mmol");
  return {
    text: `${vi(value, fromMmol ? 1 : 0)} ${fromMmol ? "mmol/L" : "mg/dL"} = **${fromMmol ? `${Math.round(value * MGDL_PER_MMOL)} mg/dL` : `${vi(value / MGDL_PER_MMOL)} mmol/L`}**.\nCách đổi: mmol/L × 18 = mg/dL.`,
    label: "Đã đổi đơn vị",
    sources: [],
    next: ["targets", "dm-tests"],
    doctor: false,
  };
}

const bmiLevel = (bmi: number) => (bmi < 18.5 ? "**thiếu cân** (dưới 18,5)" : bmi < 23 ? "**bình thường** (18,5–22,9)" : bmi < 25 ? "**thừa cân** (23–24,9)" : "**béo phì** (từ 25)");

function readBody(q: string): NumberAnswer | null {
  const given = num(q.match(/\bbmi (?:cua (?:minh|toi|em) )?(?:la |= ?|khoang |tam )?(\d{2}(?:[.,]\d)?)(?![\d.,]*\s*(?:kg|cm|m)\b)/)?.[1] ?? "0");
  if (given >= 11 && given <= 60) {
    return {
      text: `**BMI ${vi(given)}** xếp loại ${bmiLevel(given)} theo thang cho người châu Á trưởng thành.\n${given >= 23 ? "Giảm 5–7% cân nặng và vận động đều đã giúp giảm rõ nguy cơ tiểu đường type 2. Bạn cũng nên hỏi bác sĩ về xét nghiệm đường huyết." : given < 18.5 ? "Nếu sụt cân không rõ lý do, bạn nên đi khám." : "Bạn giữ mức này bằng ăn uống cân bằng và vận động đều nhé."}\nBMI không phân biệt cơ và mỡ, và không dùng cho trẻ em hay người đang mang thai.`,
      label: "Đã đối chiếu thang BMI",
      sources: ["bmi", "prediabetes"],
      next: ["weight", "exercise", "dm-risk"],
      doctor: false,
    };
  }
  const height =
    q.match(/\b([12])\s*m\s*(\d{1,2})\b/)?.slice(1, 3).join("|") ?? q.match(/\b([12])[.,](\d{1,2})\s*m\b/)?.slice(1, 3).join("|") ?? null;
  const cm = height ? Number(height[0]) * 100 + Number(height.slice(2).padEnd(2, "0")) : Number(q.match(/\b(1\d{2}|2[0-2]\d)\s*cm\b/)?.[1] ?? q.match(/\bcao\s*(1\d{2})\b/)?.[1] ?? 0);
  const kg = num(q.match(/\b(\d{2,3}(?:[.,]\d)?)\s*(?:kg|kilogam|ky|ki|can)\b/)?.[1] ?? q.match(/\bnang\s*(\d{2,3}(?:[.,]\d)?)\b/)?.[1] ?? "0");
  if (cm >= 120 && cm <= 220 && kg >= 25 && kg <= 250) {
    const bmi = kg / (cm / 100) ** 2;
    const level = bmiLevel(bmi);
    const top = 22.9 * (cm / 100) ** 2;
    return {
      text: `Cao ${cm} cm, nặng ${vi(kg, kg % 1 ? 1 : 0)} kg: **BMI ${vi(bmi)}**, xếp loại ${level} theo thang cho người châu Á trưởng thành.\n${
        bmi >= 23
          ? `- Giảm **${vi(kg * 0.05)}–${vi(kg * 0.07)} kg** (5–7%) đã giúp giảm rõ nguy cơ tiểu đường type 2 ở người có nguy cơ cao.\n- Mức cân nặng bình thường với chiều cao này: đến khoảng ${Math.floor(top)} kg.\n- Nên xét nghiệm đường huyết nếu có thêm yếu tố nguy cơ khác.`
          : bmi < 18.5
            ? "- Nếu gần đây bạn sụt cân mà không cố giảm, hoặc khát nhiều, tiểu nhiều, hãy đi khám.\n- Ăn đủ bữa, thêm đạm và tập cơ nhẹ."
            : "- Giữ cân nặng này bằng ăn uống cân đối và vận động đều.\n- Đo thêm vòng eo: nên dưới 90 cm (nam) hoặc 80 cm (nữ)."
      }\nThang này không dùng cho trẻ em, phụ nữ mang thai và người tập thể hình.`,
      label: "Đã tính BMI",
      sources: ["bmi", "prediabetes"],
      next: ["weight", "dm-risk", "exercise"],
      doctor: false,
    };
  }
  if (cm >= 130 && cm <= 210 && !kg && /\b(can nang|nang bao nhieu|nang may|bao nhieu (kg|ky|ki|can|la vua|la chuan))\b/.test(q)) {
    const at = (bmi: number) => Math.round(bmi * (cm / 100) ** 2);
    return {
      text: `Người lớn cao ${cm} cm thì cân nặng phù hợp khoảng **${at(18.5)}–${at(22.9)} kg** (BMI 18,5–22,9 theo thang châu Á).\nBạn nhắn thêm cân nặng của mình, ví dụ “cao 1m65 nặng 60 kg”, mình sẽ xếp loại giúp.\nThang này không dùng cho trẻ em, phụ nữ mang thai và người tập thể hình.`,
      label: "Đã tính khoảng cân nặng",
      sources: ["bmi"],
      next: ["bmi", "weight", "exercise"],
      doctor: false,
    };
  }
  const waist = Number(q.match(/\b(?:vong eo|vong bung|eo|bung)\D{0,12}(\d{2,3})(?!\d)/)?.[1] ?? 0);
  if (waist >= 50 && waist <= 180) {
    const female = /\b(nu|phu nu|vo|me|chi|co gai|con gai)\b/.test(q);
    const male = /\b(nam|dan ong|chong|anh|bo|ba|con trai)\b/.test(q);
    const verdict = female || male ? (waist >= (female ? 80 : 90) ? "**vượt ngưỡng**, nhiều mỡ bụng" : "trong mức nên có") : waist >= 90 ? "**vượt ngưỡng** cho cả nam và nữ" : waist >= 80 ? "**vượt ngưỡng nếu là nữ**, còn trong mức nếu là nam" : "trong mức nên có";
    return {
      text: `Vòng eo ${waist} cm: ${verdict}.\n- Ngưỡng cho người châu Á: từ 90 cm (nam) hoặc 80 cm (nữ).\n- Mỡ bụng làm tăng nguy cơ type 2. Vận động đều và bớt nước ngọt, chất bột đường giúp giảm vòng eo.`,
      label: "Đã so vòng eo",
      sources: ["bmi"],
      next: ["weight", "bmi", "dm-risk"],
      doctor: false,
    };
  }
  return null;
}

/** Huyết áp dạng "140/90" khi câu hỏi có nhắc tới huyết áp. */
function readPressure(q: string): NumberAnswer | null {
  const m = /\bhuyet ap\b/.test(q) ? q.match(/(?<!\d)(\d{2,3})\s*(?:\/|tren)\s*(\d{2,3})(?!\d)/) : null;
  if (!m) return null;
  const [top, bottom] = [Number(m[1]), Number(m[2])];
  if (top < 60 || top > 280 || bottom < 30 || bottom > 180 || bottom >= top) return null;
  const { diagnosed } = personOf(q);
  const verdict =
    top >= 180 || bottom >= 120
      ? "**rất cao**.\n- **Nếu kèm đau ngực, khó thở, yếu liệt, nói khó, nhìn mờ hoặc đau đầu dữ dội: gọi 115 ngay.**\n- Nếu không có dấu hiệu nào, ngồi nghỉ 5 phút rồi đo lại. Vẫn cao như vậy thì liên hệ bác sĩ trong hôm nay."
      : top >= 140 || bottom >= 90
        ? "đã **tới ngưỡng tăng huyết áp** (từ 140/90 mmHg).\n- Ngồi nghỉ 5 phút, đo lại 2 lần, ghi lại trong vài ngày.\n- Nếu vẫn cao, hãy đi khám. Đang uống thuốc thì không tự tăng liều."
        : top >= 130 || bottom >= (diagnosed ? 80 : 85)
          ? `dưới ngưỡng tăng huyết áp (140/90 mmHg)${diagnosed ? ", nhưng **cao hơn mục tiêu thường đặt cho người tiểu đường** (dưới 130/80)" : " nhưng **hơi cao**, nên để ý"}.\n- Ăn nhạt bớt, vận động đều, ngủ đủ và đo lại định kỳ.`
          : top < 90 || bottom < 60
            ? "**thấp**.\n- Nếu chóng mặt, choáng: nằm nghỉ, uống nước và đo lại.\n- Lặp lại hoặc ngất thì đi khám sớm."
            : "trong mức bình thường.\n- Tiếp tục ăn nhạt vừa phải, vận động đều và đo lại định kỳ.";
  return {
    text: `**Huyết áp ${top}/${bottom} mmHg:** ${verdict}\n\nMột lần đo chưa đủ để kết luận. Bác sĩ mới là người chẩn đoán và đặt mục tiêu cho bạn.`,
    label: "Đã so với ngưỡng huyết áp",
    sources: ["bloodPressure"],
    next: ["blood-pressure", "salt", "heart"],
    doctor: true,
  };
}

/** Giải thích chỉ số trong câu hỏi; không có chỉ số nào → null. */
export function explainNumbers(question: string): NumberAnswer | null {
  const raw = ` ${plainVi(expandShorthand(question))} `;
  const body = readBody(raw);
  if (body) return body;
  const converted = convert(raw);
  if (converted) return converted;

  const pressure = readPressure(raw);
  if (pressure) return pressure;

  const q = clean(question);
  const who = personOf(raw);
  const a1c = readA1c(q);
  const glucose = readGlucose(a1c === null ? q : q.replace(/\b(?:hb\s?a1c|a1c)\b[^\d]{0,30}\d{1,3}(?:[.,]\d{1,2})?\s*%?/, " "));
  if (a1c === null && !glucose.length) return null;

  const parts = [...(a1c === null ? [] : [explainA1c(a1c, who)]), ...glucose.map((g) => explainGlucose(g, who))];
  const low = glucose.some((g) => g.mgdl < 70);
  if (who.child) parts.push("Với trẻ em, ngưỡng và mục tiêu có thể khác. Bé có chỉ số bất thường thì nên đi khám nhi ngay trong ngày.");
  if (!low && !who.diagnosed) parts.push(NOT_DIAGNOSIS);
  return {
    text: parts.join("\n\n"),
    label: "Đã so với ngưỡng tham khảo",
    sources: low ? ["low", "lowNiddk"] : who.pregnant ? ["gdm", "tests"] : who.diagnosed ? ["targets", "a1c"] : a1c !== null ? ["tests", "average"] : ["tests", "testsNiddk"],
    next: low ? ["low-sugar", "medicine-safety"] : who.pregnant ? ["gdm", "food"] : who.diagnosed ? ["targets", "high-sugar", "food"] : ["dm-tests", "prediabetes", "clinic"],
    doctor: true,
  };
}
