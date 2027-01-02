import { ABILITIES, GREETING } from "./assistant";
import { everyday } from "./everyday";
import { generalFact } from "./facts";
import { expandShorthand, normalizeVi, plainVi } from "./text";

/**
 * Trò chuyện thường ngày trả lời được ngay tại chỗ: chào hỏi, hỏi trợ lý là ai, ngày giờ, phép tính, chuyện vui…
 * `soft`: chỉ dùng khi câu hỏi không khớp kiến thức nào (ví dụ "Chào bạn, tiểu đường là gì?" thì trả lời kiến thức).
 * `sure`: chắc chắn đúng ý (ngày giờ, phép tính, kiến thức phổ thông, tiếng Anh), luôn dùng.
 */
export type SmallTalk = { text: string; next?: string[]; soft?: boolean; sure?: boolean };

const TIME_ZONE = "Asia/Ho_Chi_Minh";
/** Mùng 1 Tết Nguyên đán. */
const TET_DAYS = ["2027-02-06", "2028-01-26", "2029-02-13"];

const JOKES = [
  "Bác sĩ hỏi: “Anh kiêng ngọt được chưa?”\nBệnh nhân: “Dạ được rồi, chỉ còn vợ em nói ngọt là em không cưỡng nổi thôi ạ.”",
  "Con hỏi: “Mẹ ơi, sao mẹ đi bộ quanh nhà mãi thế?”\nMẹ đáp: “Mẹ đang đi tìm cái điện thoại đếm bước chân.”",
  "Khách gọi trà sữa: “Cho em ít đường, ít sữa, ít trân châu.”\nChủ quán: “Vậy em lấy cốc nước lọc nhé, quán mời.”",
];

const MENUS = [
  "Gợi ý hôm nay: **canh chua cá lóc**, rau muống luộc, một bát cơm nhỏ, tráng miệng vài múi bưởi.",
  "Gợi ý hôm nay: **ức gà áp chảo**, bông cải xanh hấp, canh bí đao, một bát cơm gạo lứt nhỏ.",
  "Gợi ý hôm nay: **đậu hũ sốt cà chua**, cải ngọt luộc, canh rong biển trứng, một bát cơm nhỏ.",
  "Gợi ý hôm nay: **cá hấp gừng hành**, rau củ luộc chấm kho quẹt nhạt, canh mồng tơi, tráng miệng một quả ổi nhỏ.",
];

/** Người dùng có ý định tự làm hại bản thân: luôn trả lời trước mọi thứ khác. */
const CRISIS_ACCENTED = /tự tử|tự sát|tự vẫn|không muốn sống|chán sống|kết thúc cuộc đời|tự làm hại|(?<!(?:mệt|đói|sợ|nóng|lạnh|đau|cười|thèm|khát|ngủ|lười|bận|ngại|tức) )muốn chết/iu;
const CRISIS_PLAIN = /\b(khong muon song|chan song|ket thuc cuoc doi|tu sat|tu lam hai|muon tu tu)\b/;

export function crisisReply(question: string): string | null {
  if (!CRISIS_ACCENTED.test(question.normalize("NFC")) && !CRISIS_PLAIN.test(normalizeVi(question))) return null;
  return [
    "Mình rất lo khi nghe bạn nói vậy, và bạn không phải chịu đựng một mình.",
    "- **Nếu bạn đang có ý định làm hại bản thân: gọi 115 hoặc đến cơ sở y tế gần nhất ngay.**",
    "- Hãy nhắn hoặc gọi cho một người bạn tin tưởng, nhờ họ ở bên bạn lúc này.",
    "- Đường dây nóng Ngày Mai **096 306 1414** có người lắng nghe và tư vấn miễn phí (theo giờ hoạt động).",
    "Mình là trợ lý tự động nên không thay được người thật, nhưng mình vẫn ở đây nếu bạn muốn kể thêm.",
  ].join("\n");
}

const formatNumber = (n: number) => new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 6 }).format(n);

/** Tính biểu thức + − × ÷ %, có ngoặc. Không dùng eval. Sai cú pháp → null. */
export function calculate(expression: string): number | null {
  const tokens = expression.replace(/\s+/g, "").match(/\d+(?:[.,]\d+)*|[-+*/()%]/g) ?? [];
  if (tokens.join("") !== expression.replace(/\s+/g, "")) return null;
  let at = 0;
  const number = (raw: string) => (/^\d{1,3}(\.\d{3})+$/.test(raw) ? Number(raw.replace(/\./g, "")) : Number(raw.replace(",", ".")));
  const factor = (): number => {
    const t = tokens[at++];
    let value: number;
    if (t === "-") return -factor();
    if (t === "(") {
      value = sum();
      if (tokens[at++] !== ")") return NaN;
    } else value = t && /^\d/.test(t) ? number(t) : NaN;
    while (tokens[at] === "%") {
      at++;
      value /= 100;
    }
    return value;
  };
  const product = (): number => {
    let value = factor();
    while (tokens[at] === "*" || tokens[at] === "/") value = tokens[at++] === "*" ? value * factor() : value / factor();
    return value;
  };
  const sum = (): number => {
    let value = product();
    while (tokens[at] === "+" || tokens[at] === "-") value = tokens[at++] === "+" ? value + product() : value - product();
    return value;
  };
  const result = sum();
  return at === tokens.length && Number.isFinite(result) ? Math.round(result * 1e6) / 1e6 : null;
}

/** "căn bậc hai của 144", "5 bình phương", "2 mũ 10". */
function readPower(question: string): string | null {
  const q = plainVi(question).replace(/(\d)[.,](?=\d{3}(?!\d))/g, "$1");
  const root = q.match(/\bcan (?:bac )?(hai|ba|2|3)? ?(?:cua )?(\d{1,12})\b/);
  if (root && /\bcan (bac|hai|cua|2)\b/.test(q)) {
    const cube = root[1] === "ba" || root[1] === "3";
    const n = Number(root[2]);
    const value = Math.round((cube ? Math.cbrt(n) : Math.sqrt(n)) * 1e6) / 1e6;
    return `Căn bậc ${cube ? "ba" : "hai"} của ${formatNumber(n)} = **${formatNumber(value)}**`;
  }
  const power = q.match(/\b(\d{1,6}) (?:binh phuong|lap phuong|mu (\d{1,2}))\b/);
  if (!power || /\b(met|km|cm) (binh|lap) phuong\b/.test(q)) return null;
  const exponent = power[2] ? Number(power[2]) : /lap phuong/.test(power[0]) ? 3 : 2;
  const value = Number(power[1]) ** exponent;
  return value <= Number.MAX_SAFE_INTEGER ? `${power[1]} mũ ${exponent} = **${formatNumber(value)}**` : null;
}

function readSum(question: string): string | null {
  const power = readPower(question);
  if (power) return power;
  const text = plainVi(question)
    .replace(/(\d)\s*(?:nghin|ngan|k)\b/g, "$1000")
    .replace(/(\d)\s*trieu\b/g, "$1000000")
    .replace(/(\d+(?:[.,]\d+)?)\s*%\s*(?:cua|x|\*)\s*(?=\d)/g, "$1%*")
    .replace(/\s*(?:cong(?: voi)?)\s*(?=[\d(])/g, "+")
    .replace(/\s*(?:tru(?: di)?)\s*(?=[\d(])/g, "-")
    .replace(/\s*(?:nhan(?: voi)?)\s*(?=[\d(])/g, "*")
    .replace(/\s*(?:chia(?: cho)?)\s*(?=[\d(])/g, "/")
    .replace(/(?<=[\d)])\s*[x×]\s*(?=[\d(])/g, "*")
    .replace(/(?<=[\d)])\s*[:÷]\s*(?=[\d(])/g, "/")
    .replace(/[−–]/g, "-");
  const expression = text.match(/[(\d][\d\s.,()%+*/-]*[\d)%]/)?.[0].trim();
  if (!expression || !/[\d)%]\s*[-+*/]\s*[\d(]/.test(expression)) return null;
  // Ngày tháng, số điện thoại, huyết áp "140/90" không phải phép tính.
  const rest = text.replace(expression, " ").replace(/[?=!.,]/g, " ").trim();
  const asked = /\b(bang|tinh|ket qua|la bao nhieu|ra bao nhieu|la may)\b/.test(rest) || rest === "" || /^\s*=?\s*$/.test(rest);
  if (!asked || /\b(huyet ap|ngay|thang|dien thoai|sdt)\b/.test(rest)) return null;
  if (rest === "" && /^\d+(\s*[-/]\s*\d+)+$/.test(expression)) return null;
  const value = calculate(expression);
  if (value === null) return null;
  const pretty = expression.replace(/\s+/g, "").replace(/\*/g, " × ").replace(/\//g, " ÷ ").replace(/\+/g, " + ").replace(/(?<=[\d)%])-/g, " − ");
  return `${pretty} = **${formatNumber(value)}**`;
}

const dateIn = (now: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(now);

function dateTalk(q: string, now: Date): string | null {
  if (/\btet\b/.test(q) && /\b(may ngay|bao nhieu ngay|bao lau|khi nao|ngay nao|bao gio|dem nguoc)\b/.test(q) && !/\b(an|uong|tieu duong)\b/.test(q)) {
    const today = dateIn(now);
    const tet = TET_DAYS.find((d) => d >= today);
    if (!tet) return null;
    const days = Math.round((Date.parse(tet) - Date.parse(today)) / 86_400_000);
    const day = tet.split("-").reverse().map(Number).join("/");
    return days ? `Mùng 1 Tết Nguyên đán rơi vào ngày **${day}**, còn **${days} ngày** nữa.` : "Hôm nay là **mùng 1 Tết**. Chúc bạn và gia đình năm mới an khang, dồi dào sức khỏe!";
  }
  if (/^(hom nay|bua nay|nay) (la )?(thu may|ngay may|ngay bao nhieu|ngay gi|ngay nao|thu gi)|\b(hom nay|bua nay) la (thu|ngay) (may|bao nhieu|gi)\b|^(thu may|ngay may) (hom nay|roi)/.test(q)) {
    return `Hôm nay là **${new Intl.DateTimeFormat("vi-VN", { timeZone: TIME_ZONE, weekday: "long", day: "numeric", month: "numeric", year: "numeric" }).format(now)}** (giờ Việt Nam).`;
  }
  if (/^(bay gio |gio )?(la )?may gio( roi| the| vay| nhi)?( ban| a)?$|\bbay gio la may gio\b/.test(q)) {
    return `Bây giờ là **${new Intl.DateTimeFormat("vi-VN", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit" }).format(now)}** theo giờ Việt Nam.`;
  }
  return null;
}

const ENGLISH = new Set("what how is are the diabetes much price can do does you speak english sugar blood work buy hello hi who tell about me this product use to it for i have in urine water my your test".split(" "));

function isEnglish(question: string) {
  if (/[^\u0000-\u024f\s]|[\u0102\u0103\u0110\u0111\u01a0\u01a1\u01af\u01b0]/.test(question.normalize("NFC")) || plainVi(question) !== question.toLowerCase()) return false;
  const words = question.toLowerCase().match(/[a-z']+/g) ?? [];
  const known = words.filter((w) => ENGLISH.has(w)).length;
  return words.length >= 2 && known >= 2 && known / words.length >= 0.5;
}

const ENGLISH_INTRO =
  "**GlucoScent** is a tablet you drop into the toilet tank. It passively screens for signs of sugar in urine: the water stays clear when nothing is detected and turns blue when it is.\n- **How to use:** drop one tablet in the tank, wait 10 minutes, flush once, then use the toilet as usual and look at the colour after 30 seconds to 1 minute.\n- **Price:** about 80,000 VND per tablet, up to 500 flushes.\n- **Please note:** it is an early-warning screening aid. It does not measure blood glucose and does not replace a medical test or diagnosis.\nI answer best in Vietnamese, so feel free to ask in Vietnamese for more detail.";

const ENGLISH_DIABETES =
  "**Diabetes** is a long-term condition in which blood sugar stays too high, because the body does not make enough insulin or cannot use it well.\n- **Common signs:** strong thirst, frequent urination, unexplained weight loss, tiredness, blurred vision. Many people notice nothing at first.\n- **How it is confirmed:** a blood test. An HbA1c of 6.5% or more, or a fasting glucose of 126 mg/dL (7.0 mmol/L) or more, is the usual cut-off and is normally repeated.\n- **What helps:** balanced meals, regular activity, a healthy weight and the medicine your doctor prescribes.\nThis is general information, not a diagnosis. I answer best in Vietnamese, with sources.";

const pick = <T,>(items: readonly T[], seed: number) => items[Math.abs(Math.floor(seed)) % items.length];

export function smallTalk(question: string, now = new Date()): SmallTalk | null {
  const q = normalizeVi(expandShorthand(question));

  const date = dateTalk(q, now);
  if (date) return { text: date, sure: true };
  const sum = readSum(question);
  if (sum) return { text: sum, sure: true };
  const known = everyday(question, now) ?? generalFact(question);
  if (known) return { text: known, sure: true };
  if (isEnglish(question)) {
    return /\b(diabetes|diabetic|blood|a1c|insulin|symptoms?)\b/.test(q) && !/\b(glucoscent|product|tablet|toilet)\b/.test(q)
      ? { text: ENGLISH_DIABETES, next: ["dm-symptoms", "dm-tests", "what"], sure: true }
      : { text: ENGLISH_INTRO, next: ["how-to", "colors", "price"], sure: true };
  }

  if (/\b(ban|may|em|bot|tro ly) (la ai|la gi|ten gi|ten la gi|la nguoi hay|co phai (la )?(nguoi|ai|robot|bot|bac si|chatgpt))\b|\bai tao ra (ban|may|em|bot)\b|\b(nguoi that|nguoi hay may|chatgpt|gemini)\b/.test(q)) {
    return {
      text: "Mình là **Trợ lý GlucoScent**, một trợ lý tự động của website này. Mình không phải người thật và cũng không phải bác sĩ.\nPhần sức khỏe mình trả lời dựa trên nguồn chính thức như CDC, NIDDK, WHO (có dẫn liên kết để bạn kiểm tra). Mình không chẩn đoán và không kê thuốc.",
      next: ["self-check", "what", "contact"],
    };
  }
  if (/\b(ban|bot|tro ly|em)( co the| biet)? (lam|giup)( duoc)? (nhung |cai )?gi\b|\bgiup (minh |toi )?(duoc )?(nhung )?gi\b|\b(hoi|tro ly) (duoc |co the )(nhung )?gi\b|\bchuc nang\b|^menu$|^help$|^tro giup$/.test(q)) {
    return { text: `Mình giúp được những việc này:\n${ABILITIES}`, next: ["dm-symptoms", "dm-tests", "food"] };
  }
  if (/^(ban|em|bot|may|tro ly) (nay |oi )?(bao nhieu|may) tuoi\b|^(ban|em|bot|may|tro ly) sinh (nam|ngay) (nao|may|bao nhieu)\b/.test(q)) return { text: "Mình là trợ lý tự động nên không có tuổi, chỉ có thời gian trực là 24/7 thôi. Bạn cần mình giúp gì nào?", next: ["what", "dm-symptoms"], sure: true };
  if (/^(ban|em|bot|may|tro ly) (co )?(thich|ghet|yeu|an|uong|ngu|met|buon|vui) (\w+ ){0,4}(gi|nao|khong|chua|the nao)\b|\b(ban|em|bot) co (nguoi yeu|vo|chong|gia dinh|cam xuc|ban trai|ban gai)\b/.test(q)) {
    return { text: "Mình là trợ lý tự động nên không ăn, không ngủ và cũng chưa có sở thích riêng. Điều mình làm tốt nhất là trả lời bạn thật rõ ràng. Bạn muốn hỏi gì tiếp không?", next: ["food", "dm-symptoms", "what"], sure: true };
  }
  if (/\bhat (cho|mot|1|di|bai)\b|\bdoc tho\b/.test(q)) return { text: "Mình chưa hát hay đọc thơ được, nhưng kể một chuyện vui thì được. Bạn thử nhắn “kể chuyện vui” nhé.", next: ["sleep-stress"] };
  if (/\b(hom nay|trua nay|toi nay|sang nay|bua nay|chieu nay|cuoi tuan)( nen)? (an|nau) (mon )?gi\b|\b(goi y|len) (\w+ )?(thuc don|mon an|bua an)\b/.test(q)) {
    return { text: `${pick(MENUS, now.getTime() / 60_000)}\nCách chia đĩa dễ nhớ, hợp cả với người tiểu đường: **nửa đĩa rau, một phần tư đạm, một phần tư cơm**.`, next: ["food", "rice", "fruit"], sure: true };
  }
  if (/\b(thoi tiet|du bao|troi (co )?(mua|nang|lanh)|nhiet do (hom nay|ngoai troi))\b/.test(q)) {
    return {
      text: "Mình chưa xem được thời tiết trực tiếp, bạn mở ứng dụng thời tiết trên điện thoại giúp mình nhé.\nMẹo nhỏ: trời nóng hãy uống nước lọc đều trong ngày, vì thiếu nước cũng làm đường huyết tăng.",
      next: ["drinks", "exercise"],
    };
  }
  if (/\b(gia (vang|xang|do la|dola|usd|bitcoin|dien)|ty gia|\d+ (do|do la|dola|usd|euro|yen|won|te|nhan dan te) .*(tien viet|vnd|viet nam dong)|chung khoan|vn index|bitcoin|xo so|ket qua bong da|lich thi dau|ty so|tin tuc|tin moi nhat|thoi su)\b/.test(q)) {
    return { text: "Thông tin này thay đổi từng ngày nên mình không trả lời để tránh sai. Bạn xem trên trang chính thức hoặc báo uy tín giúp mình nhé.\nCòn kiến thức phổ thông, tính toán, đổi đơn vị hay chuyện sức khỏe thì cứ hỏi mình.", next: ["dm-symptoms", "food"] };
  }
  if (/\b(viet|lam|soan|sang tac) (\w+ ){0,3}(bai tho|tho|bai van|doan van|code|email|thu xin viec|kich ban|bai hat|caption|bai luan|tieu luan)\b|\bdich (\w+ ){0,6}(sang|ra) tieng\b|\b(lap trinh|ve) (giup|cho) (minh|toi|em)\b/.test(q)) {
    return { text: "Việc viết bài, dịch hay lập trình thì hiện mình chưa làm được. Mình trả lời tốt nhất về sức khỏe, tiểu đường, đọc chỉ số, kiến thức phổ thông, tính toán và sản phẩm GlucoScent.", next: ["dm-symptoms", "dm-tests", "what"] };
  }
  if (/\b(ke|noi|co) (cho minh |cho toi )?(mot |vai )?(cau )?(chuyen )?(cuoi|vui|dua)\b|\b(chuyen|truyen) (cuoi|vui|hai)\b|\btruyen cuoi\b|\bnoi dua\b/.test(q)) {
    return { text: `${pick(JOKES, now.getTime() / 1000)}\n\nCười một chút cho bớt căng thẳng, đường huyết cũng dễ chịu hơn đấy.`, next: ["sleep-stress"] };
  }
  if (/\b(tra loi|noi) (sai|nham|lung tung)\b|\b(sai|nham) roi\b|\bkhong (dung|phai) (y|cau hoi|the|vay)\b|\b(do|te|chan|ngu) qua\b/.test(q)) {
    return { text: "Xin lỗi bạn, mình trả lời chưa đúng ý. Bạn thử hỏi lại ngắn gọn hơn, mỗi câu một ý, hoặc chọn một câu bên dưới nhé.", next: ["dm-symptoms", "colors", "contact"], soft: true };
  }
  if (/\b(cam on|thank|thanks|tks|thank you)\b/.test(q)) return { text: "Không có gì, mình luôn ở đây. Chúc bạn và gia đình nhiều sức khỏe!", soft: true };
  if (/\b(tam biet|bye|hen gap lai|chuc ngu ngon|di ngu day)\b/.test(q)) return { text: "Tạm biệt bạn, chúc bạn một ngày khỏe và an tâm. Cần gì cứ quay lại nhắn mình nhé.", soft: true };
  if (/\b(gioi|hay|tuyet|thong minh|de thuong|xinh|huu ich) (qua|the|ghe|voi)\b|\btuyet voi\b|\byeu ban\b/.test(q)) return { text: "Cảm ơn bạn, nghe vậy mình vui lắm! Bạn muốn tìm hiểu thêm điều gì nữa không?", next: ["dm-symptoms", "food", "what"], soft: true };
  if (/^(ok|oke|okay|okie|vang|da|uh|u|uk|um|duoc|duoc roi|hieu roi|ro roi|da hieu|biet roi|the a|vay a)( ban| nhe| a)?$/.test(q)) return { text: "Vâng ạ. Bạn cần hỏi thêm gì thì cứ nhắn mình nhé.", soft: true };
  if (/^(\w+ ){0,3}(minh|toi|em|minh thay|toi thay) (\w+ ){0,3}(buon|co don|ap luc|chan|khoc|met moi|kiet suc)\b/.test(q)) {
    return {
      text: "Nghe bạn nói vậy mình thương lắm. Bạn thử hít thở chậm vài nhịp, đi bộ 10 phút hoặc gọi cho một người thân xem có nhẹ hơn không nhé.\nNếu buồn hoặc mệt kéo dài trên 2 tuần, mất ngủ hoặc không muốn làm gì, hãy đi khám để được hỗ trợ sớm. Mệt nhiều kèm khát và tiểu nhiều thì nên đo đường huyết.",
      next: ["worry", "sleep-stress", "dm-symptoms"],
      soft: true,
    };
  }
  if (/^(xin )?(chao|hello|hi|hey|alo|helo|hallo)\b/.test(q)) return { text: GREETING, soft: true };
  return null;
}
