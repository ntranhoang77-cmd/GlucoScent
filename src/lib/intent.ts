export type Intent = "doctor" | "danger" | "medicine" | "cure" | "eat" | "todo";

const LEAD = "(?:(?:vay|the|roi|ma|gio|bay gio|nhu vay|nhu the|minh|em|toi|co|thi|la|benh nay|benh do|cai nay|no) )*";
const TAIL = "(?: (?:a|nhi|vay|ha|ban|em|shop|the|day|bay gio|tiep|luon|khong))*";
const whole = (body: string) => new RegExp(`^${LEAD}(?:${body})${TAIL}$`);

const INTENTS: ReadonlyArray<[Intent, RegExp]> = [
  ["doctor", whole("(?:(?:can|nen|phai) )?(?:di |den )?(?:kham|gap bac si|benh vien|vien)(?: bac si| benh vien| ngay)? khong|khi nao (?:thi )?(?:can |nen |phai )?(?:di )?(?:kham|gap bac si|benh vien)(?: bac si)?")],
  ["danger", whole("(?:nguy hiem|nang|dang lo|sao|anh huong gi)(?: lam| gi)? khong")],
  ["medicine", whole("(?:(?:can|nen|phai|duoc) )?(?:uong|dung|mua) thuoc (?:gi|nao)(?: duoc| cho het| cho do| thi khoi| nhanh khoi)?")],
  ["cure", whole("(?:chua|tri|dieu tri) (?:duoc|khoi|het|dut|lanh)(?: khoi| han| hoan toan| duoc| diem)* khong|(?:tu )?(?:khoi|het)(?: han| duoc| hoan toan)* khong")],
  ["eat", whole("(?:(?:can|nen|phai) )?(?:kieng an uong|kieng an|kieng cu|kieng|an uong|an) (?:gi|nhung gi|the nao|sao|ra sao)(?: cho tot| cho khoe| (?:cho )?(?:nhanh|mau) khoi| cho het)?")],
  ["todo", whole("(?:(?:can|nen|phai) )?(?:lam gi|lam sao|lam the nao|xu ly sao|xu ly the nao|xu tri the nao|tinh sao)")],
];

/** Câu hỏi trống chủ đề ("vậy có cần đi khám không?", "ăn uống thế nào?"): phải hiểu theo chuyện đang nói. */
export const bareIntent = (q: string): Intent | null => INTENTS.find(([, pattern]) => pattern.test(q.trim()))?.[0] ?? null;
