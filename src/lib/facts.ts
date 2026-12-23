import { expandShorthand, normalizeVi } from "./text";

/** Kiến thức phổ thông hay được hỏi, trả lời ngay tại chỗ. Chỉ gồm điều ít thay đổi và đã kiểm tra. */

/** Tên | cách gọi khác | thủ đô | đơn vị tiền | ghi chú về thủ đô */
const COUNTRIES = `Việt Nam||Hà Nội|đồng Việt Nam
Lào||Viêng Chăn|kíp
Campuchia|cam pu chia,cambodia|Phnôm Pênh|riel
Thái Lan||Bangkok|baht
Myanmar|mien dien|Naypyidaw|kyat
Malaysia|ma lai xi a|Kuala Lumpur|ringgit|Cơ quan hành chính đặt tại Putrajaya.
Singapore|xin ga po|Singapore|đô la Singapore
Indonesia|in do ne xi a,indo|Jakarta|rupiah|Nước này đang chuyển dần thủ đô sang Nusantara.
Philippines|phi lip pin,philippin|Manila|peso Philippines
Brunei|bru nay|Bandar Seri Begawan|đô la Brunei
Đông Timor|timor leste|Dili|đô la Mỹ
Trung Quốc|trung hoa|Bắc Kinh|nhân dân tệ
Nhật Bản|nhat|Tokyo|yên Nhật
Hàn Quốc|han|Seoul|won Hàn Quốc
Triều Tiên|bac trieu tien,bac han|Bình Nhưỡng|won Triều Tiên
Mông Cổ||Ulaanbaatar|tögrög
Ấn Độ||New Delhi|rupee Ấn Độ
Pakistan||Islamabad|rupee Pakistan
Bangladesh||Dhaka|taka
Nepal|ne pan|Kathmandu|rupee Nepal
Bhutan|bu tan|Thimphu|ngultrum
Sri Lanka||Sri Jayawardenepura Kotte|rupee Sri Lanka|Colombo là thành phố lớn nhất.
Maldives||Malé|rufiyaa
Kazakhstan||Astana|tenge
Uzbekistan||Tashkent|som
Afghanistan||Kabul|afghani
Iran||Tehran|rial
Iraq||Baghdad|dinar Iraq
Ả Rập Xê Út|a rap saudi,saudi arabia,saudi|Riyadh|riyal
Các Tiểu vương quốc Ả Rập Thống nhất|uae|Abu Dhabi|dirham
Qatar||Doha|riyal Qatar
Kuwait||Thành phố Kuwait|dinar Kuwait
Thổ Nhĩ Kỳ||Ankara|lira
Jordan||Amman|dinar Jordan
Liban|lebanon|Beirut|bảng Liban
Syria||Damascus|bảng Syria
Nga|lien bang nga|Moskva|rúp
Ukraina|ukraine|Kyiv|hryvnia
Belarus||Minsk|rúp Belarus
Anh|vuong quoc anh|London|bảng Anh
Pháp||Paris|euro
Đức||Berlin|euro
Ý|italia,italy|Roma|euro
Tây Ban Nha||Madrid|euro
Bồ Đào Nha||Lisboa|euro
Hà Lan||Amsterdam|euro|Chính phủ làm việc tại La Haye.
Bỉ||Brussels|euro
Luxembourg||Luxembourg|euro
Thụy Sĩ|thuy sy|Bern|franc Thụy Sĩ
Áo||Viên|euro
Thụy Điển||Stockholm|krona Thụy Điển
Na Uy||Oslo|krone Na Uy
Đan Mạch||Copenhagen|krone Đan Mạch
Phần Lan||Helsinki|euro
Iceland|bang dao|Reykjavík|króna Iceland
Ireland|ai len|Dublin|euro
Ba Lan||Warszawa|zloty
Séc|cong hoa sec|Praha|koruna Séc
Slovakia||Bratislava|euro
Hungary|hung ga ri|Budapest|forint
Romania|ru ma ni|Bucharest|leu
Bulgaria|bun ga ri|Sofia|euro
Hy Lạp||Athens|euro
Serbia||Belgrade|dinar Serbia
Croatia||Zagreb|euro
Slovenia||Ljubljana|euro
Litva||Vilnius|euro
Latvia||Riga|euro
Estonia||Tallinn|euro
Gruzia||Tbilisi|lari
Armenia||Yerevan|dram
Azerbaijan||Baku|manat
Mỹ|hoa ky,usa|Washington, D.C.|đô la Mỹ
Canada||Ottawa|đô la Canada
Mexico|me hi co|Thành phố Mexico|peso Mexico
Cuba|cu ba|La Habana|peso Cuba
Jamaica||Kingston|đô la Jamaica
Brazil|bra xin,brasil|Brasília|real
Argentina|ac hen ti na|Buenos Aires|peso Argentina
Chile|chi le|Santiago|peso Chile
Peru||Lima|sol
Colombia||Bogotá|peso Colombia
Venezuela||Caracas|bolívar
Ecuador||Quito|đô la Mỹ
Bolivia||Sucre|boliviano|Chính phủ làm việc tại La Paz.
Paraguay||Asunción|guaraní
Uruguay||Montevideo|peso Uruguay
Úc|australia|Canberra|đô la Úc
New Zealand|niu di lan|Wellington|đô la New Zealand
Fiji||Suva|đô la Fiji
Ai Cập||Cairo|bảng Ai Cập
Maroc|ma roc,morocco|Rabat|dirham Maroc
Algeria||Algiers|dinar Algeria
Tunisia||Tunis|dinar Tunisia
Nam Phi||Pretoria|rand|Quốc hội họp ở Cape Town, tòa án tối cao ở Bloemfontein.
Nigeria||Abuja|naira
Kenya||Nairobi|shilling Kenya
Ethiopia||Addis Ababa|birr
Ghana||Accra|cedi
Senegal||Dakar|franc CFA
Tanzania||Dodoma|shilling Tanzania
Uganda||Kampala|shilling Uganda
Rwanda||Kigali|franc Rwanda
Cameroon||Yaoundé|franc CFA
Angola||Luanda|kwanza
Madagascar||Antananarivo|ariary`
  .split("\n")
  .map((line) => {
    const [name, other, capital, money, note] = line.split("|");
    return { name, capital, money, note, plain: normalizeVi(name), names: [normalizeVi(name), ...other.split(",").filter(Boolean)], city: normalizeVi(capital) };
  });

function countryIn(text: string) {
  // Tên ngắn ("anh", "nhat", "y"…) dễ trùng từ thường nên chỉ nhận khi đứng ngay sau "của"/"nước".
  const direct = COUNTRIES.flatMap((c) => c.names.map((n) => ({ c, n }))).sort((a, b) => b.n.length - a.n.length);
  return (direct.find(({ n }) => new RegExp(`^ (cua )?(nuoc |dat nuoc |quoc gia )?${n} `).test(text)) ?? direct.find(({ n }) => n.length >= 5 && text.includes(` ${n} `)) ?? direct.find(({ n }) => text.includes(` nuoc ${n} `)))?.c;
}

function countryFact(q: string): string | null {
  if (/ thu do /.test(q)) {
    if (/ thu do (cua )?(nuoc|quoc gia|dat nuoc) (nao|gi) /.test(q)) {
      const found = COUNTRIES.find((c) => q.includes(` ${c.city} `));
      return found ? `**${found.capital}** là thủ đô của **${found.name}**.${found.note ? ` ${found.note}` : ""}` : null;
    }
    const found = countryIn(q.slice(q.indexOf(" thu do ") + 7)) ?? countryIn(q);
    return found ? `Thủ đô của ${found.name} là **${found.capital}**.${found.note ? ` ${found.note}` : ""}` : null;
  }
  const money = q.match(/ (?:dong tien|don vi tien te|don vi tien|loai tien|tien te|dung tien|xai tien|tieu tien) /);
  if (money && !/ (doi|ty gia|bang bao nhieu|gia) /.test(q)) {
    const found = countryIn(q.slice((money.index ?? 0) + money[0].length - 1)) ?? countryIn(q);
    return found ? `${found.name} dùng đồng **${found.money.replace(/^đồng /, "")}**.` : null;
  }
  return null;
}

/**
 * [điều kiện, câu trả lời]. Điều kiện viết không dấu: "a|b & c & !d" = có (a hoặc b) và c, không có d.
 * Nhiều cách hỏi khác nhau thì ngăn bằng " ; ".
 */
const FACTS: ReadonlyArray<readonly [string, string]> = [
  // Địa lý
  ["nui|dinh & cao nhat & the gioi|trai dat|hanh tinh & !chau|thu hai|thu 2 ; everest & cao bao nhieu|o dau|o nuoc nao", "Núi cao nhất thế giới là **Everest**, cao khoảng **8.849 m**, nằm trên dãy Himalaya ở biên giới Nepal và Trung Quốc."],
  ["nui|dinh & cao nhat & viet nam|dong duong ; fansipan|phan xi pang & cao bao nhieu|o dau", "Núi cao nhất Việt Nam là **Fansipan** (Lào Cai), cao khoảng **3.147 m** theo lần đo năm 2019. Nơi đây được gọi là “nóc nhà Đông Dương”."],
  ["song & dai nhat & the gioi", "Sông dài nhất thế giới thường được nêu là **sông Nin** ở châu Phi, khoảng **6.650 km**. Sát ngay sau là sông Amazon, và có cách đo cho rằng Amazon dài hơn."],
  ["song & dai nhat & viet nam", "Sông dài nhất chảy hoàn toàn trong Việt Nam là **sông Đồng Nai**, khoảng **586 km**."],
  ["dai duong & lon nhat|rong nhat", "Đại dương lớn nhất là **Thái Bình Dương**, rộng khoảng 165 triệu km², gần một phần ba bề mặt Trái Đất."],
  ["ho & sau nhat & the gioi", "Hồ sâu nhất thế giới là **hồ Baikal** ở Nga, sâu khoảng **1.642 m**."],
  ["sa mac & lon nhat|rong nhat", "Sa mạc nóng lớn nhất là **Sahara** ở châu Phi, khoảng 9 triệu km². Nếu tính cả sa mạc lạnh thì lớn nhất là **Nam Cực**."],
  ["nuoc|quoc gia & lon nhat|rong nhat & the gioi & !dan so|dong dan|kinh te|chau", "Nước rộng nhất thế giới là **Nga**, khoảng **17,1 triệu km²**."],
  ["nuoc|quoc gia & nho nhat|be nhat & the gioi", "Nước nhỏ nhất thế giới là **Vatican**, chưa tới 0,5 km², nằm trong lòng thành phố Roma của Ý."],
  ["nuoc|quoc gia & dong dan nhat|nhieu nguoi nhat|dan so lon nhat|dan so dong nhat|nhieu dan nhat & !chau|asean|dong nam a", "Nước đông dân nhất thế giới là **Ấn Độ**, hơn 1,4 tỷ người. Ấn Độ đã vượt Trung Quốc từ năm 2023."],
  ["dan so the gioi|the gioi co bao nhieu nguoi|the gioi co bao nhieu dan|trai dat co bao nhieu nguoi", "Dân số thế giới hiện hơn **8 tỷ người**. Mốc 8 tỷ được ghi nhận vào tháng 11/2022."],
  ["dan so viet nam|dan so cua viet nam|viet nam co bao nhieu nguoi|viet nam co bao nhieu dan|viet nam bao nhieu dan|dan so nuoc ta", "Dân số Việt Nam khoảng **102 triệu người** (Niên giám Thống kê 2025)."],
  ["viet nam|nuoc ta|ca nuoc & bao nhieu tinh|may tinh|bao nhieu tinh thanh", "Từ ngày 1/7/2025, Việt Nam có **34 tỉnh, thành phố**: 28 tỉnh và 6 thành phố trực thuộc trung ương. Trước đó là 63."],
  ["thanh pho truc thuoc trung uong|tp truc thuoc trung uong", "Việt Nam có **6 thành phố trực thuộc trung ương**: Hà Nội, Hải Phòng, Huế, Đà Nẵng, TP. Hồ Chí Minh và Cần Thơ."],
  ["viet nam|nuoc ta & bao nhieu dan toc|may dan toc", "Việt Nam có **54 dân tộc** anh em, đông nhất là dân tộc Kinh."],
  ["dien tich viet nam|dien tich cua viet nam|dien tich nuoc ta|viet nam rong bao nhieu", "Diện tích đất liền của Việt Nam khoảng **331.000 km²**."],
  ["viet nam & nam o dau|thuoc chau nao|o chau nao|giap nuoc nao|giap voi nuoc nao|giap nhung nuoc nao", "Việt Nam nằm ở **Đông Nam Á**, giáp Trung Quốc, Lào, Campuchia và Biển Đông."],
  ["hang dong|hang & lon nhat ; son doong & o dau|la gi|o tinh nao", "Hang động lớn nhất thế giới được biết tới là **Sơn Đoòng**, trong Vườn quốc gia Phong Nha – Kẻ Bàng (nay thuộc tỉnh Quảng Trị)."],
  ["bao nhieu chau luc|may chau luc", "Sách giáo khoa Việt Nam chia **6 châu lục**: Á, Âu, Phi, Mỹ, Đại Dương và Nam Cực. Nhiều nước tách Bắc Mỹ và Nam Mỹ nên tính là 7."],
  ["the gioi co bao nhieu nuoc|the gioi co bao nhieu quoc gia|bao nhieu quoc gia tren the gioi|bao nhieu nuoc tren the gioi|co bao nhieu quoc gia", "Liên Hợp Quốc có **193 nước thành viên** và 2 nhà nước quan sát viên."],
  // Khoa học
  ["bau troi|troi & mau xanh|xanh & vi sao|tai sao|sao", "Ánh sáng Mặt Trời gồm nhiều màu. Khi đi qua không khí, **ánh sáng xanh bị tán xạ mạnh hơn** ánh sáng đỏ nên tỏa ra khắp nơi, làm ta thấy bầu trời màu xanh."],
  ["la cay|cay co|la & mau xanh|xanh & vi sao|tai sao & !tieu|nuoc", "Lá cây có **chất diệp lục**. Chất này hấp thụ ánh sáng đỏ và xanh dương để cây tạo thức ăn, còn ánh sáng xanh lục bị phản chiếu lại nên ta thấy lá màu xanh."],
  ["dien tich hinh tron|chu vi hinh tron|cong thuc hinh tron", "Hình tròn bán kính r: **diện tích = π × r²**, **chu vi = 2 × π × r** (π ≈ 3,14). Ví dụ r = 5 cm thì diện tích khoảng 78,5 cm²."],
  ["dien tich hinh vuong|chu vi hinh vuong|dien tich hinh chu nhat|chu vi hinh chu nhat", "**Hình vuông** cạnh a: diện tích = a × a, chu vi = 4 × a.\n**Hình chữ nhật** dài a, rộng b: diện tích = a × b, chu vi = 2 × (a + b)."],
  ["dien tich hinh tam giac|dien tich tam giac", "Diện tích tam giác = **đáy × chiều cao ÷ 2**."],
  ["cau vong & vi sao|tai sao|la gi|the nao|do dau", "Cầu vồng xuất hiện khi ánh nắng **đi qua các giọt nước mưa, bị bẻ cong và tách thành nhiều màu**. Muốn thấy cầu vồng, bạn đứng quay lưng về phía Mặt Trời."],
  ["nuoc bien|bien & man & vi sao|tai sao|sao", "Nước mưa và sông hòa tan muối khoáng trong đất đá rồi mang ra biển. Nước bốc hơi còn **muối ở lại**, tích tụ qua hàng triệu năm nên biển mặn."],
  ["ngay va dem|ngay dem & vi sao|tai sao|sao", "Vì **Trái Đất tự quay quanh trục**, mỗi vòng khoảng 24 giờ: nửa hướng về Mặt Trời là ban ngày, nửa kia là ban đêm."],
  ["bon mua|4 mua|cac mua & vi sao|tai sao|sao", "Vì **trục Trái Đất nghiêng khoảng 23,5°**, nên trong một năm mỗi bán cầu có lúc nhận nhiều nắng, có lúc nhận ít nắng hơn."],
  ["thuy trieu & vi sao|tai sao|la gi|do dau", "Thủy triều là nước biển lên xuống theo chu kỳ, chủ yếu do **lực hút của Mặt Trăng**, cộng thêm lực hút của Mặt Trời."],
  ["toc do anh sang|van toc anh sang", "Tốc độ ánh sáng trong chân không là khoảng **299.792 km mỗi giây**."],
  ["toc do am thanh|van toc am thanh", "Âm thanh đi trong không khí ở 20°C với tốc độ khoảng **343 m mỗi giây**."],
  ["nuoc soi & bao nhieu do|may do|nhiet do", "Nước sôi ở **100°C** tại mực nước biển. Lên núi cao, áp suất thấp hơn nên nước sôi sớm hơn."],
  ["nuoc & dong bang|dong da & bao nhieu do|may do|nhiet do", "Nước đóng băng ở **0°C** trong điều kiện thường."],
  ["he mat troi & bao nhieu hanh tinh|may hanh tinh|hanh tinh nao", "Hệ Mặt Trời có **8 hành tinh**: Sao Thủy, Sao Kim, Trái Đất, Sao Hỏa, Sao Mộc, Sao Thổ, Sao Thiên Vương và Sao Hải Vương."],
  ["hanh tinh & lon nhat", "Hành tinh lớn nhất Hệ Mặt Trời là **Sao Mộc**, đường kính gấp khoảng 11 lần Trái Đất."],
  ["trai dat & mat trang & bao xa|bao nhieu km|khoang cach|cach", "Mặt Trăng cách Trái Đất trung bình khoảng **384.400 km**."],
  ["trai dat & mat troi & bao xa|bao nhieu km|khoang cach|cach nhau", "Mặt Trời cách Trái Đất trung bình khoảng **149,6 triệu km**, ánh sáng đi mất hơn 8 phút."],
  ["trai dat & bao nhieu tuoi|may tuoi|hinh thanh khi nao", "Trái Đất khoảng **4,5 tỷ năm** tuổi."],
  ["cong thuc hoa hoc cua nuoc|cong thuc cua nuoc|h2o la gi", "Công thức hóa học của nước là **H₂O**: hai nguyên tử hydro và một nguyên tử oxy."],
  ["so pi", "Số pi (π) xấp xỉ **3,14159**, là tỉ số giữa chu vi và đường kính của hình tròn."],
  ["pytago|pitago|pythagoras", "Định lý Pytago: trong tam giác vuông, **bình phương cạnh huyền bằng tổng bình phương hai cạnh góc vuông** (a² + b² = c²)."],
  ["ai la gi|tri tue nhan tao la gi|a i la gi", "**AI (trí tuệ nhân tạo)** là các chương trình máy tính làm được việc vốn cần trí thông minh của con người, như hiểu ngôn ngữ, nhận diện hình ảnh hay đưa ra gợi ý. AI vẫn có thể sai, nên chuyện sức khỏe cần kiểm tra lại với bác sĩ."],
  ["dong vat|con vat|loai vat|con gi & lon nhat|to nhat", "Động vật lớn nhất là **cá voi xanh**, có thể dài khoảng 30 m và nặng hơn 150 tấn."],
  ["dong vat|con vat|loai vat|con gi|thu & chay nhanh nhat|nhanh nhat", "Chạy nhanh nhất trên cạn là **báo săn**, khoảng 100 km/giờ trong quãng ngắn. Nếu tính cả trên không thì **chim cắt lớn** bổ nhào hơn 300 km/giờ."],
  ["dong vat|con vat|loai vat|con gi & cao nhat", "Động vật cao nhất là **hươu cao cổ**, khoảng 5–6 m."],
  // Cơ thể người
  ["bao nhieu xuong|bao nhieu cai xuong|bao nhieu chiec xuong|may cai xuong|may xuong", "Người trưởng thành có **206 xương**. Trẻ sơ sinh có nhiều hơn (gần 300), sau đó nhiều xương liền lại với nhau."],
  ["bao nhieu cai rang|bao nhieu chiec rang|bao nhieu rang|may cai rang", "Người lớn có tối đa **32 răng**, kể cả 4 răng khôn. Trẻ em có 20 răng sữa."],
  ["nhiet do co the|than nhiet & binh thuong|bao nhieu|may do", "Thân nhiệt bình thường khoảng **36,1–37,2°C**, thay đổi chút ít theo giờ và chỗ đo. Từ **38°C** trở lên được coi là sốt."],
  ["nhip tim|nhip mach & binh thuong|bao nhieu|la cao|la nhanh|co cao|cao khong|co nhanh|co cham|co sao", "Lúc nghỉ, nhịp tim bình thường của người lớn khoảng **60–100 nhịp mỗi phút**; người tập luyện nhiều có thể thấp hơn. Nếu tim đập nhanh hoặc chậm bất thường kèm đau ngực, khó thở, ngất, hãy gọi 115."],
  ["nhip tho & binh thuong|bao nhieu", "Người lớn lúc nghỉ thở khoảng **12–20 lần mỗi phút**."],
  ["spo2|nong do oxy|oxy trong mau & binh thuong|bao nhieu|thap", "Nồng độ oxy trong máu (SpO₂) thường từ **95% trở lên**. Thấp hơn mức này, nhất là kèm khó thở, thì cần liên hệ cơ sở y tế ngay. Người có bệnh phổi mạn hãy theo mức bác sĩ đặt ra."],
  ["bao nhieu lit mau|may lit mau", "Người lớn có khoảng **4,5–5,5 lít máu**, tùy vóc dáng."],
  ["bao nhieu nhom mau|may nhom mau|nhom mau & hiem nhat|nao hiem", "Có 4 nhóm máu chính: **A, B, AB, O**, mỗi nhóm lại có Rh dương hoặc âm. Ở Việt Nam, máu **Rh âm** rất hiếm, chưa tới 1 trong 1.000 người."],
  ["co quan|bo phan & lon nhat & co the|con nguoi", "Cơ quan lớn nhất của cơ thể người là **da**."],
  ["may thang|bao nhieu thang|khi nao & moc rang", "Trẻ thường mọc răng sữa đầu tiên khoảng **6 tháng tuổi** (sớm hoặc muộn vài tháng vẫn bình thường) và đủ **20 răng sữa** lúc chừng 2,5–3 tuổi."],
  ["vitamin c & co trong|thuc pham|co nhieu|trai cay|rau", "Vitamin C có nhiều trong **ổi, ớt chuông, kiwi, cam, quýt, đu đủ, dâu, bông cải xanh**. Ăn đủ rau và trái cây thường đã đủ. Lưu ý: uống vitamin C liều cao có thể làm màu nước GlucoScent bị sai (âm tính giả)."],
  // Lịch sử, văn hóa
  ["ho chi minh|bac ho & sinh|ngay sinh|sinh nhat & nam|ngay|khi nao|bao gio|sinh nhat & !thanh pho|tp", "Chủ tịch **Hồ Chí Minh** sinh ngày **19/5/1890** tại Nghệ An, mất ngày **2/9/1969**."],
  ["dien bien phu & khi nao|nam nao|ngay nao|bao gio", "Chiến dịch Điện Biên Phủ diễn ra từ **13/3 đến 7/5/1954** và kết thúc thắng lợi ngày 7/5/1954."],
  ["quoc ca & viet nam|nuoc ta|la bai gi|ai sang tac|cua ai", "Quốc ca Việt Nam là bài **Tiến quân ca** của nhạc sĩ **Văn Cao**."],
  ["ha noi & ten cu|ten goi cu|ten xua|ngay xua ten ; thang long la gi|thang long la o dau", "Hà Nội xưa có tên **Thăng Long**, do vua Lý Thái Tổ đặt khi dời đô năm 1010. Tên Hà Nội có từ năm 1831."],
  ["gio to|gio to hung vuong & khi nao|ngay nao|ngay may|bao gio|la gi", "Giỗ Tổ Hùng Vương là **mùng 10 tháng 3 âm lịch** hằng năm, người lao động được nghỉ làm."],
  ["trung thu & khi nao|ngay nao|ngay may|bao gio|la gi", "Tết Trung thu là **rằm tháng 8 âm lịch** (ngày 15/8 âm)."],
  ["truyen kieu|doan truong tan thanh & ai|tac gia|cua ai", "Tác giả Truyện Kiều là đại thi hào **Nguyễn Du** (1765/1766–1820)."],
  ["de men phieu luu ky|de men & ai|tac gia|cua ai", "“Dế Mèn phiêu lưu ký” là tác phẩm của nhà văn **Tô Hoài**."],
  ["binh ngo dai cao & ai|tac gia|cua ai", "“Bình Ngô đại cáo” do **Nguyễn Trãi** soạn năm 1428."],
  ["chi pheo|lao hac & ai|tac gia|cua ai", "“Chí Phèo” và “Lão Hạc” là truyện ngắn của nhà văn **Nam Cao**."],
  ["tat den & ai viet|tac gia|cua ai", "“Tắt đèn” là tiểu thuyết của **Ngô Tất Tố**."],
  ["chu quoc ngu & ai|tu dau|khi nao|the nao", "Chữ quốc ngữ do các giáo sĩ phương Tây cùng người Việt xây dựng từ đầu thế kỷ 17, tiêu biểu là Francisco de Pina và **Alexandre de Rhodes**, người in cuốn từ điển Việt – Bồ – La năm 1651."],
  // Phát minh
  ["bong den & phat minh|sang che|che tao|tao ra", "**Thomas Edison** thường được nhắc tới nhiều nhất: năm 1879 ông làm ra bóng đèn sợi đốt sáng bền. Trước và cùng thời với ông còn có Joseph Swan và nhiều người khác."],
  ["dien thoai & phat minh|sang che|che tao|tao ra & !di dong|thong minh", "**Alexander Graham Bell** nhận bằng sáng chế điện thoại năm **1876**."],
  ["insulin & phat minh|tim ra|phat hien ra|kham pha", "Insulin được **Frederick Banting** và **Charles Best** tìm ra năm **1921** tại Toronto (Canada), cùng Collip và Macleod. Ngày sinh của Banting, **14/11**, là Ngày Thế giới phòng chống đái tháo đường."],
  ["penicillin|khang sinh & phat minh|tim ra|phat hien ra", "**Alexander Fleming** phát hiện penicillin, kháng sinh đầu tiên được dùng rộng rãi, năm **1928**."],
  ["may bay & phat minh|sang che|che tao|tao ra", "**Anh em nhà Wright** (Mỹ) bay thành công bằng máy bay có động cơ đầu tiên năm **1903**."],
  ["vac xin|vaccine & phat minh|tim ra|dau tien", "**Edward Jenner** tạo ra vắc xin đầu tiên năm **1796** để ngừa bệnh đậu mùa."],
  ["internet|world wide web|www & phat minh|tao ra|sang lap", "**Tim Berners-Lee** đề xuất World Wide Web năm **1989**. Mạng Internet bên dưới phát triển từ ARPANET của Mỹ (1969)."],
  // Đời sống
  ["so khan cap|so cap cuu|goi cap cuu|so cuu hoa|thoai cuu hoa|goi cuu hoa|so cong an|thoai cong an|goi cong an|goi so may|so dien thoai cap cuu|so chua chay", "Các số khẩn cấp ở Việt Nam (gọi miễn phí):\n- **115** Cấp cứu y tế\n- **114** Cứu hỏa, cứu nạn\n- **113** Công an\n- **112** Tìm kiếm cứu nạn\n- **111** Bảo vệ trẻ em"],
  ["nam nhuan", "Năm nhuận có **366 ngày**, thêm ngày 29/2. Năm chia hết cho 4 là năm nhuận, trừ năm chia hết cho 100 mà không chia hết cho 400. Năm nhuận sắp tới là 2028."],
  ["1 nam|mot nam & bao nhieu ngay|may ngay|bao nhieu tuan|may tuan", "Một năm có **365 ngày** (năm nhuận 366), tức khoảng **52 tuần**."],
  ["1 ngay|mot ngay & bao nhieu gio|may gio|bao nhieu phut|bao nhieu giay & !ngu|di bo|tap|van dong", "Một ngày có **24 giờ** = 1.440 phút = 86.400 giây."],
  ["1 sao|mot sao|1 mau ruong|1 cong dat & bao nhieu", "Tùy vùng: **1 sào** Bắc Bộ = 360 m², Trung Bộ = 500 m²; **1 công** Nam Bộ = 1.000 m². **1 hecta** = 10.000 m²."],
  ["tran bong da|bong da & bao nhieu phut|may phut|bao lau", "Một trận bóng đá có **2 hiệp, mỗi hiệp 45 phút**, cộng thêm bù giờ. Đấu loại trực tiếp mà hòa thì có thể đá thêm 2 hiệp phụ 15 phút."],
  ["doi bong|bong da & bao nhieu nguoi|may nguoi|bao nhieu cau thu", "Mỗi đội bóng đá sân 11 có **11 cầu thủ** trên sân, gồm 1 thủ môn."],
];

const matches = (q: string, need: string) =>
  need.split(" & ").every((part) => {
    const no = part.startsWith("!");
    return (no ? part.slice(1) : part).split("|").some((words) => q.includes(` ${words} `)) !== no;
  });

export function generalFact(question: string): string | null {
  if (question.length > 120) return null;
  const q = ` ${normalizeVi(expandShorthand(question))} `;
  return countryFact(q) ?? FACTS.find(([needs]) => needs.split(" ; ").some((need) => matches(q, need)))?.[1] ?? null;
}
