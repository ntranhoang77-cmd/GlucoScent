import { describe, expect, it } from "vitest";
import { planAnswer } from "@/lib/agent";
import { normalizeVi } from "@/lib/text";
import { urgentReply } from "@/lib/urgent";

const answer = (content: string) => planAnswer([{ role: "user", content }]).events.map((e) => (e.type === "text" ? e.text : "")).join("");

describe("chuyện khẩn cấp phải trả lời đúng ngay câu đầu", () => {
  it.each([
    ["con tôi nuốt viên glucoscent rồi", "Đừng gây nôn"],
    ["trẻ nuốt phải viên nén thì sao", "Đừng gây nôn"],
    ["con toi nuot vien glucoscent roi", "Đừng gây nôn"],
    ["bé uống nước trong bồn cầu có viên thả", "Đừng gây nôn"],
    ["viên này có uống được không", "không được ăn hay uống"],
    ["bé uống nhầm nước rửa chén", "Đừng gây nôn"],
    ["chó nhà em uống nước bồn cầu có sao không", "thú y"],
    ["viên dính vào mắt phải làm sao", "Rửa mắt ngay"],
    ["vien dinh vao mat phai lam sao", "Rửa mắt ngay"],
    ["lỡ tay chạm viên rồi dụi mắt", "Rửa mắt ngay"],
    ["tiêm nhầm gấp đôi insulin", "Đo đường huyết ngay"],
    ["uống nhầm 2 lần thuốc tiểu đường", "Đo đường huyết ngay"],
    ["uống nhầm thuốc của người khác", "vỉ hoặc hộp thuốc"],
    ["quên tiêm insulin tối qua", "Đừng tiêm hay uống gấp đôi"],
    ["sáng nay quên uống thuốc tiểu đường", "Đừng tiêm hay uống gấp đôi"],
    ["người tiểu đường co giật", "không cho bất cứ thứ gì vào miệng"],
    ["bố em ngất xỉu gọi không tỉnh", "ép tim ngay"],
    ["khó thở quá", "gọi 115 ngay"],
    ["mắt tự nhiên không nhìn thấy gì", "là cấp cứu"],
    ["chân bị loét chảy mủ", "trong hôm nay"],
    ["chân tím đen không có cảm giác", "trong hôm nay"],
    ["đi tiểu ra máu", "Tiểu ra máu"],
    ["di tieu ra mau", "Tiểu ra máu"],
    ["đau đầu dữ dội đột ngột", "gọi 115 ngay"],
    ["hạ đường huyết mà không nuốt được", "không đổ nước đường"],
    ["đau thắt ngực lan ra tay trái", "gọi 115 ngay"],
    ["cháu bé lỡ bỏ viên vào miệng", "Đừng gây nôn"],
    ["mẹ tôi lỡ tiêm insulin hai lần", "Đo đường huyết ngay"],
    ["bà uống dư thuốc tiểu đường", "Đo đường huyết ngay"],
    ["bố đang ngủ gọi mãi không dậy", "ép tim ngay"],
    ["đột nhiên mờ hẳn một bên mắt", "là cấp cứu"],
    ["mẹ bị tụt đường nằm im không nói", "không đổ nước đường"],
    ["bị điện giật phải làm gì", "Ngắt điện trước"],
    ["trẻ bị đuối nước thì sơ cứu sao", "Không dốc ngược"],
    ["thai 30 tuần nước xanh đậm", "Đang mang thai"],
    ["bé 3 tuổi khát nước sụt cân tè dầm", "ngay trong ngày"],
    ["say rượu mà run tay vã mồ hôi", "Hạ đường huyết"],
  ])("%s", (question, expected) => {
    expect(answer(question)).toContain(expected);
  });

  it.each([
    "uống thuốc tiểu đường 2 lần một ngày được không",
    "viên rơi mất xuống bồn rồi",
    "nhìn bằng mắt thường có thấy màu không",
    "ngâm viên trong nước bao lâu thì tan",
    "cần mấy viên cho 2 bồn cầu",
    "cho bé uống bao nhiêu nước mỗi ngày",
    "đi tiểu ra màu xanh là sao",
    "di tieu ra mau xanh la sao",
    "tiểu đường có phải do máu nhiễm mỡ không",
    "tiểu đường có máu khó đông không",
    "mèo sống được bao lâu",
    "gọi cho shop không trả lời",
    "gọi ship không tính tiền à",
    "tiêm đủ liều insulin mà đường vẫn cao",
    "uống đủ thuốc tiểu đường mà đường vẫn cao",
    "bỏ viên vào két nước lúc nào",
    "mình quen uống thuốc nam rồi",
    "quên mật khẩu thì làm sao",
    "ngưng thở khi ngủ là gì",
    "hay bị đau đầu là sao",
    "chăm sóc bàn chân khi bị tiểu đường thế nào",
    "hàng nhái viên glucoscent nhận biết sao",
    "viên sủi vitamin C uống được không",
    "tự nhiên nhìn không thấy nước đổi màu nữa",
    "vừa đi vệ sinh xong có nhìn thấy màu ngay không",
  ])("không báo động nhầm: %s", (question) => {
    expect(urgentReply(` ${normalizeVi(question)} `, question)).toBeNull();
  });
});
