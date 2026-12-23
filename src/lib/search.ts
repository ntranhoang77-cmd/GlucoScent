import { expandShorthand, plainVi, toWords, type Word } from "./text";

/**
 * Tìm mục kiến thức khớp nhất với câu hỏi tiếng Việt, chạy tại chỗ (không cần AI, không cần mạng).
 *
 * 1. Gom các cách nói đồng nghĩa về một khái niệm ("đái tháo đường" = "tiểu đường", "hoa quả" = "trái cây").
 * 2. So câu hỏi với từng cách hỏi mẫu của mỗi mục bằng từ đơn + cặp từ, từ càng hiếm càng nặng điểm.
 * 3. Gõ có dấu thì phân biệt dấu ("mắt" khác "mật"); gõ không dấu vẫn hiểu.
 */
const CONCEPTS: Record<string, string> = {
  tieuduong: "tiểu đường|đái tháo đường|đái đường|bệnh tiểu đường|bệnh đái tháo đường|tiểu đường type|căn bệnh này",
  "nguoibenh+tieuduong":
    "đã bị tiểu đường|đang bị tiểu đường|đã mắc tiểu đường|đang mắc tiểu đường|người bị tiểu đường|người đã bị tiểu đường|người đang bị tiểu đường|người mắc tiểu đường|đang điều trị tiểu đường|bệnh nhân tiểu đường|người bệnh tiểu đường|người tiểu đường|người đái tháo đường|người bị bệnh tiểu đường|người có tiểu đường|đã có tiểu đường",
  tientieuduong: "tiền tiểu đường|tiền đái tháo đường|rối loạn dung nạp đường|rối loạn đường huyết",
  "gaybenh+tieuduong":
    "có bị tiểu đường|có mắc tiểu đường|có bị bệnh tiểu đường|có mắc bệnh tiểu đường|gây tiểu đường|gây ra tiểu đường|gây bệnh tiểu đường|sinh ra tiểu đường|dẫn đến tiểu đường|có phải tiểu đường|có phải bị tiểu đường|có phải bệnh tiểu đường|có phải là tiểu đường|có phải do tiểu đường|là do tiểu đường|do tiểu đường|có thể bị tiểu đường|có bị đái tháo đường|có phải đái tháo đường|bị tiểu đường không|mắc tiểu đường không|bị tiểu đường chưa|có nguy cơ tiểu đường",
  duonghuyet: "đường huyết|đường máu|đường trong máu|gluco|gluco máu|gluco trong máu|glucose máu|glucose trong máu|glucose|glucozo|lượng đường trong máu|chỉ số đường|chỉ số đường huyết|chỉ số tiểu đường|mức đường huyết",
  "doduong+duonghuyet": "đo đường huyết|đo tiểu đường|thử tiểu đường|thử đường|đo đường|test đường|test tiểu đường|thử đường huyết|tự đo đường huyết|đo chỉ số đường huyết|đo máu|chích máu ra|thử máu ra",
  haduong: "hạ đường huyết|hạ đường|tụt đường|tụt đường huyết|đường huyết thấp|đường thấp|đường huyết tụt|đường tụt|bị hạ đường|bị tụt đường",
  giamduong: "giảm đường huyết|hạ đường trong máu|hạ được đường huyết|kiểm soát đường huyết|ổn định đường huyết|giảm đường trong máu|kiểm soát tiểu đường|làm giảm đường huyết|để hạ đường huyết|để giảm đường huyết|có hạ đường huyết|giúp hạ đường huyết|hạ đường huyết nhanh|đường huyết ổn định|giữ đường huyết|ổn đường huyết|duy trì đường huyết|không tăng đường|để không tăng đường|không bị tăng đường|đỡ tăng đường|không làm tăng đường|không tăng đường huyết|đường huyết xuống|hạ đường xuống|kéo đường xuống|giảm đường|muốn hạ đường|muốn giảm đường|cách hạ đường|cách giảm đường|giúp hạ đường|hạ đường bằng|hạ đường tự nhiên|giảm đường tự nhiên|để hạ đường|làm hạ đường|muốn hạ đường huyết|muốn giảm đường huyết|cách hạ đường huyết|cách giảm đường huyết|hạ đường huyết tự nhiên|hạ đường huyết bằng",
  caoduong:
    "tăng đường huyết|đường huyết cao|đường cao|đường huyết tăng|đường tăng|cao đường|đường huyết tăng cao|đường huyết quá cao|đường huyết lên cao|đường lên cao|đường huyết tăng vọt|làm tăng đường huyết|đường huyết lên|lên đường|tăng đường|đường huyết lại cao|làm đường huyết tăng|gluco trong máu cao|gluco máu cao|glucose máu cao|glucose cao|gluco cao|đường trong máu cao|đường máu cao|đường máu tăng",
  thaiky: "mang thai|mang bầu|có bầu|có thai|bầu bí|bà bầu|mẹ bầu|thai phụ|thai kỳ|thai kì|bầu|sản phụ|phụ nữ mang thai|sau sinh|em bé trong bụng",
  traicay:
    "trái cây|hoa quả|ăn quả|các loại quả|chuối|xoài|cam|quýt|nho|dưa hấu|sầu riêng|mít|táo|ổi|thanh long|vải|nhãn|chôm chôm|đu đủ|dứa|thơm|bưởi|lê|măng cụt|mãng cầu|na|bơ|dâu|dâu tây|kiwi|hồng|sapoche|sabo|mận|đào|chà là|cherry|lựu|chanh dây|dưa lưới|dưa leo|trái mận|hồng xiêm|mít tố nữ|quả vải|trái vải",
  thuocnam:
    "thuốc nam|thuốc bắc|đông y|thảo dược|cây thuốc|lá cây|bài thuốc dân gian|mẹo dân gian|thực phẩm chức năng|tpcn|thuốc gia truyền|bài thuốc|nấu lá|lá ổi|lá xoài|lá sa kê|lá dứa|lá vối|lá neem|dây thìa canh|giảo cổ lam|khổ qua|mướp đắng|quế|nghệ|tỏi đen|đậu bắp|nấm linh chi|đông trùng hạ thảo|nha đam|uống lá|trà thảo mộc|cà gai leo|nụ vối|khổ qua rừng|viên khổ qua|trà khổ qua|trà túi lọc|viên uống thảo dược",
  trieuchung: "triệu chứng|dấu hiệu|biểu hiện|nhận biết",
  dikham: "đi khám|khám bệnh|gặp bác sĩ|đi bệnh viện|đến bệnh viện|đi viện|khám|đi bác sĩ|nhập viện|gặp bác sĩ|đi gặp bác sĩ",
  vandong: "tập thể dục|tập luyện|vận động|đi bộ|thể thao|tập gym|chạy bộ|thể dục|đạp xe|yoga|bơi lội|đi bơi|tập tành|luyện tập|dưỡng sinh|bao nhiêu bước|số bước chân|bước chân",
  treem: "trẻ em|trẻ nhỏ|em bé|con nít|trẻ con|bé|trẻ|con trai|con gái|con mình|con tôi|con em|cháu|bé nhà mình|đái dầm|tiểu dầm|con nhà mình",
  nguoitre: "người trẻ|trẻ tuổi|còn trẻ|giới trẻ|trẻ hoá",
  dotuoi: "bao nhiêu tuổi|mấy tuổi|tuổi nào|độ tuổi|tầm tuổi",
  dinhky: "mấy tháng một lần|mấy tháng 1 lần|bao lâu một lần|bao lâu 1 lần|định kỳ|định kì|mấy năm một lần|bao lâu nên|mấy tháng nên|tái khám|thường xuyên bao lâu|mấy tháng|bao lâu thì nên|bao lâu thì phải|khi nào nên|mấy năm",
  nguoigia: "người già|người cao tuổi|người lớn tuổi|ông bà|cụ già|cao tuổi|lớn tuổi|tuổi già|ông nội|bà nội|ông ngoại|bà ngoại|bố mẹ già|ba mẹ già|mẹ già|cha già|bố già|ba già|người lớn tuổi",
  ruoubia: "rượu bia|bia rượu|rượu|bia|nhậu|nhậu nhẹt|đồ uống có cồn|uống bia|uống rượu|rượu vang",
  khoibenh:
    "khỏi|khỏi hẳn|khỏi bệnh|hết bệnh|chữa khỏi|trị khỏi|dứt điểm|chữa dứt điểm|trị dứt điểm|hết hẳn|khỏi hoàn toàn|chữa hết|trị hết|hồi phục|đảo ngược|thuyên giảm|chữa được|chữa lành|khỏi được|hết được|hết tiểu đường|chữa được không|trị được không|trị dứt|chữa dứt|dứt được|hết hoàn toàn|trị dứt được|quay về bình thường|trở lại bình thường",
  tip1: "type 1|tuýp 1|típ 1|týp 1|loại 1|type1|tuýp1",
  tip2: "type 2|tuýp 2|típ 2|týp 2|loại 2|type2|tuýp2",
  hba1c: "hba1c|a1c|hb a1c|xét nghiệm hba1c|xét nghiệm a1c|chỉ số hba1c",
  xetnghiem: "xét nghiệm|kiểm tra|test|thử máu|xét nghiệm máu|tầm soát|sàng lọc|đi thử máu|lấy máu",
  bienchung: "biến chứng|hậu quả|tác hại|di chứng|những bệnh gì|bị bệnh gì|dẫn đến bệnh gì|hệ quả|lâu năm|để lâu",
  hutthuoc: "hút thuốc|thuốc lá|thuốc lào|vape|thuốc lá điện tử|hút thuốc lá|bỏ thuốc lá|cai thuốc lá|cai thuốc",
  ngungthuoc:
    "ngưng thuốc|ngừng thuốc|bỏ thuốc|ngưng uống thuốc|ngừng uống thuốc|dừng thuốc|dừng uống thuốc|giảm thuốc|đổi thuốc|giảm liều|tăng liều|liều|liều thuốc|quên thuốc|quên uống thuốc|nghỉ thuốc|thôi thuốc|quên tiêm|mấy viên thuốc|uống mấy viên|đổi liều|bao nhiêu đơn vị|ngưng tiêm|ngừng tiêm|hết thuốc|uống tiếp|tiếp tục uống|ngưng được|có cần uống tiếp|uống bù|uống gấp đôi|liều cao|liều thấp|quên một cữ|quên cữ|lỡ liều|cữ thuốc|bỏ cữ|quên một liều",
  giacngu: "mất ngủ|thức khuya|ngủ ít|thiếu ngủ|ngủ|giấc ngủ|ngủ muộn|thức đêm|khó ngủ",
  stress: "căng thẳng|stress|áp lực",
  caphe: "cà phê|cafe|cf|cà fê|coffee|caffeine",
  matong: "mật ong|đường nâu|đường phèn|đường thốt nốt|đường mía",
  taongot: "đường ăn kiêng|chất tạo ngọt|cỏ ngọt|stevia|aspartame|đường hoá học|tạo ngọt|chất làm ngọt|đường bắp|không đường|coca zero|zero|diet",
  nuocngot: "nước ngọt|nước có ga|coca|pepsi|trà sữa|nước ép|sinh tố|nước mía|nước tăng lực|nước dừa|đồ uống ngọt|soda|nước trái cây|nước cam",
  monbot: "phở|bún|miến|hủ tiếu|mì gói|mì tôm|mì|bánh mì|xôi|bánh canh|cháo|nui|bún phở|đồ nếp|bún bò|bánh cuốn|bánh bao|bún chả|bún đậu|mì ý|spaghetti|bánh tráng|bánh ướt|cơm tấm",
  com: "cơm|gạo|gạo lứt|cơm trắng|gạo trắng|cơm gạo lứt|bát cơm|chén cơm|cơm nguội",
  khoai: "khoai lang|khoai tây|khoai|ngô|bắp|sắn|khoai môn|bắp luộc|ngô luộc|khoai luộc",
  thitca: "thịt|cá|trứng|hải sản|tôm|thịt bò|thịt gà|thịt heo|thịt lợn|thịt đỏ|đậu phụ|đậu hũ|hột vịt|trứng vịt lộn|hột vịt lộn|cua|mực",
  angi: "ăn gì|ăn những gì|ăn uống|chế độ ăn|thực đơn|kiêng gì|kiêng ăn|kiêng|kiêng ăn gì|khẩu phần|ăn cái gì|dinh dưỡng|chế độ dinh dưỡng|kiêng cữ|món gì|món nào|thực phẩm nào|thực phẩm|rau gì",
  timmach: "tim mạch|bệnh tim|nhồi máu|đột quỵ|tai biến|tai biến mạch máu não|nhồi máu cơ tim|tim|não|tổn thương não|tắc mạch",
  mateye: "mắt|mờ mắt|nhìn mờ|võng mạc|mù|mù loà|thị lực|mắt mờ|mắt nhìn mờ|mù mắt|mắt mờ dần|đáy mắt|nhòe|nhoè|mờ dần|nhìn đôi|nhìn không rõ",
  than: "protein niệu|đạm niệu|tiểu đạm|tiểu ra đạm|albumin niệu|microalbumin|creatinin|thận|suy thận|bệnh thận|chạy thận|lọc máu|hư thận|hại thận|thận yếu|yếu thận|đau thận|bị thận|bệnh về thận",
  banchan: "bàn chân|loét chân|loét|hoại tử|cắt cụt|đoạn chi|cắt chân|cưa chân|lở loét|vết thương|vết loét|lâu lành|chậm lành|chăm sóc chân|chân bị loét|nhiễm trùng chân|vết xước|trầy|trầy xước|xước|vết trầy|phồng rộp|chai chân|ngón chân|vết cắt|đứt tay|vết đứt",
  tebi: "tê|tê bì|tê chân|tê tay|châm chích|kiến bò|tê tay chân|tê rần|tê chân tay|đau thần kinh|bỏng rát|tê bàn chân|tê đầu ngón|nóng rát",
  kienbu: "kiến bu|kiến bâu|kiến đậu|kiến|kiến kéo đến|có kiến",
  nuoctieu: "nước tiểu|nước giải|nước đái",
  tieunhieu: "tiểu đêm|đi tiểu đêm|tiểu nhiều|đi tiểu nhiều|đái nhiều|tiểu nhiều lần|đi tiểu nhiều lần|đi đái nhiều|dậy đi tiểu|đái đêm|đi tiểu liên tục|đi tiểu ban đêm|đi giải nhiều",
  khat: "khát nước|khát|hay khát|uống nhiều nước|uống nước nhiều|hay khát nước",
  sutcan: "sụt cân|gầy đi|sút cân|ốm đi|tụt cân|giảm cân không rõ lý do",
  cannang: "giảm cân|béo|béo phì|thừa cân|cân nặng|mập|tăng cân|béo bụng|bụng mỡ|vòng eo|vòng bụng|giảm cân nặng|xuống cân|lên cân",
  gay: "gầy|người gầy|người gầy nhom|người gầy gò|người gầy còm|gầy nhom|gầy gò|gầy còm|gầy nhẳng|ốm yếu|người ốm|không béo|không mập|ốm nhom|ốm tong",
  ditruyen: "di truyền|bố mẹ bị|gia đình có người|nhà có người|bố mẹ mắc|ba mẹ bị|cha mẹ bị|bố bị|mẹ bị|ba bị|ba mẹ em bị|bố mẹ em bị|tính di truyền|có con không|nhà ngoại bị|nhà nội bị|bên ngoại bị|bên nội bị|cả nhà bị|họ hàng bị|bị theo",
  lay: "lây|lây nhiễm|truyền nhiễm|lây lan|lây không|bị lây|lây qua",
  tuoitho: "tuổi thọ|sống được bao lâu|sống bao lâu|sống lâu|sống thọ|sống được mấy năm|sống được bao nhiêu năm|sống được lâu|rút ngắn tuổi thọ|chết sớm|giảm tuổi thọ|có chết không|chết không|chết người|chết người không|tử vong|dẫn tới chết|thọ được|thọ bao nhiêu|thọ mấy tuổi|sống thọ",
  bacsi: "bác sĩ|bác sỹ",
  tacdungphu: "tác dụng phụ|phản ứng phụ|tác dụng không mong muốn|có hại|có hại gì|có hại không|hại gì|bị tiêu chảy khi uống|đau bụng khi uống",
  dongot: "đồ ngọt|bánh kẹo|ăn ngọt|ăn đường|kẹo|bánh ngọt|chè|socola|chocolate|ăn nhiều đường|kem|của ngọt|hảo ngọt|bánh quy|ngọt|gam đường|bao nhiêu đường|bao nhiêu gam đường|gram đường|muỗng đường|thìa đường|đường kính|đường cát|đường trắng|thèm ngọt|bánh trung thu|trà đường",
  nhinan: "nhịn ăn|nhịn đói|nhịn ăn gián đoạn|bỏ bữa|bỏ bữa sáng|nhịn ăn sáng|không ăn sáng|if 16 8|nhịn|bỏ ăn|bỏ ăn sáng|keto|low carb|không ăn tối|bỏ bữa tối|ăn chay|nhịn đường|cắt cơm|bỏ cơm",
  buoisang: "buổi sáng|sáng sớm|sáng dậy|ngủ dậy|sáng sớm dậy|sáng ngủ dậy|sáng ra",
  tet: "tết|ngày tết|bánh chưng|bánh tét|mứt|cỗ tết|ăn cỗ|ăn tiệc|ăn cưới|đám cưới|đám giỗ|đi tiệc|liên hoan|cỗ",
  lo: "lo lắng|lo|lo sợ|sợ|hoang mang|buồn|chán nản|suy sụp|sốc|sợ bị tiểu đường|lo bị tiểu đường",
  moibi: "mới bị|vừa phát hiện|mới phát hiện|vừa bị|mới biết|vừa biết|vừa được chẩn đoán|mới được chẩn đoán|bác sĩ bảo bị|bác sĩ nói bị|bác sĩ nói mình bị|bác sĩ bảo|bác sĩ nói|lần đầu bị|bác sĩ kết luận",
  rangmieng: "răng|nướu|lợi|chảy máu chân răng|răng miệng|viêm lợi|viêm nướu|nha chu|răng lợi|hôi miệng|nhổ răng",
  sinhly: "sinh lý|yếu sinh lý|rối loạn cương|cương dương|quan hệ|vợ chồng|tình dục|chuyện vợ chồng",
  insulin: "insulin|insuline|tiêm insulin|chích insulin",
  thuoctieuduong: "thuốc tiểu đường|thuốc trị tiểu đường|thuốc hạ đường|thuốc hạ đường huyết|thuốc đái tháo đường|thuốc uống|loại thuốc|thuốc gì|thuốc nào|metformin|những thuốc nào|glucophage|gliclazide|diamicron|jardiance|forxiga|sglt2",
  maydo: "máy đo đường huyết|máy đo|que thử đường huyết|máy thử đường|chích máu|kim chích|lấy máu đầu ngón tay|cgm|máy đo đường huyết liên tục|ngón nào|ngón tay nào|chích ngón tay|đầu ngón tay|lấy máu ngón tay",
  huyetap: "huyết áp|cao huyết áp|tăng huyết áp",
  momau: "mỡ máu|cholesterol|máu nhiễm mỡ|mỡ trong máu|triglyceride",
  bongbot: "bọt|có bọt|sủi bọt|nổi bọt|nhiều bọt|bọt trắng",
  om: "bị ốm|bị cảm|bị sốt|sốt|cúm|cảm cúm|tiêu chảy|ngày ốm",
  odau: "ở đâu|chỗ nào|khoa nào|khoa gì|bệnh viện nào|đến đâu|đi đâu|tới đâu|nơi nào|viện nào|vào đâu",
  phong: "phòng|phòng tránh|phòng ngừa|ngăn ngừa|phòng bệnh|không bị tiểu đường|để không bị|tránh bị|khỏi bị tiểu đường|giảm nguy cơ|không mắc",
  ngheo: "nguy hiểm|có nặng không|đáng lo",
  runtay: "run tay|tay run|vã mồ hôi|toát mồ hôi|đổ mồ hôi|đói cồn cào|cồn cào|bủn rủn|hoa mắt|run rẩy|choáng váng|đói run|muốn xỉu|xỉu|ngất|ngất xỉu|lả người|choáng",
  // Sản phẩm
  sanpham: "sản phẩm|viên nén|viên|viên này|viên nén này|cái này|sản phẩm này|sản phẩm của bạn|glucoscent|gluco scent|viên glucoscent|bên mình|hàng này|sản phẩm bên bạn",
  cachdung: "cách dùng|cách sử dụng|cách xài|hướng dẫn sử dụng|hướng dẫn dùng|dùng như thế nào|dùng thế nào|dùng sao|xài sao|xài như thế nào|sử dụng thế nào|sử dụng như thế nào|sử dụng ra sao|dùng ra sao|thả viên|bỏ viên|đặt viên|thả vào",
  hoatdong: "hoạt động|nguyên lý|cơ chế|hoạt động ra sao|hoạt động như thế nào|hoạt động thế nào",
  gia: "giá|giá cả|giá tiền|bao nhiêu tiền|nhiêu tiền|bán bao nhiêu|giá bao nhiêu|giá sao|mấy tiền|đắt|mắc không|đắt không|chi phí|tốn bao nhiêu|bán sao|khuyến mãi|giảm giá|80 nghìn|80 ngàn|nghìn một viên|một hộp|mỗi hộp|nghìn đồng|80 000",
  mua: "mua|đặt mua|đặt hàng|đăng ký mua|đặt trước|mua hàng|bán ở đâu|mua ở đâu",
  giaohang: "giao hàng|vận chuyển|phí ship|ship|phí vận chuyển|phí giao hàng|ship cod|nhận hàng|nhận được hàng|khi nào giao|bao giờ giao|bao lâu giao|mã đơn|đơn hàng|hủy đơn|đổi trả|thanh toán|cod|đặt rồi|chưa thấy ai gọi|chưa ai gọi|chưa thấy gọi|ai gọi lại|đã đặt|đặt xong|gọi xác nhận|xác nhận đơn|đặt trước xong|đặt mua xong|sau khi đặt|đăng ký xong",
  riengtu: "thông tin cá nhân|bảo mật|riêng tư|dữ liệu|thông tin của mình|thông tin của tôi|thông tin của em|thông tin khách hàng|lộ thông tin|rò rỉ|bị lộ|thông tin của mình có bị lộ|bị bán cho|bán thông tin|số điện thoại của mình|số điện thoại của em|số điện thoại của tôi|bị làm phiền|gọi quảng cáo|lưu thông tin",
  boncau: "bồn cầu|toilet|nhà vệ sinh|phòng vệ sinh|nhà tắm|phòng tắm|wc|xí bệt|bệt|toa lét|bồn cầu nhà mình|lòng bồn cầu|lòng bồn|bồn",
  ketnuoc: "két nước|két|két âm tường",
  dungchung: "dùng chung|xài chung|sử dụng chung|ngồi chung|cả nhà|cả gia đình|nhiều người|ăn chung|đông người|nhà đông người|nhiều thành viên|gia đình đông",
  chattay: "tẩy|chất tẩy|nước tẩy|tẩy bồn cầu|cọ bồn cầu|cọ rửa|vim|javel|thuốc tẩy|nước lau|chùi bồn cầu|rửa bồn cầu|viên xanh|khử mùi|dung dịch tẩy|vệ sinh bồn cầu|chất tẩy rửa|nước tẩy bồn cầu|xịt khử mùi|nước xả|duck|sáp thơm|viên thơm|nước thơm|viên thả bồn cầu|sáp khử mùi",
  chinhxac: "chính xác|chuẩn|chuẩn xác|đáng tin|tin cậy|tin được|độ chính xác|chuẩn không|chính xác không|bị sai|sai số|sai kết quả|làm sai|có sai|báo sai|sai không|có sai|nhầm|bị nhầm|đúng không vậy",
  thaythe: "thay thế|thay cho|khỏi cần|khỏi phải|không cần nữa|thay được|thay",
  nuocxanh: "nước xanh|nước chuyển xanh|chuyển xanh|nước chuyển màu xanh|đổi màu xanh|nước đổi màu xanh|bị xanh|nước bị xanh|có nước xanh|nước bồn cầu chuyển xanh|màu nước xanh|lên màu xanh|chuyển màu xanh|chuyển sang xanh",
  chupanh: "chụp ảnh|chụp hình|gửi ảnh|gửi hình|quét màu|camera|tải ảnh|ảnh|hình ảnh|chụp lại|đọc màu từ ảnh|qua điện thoại|bằng điện thoại|dùng điện thoại|đưa điện thoại|máy ảnh|chụp nước|chụp bồn cầu|chụp màu|chụp",
  baolaumau: "đợi bao lâu|chờ bao lâu|đợi mấy giây|chờ mấy giây|mấy giây|bao lâu thì xem|bao lâu thì đọc|đợi mấy phút",
  kichthuoc: "kích thước|to cỡ nào|cỡ nào|đường kính|nặng bao nhiêu|to hay nhỏ|bao nhiêu gam|thông số|hình dạng|dày bao nhiêu|rộng bao nhiêu|dài bao nhiêu|mấy cm|bao nhiêu cm|bao nhiêu mm|dày mỏng|to bằng nào|to bằng|lớn cỡ nào|bằng đồng xu|to cỡ",
  thanhphan: "thành phần|có chất gì|chất gì|làm từ gì|nguyên liệu|công thức|hoá chất|enzyme|gồm những gì|quy trình sản xuất|làm bằng gì",
  lienhe: "liên hệ|số điện thoại|hotline|tổng đài|gặp nhân viên|tư vấn viên|fanpage|facebook|email|địa chỉ công ty|người thật|nhân viên tư vấn|liên lạc|nhắn tin cho|gọi cho shop|nói chuyện với nhân viên|chat với nhân viên|bộ phận chăm sóc|chăm sóc khách hàng",
  congty: "công ty|đội ngũ|ai làm ra|nhà sản xuất|ai sản xuất|giải thưởng|đối tác|uy tín|thành tích|đoạt giải|sáng lập|dự án|đạt giải|giải gì|startup|nhóm nghiên cứu|ai phát triển|cuộc thi|người làm ra|làm ra sản phẩm|người sáng lập|người đứng sau|người phát minh",
  anhhuong: "ảnh hưởng|liên quan|có liên quan|ảnh hưởng gì|tác động",
  nguong: "ngưỡng|tiêu chuẩn|mức nào|ngưỡng nào|mốc nào",
  sua: "sữa|sữa tươi|sữa bột|sữa hạt|sữa đậu nành|sữa tươi không đường|sữa không đường|sữa đặc|sữa chua|uống sữa",
  loaibon: "cảm ứng|thông minh|xổm|treo tường|âm tường|van xả|một khối|hai khối|không có két|không két|két giấu|không có két nước",
  khinao: "khi nào|lúc nào|bao giờ|chừng nào|thời điểm nào|chừng nào thì|bao giờ thì|khi nào thì",
  baolau: "bao lâu|bao nhiêu ngày|mấy ngày|trong bao lâu|được mấy tháng|bao nhiêu lâu",
  dixa: "đi xa|đi du lịch|du lịch|đi máy bay|máy bay|đi chơi xa|đi công tác|đi nước ngoài|lái xe đường dài",
  vacxin: "vắc xin|vacxin|vaccine|tiêm phòng|chích ngừa|tiêm chủng|tiêm ngừa|chủng ngừa",
  hienmau: "hiến máu|cho máu|đi hiến máu",
  baohiem: "bảo hiểm|bảo hiểm y tế|bhyt|thẻ bảo hiểm",
  vietnam: "người việt|việt nam|người việt nam|nước ta|nước mình|cả nước",
  doimau: "đổi màu nước|nước đổi màu|làm đổi màu|làm nước đổi màu|làm sai màu|sai màu|ảnh hưởng kết quả|ảnh hưởng tới kết quả|ảnh hưởng đến kết quả",
  metmoi: "mệt mỏi|mệt|uể oải|buồn ngủ|hay buồn ngủ|chóng mặt|đau đầu|nhức đầu|kiệt sức|lờ đờ|người mệt",
  muctieu: "mục tiêu|lý tưởng|mức an toàn|chỉ số đẹp|mức tốt|mức lý tưởng|mức chuẩn|trong ngưỡng",
  thayvien: "thay viên|viên mới|viên thứ hai|viên thứ 2|viên tiếp theo|hết viên|viên hết|viên tan hết|viên kế tiếp|viên gần hết|đổi viên",
  bautroi: "bầu trời|trời xanh|biển xanh",
  botduong: "tinh bot|chất bột đường|bột đường|carb|carbs|carbohydrate|đồ bột",
  duongnieu: "nước tiểu có đường|đường trong nước tiểu|đường niệu|trong nước tiểu có đường|glucose trong nước tiểu|glucose niệu|nước tiểu có glucose|nước tiểu ra glucose|đường ra nước tiểu",
  sinhcon: "có con|sinh con|đẻ con|hiếm muộn|vô sinh|có con được",
  moitruong: "môi trường|rác|rác thải|phân hủy|hầm cầu|bể phốt|ô nhiễm|tự tiêu|thân thiện môi trường|bền vững",
  nguyennhan: "nguyên nhân|tại sao|vì sao|do đâu|tại vì sao|lý do|vì đâu|sao lại|sao người ta|cái gì gây ra",
  nguyco: "nguy cơ|yếu tố nguy cơ|dễ mắc|dễ bị|những ai|đối tượng nào|ai dễ|hay bị nhất",
  nghibi: "biết mình bị|biết mình có bị|biết mình có mắc|biết mình mắc|nghi bị|nghi ngờ bị|nghi ngờ mắc|tự kiểm tra|biết mắc|biết bị|biết có bị|nghi mình bị",
  nghien: "nghiện|phụ thuộc|lệ thuộc",
  mausac: "màu|màu sắc|bảng màu|cột màu|thang màu|các mức màu|mức màu|các màu",
  docmau: "xem màu|đọc màu|đọc kết quả|xem kết quả|đọc được kết quả|nhìn màu|coi kết quả|coi màu|đọc được màu|kết quả màu|đọc kết quả màu|đọc màu nước",
  nuotphai: "nuốt|nuốt phải|nghịch|ngậm|cho vào miệng|đụng vào|chạm vào|sờ vào|cầm chơi|lỡ cầm|cầm viên|cầm vào|chơi với viên|lỡ nuốt|ăn nhầm|uống nhầm",
  gi: "gì|nào|cái gì|những gì|cái nào",
  sao: "thế nào|như thế nào|ra sao|làm sao|sao|như nào|kiểu gì|kiểu nào|bằng cách gì",
  cach: "hướng dẫn|cách|làm sao để|làm thế nào để|bằng cách nào",
  dung: "dùng|sử dụng|xài",
  duockhong: "được không|có được không|có sao không|được ko|có ổn không|có tốt không|tốt không|được chưa|có nên không",
};

/** Từ đệm bỏ qua / từ ít nghĩa tính điểm thấp. Có dấu, để "đến" không bị lẫn với "đèn", "là" với "lá". */
const wordList = (list: string) => {
  const map = new Map<string, Set<string>>();
  for (const { base, accented } of list.split(" ").flatMap((w) => toWords(w))) map.set(base, (map.get(base) ?? new Set()).add(accented ?? base));
  return (w: Word) => {
    const forms = map.get(w.base);
    return forms !== undefined && (!w.accented || w.accented === w.base || forms.has(w.accented));
  };
};
const isStop = wordList(
  "gọi mình tôi em anh chị bạn bác cô chú tui tớ to ad admin shop ơi ạ à á ờ oh ừ ừm um uh hả há nhé nha nhe nhỉ vậy thế thì mà và hoặc với này kia đó đấy ấy đây nữa luôn rồi đã đang sẽ vừa mới rất quá hỏi cho như vâng dạ thưa giúp xin cứ hình theo về trên dưới trong ngoài ở tại đến từ bởi vì khi lúc một các những hơn cùng cũng đều vẫn câu nói giải thích giờ nhà nhiên bỗng đột tự chồng vợ mẹ má bố ba cha con tới ra vào lên xuống tao mày của ông bà biết thấy hay xong người ta lại vài lon chai ly cốc bát tô chén đĩa miếng quả trái hộp gói tuần hoài mãi suốt hoàn toàn thường xuyên liên tục lắm cả đông kiểu tiếp chi vẻ dạo gần này nọ kia ấy cỡ độ tầm khoảng chừng hẳn đúng phần trăm shop cháu nghe nói thật bảo thêm bớt sau trước mà lần khác chứ ạ hen hông nghen",
);
const isWeak = wordList(
  "có không bị được là gì sao bao nhiêu cần phải bệnh cách ăn uống tốt hiểu làm muốn so ngày chưa ai mắc nghĩa nhiều ít nên nếu chỉ tháng tuổi lần buổi bữa sáng tối trưa đầu mỗi nhất dùng anhhuong duockhong ngheo gay giảm tăng loại cái để lượng tính tình thử thường bình hiệu quả sao cach dung",
);
const MAX_TERM = 6;

type Term = { concepts: string[]; words: Word[] };
const TERMS = new Map<string, Term[]>();
for (const [concept, terms] of Object.entries(CONCEPTS)) {
  for (const term of terms.split("|")) {
    const words = toWords(term);
    const key = words.map((w) => w.base).join(" ");
    TERMS.set(key, [...(TERMS.get(key) ?? []), { concepts: concept.split("+"), words }]);
  }
}

/** Gõ có dấu thì phải đúng dấu ("dùng thuốc" ≠ "dừng thuốc"); từ gõ không dấu thì chấp nhận. */
const sameWord = (typed: Word, term: Word) => !typed.accented || !term.accented || typed.accented === typed.base || typed.accented === term.accented;

function toConcepts(words: Word[]): Word[] {
  const out: Word[] = [];
  for (let i = 0; i < words.length; ) {
    let step = 1;
    let found: Term | undefined;
    for (let n = Math.min(MAX_TERM, words.length - i); n > 0 && !found; n--) {
      // Một từ gõ không dấu dễ trùng từ đệm ("co" = "có"/"cỗ"): không suy ra khái niệm.
      if (n === 1 && (!words[i].accented || words[i].accented === words[i].base) && (isStop(words[i]) || isWeak(words[i]))) break;
      found = TERMS.get(words.slice(i, i + n).map((w) => w.base).join(" "))?.find((t) => t.words.every((w, k) => sameWord(words[i + k], w)));
      if (found) step = n;
    }
    if (found) out.push(...found.concepts.map((base) => ({ base, accented: null })));
    else out.push(words[i]);
    i += step;
  }
  return out;
}

const FOODS = new Set(["traicay", "com", "monbot", "khoai", "nuocngot", "sua", "thitca", "dongot", "caphe", "matong", "taongot", "ruoubia", "botduong"]);

/** Các mẫu câu mà nghĩa nằm ở cả cụm, không nằm ở từng từ. */
function rephrase(words: Word[]): Word[] {
  const has = (...keys: string[]) => words.some((w) => keys.includes(w.base));
  const swap = (from: string, to: string) => words.map((w) => (w.base === from ? { base: to, accented: null } : w));
  // "Ăn xoài có tăng đường không?" là hỏi ăn được không, không phải hỏi cách xử lý khi đường huyết cao.
  const eating = words.some((w) => FOODS.has(w.base)) && has("an", "uong");
  if (eating && has("caoduong")) return swap("caoduong", "duockhong");
  if (eating && has("tacdungphu")) return swap("tacdungphu", "duockhong");
  // "Bao lâu thì đi khám mắt một lần?" là hỏi lịch định kỳ.
  if (has("baolau") && words.some((w, i) => w.base === "lan" && /^(mot|1)$/.test(words[i - 1]?.base ?? ""))) return swap("baolau", "dinhky");
  return words;
}

type Gram = { key: string; accented: string | null; weak: boolean };

function grams(text: string): { words: Gram[]; pairs: Array<[Gram, Gram]> } {
  const words = rephrase(toConcepts(toWords(expandShorthand(text).replace(/\d+(?:[.,]\d+)?\s*(?:kilogam|kg|k[yý]|k[ií]|cân)(?![\p{L}\p{N}])/giu, "cân nặng").replace(/(\d{1,3})\s*tu[oổ]i/giu, (_, age) => (age >= 60 ? "người già" : age <= 15 ? "trẻ em" : "mấy tuổi")))))
    .filter((w) => !isStop(w))
    .map((w): Gram => ({ key: w.base, accented: w.accented, weak: isWeak(w) || /^\d+$/.test(w.base) }));
  return { words, pairs: words.slice(1).map((w, i): [Gram, Gram] => [words[i], w]) };
}

export type Searchable = { id: string; question: string; ask: readonly string[]; answer?: string };
export type Hit<T> = {
  entry: T;
  score: number;
  /** Tỉ lệ từ lạ (không có trong kho kiến thức) của câu hỏi, 0–1. */
  strange: number;
};

type Weighted = { accented: string | null; w: number };

/** Nghĩa của từ có trong câu trả lời nhưng không có trong câu hỏi mẫu chỉ được tính một phần. */
const FROM_ANSWER = 0.7;

export function createSearch<T extends Searchable>(entries: readonly T[]) {
  const parsed = entries.map((entry) => {
    const answer = new Map<string, Set<string | null>>();
    for (const g of grams(entry.answer ?? "").words) if (!g.weak) answer.set(g.key, (answer.get(g.key) ?? new Set()).add(g.accented));
    return { entry, answer, phrases: [entry.question, ...entry.ask].map(grams) };
  });

  const asks = new Map<string, number>();
  const answers = new Map<string, number>();
  for (const d of parsed) {
    for (const key of new Set(d.phrases.flatMap((p) => p.words.map((w) => w.key)))) asks.set(key, (asks.get(key) ?? 0) + 1);
    for (const key of d.answer.keys()) answers.set(key, (answers.get(key) ?? 0) + 1);
  }
  const weigh = (g: Gram) => {
    const n = asks.get(g.key) ?? answers.get(g.key) ?? 0;
    return (g.weak ? 0.14 : asks.has(g.key) ? 1 : 0.8) * Math.log(1 + (entries.length - n + 0.5) / (n + 0.5));
  };
  /** Từ đơn + cặp từ liền nhau; cặp từ chỉ nặng khi các từ tạo nên nó nặng. */
  const weighAll = ({ words, pairs }: ReturnType<typeof grams>) => {
    const all = new Map<string, Weighted>();
    for (const g of words) all.set(g.key, { accented: g.accented, w: weigh(g) });
    for (const [a, b] of pairs) all.set(`${a.key} ${b.key}`, { accented: null, w: PAIR * (weigh(a) + weigh(b)) });
    return all;
  };
  const docs = parsed.map(({ entry, answer, phrases }) => {
    const maps = phrases.map(weighAll);
    return { entry, answer, bag: new Set(maps.flatMap((m) => [...m.keys()])), phrases: maps.map((terms) => ({ terms, size: sumOf(terms) })) };
  });

  return (text: string, limit = 5): Hit<T>[] => {
    const asked = weighAll(grams(text));
    const total = sumOf(asked);
    if (!total) return [];
    // Càng nhiều từ lạ thì càng có khả năng là câu hỏi ngoài kho kiến thức.
    const strange = [...asked].reduce((sum, [key, t]) => (asks.has(key) || answers.has(key) || key.includes(" ") ? sum : sum + t.w), 0) / total;

    return docs
      .map(({ entry, answer, phrases, bag }) => {
        let covered = 0;
        let explained = 0;
        for (const [key, t] of asked) {
          if (bag.has(key)) covered += t.w;
          else {
            const forms = answer.get(key);
            if (forms && (!t.accented || forms.has(t.accented) || forms.has(null))) explained += FROM_ANSWER * t.w;
          }
        }
        let best = 0;
        for (const { terms, size } of phrases) {
          let shared = 0;
          for (const [key, p] of terms) {
            const t = asked.get(key);
            if (t) shared += p.accented && t.accented && p.accented !== t.accented ? p.w * 0.2 : p.w;
          }
          if (shared) best = Math.max(best, Math.sqrt((shared / size) * Math.min(1, shared / (total - explained))));
        }
        return { entry, score: (0.75 * best + 0.25 * ((covered + explained) / total)) * (1 - 0.4 * strange), strange };
      })
      .filter((h) => h.score > 0.05)
      .sort((x, y) => y.score - x.score)
      .slice(0, limit);
  };
}

const PAIR = 0.22;
const sumOf = (terms: Map<string, Weighted>) => [...terms.values()].reduce((sum, t) => sum + t.w, 0);

/**
 * Câu văn có nói đúng điều đang hỏi không, để chọn kết quả tra cứu.
 * `share`: tỉ lệ từ có nghĩa của câu hỏi xuất hiện trong tên bài hoặc câu văn (0–1).
 * `names`: số từ xuất hiện trong câu văn dưới dạng tên riêng viết hoa, để "nước Pháp" thắng "cơ quan hành pháp".
 * `titled`: tỉ lệ từ nằm ngay trong tên bài.
 */
export function coverage(question: string, title: string, sentence: string) {
  const asked = toWords(question).filter((w, i, all) => !isStop(w) && !isWeak(w) && w.base.length > 1 && all.findIndex((x) => x.base === w.base) === i);
  if (!asked.length) return { share: 0, names: 0, titled: 0 };
  const forms = (text: string) => {
    const raw = text.normalize("NFC").match(/[\p{L}\p{N}]+/gu) ?? [];
    return toWords(text).map((word, i) => ({ word, name: i > 0 && /^\p{Lu}/u.test(raw[i]) }));
  };
  const matches = (said: ReturnType<typeof forms>, w: Word) =>
    said.filter((f) => f.word.base === w.base && (!w.accented || !f.word.accented || f.word.accented === w.accented));
  const heading = forms(title);
  const body = forms(sentence);
  let found = 0;
  let names = 0;
  let titled = 0;
  for (const w of asked) {
    const inTitle = matches(heading, w).length > 0;
    const inBody = matches(body, w);
    if (inTitle || inBody.length) found++;
    if (inTitle) titled++;
    if (inBody.some((f) => f.name)) names++;
  }
  return { share: found / asked.length, names, titled: titled / asked.length };
}
