import { expandShorthand, normalizeVi, plainVi } from "./text";

/** Việc tính nhanh hằng ngày: ngày lễ, thứ trong tuần, tuổi, con giáp, giờ các nước, đổi đơn vị. */

const HOME = "Asia/Ho_Chi_Minh";
const DAY = 86_400_000;

/** Ngày hiện tại theo giờ Việt Nam, tính ở mốc 0 giờ UTC để cộng trừ ngày cho đúng. */
const today = (now: Date) => new Date(`${new Intl.DateTimeFormat("en-CA", { timeZone: HOME }).format(now)}T00:00:00Z`);
const longDate = (d: Date) => new Intl.DateTimeFormat("vi-VN", { timeZone: "UTC", weekday: "long", day: "numeric", month: "numeric", year: "numeric" }).format(d);
const weekday = (d: Date) => new Intl.DateTimeFormat("vi-VN", { timeZone: "UTC", weekday: "long" }).format(d);

const HOLIDAYS: ReadonlyArray<readonly [RegExp, string, number, number]> = [
  [/ (tet duong lich|tet tay|nam moi duong lich) /, "Tết Dương lịch", 1, 1],
  [/ (valentine|le tinh nhan) /, "Lễ Tình nhân", 14, 2],
  [/ (ngay thay thuoc( viet nam)?|27 2) /, "Ngày Thầy thuốc Việt Nam", 27, 2],
  [/ (quoc te phu nu|8 3) /, "Ngày Quốc tế Phụ nữ", 8, 3],
  [/ (giai phong mien nam|thong nhat dat nuoc|30 4) /, "Ngày Giải phóng miền Nam, thống nhất đất nước", 30, 4],
  [/ (quoc te lao dong|1 5) /, "Ngày Quốc tế Lao động", 1, 5],
  [/ (quoc te thieu nhi|1 6) /, "Ngày Quốc tế Thiếu nhi", 1, 6],
  [/ (thuong binh liet si|thuong binh liet sy|27 7) /, "Ngày Thương binh – Liệt sĩ", 27, 7],
  [/ (quoc khanh|2 9) /, "Quốc khánh Việt Nam", 2, 9],
  [/ (phu nu viet nam|20 10) /, "Ngày Phụ nữ Việt Nam", 20, 10],
  [/ (halloween) /, "Halloween", 31, 10],
  [/ ((ngay )?(dai thao duong|tieu duong) the gioi|the gioi phong chong (dai thao duong|tieu duong)|14 11) /, "Ngày Thế giới phòng chống đái tháo đường", 14, 11],
  [/ (nha giao( viet nam)?|hien chuong|20 11) /, "Ngày Nhà giáo Việt Nam", 20, 11],
  [/ (noel|no en|giang sinh|christmas) /, "Lễ Giáng sinh", 25, 12],
];

function holiday(q: string, now: Date): string | null {
  const asked = / (con (bao nhieu|may) (ngay|hom|tuan)|bao nhieu ngay nua|may ngay nua|bao lau nua|khi nao|ngay nao|ngay may|ngay bao nhieu|bao gio|la ngay gi|la le gi|thu may|dem nguoc) /.test(q);
  if (!asked) return null;
  // "20/11 là ngày gì" chỉ nhận dạng số khi hỏi đúng về ngày lễ.
  const byNumber = / (la ngay gi|la le gi|con (bao nhieu|may) (ngay|hom)|bao nhieu ngay nua|may ngay nua) /.test(q);
  const found = HOLIDAYS.find(([re]) => {
    const hit = q.match(re)?.[1];
    return hit && (!/^\d/.test(hit) || (byNumber && !/ \d{1,2} \d{1,2} \d{2,4} /.test(q)));
  });
  if (!found) return null;
  const [, name, day, month] = found;
  const start = today(now);
  let date = new Date(Date.UTC(start.getUTCFullYear(), month - 1, day));
  if (date < start) date = new Date(Date.UTC(start.getUTCFullYear() + 1, month - 1, day));
  const left = Math.round((date.getTime() - start.getTime()) / DAY);
  return left ? `**${name}** là ngày **${day}/${month}**. Lần tới rơi vào ${longDate(date)}, còn **${left} ngày** nữa.` : `**${name}** chính là hôm nay, ${day}/${month}!`;
}

function otherDay(q: string, now: Date): string | null {
  if (!/ (thu may|ngay may|ngay bao nhieu|thu gi) /.test(q)) return null;
  const written = q.match(/ (\d{1,2}) (?:thang )?(\d{1,2})(?: (?:nam )?(\d{4}))? /);
  const start = today(now);
  if (written && / (thu may|thu gi) /.test(q)) {
    const [day, month, year] = [Number(written[1]), Number(written[2]), Number(written[3] ?? start.getUTCFullYear())];
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? `Ngày ${day}/${month}/${year} là **${weekday(date)}**.` : null;
  }
  const shift = / (ngay kia|mot) (la )?(thu|ngay) /.test(q) ? 2 : / ngay mai | mai la /.test(q) ? 1 : / hom qua /.test(q) ? -1 : / hom kia /.test(q) ? -2 : 0;
  if (!shift) return null;
  const label = { 2: "Ngày kia", 1: "Ngày mai", [-1]: "Hôm qua", [-2]: "Hôm kia" }[shift];
  return `${label} là **${longDate(new Date(start.getTime() + shift * DAY))}**.`;
}

const CAN = ["Canh", "Tân", "Nhâm", "Quý", "Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ"];
const CHI = ["Thân (khỉ)", "Dậu (gà)", "Tuất (chó)", "Hợi (lợn)", "Tý (chuột)", "Sửu (trâu)", "Dần (hổ)", "Mão (mèo)", "Thìn (rồng)", "Tỵ (rắn)", "Ngọ (ngựa)", "Mùi (dê)"];
/** Mùng 1 Tết theo dương lịch; trước ngày này thì vẫn là năm âm lịch cũ. */
const TET: Record<number, [number, number]> = { 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 2] };

function yearQuestion(q: string, now: Date): string | null {
  const start = today(now);
  const thisYear = start.getUTCFullYear();
  const zodiac = / (tuoi (con )?gi|con giap( nao| gi)?|cam tinh con gi|tuoi con nao|nam con gi|nam con giap nao|la nam gi|can chi) /.test(q);
  const year = Number(q.match(/ (1[89]\d\d|20\d\d) /)?.[1] ?? 0);
  if (zodiac) {
    if (!year && !/ (nam nay|nam sau|sang nam|nam toi) /.test(q)) return null;
    const tet = TET[thisYear];
    const lunar = tet && start < new Date(Date.UTC(thisYear, tet[0] - 1, tet[1])) ? thisYear - 1 : thisYear;
    const y = year || lunar + (/ (nam sau|sang nam|nam toi) /.test(q) ? 1 : 0);
    return `Năm ${y} là năm **${CAN[y % 10]} ${CHI[y % 12]}**, tính theo âm lịch. Ai sinh đầu năm ${y}, trước Tết, thì thuộc năm ${y - 1}: ${CAN[(y - 1) % 10]} ${CHI[(y - 1) % 12]}.`;
  }
  if (year && year <= thisYear && / sinh (nam )?(1[89]|20)\d\d /.test(q) && / (bao nhieu|may) tuoi /.test(q)) {
    const age = thisYear - year;
    return `Người sinh năm ${year} thì năm ${thisYear} được **${age} tuổi** (chưa tới sinh nhật thì là ${Math.max(0, age - 1)}), tuổi mụ là ${age + 1}.`;
  }
  return null;
}

const ZONES: ReadonlyArray<readonly [RegExp, string, string]> = [
  [/ (nhat ban|nhat|tokyo) /, "Tokyo (Nhật Bản)", "Asia/Tokyo"],
  [/ (han quoc|seoul) /, "Seoul (Hàn Quốc)", "Asia/Seoul"],
  [/ (trung quoc|bac kinh|thuong hai) /, "Bắc Kinh (Trung Quốc)", "Asia/Shanghai"],
  [/ (singapore|xin ga po) /, "Singapore", "Asia/Singapore"],
  [/ (thai lan|bangkok) /, "Bangkok (Thái Lan)", "Asia/Bangkok"],
  [/ (an do|delhi) /, "New Delhi (Ấn Độ)", "Asia/Kolkata"],
  [/ (dubai|uae) /, "Dubai", "Asia/Dubai"],
  [/ (uc|sydney|melbourne) /, "Sydney (Úc)", "Australia/Sydney"],
  [/ (nga|moskva|matxcova|moscow) /, "Moskva (Nga)", "Europe/Moscow"],
  [/ (nuoc anh|ben anh|o anh|london) /, "London (Anh)", "Europe/London"],
  [/ (phap|paris) /, "Paris (Pháp)", "Europe/Paris"],
  [/ (duc|berlin) /, "Berlin (Đức)", "Europe/Berlin"],
  [/ (california|los angeles|cali) /, "Los Angeles (Mỹ)", "America/Los_Angeles"],
  [/ (my|new york|washington|hoa ky) /, "New York (Mỹ)", "America/New_York"],
  [/ (canada|toronto) /, "Toronto (Canada)", "America/Toronto"],
];

function worldClock(q: string, now: Date): string | null {
  if (!/ (may gio|gio (la )?bao nhieu) /.test(q) || !/ (bay gio|gio|hien tai|dang la) /.test(q)) return null;
  const zone = ZONES.find(([re]) => re.test(q));
  if (!zone) return null;
  const at = (timeZone: string) => new Intl.DateTimeFormat("vi-VN", { timeZone, weekday: "long", hour: "2-digit", minute: "2-digit" }).format(now);
  return `Bây giờ ở ${zone[1]} là **${at(zone[2])}**. Ở Việt Nam đang là ${at(HOME)}.`;
}

/** Đơn vị → [loại, giá trị quy về đơn vị gốc, cách viết]. */
const UNITS: Record<string, readonly [string, number, string]> = {
  mm: ["dài", 0.001, "mm"], cm: ["dài", 0.01, "cm"], dm: ["dài", 0.1, "dm"], m: ["dài", 1, "m"], met: ["dài", 1, "m"], km: ["dài", 1000, "km"],
  inch: ["dài", 0.0254, "inch"], in: ["dài", 0.0254, "inch"], feet: ["dài", 0.3048, "feet"], foot: ["dài", 0.3048, "feet"], ft: ["dài", 0.3048, "feet"], yard: ["dài", 0.9144, "yard"],
  dam: ["dài", 1609.344, "dặm"], mile: ["dài", 1609.344, "dặm"], miles: ["dài", 1609.344, "dặm"], "hai ly": ["dài", 1852, "hải lý"],
  mg: ["nặng", 1e-6, "mg"], g: ["nặng", 0.001, "g"], gam: ["nặng", 0.001, "g"], gram: ["nặng", 0.001, "g"], lang: ["nặng", 0.1, "lạng"], kg: ["nặng", 1, "kg"], kilogam: ["nặng", 1, "kg"], ky: ["nặng", 1, "kg"], can: ["nặng", 1, "kg"],
  yen: ["nặng", 10, "yến"], ta: ["nặng", 100, "tạ"], tan: ["nặng", 1000, "tấn"], pound: ["nặng", 0.45359237, "pound"], pounds: ["nặng", 0.45359237, "pound"], lb: ["nặng", 0.45359237, "pound"], lbs: ["nặng", 0.45359237, "pound"],
  ounce: ["nặng", 0.028349523, "ounce"], oz: ["nặng", 0.028349523, "ounce"], "chi vang": ["nặng", 0.00375, "chỉ"], "luong vang": ["nặng", 0.0375, "lượng"], "cay vang": ["nặng", 0.0375, "cây vàng"],
  ml: ["thể tích", 0.001, "ml"], cc: ["thể tích", 0.001, "cc"], l: ["thể tích", 1, "lít"], lit: ["thể tích", 1, "lít"], m3: ["thể tích", 1000, "m³"], gallon: ["thể tích", 3.785411784, "gallon"],
  m2: ["diện tích", 1, "m²"], "met vuong": ["diện tích", 1, "m²"], ha: ["diện tích", 10_000, "hecta"], hecta: ["diện tích", 10_000, "hecta"], hec: ["diện tích", 10_000, "hecta"], km2: ["diện tích", 1e6, "km²"], "km vuong": ["diện tích", 1e6, "km²"],
  giay: ["thời gian", 1, "giây"], phut: ["thời gian", 60, "phút"], gio: ["thời gian", 3600, "giờ"], tieng: ["thời gian", 3600, "giờ"], ngay: ["thời gian", 86_400, "ngày"], tuan: ["thời gian", 604_800, "tuần"],
};
const UNIT = Object.keys(UNITS).sort((a, b) => b.length - a.length).join("|");
const NUMBER = "(\\d+(?:[.,]\\d+)?|mot|nua)";
const CONVERT = new RegExp(`(?:^|[^\\w.,])${NUMBER}\\s*(${UNIT}) (?:thi |la |co )?(?:bang|la|=|doi ra|doi sang|ra|sang|nang|dai|duoc|co)? ?(?:bao nhieu|may)? ?(${UNIT})(?!\\w)`);
const HEAT = /(-?\d+(?:[.,]\d+)?)\s*(?:°\s*|do\s*)(c|f)\b.*?\b(?:bang|la|=|ra|sang)\b.*?(?:°\s*|do\s*)(c|f)\b/;

const show = (n: number) => new Intl.NumberFormat("vi-VN", { maximumSignificantDigits: 6 }).format(n);
const read = (raw: string) => (raw === "mot" ? 1 : raw === "nua" ? 0.5 : Number(raw.replace(",", ".")));

function convert(question: string): string | null {
  const text = plainVi(question).replace(/[²]/g, "2").replace(/[³]/g, "3").replace(/[?!]/g, " ").replace(/\s+/g, " ").trim();
  const heat = text.match(HEAT);
  if (heat && heat[2] !== heat[3]) {
    const from = read(heat[1]);
    const to = heat[2] === "c" ? (from * 9) / 5 + 32 : ((from - 32) * 5) / 9;
    return `${show(from)}°${heat[2].toUpperCase()} = **${show(Math.round(to * 10) / 10)}°${heat[3].toUpperCase()}**`;
  }
  if (!/ (bang|doi|ra|sang|=|la bao nhieu|la may|bao nhieu|may) ?/.test(` ${text} `)) return null;
  const hit = text.match(CONVERT);
  if (!hit) return null;
  const [from, to] = [UNITS[hit[2]], UNITS[hit[3]]];
  if (from[0] !== to[0] || from[2] === to[2]) return null;
  const n = read(hit[1]);
  return `${show(n)} ${from[2]} = **${show((n * from[1]) / to[1])} ${to[2]}**`;
}

/** "Tháng 2 năm 2028 có bao nhiêu ngày?", "2028 có phải năm nhuận không?" */
function calendar(q: string): string | null {
  const isLeap = (year: number) => new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1;
  const month = q.match(/ thang (\d{1,2})(?: nam (\d{4}))? co (?:bao nhieu|may) ngay /);
  if (month && Number(month[1]) >= 1 && Number(month[1]) <= 12) {
    const m = Number(month[1]);
    if (m === 2 && !month[2]) return "Tháng 2 có **28 ngày**, riêng năm nhuận có **29 ngày**.";
    const days = new Date(Date.UTC(Number(month[2] ?? 2027), m, 0)).getUTCDate();
    return `Tháng ${m}${month[2] ? `/${month[2]}` : ""} có **${days} ngày**.`;
  }
  const year = Number(q.match(/ (\d{4}) (?:\w+ ){0,4}?nhuan /)?.[1] ?? 0);
  if (!year) return null;
  return isLeap(year) ? `Năm ${year} **là năm nhuận**, tháng 2 có 29 ngày.` : `Năm ${year} **không phải năm nhuận**, tháng 2 có 28 ngày.`;
}

export function everyday(question: string, now: Date): string | null {
  if (question.length > 140) return null;
  const q = ` ${normalizeVi(expandShorthand(question))} `;
  return calendar(q) ?? holiday(q, now) ?? otherDay(q, now) ?? yearQuestion(q, now) ?? worldClock(q, now) ?? convert(question);
}
