/** Nguồn y khoa chính thức mà các câu trả lời dựa vào. Hiện dưới câu trả lời để người đọc tự kiểm tra. */
const CDC = "https://www.cdc.gov/diabetes";
const NIDDK = "https://www.niddk.nih.gov/health-information";
const PROBLEMS = `${NIDDK}/diabetes/overview/preventing-problems`;
const MLP = "https://medlineplus.gov/ency";

export type Source = { label: string; href: string };

export const SOURCES = {
  who: { label: "WHO – Bệnh tiểu đường", href: "https://www.who.int/news-room/fact-sheets/detail/diabetes" },
  whoDiet: { label: "WHO – Chế độ ăn lành mạnh", href: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet" },
  symptoms: { label: "CDC – Dấu hiệu tiểu đường", href: `${CDC}/signs-symptoms/index.html` },
  risk: { label: "CDC – Yếu tố nguy cơ", href: `${CDC}/risk-factors/index.html` },
  type2: { label: "CDC – Tiểu đường type 2", href: `${CDC}/about/about-type-2-diabetes.html` },
  tests: { label: "CDC – Xét nghiệm tiểu đường", href: `${CDC}/diabetes-testing/index.html` },
  monitor: { label: "CDC – Theo dõi đường huyết", href: `${CDC}/diabetes-testing/monitoring-blood-sugar.html` },
  targets: { label: "CDC – Mục tiêu đường huyết", href: `${CDC}/treatment/index.html` },
  low: { label: "CDC – Xử trí hạ đường huyết", href: `${CDC}/treatment/treatment-low-blood-sugar-hypoglycemia.html` },
  lowNiddk: { label: "NIDDK – Hạ đường huyết", href: `${PROBLEMS}/low-blood-glucose-hypoglycemia` },
  dka: { label: "CDC – Nhiễm toan ceton", href: `${CDC}/about/diabetic-ketoacidosis.html` },
  sick: { label: "CDC – Khi người tiểu đường bị ốm", href: `${CDC}/living-with/managing-sick-days.html` },
  plate: { label: "CDC – Lên bữa ăn", href: `${CDC}/healthy-eating/diabetes-meal-planning.html` },
  active: { label: "CDC – Vận động", href: `${CDC}/living-with/physical-activity.html` },
  spikes: { label: "CDC – 10 điều làm tăng đường huyết", href: `${CDC}/living-with/10-things-that-spike-blood-sugar.html` },
  smoking: { label: "CDC – Hút thuốc và tiểu đường", href: `${CDC}/risk-factors/diabetes-and-smoking.html` },
  prediabetes: { label: "CDC – Tiền tiểu đường", href: `${CDC}/prevention-type-2/prediabetes-prevent-type-2.html` },
  schedule: { label: "CDC – Lịch chăm sóc định kỳ", href: `${CDC}/treatment/your-diabetes-care-schedule.html` },
  complications: { label: "CDC – Phòng biến chứng", href: `${CDC}/prevention-type-2/stop-diabetes-complications.html` },
  mental: { label: "CDC – Tiểu đường và sức khỏe tinh thần", href: `${CDC}/living-with/mental-health.html` },
  pregnancyCdc: { label: "CDC – Tiểu đường khi mang thai", href: "https://www.cdc.gov/maternal-infant-health/pregnancy-diabetes/index.html" },
  testsNiddk: { label: "NIDDK – Chẩn đoán tiểu đường", href: `${NIDDK}/diabetes/overview/tests-diagnosis` },
  a1c: { label: "NIDDK – Xét nghiệm HbA1c", href: `${NIDDK}/diagnostic-tests/a1c-test` },
  type1: { label: "NIDDK – Tiểu đường type 1", href: `${NIDDK}/diabetes/overview/what-is-diabetes/type-1-diabetes` },
  causes: { label: "NIDDK – Triệu chứng và nguyên nhân", href: `${NIDDK}/diabetes/overview/symptoms-causes` },
  medicines: { label: "NIDDK – Insulin và thuốc", href: `${NIDDK}/diabetes/overview/insulin-medicines-treatments` },
  problems: { label: "NIDDK – Phòng biến chứng", href: PROBLEMS },
  foot: { label: "NIDDK – Bàn chân tiểu đường", href: `${PROBLEMS}/foot-problems` },
  nerve: { label: "NIDDK – Tổn thương thần kinh", href: `${PROBLEMS}/nerve-damage-diabetic-neuropathies/peripheral-neuropathy` },
  sexual: { label: "NIDDK – Sinh lý và bàng quang", href: `${PROBLEMS}/sexual-bladder-problems` },
  dpp: { label: "NIDDK – Chương trình phòng tiểu đường", href: "https://www.niddk.nih.gov/about-niddk/research-areas/diabetes/diabetes-prevention-program-dpp" },
  remission: { label: "Đồng thuận quốc tế về thuyên giảm type 2", href: "https://pubmed.ncbi.nlm.nih.gov/34458934/" },
  average: { label: "ADA – Quy đổi HbA1c", href: "https://professional.diabetes.org/glucose_calc" },
  alcohol: { label: "ADA – Rượu bia và tiểu đường", href: "https://diabetes.org/health-wellness/alcohol-and-diabetes" },
  fruit: { label: "ADA – Trái cây", href: "https://diabetes.org/food-nutrition/reading-food-labels/fruit" },
  pills: { label: "MedlinePlus – Thuốc uống type 2", href: `${MLP}/patientinstructions/000989.htm` },
  urineColor: { label: "MedlinePlus – Màu nước tiểu", href: `${MLP}/article/003139.htm` },
  urineSugar: { label: "StatPearls – Đường niệu", href: "https://www.ncbi.nlm.nih.gov/books/NBK557441/" },
  herbs: { label: "NCCIH – Tiểu đường và thực phẩm bổ sung", href: "https://www.nccih.nih.gov/health/providers/digest/diabetes" },
  honey: { label: "Mayo Clinic – Mật ong thay đường", href: "https://www.mayoclinic.org/diseases-conditions/diabetes/expert-answers/diabetes/faq-20058487" },
  sugarMyth: {
    label: "Diabetes UK – Đường và bệnh tiểu đường",
    href: "https://www.diabetes.org.uk/Guide-to-diabetes/Enjoy-food/Eating-with-diabetes/Diabetes-food-myths/Myth-sugar-causes-diabetes/",
  },
  ants: { label: "BV Tâm Anh – Kiến bu nước tiểu", href: "https://tamanhhospital.vn/kien-bu-nuoc-tieu-co-phai-benh-tieu-duong/" },
  gdm: { label: "BV Tâm Anh – Tiểu đường thai kỳ", href: "https://tamanhhospital.vn/chan-doan-dai-thao-duong-thai-ky/" },
  gdmTest: { label: "Vinmec – Chẩn đoán tiểu đường thai kỳ", href: "https://www.vinmec.com/vie/bai-viet/khi-nao-chan-doan-dai-thao-duong-thai-ky-vi" },
  tet: { label: "BV Tâm Anh – Tiểu đường và bánh chưng", href: "https://tamanhhospital.vn/tieu-duong-co-an-duoc-banh-chung-khong/" },
  rice: { label: "BV Tâm Anh – Tiểu đường và cơm", href: "https://tamanhhospital.vn/tieu-duong-co-an-com-duoc-khong/" },
  bmi: { label: "Vinmec – Cách tính BMI", href: "https://www.vinmec.com/vie/bai-viet/cach-do-va-tinh-chi-so-bmi-theo-huong-dan-cua-vien-dinh-duong-quoc-gia-vi" },
  bloodPressure: { label: "BV Tâm Anh – Huyết áp bao nhiêu là bình thường", href: "https://tamanhhospital.vn/tu-van/huyet-ap-bao-nhieu-la-binh-thuong/" },
  bloodDonation: { label: "Thông tư 26/2013/TT-BYT – Hoạt động truyền máu", href: "https://luatvietnam.vn/y-te/thong-tu-26-2013-tt-byt-bo-y-te-82981-d1.html" },
  travel: { label: "CDC – Đi xa khi bị tiểu đường", href: `${CDC}/about/tips-for-traveling-with-diabetes.html` },
  vaccines: { label: "ADA – Tiểu đường và tiêm chủng", href: "https://diabetes.org/about-diabetes/vaccinations" },
  insurance: { label: "Thông tư 37/2024/TT-BYT – Danh mục thuốc BHYT", href: "https://vbpl.vn/TW/Lists/vbpq/Attachments/171713/37_2024_TT-BYT_m_631167.doc" },
  vnStats: { label: "Bộ Y tế, dẫn theo Báo Thanh tra", href: "https://thanhtra.com.vn/an-sinh-AFA9C5670/tre-hoa-nguoi-mac-dai-thao-duong-thuc-trang-dang-bao-dong--C308A6DB6.html" },
  vnUndiagnosed: {
    label: "BV Nội tiết Trung ương, dẫn theo VietnamPlus",
    href: "https://www.vietnamplus.vn/ty-le-nguoi-mac-dai-thao-duong-chua-duoc-chan-doan-van-o-muc-cao-post1148304.vnp",
  },
} satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;
