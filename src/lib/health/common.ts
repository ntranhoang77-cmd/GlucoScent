import type { HealthEntry } from "./types";

/** Sức khỏe thường gặp ngoài tiểu đường: mỡ máu, gan, thận, sốt, cảm cúm… Ngắn gọn, nói rõ khi nào cần đi khám. */
export const COMMON: HealthEntry[] = [
  {
    id: "lipids",
    question: "Mỡ máu (cholesterol) bao nhiêu là cao?",
    answer:
      "Ngưỡng tham khảo cho người lớn, đơn vị mmol/L (trong ngoặc là mg/dL):\n- **Cholesterol toàn phần:** nên dưới **5,2** (200). Từ 6,2 (240) là cao.\n- **LDL, mỡ “xấu”:** nên dưới **2,6** (100). Người có tiểu đường hoặc bệnh tim mạch thường cần thấp hơn.\n- **HDL, mỡ “tốt”:** nên từ **1,0** (40) ở nam và **1,3** (50) ở nữ trở lên.\n- **Triglyceride:** nên dưới **1,7** (150).\nMỡ máu cao thường **không có dấu hiệu**, phải xét nghiệm mới biết. Ăn bớt đồ chiên và nội tạng, vận động đều, bỏ thuốc lá đều giúp ích; có người vẫn cần thuốc theo đơn.",
    ask: ["mỡ máu bao nhiêu là cao", "chỉ số cholesterol bình thường là bao nhiêu", "ldl bao nhiêu là tốt", "hdl là gì", "triglyceride cao có sao không", "máu nhiễm mỡ nên ăn gì", "mỡ máu cao phải làm sao", "bị rối loạn mỡ máu", "chỉ số mỡ máu"],
    sources: ["lipids"],
    anchor: ["mo mau", "mau nhiem mo", "cholesterol", "ldl", "hdl", "triglyceride", "triglycerid", "roi loan mo"],
    next: ["heart", "food", "fatty-liver"],
  },
  {
    id: "gout",
    question: "Bệnh gút là gì, nên kiêng gì?",
    answer:
      "**Gút** là viêm khớp do axit uric trong máu cao, lắng thành tinh thể ở khớp.\n- **Dấu hiệu:** khớp đau dữ dội, sưng, nóng, đỏ, hay gặp ở ngón chân cái và thường bắt đầu về đêm.\n- **Nên hạn chế:** bia rượu, nội tạng, hải sản, thịt đỏ, nước ngọt.\n- **Nên làm:** uống đủ nước, giữ cân nặng hợp lý, đi khám để xét nghiệm axit uric.\nGút hay đi cùng tiểu đường, huyết áp cao và bệnh thận. Đừng tự dùng thuốc giảm đau dài ngày.",
    ask: ["gút là gì", "bệnh gout là gì", "gút kiêng ăn gì", "bị gút nên ăn gì", "axit uric cao phải làm sao", "acid uric cao", "đau ngón chân cái sưng đỏ", "dấu hiệu bệnh gút", "bị gout"],
    sources: ["gout"],
    anchor: ["gut", "gout", "axit uric", "acid uric", "ngon chan cai"],
    next: ["kidney", "alcohol", "blood-pressure"],
  },
  {
    id: "fatty-liver",
    question: "Gan nhiễm mỡ là gì, có hết được không?",
    answer:
      "Gan nhiễm mỡ là mỡ tích tụ trong gan, hay gặp ở người thừa cân, tiểu đường type 2, mỡ máu cao hoặc uống nhiều rượu. Đa số **không có dấu hiệu** và được phát hiện khi siêu âm.\nBệnh thường cải thiện được nếu xử lý sớm:\n- Giảm cân từ từ: bớt **3–5%** cân nặng đã giúp giảm mỡ trong gan, bớt **7–10%** có thể giúp giảm viêm.\n- Vận động đều, bớt đồ ngọt, nước ngọt, rượu bia.\n- Tái khám để theo dõi men gan và đường huyết, vì người gan nhiễm mỡ dễ bị tiểu đường hơn.\nKhông nên tự mua thuốc “giải độc gan”.",
    ask: ["gan nhiễm mỡ là gì", "gan nhiễm mỡ có chữa được không", "gan nhiễm mỡ nên ăn gì", "bị gan nhiễm mỡ độ 1", "gan nhiễm mỡ có nguy hiểm không", "men gan cao phải làm sao", "tiểu đường có bị gan nhiễm mỡ không"],
    sources: ["fattyLiver"],
    anchor: ["gan"],
    next: ["weight", "exercise", "lipids"],
  },
  {
    id: "uti",
    question: "Tiểu buốt, tiểu rắt là bị gì?",
    answer:
      "Tiểu buốt, tiểu rắt, buồn tiểu gấp mà mỗi lần ra ít, nước tiểu đục, đau bụng dưới thường gợi ý **nhiễm trùng đường tiểu**.\n- Nên đi khám và xét nghiệm nước tiểu, vì bệnh này thường cần thuốc theo đơn.\n- Uống đủ nước, không nhịn tiểu.\n- **Khám ngay** nếu có sốt, ớn lạnh, đau lưng hoặc hông, nôn, tiểu ra máu, hoặc bạn đang mang thai.\nNgười tiểu đường dễ bị hơn, nhất là khi đường huyết cao kéo dài.",
    ask: ["đi tiểu bị buốt và rát", "tiểu rát", "tiểu buốt là bị gì", "tiểu rắt tiểu buốt phải làm sao", "nhiễm trùng đường tiểu", "nhiễm trùng tiểu", "viêm đường tiết niệu", "viêm bàng quang", "đi tiểu bị đau rát", "tiểu ra máu là bệnh gì", "nước tiểu đục là bị gì", "tiểu lắt nhắt"],
    sources: ["uti"],
    anchor: ["buot", "tieu buot", "tieu rat", "dai buot", "dai rat", "duong tieu", "tiet nieu", "bang quang", "ra mau", "nuoc tieu duc", "tieu duc", "tieu lat nhat", "dau rat", "tieu dau"],
    next: ["urine-color", "night-urine", "kidney-stones"],
    doctor: true,
  },
  {
    id: "kidney-stones",
    question: "Sỏi thận có dấu hiệu gì?",
    answer:
      "- **Dấu hiệu:** đau quặn vùng lưng, hông hoặc bụng dưới, tiểu ra máu, tiểu buốt, buồn nôn.\n- **Khám ngay** nếu đau không chịu nổi, kèm sốt, ớn lạnh hoặc không tiểu được.\n- **Phòng ngừa:** uống đủ nước để nước tiểu luôn nhạt màu, ăn nhạt hơn, bớt đạm động vật.\nSỏi nhỏ có thể tự ra theo nước tiểu. Mỗi loại sỏi có cách ăn khác nhau, nên hỏi bác sĩ sau khi siêu âm, xét nghiệm.",
    ask: ["sỏi thận là gì", "dấu hiệu sỏi thận", "bị sỏi thận nên ăn gì", "sỏi thận kiêng gì", "đau quặn hông lưng tiểu ra máu", "phòng ngừa sỏi thận", "sỏi thận có nguy hiểm không"],
    sources: ["stones"],
    anchor: ["soi than", "soi", "dau quan"],
    next: ["water-need", "uti", "kidney"],
    doctor: true,
  },
  {
    id: "dengue",
    question: "Sốt xuất huyết: khi nào phải nhập viện?",
    answer:
      "**Sốt xuất huyết** do muỗi vằn truyền: sốt cao đột ngột, đau đầu, đau sau mắt, đau mỏi người, phát ban.\n**Đến bệnh viện ngay** khi có: đau bụng nhiều, nôn liên tục, chảy máu mũi hoặc lợi, nôn hay đi ngoài ra máu, tiểu ít, li bì, khó thở, tay chân lạnh. Bệnh dễ trở nặng vào khoảng **ngày thứ 3 đến thứ 7**, đúng lúc vừa hạ sốt.\n- **Không uống aspirin, ibuprofen** vì dễ gây chảy máu. Dùng thuốc hạ sốt nào hãy hỏi bác sĩ.\n- Nghỉ ngơi, uống nhiều nước, ngủ màn, dọn chỗ nước đọng.",
    ask: ["dấu hiệu sốt xuất huyết", "sốt xuất huyết là gì", "sốt xuất huyết nên làm gì", "sốt xuất huyết uống thuốc gì", "sốt xuất huyết mấy ngày thì khỏi", "sốt xuất huyết khi nào nhập viện", "bị muỗi vằn đốt sốt cao", "sốt xuất huyết ăn gì"],
    sources: ["dengue", "dengueDrugs"],
    anchor: ["sot xuat huyet", "muoi van", "dengue"],
    next: ["fever", "sick-day"],
    doctor: true,
  },
  {
    id: "cold",
    question: "Cảm cúm nên làm gì, có cần kháng sinh không?",
    answer:
      "Cảm lạnh và cúm do **virus** nên **kháng sinh không có tác dụng**. Cảm lạnh thường tự đỡ trong 7–10 ngày.\n- Nghỉ ngơi, uống đủ nước, súc họng nước muối, nghẹt mũi thì rửa mũi bằng nước muối sinh lý và kê cao gối, rửa tay, đeo khẩu trang.\n- **Đi khám** nếu khó thở, đau ngực, sốt cao quá 3 ngày, đỡ rồi lại nặng lên; người già, trẻ nhỏ, mẹ bầu, người có bệnh nền nên khám sớm.\n- Vắc xin cúm mỗi năm giúp phòng bệnh.\nNgười tiểu đường bị cảm nên đo đường huyết thường xuyên hơn, vì bệnh có thể làm đường huyết tăng.",
    ask: ["cảm cúm mấy ngày thì hết", "cảm cúm bao lâu thì khỏi", "bị cảm nên làm gì", "cảm cúm uống gì cho nhanh khỏi", "cảm lạnh bao lâu thì khỏi", "bị cúm có cần uống kháng sinh không", "ho sổ mũi phải làm sao", "nghẹt mũi khó ngủ", "đau họng nên làm gì", "bị cảm cúm", "phân biệt cảm lạnh và cúm"],
    sources: ["cold"],
    anchor: ["cam cum", "cam lanh", "bi cam", "cum", "so mui", "nghet mui", "dau hong", "ho khan", "bi ho", "khang sinh"],
    next: ["fever", "sick-day", "vaccines"],
  },
  {
    id: "fever",
    question: "Sốt bao nhiêu độ thì cần đi khám?",
    answer:
      "**Sốt** là khi thân nhiệt từ **38°C** trở lên. **Đi khám ngay** khi:\n- Trẻ dưới 3 tháng tuổi sốt từ 38°C.\n- Người lớn sốt từ 39,4°C hoặc sốt kéo dài quá 2–3 ngày.\n- Sốt kèm cứng cổ, đau đầu dữ dội, phát ban, khó thở, lơ mơ, co giật hoặc nôn liên tục.\nTrong lúc theo dõi: mặc thoáng, uống nhiều nước, nghỉ ngơi. Thuốc hạ sốt dùng theo hướng dẫn của bác sĩ hoặc dược sĩ.",
    ask: ["bao nhiêu độ là sốt", "sốt 39 độ có sao không", "sốt cao phải làm gì", "38 độ có phải sốt không", "bị sốt nên làm gì", "trẻ sốt bao nhiêu độ thì đi viện", "cách hạ sốt", "sốt mấy ngày thì đi khám"],
    sources: ["fever"],
    anchor: ["sot", "than nhiet"],
    next: ["dengue", "cold", "sick-day"],
    doctor: true,
  },
  {
    id: "headache",
    question: "Đau đầu khi nào là nguy hiểm?",
    answer:
      "Đa số đau đầu là lành tính, do căng thẳng, thiếu ngủ, bỏ bữa, thiếu nước hoặc nhìn màn hình lâu.\n**Gọi 115 ngay** nếu đau dữ dội đột ngột như chưa từng có, đau sau chấn thương đầu, hoặc kèm yếu nửa người, nói khó, nhìn mờ, lơ mơ, sốt và cứng cổ.\nNên đi khám nếu đau ngày càng nhiều, hay tái phát hoặc phải uống thuốc giảm đau thường xuyên.\nBạn thử nghỉ ở chỗ yên tĩnh, uống nước, ăn đúng bữa, ngủ đủ. Đau đầu kèm run tay, vã mồ hôi thì nên đo đường huyết.",
    ask: ["đau đầu phải làm sao", "đau đầu là bệnh gì", "hay bị nhức đầu", "đau nửa đầu", "nhức đầu chóng mặt là bị gì", "đau đầu có nguy hiểm không", "đau đầu kéo dài", "cách giảm đau đầu"],
    sources: ["headache"],
    anchor: ["dau dau", "nhuc dau", "dau nua dau"],
    next: ["blood-pressure", "sleep-need", "low-sugar"],
  },
  {
    id: "reflux",
    question: "Trào ngược dạ dày nên làm gì?",
    answer:
      "**Trào ngược dạ dày** gây ợ nóng, ợ chua, nóng rát sau xương ức, ho khan về đêm. Cách giảm nhẹ:\n- Không nằm trong **3 giờ** sau khi ăn, kê cao đầu giường.\n- Ăn bữa nhỏ; bớt đồ chiên, cay, chua, cà phê, rượu bia; bỏ thuốc lá.\n- Giảm cân nếu đang thừa cân.\n**Đi khám** nếu bị nhiều lần mỗi tuần, nuốt nghẹn, sụt cân, nôn ra máu hoặc đi ngoài phân đen. Đau ngực lan ra tay hoặc hàm, kèm khó thở thì gọi 115.",
    ask: ["trào ngược dạ dày phải làm sao", "ợ nóng ợ chua là bị gì", "đau dạ dày nên ăn gì", "bị đau bao tử", "trào ngược kiêng gì", "đầy bụng khó tiêu", "đau dạ dày phải làm sao", "trào ngược thực quản"],
    sources: ["reflux"],
    anchor: ["trao nguoc", "o nong", "o chua", "da day", "bao tu", "day bung", "kho tieu"],
    next: ["weight", "sleep-need", "alcohol"],
  },
  {
    id: "anemia",
    question: "Thiếu máu có dấu hiệu gì?",
    answer:
      "- **Dấu hiệu:** mệt mỏi, da xanh, chóng mặt, hụt hơi khi gắng sức, tim đập nhanh.\n- **Nguyên nhân hay gặp:** thiếu sắt, mất máu (kinh nguyệt nhiều, chảy máu tiêu hóa), bệnh thận mạn, thiếu vitamin B12, bệnh máu di truyền.\n- **Nên làm:** xét nghiệm công thức máu để tìm nguyên nhân, trước khi tự uống viên sắt.\nThiếu máu có thể làm chỉ số **HbA1c sai lệch**, nên hãy báo bác sĩ nếu bạn đang theo dõi tiểu đường.",
    ask: ["thiếu máu là gì", "dấu hiệu thiếu máu", "thiếu máu nên ăn gì", "da xanh mệt mỏi chóng mặt là bệnh gì", "thiếu sắt", "bị thiếu máu phải làm sao", "hay chóng mặt hoa mắt"],
    sources: ["anemia", "a1c"],
    anchor: ["thieu mau", "thieu sat", "hoa mat", "da xanh"],
    next: ["a1c", "checkup", "protein"],
  },
  {
    id: "water-need",
    question: "Mỗi ngày nên uống bao nhiêu nước?",
    answer:
      "Không có con số chung cho mọi người. Cách ước tính hay dùng cho người lớn khỏe mạnh là **30–40 ml cho mỗi kg** cân nặng, tức người 55 kg cần khoảng **1,6–2,2 lít** mỗi ngày.\n- Cần nhiều hơn khi trời nóng, vận động, sốt, tiêu chảy hoặc cho con bú.\n- Nước tiểu **vàng nhạt** thường là uống đủ; vàng sậm thì nên uống thêm.\n- Người **suy tim, suy thận** phải theo lượng nước bác sĩ dặn.\nƯu tiên nước lọc, hạn chế nước ngọt.",
    ask: ["một ngày uống bao nhiêu lít nước", "uống mấy lít nước mỗi ngày là đủ", "uống nước bao nhiêu là đủ", "cần uống bao nhiêu nước", "uống nhiều nước có tốt không", "uống ít nước có sao không", "nên uống nước khi nào"],
    sources: ["water"],
    anchor: ["uong nuoc", "lit nuoc", "bao nhieu nuoc", "nuoc moi ngay", "it nuoc", "nhieu nuoc", "du nuoc"],
    next: ["drinks", "urine-color", "kidney-stones"],
  },
  {
    id: "stroke",
    question: "Dấu hiệu đột quỵ là gì, phải làm gì?",
    answer:
      "Nhận biết nhanh:\n- **Mặt** méo, lệch một bên khi cười.\n- **Tay** yếu hoặc tê, không giơ đều được hai tay.\n- **Lời nói** khó, ngọng, hoặc không hiểu lời người khác.\n- Đột ngột nhìn mờ, chóng mặt, mất thăng bằng, đau đầu dữ dội.\n**Gọi 115 ngay** và ghi lại giờ bắt đầu; điều trị càng sớm càng dễ hồi phục. Không cho ăn uống, không cạo gió, không chích máu đầu ngón tay, không tự lái xe.\nTiểu đường, huyết áp cao, mỡ máu cao và hút thuốc làm tăng nguy cơ đột quỵ.",
    ask: ["làm sao biết bị đột quỵ", "dấu hiệu đột quỵ", "tai biến mạch máu não là gì", "đột quỵ là gì", "cách nhận biết đột quỵ", "sơ cứu người bị tai biến", "phòng ngừa đột quỵ", "bị tai biến phải làm gì"],
    sources: ["stroke"],
    anchor: ["dot quy", "tai bien"],
    next: ["blood-pressure", "heart", "smoking"],
    doctor: true,
  },
  {
    id: "sleep-need",
    question: "Mỗi ngày nên ngủ bao nhiêu tiếng?",
    answer:
      "- **Người lớn 18–60 tuổi:** từ **7 giờ** trở lên mỗi đêm.\n- **Từ 65 tuổi:** 7–8 giờ.\n- **Tuổi teen (13–17):** 8–10 giờ; **trẻ 6–12 tuổi:** 9–12 giờ.\nĐể dễ ngủ: đi ngủ và thức dậy đúng giờ, bỏ điện thoại trước khi ngủ, không uống cà phê từ buổi chiều, phòng tối và mát.\nNếu ngáy to, hay ngưng thở khi ngủ hoặc mất ngủ trên vài tuần, bạn nên đi khám. Thiếu ngủ kéo dài cũng làm đường huyết khó kiểm soát hơn.",
    ask: ["ngủ mấy tiếng là đủ", "một ngày nên ngủ bao nhiêu tiếng", "người lớn cần ngủ bao nhiêu giờ", "ngủ 5 tiếng có đủ không", "ngủ mấy tiếng mỗi ngày"],
    sources: ["sleep"],
    anchor: ["ngu"],
    next: ["sleep-stress", "exercise"],
  },
  {
    id: "diarrhea",
    question: "Bị tiêu chảy nên làm gì?",
    answer:
      "Quan trọng nhất là **bù nước**: uống oresol pha **đúng lượng nước ghi trên gói**, chia nhiều ngụm nhỏ, kèm cháo loãng, súp.\n- Ăn đồ mềm, dễ tiêu; tránh đồ sống, nhiều dầu mỡ, rượu bia.\n- Rửa tay kỹ, ăn chín uống sôi.\n**Đi khám** nếu kéo dài quá 2 ngày, sốt cao, đi ngoài ra máu, nôn không uống được, khát nhiều, tiểu ít, lơ mơ; trẻ nhỏ và người già nên khám sớm hơn.\nNgười tiểu đường cần đo đường huyết thường xuyên hơn khi bị tiêu chảy.",
    ask: ["bị tiêu chảy uống gì", "bị tiêu chảy", "tiêu chảy phải làm sao", "bị tiêu chảy nên ăn gì", "đau bụng đi ngoài", "đi ngoài nhiều lần", "ngộ độc thực phẩm phải làm gì", "uống oresol thế nào", "tiêu chảy mấy ngày thì đi khám"],
    sources: ["diarrhea"],
    anchor: ["tieu chay", "di ngoai", "ngo doc", "oresol"],
    next: ["water-need", "sick-day", "fever"],
  },
  {
    id: "low-bp",
    question: "Huyết áp thấp thì nên làm gì?",
    answer:
      "Huyết áp thường được coi là thấp khi dưới **90/60 mmHg**. Nếu bạn vẫn khỏe thì có thể không cần điều trị.\n- Khi choáng: ngồi hoặc nằm xuống ngay, kê cao chân, uống nước.\n- Hằng ngày: uống đủ nước, ăn đúng bữa, đứng dậy từ từ, tránh rượu bia.\n- **Đi khám** nếu hay choáng, ngất, mờ mắt, hoặc mới đổi thuốc huyết áp.\n**Gọi 115** nếu tụt huyết áp kèm vã mồ hôi lạnh, lơ mơ, khó thở, đau ngực hoặc chảy máu nhiều. Người tiểu đường thấy choáng nên đo thêm đường huyết.",
    ask: ["huyết áp thấp phải làm sao", "tụt huyết áp nên làm gì", "huyết áp thấp nên ăn gì", "huyết áp thấp có nguy hiểm không", "huyết áp 90/60 có thấp không", "bị tụt huyết áp uống gì"],
    sources: ["lowPressure"],
    anchor: ["huyet ap thap", "tut huyet ap", "ha huyet ap", "thap huyet ap"],
    next: ["blood-pressure", "low-sugar", "water-need"],
    doctor: true,
  },
  {
    id: "burn",
    question: "Bị bỏng thì sơ cứu thế nào?",
    answer:
      "- **Xả nước mát** (không phải nước đá) lên chỗ bỏng ít nhất **10–20 phút**, càng sớm càng tốt.\n- Tháo nhẫn, đồng hồ, quần áo quanh vết bỏng, trừ phần đã dính vào da.\n- Che bằng gạc sạch, không dính. **Không** bôi kem đánh răng, nước mắm, mỡ, đá lạnh; không chọc vỡ bọng nước.\n**Đến bệnh viện ngay** nếu vết bỏng lớn hơn bàn tay, sâu, ở mặt, tay, chân, vùng kín, do điện hoặc hóa chất, hoặc người bị bỏng là trẻ nhỏ. Người tiểu đường bị bỏng ở chân nên đi khám dù vết nhỏ.",
    ask: ["bị bỏng nước sôi thì làm gì", "sơ cứu bỏng", "bỏng bô xe máy", "bị phỏng phải làm sao", "bỏng dầu ăn bôi gì", "bị bỏng tay"],
    sources: ["burn"],
    anchor: ["bong nuoc soi", "bi bong", "so cuu bong", "bong bo", "bi phong", "bong dau", "vet bong", "bong tay"],
    next: ["foot"],
    doctor: true,
  },
  {
    id: "nosebleed",
    question: "Chảy máu cam thì làm gì?",
    answer:
      "- Ngồi thẳng, **hơi cúi về phía trước**, không ngửa cổ.\n- Bóp chặt phần mềm của mũi liên tục **10–15 phút**, thở bằng miệng, không thả ra xem giữa chừng.\n- Sau đó tránh xì mũi, ngoáy mũi, bê nặng trong vài giờ.\n**Đi khám ngay** nếu máu chảy quá 20–30 phút, chảy nhiều, sau chấn thương đầu, hoặc bạn đang dùng thuốc chống đông. Hay chảy máu cam cũng nên đi kiểm tra huyết áp.",
    ask: ["chảy máu cam nên làm gì", "chảy máu mũi phải làm sao", "hay bị chảy máu cam", "trẻ bị chảy máu cam", "cách cầm máu mũi"],
    sources: ["nosebleed"],
    anchor: ["mau cam", "mau mui"],
    next: ["blood-pressure", "headache"],
  },
  {
    id: "back-pain",
    question: "Đau lưng nên làm gì?",
    answer:
      "Đa số đau lưng tự đỡ trong vài tuần.\n- Vẫn **đi lại nhẹ nhàng**, không nằm lì nhiều ngày; chườm ấm; đổi tư thế mỗi 30–60 phút khi ngồi lâu.\n- Nằm nghiêng kẹp gối giữa hai chân, hoặc nằm ngửa kê gối dưới khoeo.\n- Khi đỡ đau, tập cơ bụng và lưng; bê đồ bằng cách ngồi xuống, giữ lưng thẳng.\n**Đi khám ngay** nếu tê hoặc yếu chân, bí tiểu, mất kiểm soát đại tiểu tiện, sốt, sụt cân, hoặc đau sau té ngã.",
    ask: ["đau lưng nên nằm thế nào", "đau lưng phải làm sao", "đau thắt lưng", "đau lưng là bệnh gì", "ngồi nhiều bị đau lưng", "thoát vị đĩa đệm nên làm gì", "mỏi lưng"],
    sources: ["backPain"],
    anchor: ["dau lung", "that lung", "dia dem", "moi lung"],
    next: ["kidney-stones", "exercise"],
  },
  {
    id: "hepatitis-b",
    question: "Viêm gan B lây qua đường nào?",
    answer:
      "Viêm gan B lây qua **máu, quan hệ tình dục và từ mẹ sang con khi sinh**; dùng chung kim tiêm, dao cạo, bàn chải cũng có thể lây.\nBệnh **không lây** khi ăn uống chung, ôm, bắt tay, ho hay hắt hơi.\n- Phòng tốt nhất là **tiêm vắc xin** và xét nghiệm để biết mình đã có miễn dịch chưa.\n- Người đang mang virus cần khám định kỳ để theo dõi gan, kể cả khi thấy khỏe.\n- Mẹ bầu có viêm gan B cần báo bác sĩ để bé được tiêm ngay sau sinh.",
    ask: ["viêm gan b có lây không", "viêm gan siêu vi b", "viêm gan b có chữa được không", "viêm gan b lây như thế nào", "bị viêm gan b nên làm gì", "viêm gan b ăn chung có lây không"],
    sources: ["hepatitisB"],
    anchor: ["viem gan"],
    next: ["fatty-liver", "vaccines", "alcohol"],
  },
  {
    id: "pink-eye",
    question: "Đau mắt đỏ có lây không, nên làm gì?",
    answer:
      "Đau mắt đỏ do virus hoặc vi khuẩn **rất dễ lây** qua tay, khăn, gối, đồ dùng chung (không lây do nhìn nhau); loại do dị ứng thì không lây.\n- Rửa tay thường xuyên, không dụi mắt, dùng khăn riêng, tạm ngưng kính áp tròng.\n- Lau ghèn bằng gạc sạch, chườm mát. Đừng tự mua thuốc nhỏ mắt có corticoid.\n**Đi khám** nếu đau nhiều, nhìn mờ, sợ ánh sáng, ghèn vàng xanh nhiều, không đỡ sau vài ngày, hoặc bị ở trẻ sơ sinh.",
    ask: ["đau mắt đỏ phải làm sao", "đau mắt đỏ mấy ngày thì khỏi", "bị đau mắt đỏ nhỏ thuốc gì", "viêm kết mạc", "mắt đỏ có ghèn"],
    sources: ["pinkEye"],
    anchor: ["mat do", "ket mac", "do mat"],
    next: ["eyes", "cold"],
  },
  {
    id: "period-pain",
    question: "Đau bụng kinh thì làm sao cho đỡ?",
    answer:
      "- **Chườm ấm** bụng dưới hoặc tắm nước ấm.\n- Vận động nhẹ, đi bộ, giãn cơ; ngủ đủ, uống nước ấm; bớt rượu bia, thuốc lá.\n- Có thể hỏi dược sĩ về thuốc giảm đau phù hợp với bạn.\n**Đi khám** nếu đau dữ dội hoặc ngày càng nặng, ra máu rất nhiều, kèm sốt, chậm kinh, hoặc cơn đau mới xuất hiện sau tuổi 25.",
    ask: ["đau bụng kinh phải làm sao", "đau bụng kinh uống gì", "đau bụng đến tháng", "cách giảm đau bụng kinh", "đau bụng ngày đèn đỏ"],
    sources: ["periodPain"],
    anchor: ["bung kinh", "den thang", "den do", "hanh kinh", "kinh nguyet"],
    next: ["anemia", "sleep-need"],
  },
  {
    id: "general-checkup",
    question: "Khám sức khỏe tổng quát gồm những gì?",
    answer:
      "Thường có:\n- Đo chiều cao, cân nặng, **huyết áp**, khám tổng quát.\n- Xét nghiệm máu: công thức máu, **đường huyết**, mỡ máu, chức năng gan, thận.\n- Xét nghiệm nước tiểu, X-quang phổi, siêu âm bụng, điện tim (tùy tuổi).\n- Tầm soát ung thư theo tuổi và giới, ví dụ vú, cổ tử cung, đại tràng.\nNgười lớn nên khám khoảng **mỗi năm một lần**, hoặc dày hơn nếu có bệnh nền. Nhớ nhịn ăn ít nhất 8 giờ nếu có thử đường huyết lúc đói, và mang theo kết quả cũ.",
    ask: ["khám tổng quát gồm những gì", "khám sức khỏe định kỳ gồm gì", "bao lâu khám tổng quát một lần", "khám tổng quát có cần nhịn ăn không", "gói khám sức khỏe"],
    sources: ["generalCheckup"],
    anchor: ["tong quat", "kham suc khoe"],
    next: ["screening", "fasting-test", "lipids"],
  },
  {
    id: "cancer",
    question: "Ung thư có chữa được không?",
    answer:
      "**Nhiều loại ung thư chữa được nếu phát hiện sớm**; kết quả tùy loại, giai đoạn và sức khỏe mỗi người, nên chỉ bác sĩ điều trị mới trả lời được cho từng trường hợp.\n- **Nên đi khám** khi: nổi cục bất thường, chảy máu bất thường, vết loét lâu lành, ho kéo dài, thay đổi thói quen đại tiểu tiện, sụt cân không rõ lý do.\n- **Giảm nguy cơ:** không hút thuốc, hạn chế rượu bia, giữ cân nặng, vận động, tiêm vắc xin viêm gan B và HPV, tầm soát theo tuổi.\nĐừng bỏ điều trị để theo bài thuốc truyền miệng.",
    ask: ["ung thư là gì", "dấu hiệu ung thư", "ung thư có di truyền không", "làm sao để phòng ung thư", "ung thư giai đoạn cuối", "tầm soát ung thư"],
    sources: ["cancer"],
    anchor: ["ung thu", "buou ac", "khoi u"],
    next: ["general-checkup", "smoking"],
  },
  {
    id: "skin",
    question: "Làm sao để da khỏe, bớt mụn?",
    answer:
      "- Rửa mặt nhẹ nhàng **2 lần mỗi ngày**, tẩy trang kỹ, không nặn mụn.\n- Chọn sản phẩm ghi “không gây mụn”, dùng **kem chống nắng** hằng ngày.\n- Ngủ đủ, uống đủ nước, ăn nhiều rau, trái cây ít ngọt, bớt đồ ngọt và đồ chiên.\n**Đi khám da liễu** nếu mụn viêm nhiều, đau, để lại sẹo; đừng tự dùng kem trộn hoặc thuốc có corticoid. Da khô, ngứa, hay nhiễm trùng, vết thương lâu lành cũng có thể là dấu hiệu nên kiểm tra đường huyết.",
    ask: ["cách trị mụn", "ăn gì để đẹp da", "bị nổi mụn phải làm sao", "da mặt nhiều mụn", "làm sao cho da đẹp", "chăm sóc da mặt", "da khô phải làm sao"],
    sources: ["acne"],
    anchor: ["mun", "dep da", "da dep", "da mat", "cho da", "da kho", "lan da"],
    next: ["dm-symptoms", "water-need", "sleep-need"],
  },
  {
    id: "hair-loss",
    question: "Rụng tóc nhiều là bị gì?",
    answer:
      "Rụng khoảng 50–100 sợi mỗi ngày là bình thường. Rụng nhiều hơn có thể do **căng thẳng, sau sinh, sau sốt cao, giảm cân nhanh, thiếu sắt hoặc thiếu đạm**, bệnh tuyến giáp, một số thuốc hoặc do di truyền.\n- Ăn đủ thịt, cá, trứng, đậu, rau xanh; ngủ đủ; tránh buộc chặt, uốn nhuộm liên tục.\n- **Đi khám** nếu rụng thành mảng, ngứa đỏ da đầu, rụng đột ngột nhiều, hoặc kéo dài vài tháng.",
    ask: ["rụng tóc nhiều là thiếu chất gì", "rụng tóc phải làm sao", "tóc rụng nhiều sau sinh", "cách giảm rụng tóc", "hói đầu"],
    sources: ["hairLoss"],
    anchor: ["rung toc", "toc rung", "hoi dau"],
    next: ["anemia", "sleep-stress"],
  },
  {
    id: "gain-weight",
    question: "Người gầy muốn tăng cân thì ăn thế nào?",
    answer:
      "- Ăn **3 bữa chính và 2–3 bữa phụ**: sữa chua, trứng, các loại hạt, bơ, sữa.\n- Mỗi bữa đủ đạm (thịt, cá, trứng, đậu), cơm và rau; tránh tăng cân bằng nước ngọt, đồ chiên.\n- Tập sức mạnh 2–3 buổi mỗi tuần để tăng cơ thay vì tăng mỡ, ngủ đủ.\n- Tăng từ từ, khoảng 0,25–0,5 kg mỗi tuần.\n**Đi khám** nếu bạn sụt cân không rõ lý do, ăn nhiều vẫn gầy đi hoặc khát và tiểu nhiều, vì có thể liên quan tới tiểu đường hay tuyến giáp.",
    ask: ["làm sao để tăng cân", "ăn gì để tăng cân", "gầy quá muốn mập lên", "cách tăng cân nhanh", "người gầy ăn gì cho mập", "ăn hoài không mập"],
    sources: ["gainWeight"],
    anchor: ["tang can", "map len", "cho map", "khong map", "beo len", "len can"],
    next: ["bmi", "protein", "dm-symptoms"],
  },
  {
    id: "toothache",
    question: "Đau răng thì làm gì cho đỡ?",
    answer:
      "- Súc miệng nước muối ấm, dùng chỉ nha khoa lấy thức ăn kẹt, chườm lạnh ngoài má khoảng 15 phút.\n- Tránh đồ quá nóng, quá lạnh, quá ngọt. Có thể hỏi dược sĩ về thuốc giảm đau; **đừng** đặt thuốc trực tiếp lên nướu.\n**Đi khám nha sĩ** nếu đau quá 1–2 ngày. **Đi khám ngay** nếu sưng mặt, sốt, khó há miệng, khó nuốt hoặc khó thở.\nNgười tiểu đường dễ viêm nướu hơn, nên khám răng định kỳ.",
    ask: ["đau răng phải làm sao", "nhức răng uống gì", "sâu răng đau quá", "cách giảm đau răng tại nhà", "mọc răng khôn bị đau", "sưng nướu răng"],
    sources: ["toothache"],
    anchor: ["dau rang", "nhuc rang", "sau rang", "rang khon", "e buot rang"],
    next: ["teeth", "fever"],
  },
  {
    id: "constipation",
    question: "Bị táo bón nên ăn gì, làm gì?",
    answer:
      "- Tăng **chất xơ** từ từ: rau, trái cây ăn cả vỏ, yến mạch, các loại đậu.\n- Uống đủ nước, vận động mỗi ngày, đi vệ sinh đúng giờ và đừng nhịn. Kê chân lên ghế thấp khi ngồi sẽ dễ đi hơn.\n**Đi khám** nếu kéo dài vài tuần, có máu trong phân, đau bụng nhiều, nôn, hoặc sụt cân không rõ lý do.",
    ask: ["bị táo bón nên ăn gì", "táo bón phải làm sao", "cách trị táo bón", "lâu ngày không đi ngoài được", "trẻ bị táo bón", "bà bầu bị táo bón"],
    sources: ["constipation"],
    anchor: ["tao bon", "khong di ngoai duoc", "kho di ngoai"],
    next: ["water-need", "carbs", "exercise"],
  },
  {
    id: "motion-sickness",
    question: "Say xe thì làm sao cho đỡ?",
    answer:
      "- Ngồi ghế trước hoặc gần cửa sổ, **nhìn xa về phía trước**, không đọc sách hay xem điện thoại.\n- Trước khi đi ăn nhẹ, tránh ăn quá no và rượu bia; trên xe hít khí thoáng, nhắm mắt nghỉ, có thể ngậm gừng.\n- Thuốc say xe cần dùng **trước khi khởi hành** và hay gây buồn ngủ: hỏi dược sĩ trước, đừng lái xe sau khi uống.",
    ask: ["say xe phải làm sao", "cách chống say xe", "say tàu xe uống gì", "đi xe hay bị ói", "say sóng"],
    sources: ["motionSickness"],
    anchor: ["say xe", "say tau", "say song", "say may bay", "di xe hay bi"],
    next: ["travel", "headache"],
  },
  {
    id: "hives",
    question: "Bị dị ứng, nổi mề đay thì làm gì?",
    answer:
      "**Gọi 115 ngay** nếu sưng môi, lưỡi, mặt, khó thở, khàn tiếng, choáng váng: có thể là phản vệ.\nNếu chỉ ngứa và nổi mẩn:\n- Ngưng và tránh thứ nghi gây dị ứng (thức ăn, thuốc, mỹ phẩm…).\n- Mặc đồ thoáng, chườm mát, hạn chế gãi, tránh tắm nước nóng.\n- Có thể hỏi dược sĩ về thuốc chống dị ứng.\n**Đi khám** nếu lan rộng, kéo dài quá vài ngày hoặc hay tái lại. Nếu nghi do thuốc đang uống, hãy báo bác sĩ.",
    ask: ["bị dị ứng nổi mề đay", "nổi mẩn ngứa khắp người", "dị ứng hải sản phải làm sao", "nổi mề đay kiêng gì", "dị ứng thời tiết", "dị ứng thuốc"],
    sources: ["hives"],
    anchor: ["di ung", "me day", "man ngua", "noi man"],
    next: ["medicine-safety", "skin"],
  },
  {
    id: "bites",
    question: "Bị muỗi, ong, côn trùng đốt thì làm gì?",
    answer:
      "- Rửa sạch bằng nước và xà phòng, chườm lạnh, hạn chế gãi để khỏi nhiễm trùng.\n- Ong đốt: gạt bỏ ngòi ra càng sớm càng tốt. Còn ngứa thì hỏi dược sĩ về kem bôi.\n**Gọi 115** nếu khó thở, sưng mặt hoặc cổ, choáng, hoặc bị đốt rất nhiều nốt.\n**Đi khám** nếu chỗ đốt sưng nóng đỏ lan rộng, có mủ, hoặc sốt cao những ngày sau đó, vì có thể là sốt xuất huyết.",
    ask: ["bị muỗi đốt ngứa quá", "ong đốt phải làm sao", "kiến ba khoang đốt", "côn trùng cắn bôi gì", "bị ong chích"],
    sources: ["bites"],
    anchor: ["muoi dot", "muoi can", "muoi chich", "ong dot", "ong chich", "con trung", "ba khoang", "kien can"],
    next: ["dengue", "hives"],
  },
  {
    id: "snake-bite",
    question: "Bị rắn cắn thì sơ cứu thế nào?",
    answer:
      "**Gọi 115 và đến bệnh viện ngay**, kể cả khi chưa thấy đau nhiều.\n- Rời xa con rắn, giữ người bị cắn bình tĩnh và **nằm yên**, hạn chế cử động chỗ bị cắn.\n- Tháo nhẫn, đồng hồ, quần áo chật quanh vết cắn.\n- **Không** rạch da, hút nọc, chườm đá, đắp lá hay buộc garô.\n- Nhớ màu sắc, hình dạng con rắn hoặc chụp từ xa để báo bác sĩ, đừng cố bắt.",
    ask: ["bị rắn cắn thì làm sao", "rắn độc cắn", "rắn lục cắn", "sơ cứu rắn cắn"],
    sources: ["snakebite"],
    anchor: ["ran can", "ran doc", "ran luc", "ran ho"],
    next: ["when-doctor"],
    doctor: true,
  },
  {
    id: "choking",
    question: "Hóc xương, hóc dị vật thì làm gì?",
    answer:
      "**Gọi 115 ngay** nếu không thở, không nói được hoặc tím tái. Trong lúc chờ, với người lớn và trẻ trên 1 tuổi: vỗ mạnh **5 cái** giữa hai bả vai, rồi ép bụng **5 cái** (mẹ bầu hoặc người béo phì thì ép ngực), lặp lại đến khi dị vật ra. Bé dưới 1 tuổi không ép bụng: vỗ lưng 5 cái rồi ấn ngực 5 cái.\nNếu vẫn thở và nói bình thường mà vướng xương cá:\n- Ngừng ăn, **đừng** nuốt cơm nắm, chuối hay móc họng, vì xương có thể đâm sâu hơn.\n- Đến cơ sở tai mũi họng để gắp, nhất là khi đau nhiều, nuốt vướng, chảy máu.",
    ask: ["hóc xương cá", "mắc xương cá phải làm sao", "hóc dị vật", "trẻ bị hóc", "nghẹn thức ăn không thở được"],
    sources: ["choking"],
    anchor: ["hoc xuong", "mac xuong", "hoc di vat", "bi hoc", "bi nghen", "nghen thuc an"],
    next: ["when-doctor"],
    doctor: true,
  },
  {
    id: "fracture",
    question: "Nghi gãy xương, bong gân thì làm gì?",
    answer:
      "- **Không nắn lại xương.** Giữ yên chỗ bị thương, nẹp tạm bằng vật cứng và khăn.\n- Chườm lạnh qua khăn 15–20 phút; có chảy máu thì ép gạc sạch.\n- Đến bệnh viện chụp phim nếu đau nhiều, biến dạng, không cử động hay không đứng được.\n**Gọi 115** nếu xương lòi ra ngoài, nghi chấn thương đầu, cổ, lưng, chảy máu nhiều, hoặc ngón tay, ngón chân tím lạnh, mất cảm giác.",
    ask: ["gãy tay phải làm gì", "gãy chân", "bong gân mắt cá chân", "bị trật khớp", "té ngã sưng tay", "sơ cứu gãy xương"],
    sources: ["fracture"],
    anchor: ["gay tay", "gay chan", "gay xuong", "bong gan", "trat khop", "sai khop", "trat chan"],
    next: ["when-doctor", "back-pain"],
    doctor: true,
  },
  {
    id: "cramps",
    question: "Hay bị chuột rút thì làm sao?",
    answer:
      "- Khi đang rút: duỗi thẳng chân, kéo mũi chân về phía mình, xoa bóp nhẹ, chườm ấm.\n- Phòng: uống đủ nước, giãn cơ trước khi ngủ, khởi động trước khi tập.\n**Đi khám** nếu bị thường xuyên, kèm yếu cơ, một bên bắp chân sưng nóng đỏ, hoặc mới dùng thuốc nào đó.\nNếu chân còn **tê, châm chích kéo dài**, bạn nên kiểm tra đường huyết, vì đó có thể là dấu hiệu tổn thương thần kinh do tiểu đường.",
    ask: ["sao hay bị chuột rút", "chuột rút ban đêm", "bị vọp bẻ phải làm sao", "chuột rút thiếu chất gì", "chuột rút bắp chân"],
    sources: ["cramps"],
    anchor: ["chuot rut", "vop be"],
    next: ["nerve", "water-need"],
  },
  {
    id: "snoring",
    question: "Ngáy to có phải là bệnh không?",
    answer:
      "Thỉnh thoảng ngáy thì thường không đáng lo. Nằm nghiêng, giảm cân nếu thừa cân, bỏ thuốc lá, tránh rượu bia trước khi ngủ sẽ đỡ hơn.\n**Nên đi khám** nếu ngáy to gần như mỗi đêm, có lúc ngừng thở hoặc giật mình vì ngạt, sáng đau đầu, ban ngày buồn ngủ. Đó có thể là **ngưng thở khi ngủ**, hay gặp ở người thừa cân, tăng huyết áp và tiểu đường type 2.",
    ask: ["ngáy to có phải bệnh không", "cách hết ngáy ngủ", "chồng ngáy to", "ngủ ngáy nhiều", "ngưng thở khi ngủ"],
    sources: ["snoring"],
    anchor: ["ngay to", "ngay ngu", "ngu ngay", "ngung tho", "het ngay", "tieng ngay"],
    next: ["sleep-need", "weight", "blood-pressure"],
  },
  {
    id: "depression",
    question: "Trầm cảm là gì, khi nào nên đi khám?",
    answer:
      "Trầm cảm là **bệnh, không phải yếu đuối**, và điều trị được. Dấu hiệu thường gặp: buồn hoặc mất hứng thú gần như cả ngày, kéo dài **từ 2 tuần**, kèm mất ngủ hoặc ngủ nhiều, mệt, khó tập trung, ăn uống thay đổi, thấy mình vô dụng.\n- Kể với người bạn tin, giữ giờ ngủ, vận động nhẹ mỗi ngày.\n- **Nên khám chuyên khoa tâm thần hoặc tâm lý** nếu kéo dài từ 2 tuần hoặc ảnh hưởng tới sinh hoạt.\nNếu có ý nghĩ tự làm hại mình, hãy **gọi 115** hoặc đến bệnh viện gần nhất, và đừng ở một mình.",
    ask: ["trầm cảm là gì", "dấu hiệu trầm cảm", "trầm cảm sau sinh", "buồn chán kéo dài không muốn làm gì", "làm sao để hết trầm cảm", "rối loạn lo âu là gì"],
    sources: ["depression"],
    anchor: ["tram cam", "buon chan", "lo au"],
    next: ["sleep-stress", "worry"],
    doctor: true,
  },
  {
    id: "picky-eater",
    question: "Trẻ biếng ăn phải làm sao?",
    answer:
      "- Cho ăn đúng bữa, cả nhà ăn cùng, phần nhỏ; **không ép**, không vừa ăn vừa xem điện thoại.\n- Món mới cứ thử lại nhiều lần, trẻ thường cần thời gian để quen.\n- Hạn chế sữa, nước ngọt, bánh kẹo sát bữa ăn.\n**Đi khám** nếu trẻ sụt cân, lâu không tăng cân, mệt lả, nôn nhiều. Trẻ **khát nhiều, tiểu nhiều, sụt cân nhanh** cần thử đường huyết ngay.",
    ask: ["trẻ biếng ăn phải làm sao", "bé không chịu ăn", "con lười ăn", "trẻ chậm tăng cân", "làm sao để bé ăn ngon"],
    sources: ["pickyEater"],
    anchor: ["bieng an", "khong chiu an", "luoi an", "be an", "cham tang can"],
    next: ["children", "general-checkup"],
  },
  {
    id: "pregnancy-food",
    question: "Mẹ bầu nên ăn gì, tránh gì?",
    answer:
      "- Ăn đa dạng: đạm nấu chín kỹ (thịt, cá, trứng, đậu), rau, trái cây, sữa tiệt trùng, cơm vừa phải.\n- Bổ sung **axit folic, sắt, canxi** theo hướng dẫn của bác sĩ.\n- **Tránh** rượu bia, thuốc lá, đồ sống hoặc tái, sữa chưa tiệt trùng, cá nhiều thủy ngân (cá kiếm, cá mập); cà phê dưới 200 mg caffeine mỗi ngày.\n- Đi khám thai đúng lịch và thử đường huyết thai kỳ ở **tuần 24–28**.",
    ask: ["bầu ăn gì tốt cho con", "bà bầu nên ăn gì", "mang thai kiêng ăn gì", "bà bầu uống cà phê được không", "có thai 3 tháng đầu nên ăn gì", "dinh dưỡng cho mẹ bầu"],
    sources: ["pregnancyFood"],
    anchor: ["bau an", "bau nen an", "bau uong", "thai an", "thai kieng", "me bau", "mang thai nen an", "thang dau"],
    next: ["gdm", "pregnancy", "anemia"],
  },
  {
    id: "joint-pain",
    question: "Đau khớp gối nên làm gì?",
    answer:
      "- Tránh ngồi xổm, leo cầu thang nhiều, bê nặng; vẫn đi lại nhẹ, đạp xe hoặc bơi để khớp khỏe.\n- Mới đau, sưng thì chườm lạnh 15–20 phút; đau lâu, cứng khớp thì chườm ấm.\n- Nếu thừa cân, giảm cân giúp khớp gối nhẹ gánh rõ rệt.\n**Đi khám** nếu khớp sưng nóng đỏ, sốt, không đứng được, hoặc đau kéo dài vài tuần. Đừng tự uống thuốc giảm đau dài ngày, nhất là khi có bệnh thận, dạ dày, tim mạch.",
    ask: ["đau khớp gối phải làm sao", "đau đầu gối khi lên cầu thang", "thoái hóa khớp nên ăn gì", "nhức mỏi khớp", "đau khớp ở người lớn tuổi", "viêm khớp"],
    sources: ["jointPain"],
    anchor: ["khop", "dau goi"],
    next: ["gout", "exercise", "weight"],
  },
  {
    id: "hemorrhoids",
    question: "Bị trĩ phải làm sao?",
    answer:
      "- Ăn nhiều chất xơ, uống đủ nước, **không rặn mạnh**, không ngồi bồn cầu quá lâu.\n- Ngâm hậu môn trong nước ấm 10–15 phút, vài lần mỗi ngày; vận động, tránh ngồi lâu.\n**Đi khám** nếu đi ngoài ra máu (đừng mặc định là trĩ, vì có thể do bệnh đại tràng), đau nhiều, búi trĩ không tự co lại, hoặc tự chăm sóc 1 tuần không đỡ.",
    ask: ["bệnh trĩ có tự hết không", "bị trĩ nên ăn gì", "đi ngoài ra máu tươi", "búi trĩ sa ra ngoài", "trĩ ngoại"],
    sources: ["hemorrhoids"],
    anchor: ["bi tri", "benh tri", "bui tri", "tri noi", "tri ngoai", "ngoai ra mau"],
    next: ["constipation", "water-need"],
  },
  {
    id: "bad-breath",
    question: "Hôi miệng do đâu, làm sao cho hết?",
    answer:
      "Thường do mảng bám, viêm nướu, sâu răng, khô miệng, hoặc món ăn như hành tỏi, cà phê, thuốc lá.\n- Đánh răng 2 lần mỗi ngày, dùng chỉ nha khoa, **cạo lưỡi**, uống đủ nước.\n- Kéo dài thì nên đi khám răng.\n**Đi cấp cứu** nếu người tiểu đường có hơi thở **mùi trái cây** kèm khát nhiều, nôn, mệt lả, thở nhanh: có thể là nhiễm toan ceton.",
    ask: ["hôi miệng là do đâu", "cách trị hôi miệng", "hơi thở có mùi", "miệng có mùi hôi dù đã đánh răng", "khô miệng hôi miệng"],
    sources: ["badBreath"],
    anchor: ["hoi mieng", "hoi tho co mui", "mieng co mui"],
    next: ["teeth", "dka"],
  },
  {
    id: "hiccups",
    question: "Nấc cụt làm sao cho hết?",
    answer:
      "Hầu hết tự hết sau vài phút. Bạn có thể thử: nín thở vài giây, uống từng ngụm nước lạnh, súc họng nước lạnh, hoặc thở chậm và sâu.\nPhòng: ăn chậm, tránh ăn quá no, đồ cay, nước có ga, rượu bia.\n**Đi khám** nếu nấc kéo dài **quá 48 giờ** hoặc làm bạn không ăn, không ngủ được.",
    ask: ["nấc cụt làm sao hết", "bị nấc hoài không hết", "cách chữa nấc", "trẻ bị nấc cụt", "vì sao bị nấc"],
    sources: ["hiccups"],
    anchor: ["nac cut", "bi nac", "chua nac", "het nac", "nac hoai"],
    next: ["reflux"],
  },
  {
    id: "memory",
    question: "Hay quên có phải là bệnh không?",
    answer:
      "Quên chút ít rồi nhớ lại thường do tuổi tác, thiếu ngủ hoặc căng thẳng.\n**Nên đi khám** nếu hỏi lặp lại nhiều lần, lạc đường quen, quên cách làm việc quen thuộc, đổi tính tình, hoặc quên ngày càng nặng. **Lú lẫn đột ngột** thì gọi 115.\n- Giúp trí nhớ: ngủ đủ, vận động, giữ huyết áp và đường huyết ổn định, trò chuyện, học điều mới.\nNguyên nhân có khi chữa được, như thiếu vitamin B12, bệnh tuyến giáp, trầm cảm hoặc do thuốc.",
    ask: ["người lớn tuổi hay quên có phải bệnh không", "trí nhớ kém phải làm sao", "sa sút trí tuệ dấu hiệu", "ăn gì để tăng trí nhớ", "hay quên khi còn trẻ"],
    sources: ["memory"],
    anchor: ["hay quen", "tri nho", "sa sut tri tue", "dang tri", "alzheimer", "lu lan"],
    next: ["sleep-need", "elderly"],
  },
  {
    id: "dizziness",
    question: "Hay chóng mặt là do đâu, nên làm gì?",
    answer:
      "- Ngồi hoặc nằm xuống ngay, đứng dậy từ từ, uống nước, không lái xe.\n- Người tiểu đường nên **đo đường huyết ngay**: chóng mặt kèm run tay, vã mồ hôi có thể là hạ đường huyết.\n- Choáng khi đứng dậy hay do thiếu nước, tụt huyết áp hoặc tác dụng của thuốc.\n**Gọi 115** nếu kèm méo miệng, yếu tay chân, nói khó, đau ngực, ngất hoặc đau đầu dữ dội. **Đi khám** nếu bị lại nhiều lần.",
    ask: ["chóng mặt khi đứng dậy là bệnh gì", "hoa mắt chóng mặt phải làm sao", "chóng mặt buồn nôn", "rối loạn tiền đình", "đứng lên bị choáng"],
    sources: ["dizziness"],
    anchor: ["chong mat", "hoa mat", "tien dinh", "bi choang", "xay xam"],
    next: ["low-sugar", "low-bp", "stroke"],
    doctor: true,
  },
  {
    id: "insomnia",
    question: "Mất ngủ, khó ngủ thì phải làm sao?",
    answer:
      "- Đi ngủ và dậy đúng giờ, kể cả cuối tuần; tắt điện thoại trước khi ngủ 30–60 phút; phòng tối, mát, yên tĩnh.\n- Tránh cà phê, trà đặc sau buổi trưa và rượu bia buổi tối; ngủ trưa không quá 30 phút.\n- Nằm khoảng 20 phút chưa ngủ được thì dậy làm việc nhẹ rồi quay lại giường.\n**Đi khám** nếu mất ngủ kéo dài nhiều tuần hoặc ảnh hưởng ban ngày. Nếu bạn thức vì **tiểu đêm nhiều lần**, nên kiểm tra thêm đường huyết. Đừng tự mua thuốc ngủ.",
    ask: ["mất ngủ phải làm sao", "khó ngủ về đêm", "làm sao để dễ ngủ", "nằm mãi không ngủ được", "mẹo ngủ ngon", "mất ngủ kéo dài"],
    sources: ["insomnia"],
    anchor: ["mat ngu", "kho ngu", "de ngu", "khong ngu duoc", "ngu khong duoc", "ngu ngon"],
    next: ["sleep-need", "night-urine", "sleep-stress"],
  },
  {
    id: "chickenpox",
    question: "Thủy đậu có lây không, chăm sóc thế nào?",
    answer:
      "**Rất dễ lây** qua ho, hắt hơi và dịch mụn nước, từ 1–2 ngày trước khi nổi ban tới khi mụn nước **đóng vảy hết**.\n- Nghỉ ở nhà, cắt ngắn móng tay, tắm nước ấm nhẹ nhàng, mặc đồ thoáng. **Không** cho trẻ dùng aspirin.\n- **Đi khám sớm** nếu là người lớn, mẹ bầu, trẻ nhỏ dưới 1 tuổi, người có bệnh nền; hoặc khi khó thở, lơ mơ, sốt cao kéo dài, mụn mưng mủ.\n- Phòng tốt nhất là tiêm vắc xin.",
    ask: ["thủy đậu có lây không", "bị thủy đậu kiêng gì", "trái rạ bao lâu khỏi", "thủy đậu ở người lớn", "bị thủy đậu có được tắm không"],
    sources: ["chickenpox"],
    anchor: ["thuy dau", "trai ra"],
    next: ["vaccines", "fever"],
  },
];
