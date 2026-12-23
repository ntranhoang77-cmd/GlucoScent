import type { HealthEntry } from "./types";

/** Ăn uống, vận động, từng đối tượng, hiểu lầm thường gặp và chuyện nước tiểu. */
export const LIVING: HealthEntry[] = [
  {
    id: "food",
    question: "Người tiểu đường nên ăn gì, kiêng gì?",
    answer:
      "Dễ nhớ nhất là **chia đĩa ăn** (đĩa khoảng 23 cm):\n- **Nửa đĩa rau** không nhiều bột: rau xanh, cải, đậu que, dưa leo, cà chua.\n- **Một phần tư đạm:** cá, thịt nạc, trứng, đậu phụ.\n- **Một phần tư chất bột đường:** cơm, bún, khoai, ưu tiên loại nguyên hạt.\n- Uống nước lọc hoặc trà không đường.\n**Hạn chế:** nước ngọt, bánh kẹo, đồ chiên, thịt chế biến sẵn, đồ quá mặn. Không cần kiêng tuyệt đối món nào, quan trọng là lượng ăn và ăn đều bữa.",
    ask: ["tiểu đường nên ăn gì", "tiểu đường kiêng ăn gì", "chế độ ăn cho người tiểu đường", "thực đơn cho người tiểu đường", "tiểu đường không nên ăn gì", "thực phẩm tốt cho người tiểu đường", "ăn gì để giảm đường huyết", "ăn gì để hạ đường huyết", "bữa ăn cho người tiểu đường", "bữa sáng cho người tiểu đường nên ăn gì", "tiểu đường ăn rau gì tốt"],
    sources: ["plate", "whoDiet"],
    next: ["rice", "fruit", "drinks"],
  },
  {
    id: "rice",
    question: "Tiểu đường có ăn cơm, gạo lứt được không?",
    answer:
      "Được, không cần bỏ cơm. Điều quan trọng là **lượng cơm và món ăn kèm**:\n- Cơm chỉ chiếm khoảng một phần tư đĩa ăn, thường là khoảng một chén nhỏ mỗi bữa. Lượng cụ thể nên hỏi bác sĩ hoặc chuyên gia dinh dưỡng.\n- Ăn rau trước, rồi thịt cá, cơm sau cùng.\n- Gạo lứt nhiều chất xơ hơn gạo trắng nhưng vẫn làm tăng đường huyết, nên không ăn thoải mái.\n- Đo đường huyết 2 giờ sau ăn để biết lượng nào hợp với bạn.",
    ask: ["tiểu đường có được ăn cơm không", "ăn bao nhiêu cơm một bữa", "gạo lứt có tốt cho người tiểu đường không", "tiểu đường ăn mấy chén cơm", "ăn cơm trắng có tăng đường huyết không", "nhịn cơm có hết tiểu đường không", "ăn cơm nhiều có bị tiểu đường không", "cơm nguội có tốt cho tiểu đường"],
    sources: ["rice", "plate"],
    next: ["noodles", "food", "meter"],
  },
  {
    id: "glycemic-index",
    question: "Chỉ số đường huyết của thực phẩm (GI) là gì?",
    answer:
      "Chỉ số đường huyết của thực phẩm (**GI**) cho biết một món làm đường huyết tăng nhanh hay chậm:\n- **Thấp (từ 55 trở xuống):** hầu hết rau, các loại đậu, hạt, yến mạch cán, sữa chua không đường, táo, cam, bưởi.\n- **Vừa (56–69):** gạo lứt, bánh mì đen, nho khô, mật ong.\n- **Cao (từ 70):** cơm trắng, bánh mì trắng, khoai tây, dưa hấu, đường.\nGI thấp **không có nghĩa là ăn thoải mái**, vì lượng ăn vẫn quyết định nhiều. Ăn kèm rau và đạm giúp đường huyết tăng chậm hơn.",
    ask: ["thực phẩm có chỉ số đường huyết thấp", "chỉ số GI là gì", "chỉ số đường huyết của thực phẩm", "món nào có GI thấp", "trái cây có chỉ số đường huyết thấp", "gạo nào có chỉ số đường huyết thấp", "món nào làm đường huyết tăng nhanh"],
    sources: ["glycemicIndex"],
    next: ["carbs", "rice", "fruit"],
  },
  {
    id: "other-medicines",
    question: "Thuốc cảm, thuốc khác có làm đường huyết thay đổi không?",
    answer:
      "Có thể, nên luôn nói với bác sĩ, dược sĩ là bạn có tiểu đường.\n- **Thuốc cảm:** loại có chất thông mũi (pseudoephedrine) có thể làm tăng đường huyết và huyết áp; siro ho thường có đường, hãy hỏi loại không đường.\n- **Thuốc có corticoid** (kể cả thuốc \"gia truyền\" bị trộn thêm) hay làm đường huyết tăng cao.\n- Đang dùng thuốc mới thì đo đường huyết thường xuyên hơn.\nĐừng tự ngưng thuốc bác sĩ đã kê; thấy đường huyết đổi nhiều thì gọi hỏi ngay.",
    ask: ["uống thuốc cảm có ảnh hưởng đường huyết không", "thuốc nào làm tăng đường huyết", "tiểu đường uống thuốc cảm được không", "tiểu đường uống siro ho được không", "corticoid có làm tăng đường huyết không", "tiểu đường uống kháng sinh được không"],
    sources: ["coldMedicine"],
    next: ["sick-day", "medicine-safety", "meter"],
    doctor: true,
  },
  {
    id: "vegetarian",
    question: "Người tiểu đường ăn chay được không?",
    answer:
      "Được. Bữa chay nhiều rau, đậu và hạt nguyên cám còn giúp no lâu, dễ giữ cân nặng.\n- **Đủ đạm:** đậu phụ, các loại đậu, nấm, thêm trứng hoặc sữa nếu bạn ăn được.\n- **Coi chừng** món chay nhiều bún, xôi, miến, đồ chiên và nước sốt ngọt, vì vẫn làm đường huyết tăng nhanh.\n- Ăn chay lâu dài, nhất là khi đang uống metformin, nên hỏi bác sĩ về **vitamin B12**.\nMới đổi sang ăn chay thì đo đường huyết thường xuyên hơn; đừng tự giảm thuốc.",
    ask: ["ăn chay có tốt cho người tiểu đường không", "tiểu đường ăn chay trường được không", "ăn chay có hạ đường huyết không", "người tiểu đường ăn chay ngày rằm"],
    sources: ["vegetarian"],
    anchor: ["an chay", "chay truong", "do chay", "mon chay", "bua chay"],
    next: ["protein", "carbs", "food"],
  },
  {
    id: "carbs",
    question: "Chất bột đường là gì, có phải bỏ hẳn không?",
    answer:
      "Chất bột đường (carb) là phần làm đường huyết tăng nhiều nhất: cơm, bún, phở, bánh mì, khoai, ngô, trái cây, sữa và đồ ngọt.\n- **Không cần bỏ hẳn**, vì đây vẫn là nguồn năng lượng chính. Hãy giữ khoảng **một phần tư đĩa ăn** mỗi bữa.\n- Ưu tiên loại còn nguyên hạt, nhiều chất xơ; bớt nước ngọt và bánh kẹo trước tiên.\n- Ăn đều các bữa, đừng dồn hết vào một bữa.\n- Đang dùng insulin hoặc thuốc dễ gây hạ đường huyết mà cắt giảm đột ngột thì nguy hiểm, hãy hỏi bác sĩ trước.",
    ask: ["carb là gì", "bỏ hẳn chất bột đường có tốt không", "ăn ít chất bột đường", "cắt chất bột đường hoàn toàn", "một bữa ăn bao nhiêu carb", "thực phẩm nào nhiều chất bột đường"],
    sources: ["plate"],
    next: ["rice", "fasting-diet", "food"],
  },
  {
    id: "noodles",
    question: "Tiểu đường ăn phở, bún, miến, xôi, bánh mì được không?",
    answer:
      "Được, với lượng vừa phải. Phở, bún, miến, mì, bánh mì và xôi đều là nhóm chất bột đường như cơm, nên **ăn món này thì thôi cơm**.\n- Gọi tô nhỏ, bớt bánh, thêm rau và thịt nạc hoặc cá.\n- Đừng húp hết nước dùng vì khá mặn.\n- Xôi và đồ nếp dễ ăn quá tay, chỉ nên ăn phần nhỏ kèm đạm và rau.\n- Miến không phải món \"ăn thoải mái\": vẫn cần tính lượng.\nĐo đường huyết 2 giờ sau ăn để biết cơ thể mình hợp món nào.",
    ask: ["tiểu đường ăn phở được không", "tiểu đường ăn bún được không", "tiểu đường ăn miến được không", "tiểu đường ăn mì tôm được không", "tiểu đường có ăn được xôi không", "tiểu đường ăn bánh mì được không", "tiểu đường ăn cháo được không", "bữa sáng ăn phở có tăng đường huyết không"],
    sources: ["plate"],
    next: ["rice", "salt", "food"],
  },
  {
    id: "roots",
    question: "Tiểu đường ăn khoai lang, ngô được không?",
    answer:
      "Được, nhưng tính vào phần chất bột đường của bữa ăn: **ăn khoai hay ngô thì bớt cơm**.\n- Mỗi lần nên ăn phần nhỏ, khoảng một phần tư đĩa.\n- Luộc hoặc hấp tốt hơn chiên, nướng mật.\n- Ăn cả vỏ khoai đã rửa sạch để thêm chất xơ.\nKhoai, ngô và sắn thuộc nhóm nhiều bột, không tính vào phần rau xanh.",
    ask: ["tiểu đường ăn khoai lang được không", "khoai lang có tốt cho người tiểu đường", "tiểu đường ăn khoai tây", "tiểu đường ăn bắp luộc được không", "tiểu đường ăn ngô được không", "ăn khoai thay cơm"],
    sources: ["plate", "whoDiet"],
    next: ["rice", "food", "fruit"],
  },
  {
    id: "fruit",
    question: "Tiểu đường ăn trái cây được không?",
    answer:
      "Được. Trái cây có đường tự nhiên nhưng cũng giàu chất xơ và vitamin.\n- Chọn **quả tươi nguyên miếng** thay vì nước ép.\n- Mỗi lần khoảng **một quả nhỏ** (cỡ quả cam nhỏ) hoặc một chén nhỏ dưa, dâu. Chia ra nhiều lần trong ngày.\n- Loại rất ngọt hoặc sấy khô như sầu riêng, mít, nhãn, nho khô: ăn ít hơn.\n- Trái cây cũng tính vào phần chất bột đường trong ngày.\nMẹo khi dùng GlucoScent: thanh long đỏ có thể làm đổi màu nước tiểu, nên tránh trước khi đọc màu.",
    ask: ["tiểu đường nên ăn trái cây gì", "tiểu đường ăn hoa quả được không", "tiểu đường ăn chuối được không", "tiểu đường ăn xoài được không", "tiểu đường ăn dưa hấu được không", "tiểu đường ăn sầu riêng được không", "tiểu đường ăn cam được không", "tiểu đường ăn mít được không", "trái cây ít đường", "tiểu đường ăn nho được không", "tiểu đường ăn táo ổi được không", "tiểu đường ăn thanh long được không", "tiểu đường kiêng trái cây gì"],
    sources: ["fruit", "plate"],
    next: ["drinks", "food", "accuracy"],
  },
  {
    id: "sugar",
    question: "Mật ong, đường nâu có tốt hơn đường trắng không?",
    answer:
      "Không tốt hơn cho người tiểu đường. Mật ong, đường nâu, đường phèn hay đường thốt nốt đều làm đường huyết tăng như đường trắng; mật ong còn có hơi nhiều năng lượng hơn tính theo từng muỗng.\n- WHO khuyên đường tự do dưới 10% năng lượng mỗi ngày, tức khoảng 50 g (12 muỗng cà phê) với người ăn khoảng 2.000 kcal; dưới 5% thì càng tốt.\n- Đường trong nước ngọt, nước ép, bánh kẹo cũng tính vào con số này.\n- Khi bị **hạ đường huyết** thì đường và mật ong lại rất hữu ích.",
    ask: ["tiểu đường dùng mật ong được không", "tiểu đường uống mật ong được không", "đường nâu tốt cho tiểu đường không", "tiểu đường ăn đường phèn được không", "một ngày nên ăn bao nhiêu đường", "ăn ngọt bao nhiêu là đủ", "tiểu đường ăn bánh kẹo được không", "tiểu đường ăn đồ ngọt được không", "tiểu đường ăn socola được không"],
    sources: ["honey", "whoDiet"],
    next: ["sweetener", "sugar-myth", "drinks"],
  },
  {
    id: "sweetener",
    question: "Dùng đường ăn kiêng, chất tạo ngọt có được không?",
    answer:
      "Có thể dùng lượng nhỏ để thay đường khi đang tập bớt ngọt, nhưng nên coi là bước chuyển tiếp.\n- Ảnh hưởng của từng loại lên đường huyết vẫn đang được nghiên cứu; CDC lưu ý một số nghiên cứu cho thấy chúng có thể làm đường huyết tăng.\n- Bánh kẹo ghi \"dành cho người tiểu đường\" vẫn có chất bột đường và chất béo, hãy đọc nhãn.\n- Tốt nhất là quen dần vị nhạt: nước lọc, trà không đường.\nHãy đo đường huyết sau khi dùng để biết cơ thể mình phản ứng thế nào.",
    ask: ["đường ăn kiêng có tốt không", "tiểu đường dùng đường ăn kiêng", "cỏ ngọt có tốt cho người tiểu đường không", "nước ngọt không đường uống được không", "coca zero tiểu đường uống được không", "bánh dành cho người tiểu đường", "aspartame có hại không"],
    sources: ["spikes"],
    next: ["sugar", "drinks", "food"],
  },
  {
    id: "drinks",
    question: "Người tiểu đường nên uống gì?",
    answer:
      "**Nên:** nước lọc là tốt nhất, trà không đường. Thiếu nước cũng làm đường huyết tăng.\n**Hạn chế:** nước ngọt, trà sữa, nước mía, nước ép, sinh tố có đường, vì đường vào máu rất nhanh.\n- **Sữa:** được, chọn loại không đường; một ly sữa cũng tính là phần chất bột đường.\n- **Cà phê:** không đường thì được, nhưng một số người bị tăng đường huyết vì caffeine. Hãy đo thử trước và sau khi uống.\n- **Nước dừa, nước ép trái cây:** có đường tự nhiên, uống ít và tính vào khẩu phần.",
    ask: ["tiểu đường uống cà phê được không", "tiểu đường uống sữa được không", "tiểu đường uống nước dừa được không", "tiểu đường uống nước mía được không", "tiểu đường uống trà sữa được không", "uống gì để hạ đường huyết", "tiểu đường uống nước ngọt được không", "người tiểu đường nên uống sữa gì", "tiểu đường nên uống nước gì", "uống trà có tốt cho tiểu đường không", "tiểu đường nên uống bao nhiêu nước"],
    sources: ["plate", "spikes"],
    next: ["alcohol", "sweetener", "fruit"],
  },
  {
    id: "alcohol",
    question: "Tiểu đường có uống rượu bia được không?",
    answer:
      "Tốt nhất là hạn chế. Rượu bia có thể gây **hạ đường huyết nhiều giờ sau khi uống**, nhất là khi bụng đói hoặc đang dùng insulin, thuốc nhóm sulfonylurea.\n- Nếu uống: tối đa 1 đơn vị/ngày với nữ, 2 với nam (1 đơn vị khoảng 1 lon bia 330 ml hoặc 1 ly vang 150 ml).\n- Luôn ăn kèm, không uống khi đói; đo đường huyết trước khi ngủ.\n- Đi cùng người biết bạn có tiểu đường: say và hạ đường huyết trông rất giống nhau.\nHỏi bác sĩ trước nếu bạn có bệnh gan, thận hoặc đang mang thai (khi mang thai thì không uống).",
    ask: ["tiểu đường uống bia được không", "tiểu đường uống rượu được không", "tiểu đường nhậu được không", "uống rượu có bị tiểu đường không", "uống bia có làm tăng đường huyết không", "tiểu đường uống rượu vang", "rượu bia và tiểu đường"],
    sources: ["alcohol", "lowNiddk"],
    next: ["low-sugar", "drinks", "tet"],
  },
  {
    id: "protein",
    question: "Tiểu đường ăn thịt, cá, trứng được không?",
    answer:
      "Được. Thịt, cá, trứng và đậu phụ gần như không làm đường huyết tăng nhanh và giúp no lâu.\n- Mỗi bữa khoảng **một phần tư đĩa**.\n- Ưu tiên cá, thịt gà bỏ da, thịt nạc, đậu phụ, trứng.\n- Bớt thịt mỡ, da, nội tạng, xúc xích, lạp xưởng, đồ chiên: hại cho tim mạch.\n- Nếu có bệnh thận, hãy hỏi bác sĩ về lượng đạm trước khi ăn nhiều hơn.",
    ask: ["tiểu đường ăn trứng được không", "tiểu đường ăn thịt bò được không", "tiểu đường ăn hải sản được không", "tiểu đường ăn cá gì tốt", "tiểu đường ăn thịt lợn", "tiểu đường ăn đậu phụ được không", "tiểu đường nên ăn thịt gì"],
    sources: ["plate"],
    next: ["food", "kidney", "heart"],
  },
  {
    id: "salt",
    question: "Người tiểu đường nên ăn mặn thế nào?",
    answer:
      "Nên ăn nhạt bớt để bảo vệ tim và thận. WHO khuyên **dưới 5 g muối mỗi ngày**, khoảng 1 muỗng cà phê, tính cả nước mắm, bột nêm và đồ ăn sẵn.\n- Chấm nhẹ tay, pha loãng nước chấm.\n- Không húp hết nước phở, nước mì.\n- Bớt dưa cà muối, cá khô, mì gói, đồ hộp.\n- Thay vị mặn bằng chanh, tỏi, ớt, rau thơm.",
    ask: ["tiểu đường có cần ăn nhạt không", "một ngày ăn bao nhiêu muối", "ăn mặn có hại gì", "tiểu đường ăn mặn được không", "giảm muối như thế nào"],
    sources: ["whoDiet"],
    next: ["heart", "kidney", "food"],
  },
  {
    id: "fasting-diet",
    question: "Nhịn ăn, bỏ bữa có giúp giảm đường huyết không?",
    answer:
      "Không nên tự nhịn ăn hay bỏ bữa để hạ đường huyết.\n- Nếu dùng insulin hoặc thuốc kích thích tụy, bỏ bữa dễ gây **hạ đường huyết nguy hiểm**.\n- Bỏ bữa sáng có thể làm đường huyết sau bữa trưa và tối tăng cao hơn.\n- Nhịn lâu rồi ăn bù cũng làm đường huyết dao động mạnh.\nBạn nên ăn đều bữa, đúng giờ. Muốn thử nhịn ăn gián đoạn hay chế độ ít bột đường thì hãy bàn trước với bác sĩ để chỉnh thuốc và theo dõi.",
    ask: ["nhịn ăn gián đoạn cho người tiểu đường", "bỏ bữa tối có giảm đường huyết không", "nhịn ăn có hết tiểu đường không", "ăn keto cho người tiểu đường", "low carb cho người tiểu đường", "bỏ bữa sáng có sao không", "tiểu đường nên ăn mấy bữa một ngày", "tiểu đường ăn chay được không"],
    sources: ["spikes", "lowNiddk"],
    next: ["low-sugar", "food", "weight"],
  },
  {
    id: "tet",
    question: "Người tiểu đường ăn Tết thế nào?",
    answer:
      "Vẫn vui Tết được, chỉ cần khéo chọn:\n- **Bánh chưng, bánh tét:** ăn miếng nhỏ, kèm dưa rau và đạm, và **thôi cơm bữa đó**.\n- **Mứt, bánh kẹo, nước ngọt:** nếm chút cho vui, đừng để sẵn trước mặt. Mời khách bằng hạt không muối, trà không đường.\n- **Rượu bia:** hạn chế, không uống khi đói.\n- Giữ giờ ăn, giờ thuốc như ngày thường và đi bộ sau bữa ăn.\n- Chuẩn bị đủ thuốc, que thử cho những ngày nghỉ; đo đường huyết thường xuyên hơn.",
    ask: ["tiểu đường ăn bánh chưng được không", "tiểu đường ăn tết kiêng gì", "tiểu đường ăn mứt được không", "ngày tết người tiểu đường cần lưu ý gì", "ăn cỗ cho người tiểu đường", "tiểu đường đi ăn tiệc"],
    sources: ["tet", "alcohol"],
    next: ["alcohol", "food", "high-sugar"],
  },
  {
    id: "exercise",
    question: "Người tiểu đường nên vận động thế nào?",
    answer:
      "Mục tiêu là **ít nhất 150 phút mỗi tuần** ở mức vừa, ví dụ đi bộ nhanh 30 phút, 5 ngày mỗi tuần, cộng 2 buổi tập cơ.\n- Mới bắt đầu: đi bộ 10 phút sau mỗi bữa ăn, rồi tăng dần.\n- Đo đường huyết trước và sau khi tập để biết cơ thể phản ứng ra sao.\n- Dùng insulin hoặc thuốc dễ gây hạ đường huyết: mang theo kẹo hoặc nước ngọt.\n- Mang giày vừa chân và xem bàn chân sau khi tập.\nHỏi bác sĩ trước nếu bạn có bệnh tim, bệnh mắt hoặc loét chân.",
    ask: ["tiểu đường nên tập thể dục như thế nào", "đi bộ có giảm đường huyết không", "tiểu đường nên tập môn gì", "tiểu đường tập gym được không", "một ngày nên đi bộ bao lâu", "tập thể dục lúc nào tốt cho người tiểu đường", "tiểu đường chơi thể thao được không", "tập thể dục bị tụt đường"],
    sources: ["active"],
    next: ["low-sugar", "weight", "foot"],
  },
  {
    id: "weight",
    question: "Giảm cân có giúp cải thiện tiểu đường không?",
    answer:
      "Có, nếu bạn đang thừa cân. Giảm cân giúp cơ thể dùng insulin tốt hơn.\n- Người có tiền tiểu đường: giảm **5–7%** cân nặng (khoảng 3,5–5 kg với người 70 kg) đã giảm rõ nguy cơ thành type 2.\n- Người type 2: giảm được cân thì dễ ổn định đường huyết hơn, đôi khi bác sĩ giảm được thuốc.\n- Giảm từ từ bằng ăn uống và vận động, tránh nhịn đói hay thuốc giảm cân trôi nổi.\n**Tự nhiên sụt cân nhanh mà không cố giảm** lại là dấu hiệu cần đi khám.\nBạn nhắn chiều cao và cân nặng, mình tính BMI giúp.",
    ask: ["giảm bao nhiêu cân thì tốt cho tiểu đường", "béo phì có bị tiểu đường không", "béo bụng có nguy cơ tiểu đường không", "tiểu đường nên giảm cân thế nào", "thừa cân và tiểu đường", "giảm cân có hết tiểu đường không", "thuốc giảm cân cho người tiểu đường"],
    sources: ["prediabetes", "dpp"],
    next: ["bmi", "exercise", "food"],
  },
  {
    id: "bmi",
    question: "BMI bao nhiêu là thừa cân?",
    answer:
      "BMI = cân nặng (kg) chia cho chiều cao (m) bình phương. Thang dùng cho người châu Á trưởng thành:\n- Dưới 18,5: thiếu cân.\n- 18,5–22,9: bình thường.\n- 23–24,9: thừa cân.\n- Từ 25: béo phì.\nVòng eo cũng quan trọng: từ **90 cm ở nam** hoặc **80 cm ở nữ** là nhiều mỡ bụng, làm tăng nguy cơ tiểu đường. Bạn nhắn ví dụ \"cao 1m65 nặng 70kg\", mình tính ngay cho.",
    ask: ["tính bmi", "chỉ số bmi là gì", "bmi bao nhiêu là béo phì", "vòng eo bao nhiêu là béo", "cân nặng lý tưởng", "tính chỉ số cơ thể", "bao nhiêu kg là thừa cân", "mình có bị béo phì không"],
    sources: ["bmi"],
    next: ["weight", "dm-risk", "exercise"],
  },
  {
    id: "sleep-stress",
    question: "Mất ngủ, căng thẳng có làm tăng đường huyết không?",
    answer:
      "Có. Căng thẳng làm cơ thể tiết nội tiết tố đẩy đường huyết lên, còn chỉ một đêm ngủ quá ít cũng làm insulin kém hiệu quả.\n- Ngủ đủ **từ 7 giờ** mỗi đêm, giờ giấc đều đặn, bớt điện thoại trước khi ngủ.\n- Thở sâu, đi bộ, trò chuyện với người thân khi căng thẳng.\n- Ngáy to, ngủ dậy vẫn mệt: hãy đi khám vì có thể bạn bị ngưng thở khi ngủ.\nMất ngủ do phải dậy đi tiểu nhiều lần cũng có thể là dấu hiệu đường huyết cao.",
    ask: ["thức khuya có bị tiểu đường không", "stress có làm tăng đường huyết không", "ngủ ít có hại cho người tiểu đường không", "căng thẳng gây tiểu đường", "tiểu đường bị mất ngủ", "ngủ bao nhiêu tiếng là đủ", "lo lắng nhiều đường huyết tăng"],
    sources: ["spikes"],
    next: ["worry", "dawn", "night-urine"],
  },
  {
    id: "smoking",
    question: "Hút thuốc lá có liên quan tới tiểu đường không?",
    answer:
      "Có. Người hút thuốc có nguy cơ mắc type 2 **cao hơn 30–40%** so với người không hút, và hút càng nhiều nguy cơ càng cao. Nicotine làm đường huyết tăng và khó kiểm soát hơn.\nVới người đã có tiểu đường, thuốc lá làm tăng thêm nguy cơ bệnh tim, đột quỵ, bệnh thận và loét chân.\nBỏ thuốc lúc nào cũng có lợi. Những ngày đầu hãy theo dõi đường huyết kỹ hơn và nhờ bác sĩ tư vấn cách cai.",
    ask: ["hút thuốc có bị tiểu đường không", "tiểu đường hút thuốc được không", "thuốc lá điện tử và tiểu đường", "bỏ thuốc lá có giảm đường huyết không", "thuốc lá ảnh hưởng tiểu đường"],
    sources: ["smoking"],
    next: ["heart", "prevention", "complications"],
  },
  {
    id: "plan-pregnancy",
    question: "Bị tiểu đường có mang thai được không?",
    answer:
      "Được, nhiều người vẫn sinh con khỏe mạnh. Quan trọng là **chuẩn bị trước**:\n- Gặp bác sĩ trước khi có thai vài tháng để đưa đường huyết về gần mức bình thường (HbA1c thường nên dưới 6,5% nếu đạt được an toàn).\n- Rà lại thuốc đang dùng, vì một số thuốc không dùng khi mang thai; bổ sung axit folic theo hướng dẫn.\n- Kiểm tra mắt, thận và huyết áp trước và trong thai kỳ.\n**Đừng tự ngưng thuốc.** Nếu đã có thai, hãy đi khám sớm nhất có thể.",
    ask: ["bị tiểu đường có thai được không", "tiểu đường có sinh con được không", "bị tiểu đường có sinh con được không", "tiểu đường có con được không", "tiểu đường type 1 có sinh con được không", "tiểu đường muốn có con cần chuẩn bị gì", "tiểu đường có nên mang thai không", "vợ bị tiểu đường muốn sinh em bé"],
    sources: ["planPregnancy"],
    next: ["gdm", "a1c", "pregnancy-food"],
    doctor: true,
  },
  {
    id: "gdm",
    question: "Tiểu đường thai kỳ là gì?",
    answer:
      "Là tình trạng đường huyết cao xuất hiện khi mang thai, thường không có triệu chứng.\n- **Tầm soát:** nghiệm pháp uống 75 g đường ở tuần 24–28, sớm hơn nếu có nguy cơ.\n- **Ngưỡng khi làm nghiệm pháp:** chỉ cần 1 trong 3 mẫu chạm mốc: lúc đói 5,1 mmol/L (92 mg/dL), sau 1 giờ 10,0 (180), sau 2 giờ 8,5 (153).\n- **Kiểm soát:** ăn uống theo hướng dẫn, vận động nhẹ, đo đường huyết; một số mẹ cần insulin. Kiểm soát tốt giúp mẹ và bé an toàn hơn.\n- **Sau sinh:** thường hết, nhưng cần xét nghiệm lại sau 4–12 tuần rồi mỗi 1–3 năm, vì nguy cơ type 2 về sau cao hơn.\nMẹ đừng tự nhịn ăn: bé vẫn cần đủ dinh dưỡng.",
    ask: ["đái tháo đường thai kỳ", "tiểu đường khi mang thai có nguy hiểm không", "tiểu đường thai kỳ nên ăn gì", "tiểu đường thai kỳ có hết sau sinh không", "xét nghiệm tiểu đường thai kỳ tuần bao nhiêu", "chỉ số tiểu đường thai kỳ", "tiểu đường thai kỳ ảnh hưởng đến em bé", "bầu bị tiểu đường phải làm sao", "test dung nạp đường khi mang thai", "sau sinh có bị tiểu đường không"],
    sources: ["pregnancyCdc", "gdm", "gdmTest"],
    next: ["pregnancy", "food", "exercise"],
    doctor: true,
  },
  {
    id: "children",
    question: "Trẻ em có bị tiểu đường không, dấu hiệu là gì?",
    answer:
      "Có. Trẻ hay gặp **type 1**, còn type 2 cũng tăng ở trẻ thừa cân. Dấu hiệu:\n- Khát nhiều, tiểu nhiều; bé đã bỏ tã lại đái dầm.\n- Ăn nhiều mà vẫn sụt cân, mệt mỏi, cáu gắt.\n**Đưa bé đi khám ngay trong ngày** nếu có các dấu hiệu này, vì type 1 ở trẻ trở nặng rất nhanh. Bé nôn, đau bụng, thở nhanh sâu, hơi thở mùi trái cây hoặc lơ mơ: **gọi 115**.\nTrẻ mắc bệnh vẫn đi học, chơi thể thao bình thường khi được điều trị tốt.",
    ask: ["trẻ em bị tiểu đường", "triệu chứng tiểu đường ở trẻ em", "bé nhà mình khát nước nhiều đi tiểu nhiều", "trẻ con đái dầm có phải tiểu đường không", "bé bị tiểu đường type 1", "trẻ mấy tuổi có thể bị tiểu đường", "con tôi béo có bị tiểu đường không", "bé ăn nhiều kẹo có bị tiểu đường"],
    sources: ["causes", "type1", "dka"],
    next: ["dm-type1", "dka", "insulin"],
    doctor: true,
  },
  {
    id: "elderly",
    question: "Người lớn tuổi bị tiểu đường cần lưu ý gì?",
    answer:
      "Người lớn tuổi **dễ bị hạ đường huyết hơn**, và dấu hiệu có khi chỉ là lú lẫn, yếu mệt hoặc té ngã.\n- Mục tiêu đường huyết thường được bác sĩ nới lỏng hơn theo sức khỏe chung, đừng ép chỉ số quá thấp.\n- Ăn đủ bữa, dùng hộp chia thuốc theo ngày, ghi giờ uống.\n- Khát kém hơn khi có tuổi: nhắc ông bà uống nước đều.\n- Kiểm tra bàn chân mỗi ngày, giữ nhà sáng và khô để tránh ngã.\nGia đình nên biết cách xử trí hạ đường huyết và số điện thoại của bác sĩ.",
    ask: ["chăm sóc người già bị tiểu đường", "bố mẹ già bị tiểu đường", "ông bà bị tiểu đường cần chú ý gì", "người cao tuổi đường huyết bao nhiêu là được", "người già 80 tuổi bị tiểu đường", "bà nội bị tiểu đường ăn uống thế nào"],
    sources: ["lowNiddk", "targets"],
    next: ["low-sugar", "targets", "foot"],
    doctor: true,
  },
  {
    id: "hereditary",
    anchor: true,
    question: "Tiểu đường có di truyền không?",
    answer:
      "Có yếu tố di truyền, nhưng **không phải cứ cha mẹ mắc là con sẽ mắc**.\n- Có cha mẹ hoặc anh chị em ruột bị type 2 thì nguy cơ của bạn cao hơn.\n- Lối sống quyết định rất nhiều: giữ cân, vận động và ăn uống lành mạnh giúp phòng hoặc làm chậm bệnh.\n- Type 1 cũng liên quan tới gen, nhưng đa số người mắc không có người thân bị bệnh.\nNhà có người bị tiểu đường thì nên xét nghiệm tầm soát sớm và định kỳ.",
    ask: ["bố bị tiểu đường con có bị không", "mẹ bị tiểu đường con có bị không", "tiểu đường di truyền mấy đời", "gia đình có người bị tiểu đường", "vợ chồng bị tiểu đường có di truyền cho con không", "tiểu đường type 2 có di truyền không"],
    sources: ["risk", "causes"],
    next: ["dm-risk", "prevention", "screening"],
  },
  {
    id: "contagious",
    anchor: true,
    question: "Tiểu đường có lây không?",
    answer:
      "**Không lây.** Tiểu đường là bệnh chuyển hóa, không do vi khuẩn hay virus, nên ăn chung, dùng chung nhà vệ sinh, ôm hôn hay quan hệ đều không lây.\nChỉ có một điều không nên dùng chung là **kim chích và máy đo đường huyết**, vì có thể lây các bệnh khác qua đường máu.",
    ask: ["bệnh tiểu đường có lây không", "tiểu đường lây qua đường nào", "ăn chung với người tiểu đường có sao không", "dùng chung nhà vệ sinh với người tiểu đường có lây không", "sống chung với người tiểu đường"],
    sources: ["causes", "monitor"],
    next: ["hereditary", "dm-cause", "family"],
  },
  {
    id: "sugar-myth",
    question: "Ăn nhiều đường có bị tiểu đường không?",
    answer:
      "Đường **không trực tiếp gây ra** tiểu đường, nhưng có liên quan gián tiếp.\n- **Type 1:** không do đường hay lối sống.\n- **Type 2:** ăn uống nhiều đường, nhất là nước ngọt, dễ gây thừa cân, và thừa cân làm tăng nguy cơ mắc bệnh.\nVì vậy bớt đồ ngọt vẫn là thói quen tốt cho cả nhà. Ngược lại, người không ăn ngọt vẫn có thể mắc bệnh nếu có các yếu tố nguy cơ khác.",
    ask: ["ăn ngọt nhiều có bị tiểu đường không", "ăn nhiều đồ ngọt có bị tiểu đường", "uống nhiều nước ngọt có bị tiểu đường không", "uống trà sữa nhiều có bị tiểu đường không", "không ăn đường có bị tiểu đường không", "hảo ngọt có nguy cơ tiểu đường không", "ăn kẹo nhiều bị tiểu đường"],
    sources: ["sugarMyth", "risk"],
    next: ["dm-cause", "sugar", "prevention"],
  },
  {
    id: "thin",
    question: "Người gầy có bị tiểu đường không?",
    answer:
      "Có. Thừa cân làm tăng nguy cơ type 2 nhưng không phải điều kiện bắt buộc.\n- **Type 1** không liên quan tới cân nặng, và thường gây sụt cân.\n- **Type 2** vẫn gặp ở người cân nặng bình thường, nhất là khi nhiều mỡ bụng, ít vận động, lớn tuổi hoặc có người thân mắc bệnh. Người châu Á có nguy cơ ở mức cân nặng thấp hơn.\nNếu bạn gầy mà khát nhiều, tiểu nhiều hoặc sụt cân nhanh, hãy đi xét nghiệm sớm.",
    ask: ["gầy có bị tiểu đường không", "ốm yếu có mắc tiểu đường không", "không béo có bị tiểu đường không", "người ốm có bị tiểu đường không", "gầy mà vẫn bị tiểu đường"],
    sources: ["risk", "type1"],
    next: ["dm-risk", "self-check", "dm-type1"],
  },
  {
    id: "lifespan",
    anchor: true,
    question: "Người tiểu đường sống được bao lâu?",
    answer:
      "Không có con số chung. Nhiều người sống lâu và khỏe khi bệnh được phát hiện sớm và kiểm soát tốt.\nNhững điều giúp ích nhiều nhất:\n- Giữ đường huyết, huyết áp và mỡ máu gần mục tiêu.\n- Không hút thuốc, vận động đều, ăn uống cân đối.\n- Uống thuốc đều, khám định kỳ để phát hiện sớm biến chứng.\nNếu bạn đang lo cho mình hay người thân, hãy bắt đầu từ một việc nhỏ hôm nay, ví dụ đặt lịch xét nghiệm hoặc đi bộ sau bữa tối.",
    ask: ["bị tiểu đường sống được bao lâu", "tiểu đường có chết không", "tuổi thọ người tiểu đường", "tiểu đường type 2 sống được bao nhiêu năm", "tiểu đường giai đoạn cuối sống được bao lâu", "bị tiểu đường có sống lâu được không"],
    sources: ["who", "problems"],
    next: ["complications", "checkup", "worry"],
  },
  {
    id: "newly",
    question: "Mới phát hiện tiểu đường, nên làm gì trước?",
    answer:
      "Bạn cứ bình tĩnh: bệnh này kiểm soát được, và phát hiện sớm là một lợi thế. Làm lần lượt nhé:\n- **Gặp bác sĩ Nội tiết** để biết mình thuộc dạng nào, mục tiêu đường huyết và thuốc.\n- **Kiểm tra nền:** HbA1c, mắt, thận, mỡ máu, huyết áp.\n- **Bắt đầu nhỏ:** bỏ nước ngọt, thêm nửa đĩa rau mỗi bữa, đi bộ 10 phút sau ăn.\n- **Học cách** đo đường huyết và xử trí hạ đường huyết.\nĐừng nghe theo quảng cáo chữa dứt điểm và đừng tự đổi thuốc.",
    ask: ["mới bị tiểu đường nên làm gì", "vừa phát hiện bị tiểu đường phải làm sao", "vừa được chẩn đoán tiểu đường", "bác sĩ nói mình bị tiểu đường", "mới biết bị tiểu đường type 2", "lần đầu bị tiểu đường cần làm gì"],
    sources: ["medicines", "schedule"],
    next: ["food", "meter", "worry"],
    doctor: true,
  },
  {
    id: "worry",
    question: "Lo lắng, căng thẳng vì tiểu đường thì làm sao?",
    answer:
      "Cảm giác đó rất bình thường. Theo CDC, trong 18 tháng bất kỳ có khoảng 33–50% người tiểu đường thấy quá tải vì phải lo cho bệnh. Bạn không một mình đâu.\n- Chọn **một việc nhỏ** để làm trong tuần này, thay vì đổi mọi thứ cùng lúc.\n- Nói với người thân hoặc bác sĩ điều bạn thấy khó nhất.\n- Một chỉ số xấu không có nghĩa là bạn thất bại, nó chỉ là thông tin để điều chỉnh.\nNếu buồn chán kéo dài trên 2 tuần, mất ngủ hoặc không muốn làm gì, hãy đi khám để được hỗ trợ sớm.",
    ask: ["mình lo bị tiểu đường quá", "sợ bị tiểu đường", "bị tiểu đường buồn quá", "chán nản vì tiểu đường", "mệt mỏi vì bệnh tiểu đường", "sốc khi biết bị tiểu đường", "làm sao để bớt lo về bệnh"],
    sources: ["mental"],
    next: ["newly", "self-check", "sleep-stress"],
  },
  {
    id: "vietnam",
    anchor: true,
    question: "Bao nhiêu người Việt Nam bị tiểu đường?",
    answer:
      "Theo số liệu của Bộ Y tế, khoảng **7 triệu** người Việt Nam đang sống chung với tiểu đường, và trên 55% người bệnh đã có biến chứng. Bệnh viện Nội tiết Trung ương cho biết khoảng 60% người mắc **chưa được chẩn đoán**.\nVì bệnh thường âm thầm, thói quen theo dõi và xét nghiệm định kỳ rất quan trọng, nhất là khi bạn có yếu tố nguy cơ.",
    ask: ["tỷ lệ mắc tiểu đường ở việt nam", "việt nam có bao nhiêu người mắc tiểu đường", "thống kê tiểu đường việt nam", "số người mắc tiểu đường", "người trẻ việt nam mắc tiểu đường"],
    sources: ["vnStats", "vnUndiagnosed"],
    next: ["dm-risk", "screening", "what"],
  },
  {
    id: "urine-sugar",
    question: "Đường trong nước tiểu nghĩa là gì?",
    answer:
      "Bình thường thận giữ lại gần hết đường nên nước tiểu hầu như không có đường. Khi đường huyết vượt khoảng 180 mg/dL (10 mmol/L), thận giữ không hết và đường tràn ra nước tiểu. Ngưỡng này khác nhau ở mỗi người.\n- Có đường trong nước tiểu là **dấu hiệu nên xét nghiệm máu**, chưa phải là chẩn đoán.\n- Có thể gặp dù đường huyết bình thường: khi mang thai, dùng thuốc SGLT2, bệnh thận.\n- Không có đường trong nước tiểu cũng không loại trừ tiểu đường.",
    ask: ["đường niệu là gì", "glucose trong nước tiểu", "nước tiểu có đường có phải tiểu đường không", "xét nghiệm nước tiểu có đường", "vì sao có đường trong nước tiểu", "glucose niệu dương tính", "xét nghiệm nước tiểu phát hiện tiểu đường được không"],
    sources: ["urineSugar"],
    next: ["false-results", "dm-tests", "colors"],
    doctor: true,
  },
  {
    id: "ants",
    question: "Nước tiểu bị kiến bu có phải tiểu đường không?",
    answer:
      "**Có thể là dấu hiệu, nhưng không đủ để kết luận.** Kiến bị thu hút bởi đường, nên kiến bu có thể gợi ý trong nước tiểu có đường. Tuy vậy còn do bệnh thận, mang thai, một số thuốc, hoặc đơn giản là chỗ đó dính đồ ngọt hay nhà nhiều kiến.\nNếu kiến bu lặp lại, hoặc kèm khát nhiều, tiểu nhiều, sụt cân, bạn hãy xét nghiệm đường huyết. GlucoScent cũng giúp bạn theo dõi dấu hiệu đường trong nước tiểu mỗi ngày bằng màu nước.",
    ask: ["nước tiểu kiến bu", "kiến bu vào nước tiểu", "đi tiểu xong có kiến", "bồn cầu có kiến bu", "nước tiểu trẻ em có kiến bu", "quần lót bị kiến bu", "kiến bâu nước tiểu có sao không"],
    sources: ["ants"],
    next: ["urine-sugar", "self-check", "what"],
    doctor: true,
  },
  {
    id: "urine-foam",
    question: "Nước tiểu có bọt là bị gì?",
    answer:
      "Tiểu mạnh hoặc nước tiểu cô đặc cũng tạo bọt, thường tan nhanh và không đáng lo. Nhưng **bọt nhiều, dày, lâu tan và lặp lại nhiều ngày** có thể do có đạm trong nước tiểu, là dấu hiệu của bệnh thận.\n- Hãy làm tổng phân tích nước tiểu và kiểm tra chức năng thận, nhất là khi bạn có tiểu đường hoặc cao huyết áp.\n- Đi khám sớm nếu kèm phù mặt, phù chân hoặc tiểu ít.\nChất tẩy còn đọng trong bồn cầu cũng tạo bọt, bạn thử xả sạch rồi xem lại.",
    ask: ["nước tiểu nhiều bọt", "đi tiểu có bọt có phải tiểu đường không", "nước tiểu sủi bọt có sao không", "nước tiểu nổi bọt trắng", "nước tiểu có bọt có phải bệnh thận không", "bọt trong bồn cầu không tan"],
    sources: ["urineColor", "schedule"],
    next: ["kidney", "urine-color", "clinic"],
    doctor: true,
  },
  {
    id: "urine-color",
    anchor: ["nuoc tieu", "di tieu", "tieu ra", "nuoc dai"],
    question: "Màu nước tiểu nói lên điều gì?",
    answer:
      "- **Vàng nhạt, trong:** bình thường, uống đủ nước.\n- **Vàng sẫm:** thường do uống ít nước.\n- **Vàng tươi, cam:** có thể do vitamin hoặc thuốc.\n- **Hồng, đỏ:** do củ dền, thanh long đỏ, phẩm màu, hoặc có máu.\n- **Đục:** hay gặp khi nhiễm trùng tiểu hoặc sỏi thận.\n- **Nâu sẫm:** mất nước nặng hoặc vấn đề về gan.\n**Đi khám** nếu có máu dù chỉ một lần, nước tiểu nâu sẫm, hoặc màu lạ kéo dài mà không rõ lý do.\nLưu ý: màu xanh do GlucoScent là màu của **nước trong bồn**, không phải màu nước tiểu.",
    ask: ["nước tiểu màu vàng đậm", "nước tiểu màu đỏ", "nước tiểu màu nâu", "nước tiểu đục", "nước tiểu màu cam", "nước tiểu có mùi lạ", "nước tiểu có máu", "nước tiểu có mùi ngọt", "màu nước tiểu bình thường", "nước tiểu sẫm màu là bị gì", "nước tiểu màu xanh"],
    sources: ["urineColor"],
    next: ["urine-foam", "colors", "clinic"],
    doctor: true,
  },
  {
    id: "night-urine",
    question: "Đi tiểu nhiều, tiểu đêm có phải tiểu đường không?",
    answer:
      "Có thể. Đường huyết cao kéo nước ra theo nước tiểu nên bạn đi nhiều lần và khát nhiều. Nhưng tiểu nhiều cũng do uống nhiều nước, trà, cà phê, rượu bia buổi tối, nhiễm trùng tiểu, u xơ tuyến tiền liệt, mang thai hoặc thuốc lợi tiểu.\n- Nên xét nghiệm đường huyết nếu kèm **khát nhiều, đói nhiều, sụt cân, mệt**.\n- Đi khám sớm nếu tiểu buốt, có máu, sốt hoặc đau lưng.\nThử bớt nước, trà và cà phê trong 2–3 giờ trước khi ngủ xem có đỡ không.",
    ask: ["tiểu đêm nhiều lần là bệnh gì", "đi tiểu nhiều lần trong ngày", "đêm dậy đi tiểu 3 4 lần", "tiểu nhiều khát nước nhiều", "hay khát nước có phải tiểu đường không", "đi tiểu nhiều có phải bị tiểu đường", "khát nước liên tục là bệnh gì", "hay đi tiểu đêm"],
    sources: ["symptoms", "causes"],
    next: ["self-check", "dm-tests", "urine-color"],
    doctor: true,
  },
  {
    id: "travel",
    question: "Người tiểu đường đi xa, đi máy bay cần chuẩn bị gì?",
    answer:
      "Đi xa được bình thường nếu chuẩn bị trước:\n- Mang **gấp đôi** số thuốc và vật tư dự tính, để trong **hành lý xách tay**.\n- Insulin không để trong hành lý ký gửi (dễ bị đông lạnh), không để trong xe nóng hay đặt sát đá.\n- Để sẵn đồ ăn nhẹ và kẹo hoặc nước ngọt phòng khi hạ đường huyết.\n- Mang theo đơn thuốc và số điện thoại bác sĩ.\n- Bay qua nhiều múi giờ thì hỏi bác sĩ cách dời giờ dùng thuốc trước khi đi.\n- Đo đường huyết thường hơn, đứng dậy đi lại và mang giày êm chân.",
    ask: ["tiểu đường đi máy bay được không", "đi du lịch khi bị tiểu đường", "mang insulin lên máy bay", "đi xa cần mang gì khi bị tiểu đường", "người tiểu đường đi chơi xa", "tiểu đường lái xe đường dài được không"],
    sources: ["travel"],
    next: ["low-sugar", "insulin", "foot"],
    anchor: ["tieu duong", "dai thao duong", "duong huyet", "insulin"],
  },
  {
    id: "vaccines",
    question: "Người tiểu đường nên tiêm vắc xin gì?",
    answer:
      "Người tiểu đường dễ bị nặng hơn khi nhiễm bệnh, nên thường được khuyên tiêm:\n- **Cúm:** mỗi năm một lần.\n- **Phế cầu:** phòng viêm phổi, số mũi tùy tuổi và loại đã tiêm.\n- **Viêm gan B:** nếu chưa tiêm hoặc chưa có kháng thể.\nSau khi tiêm có thể sốt nhẹ làm đường huyết tăng tạm thời, hãy đo thường hơn vài ngày. Bạn hỏi bác sĩ hoặc trung tâm tiêm chủng để chọn đúng loại cho mình nhé.",
    ask: ["tiểu đường có tiêm vắc xin được không", "người tiểu đường có cần tiêm vắc xin cúm không", "tiểu đường nên chích ngừa gì", "tiêm phòng cho người tiểu đường", "vắc xin phế cầu cho người tiểu đường"],
    sources: ["vaccines"],
    next: ["sick-day", "checkup", "elderly"],
  },
  {
    id: "donate-blood",
    question: "Người tiểu đường có được hiến máu không?",
    answer:
      "Thường là **chưa đủ điều kiện**. Theo Thông tư 26/2013/TT-BYT của Bộ Y tế, người hiến máu không được mắc bệnh mạn tính về nội tiết, mà tiểu đường thuộc nhóm bệnh này.\nNgười quyết định là nhân viên y tế khám sàng lọc tại điểm hiến máu, nên bạn hãy khai thật bệnh và thuốc đang dùng.",
    ask: ["tiểu đường có hiến máu được không", "đường huyết cao có được hiến máu không", "tiền tiểu đường có hiến máu được không", "đi hiến máu khi bị tiểu đường"],
    sources: ["bloodDonation"],
    next: ["dm-tests", "clinic", "newly"],
  },
  {
    id: "insurance",
    question: "Bảo hiểm y tế có chi trả khi điều trị tiểu đường không?",
    answer:
      "Có. Nhiều thuốc tiểu đường, gồm cả insulin, nằm trong danh mục thuốc được bảo hiểm y tế thanh toán (Thông tư 37/2024/TT-BYT).\nSố tiền bạn được trả tùy **mức hưởng ghi trên thẻ** và việc khám đúng nơi đăng ký hay chuyển tuyến. Bạn mang thẻ hoặc căn cước tới nơi khám ban đầu để hỏi mức hưởng chính xác, vì quy định có thể thay đổi.",
    ask: ["tiểu đường có được bảo hiểm y tế chi trả không", "khám tiểu đường có bảo hiểm không", "thuốc tiểu đường bảo hiểm", "bảo hiểm y tế cho người tiểu đường", "insulin có được bảo hiểm trả không", "điều trị tiểu đường tốn bao nhiêu tiền"],
    anchor: ["bao hiem", "bhyt", "dieu tri", "chua benh"],
    sources: ["insurance"],
    next: ["clinic", "checkup", "medicines"],
  },
];
