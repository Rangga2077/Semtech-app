import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const vacuumUnitsAndGauges: Lesson = {
  slug: "vacuum-units-and-gauges",
  title: t("Vacuum Units, Ranges and Gauges", "Satuan, Rentang, dan Gauge Vakum"),
  difficulty: "beginner",
  estimatedMinutes: 40,
  topics: ["Vacuum units", "Pressure measurement"],

  introduction: [
    t(
      "Vacuum pressures span more than ten orders of magnitude, from atmosphere down to 10⁻⁷ Pa and below. No single unit feels natural across that range, and no single gauge can measure all of it.",
      "Tekanan vakum mencakup lebih dari sepuluh orde besaran, dari atmosfer hingga 10⁻⁷ Pa dan lebih rendah lagi. Tidak ada satu satuan pun yang terasa alami di seluruh rentang itu, dan tidak ada satu gauge pun yang dapat mengukur semuanya.",
    ),
    t(
      "Here you will learn to convert between the units you will meet on tools, read pressures in scientific notation, name the vacuum ranges, and match each range to the gauge type that measures it.",
      "Di sini Anda akan belajar mengonversi satuan yang akan Anda temui pada peralatan, membaca tekanan dalam notasi ilmiah, menyebutkan rentang vakum, dan mencocokkan setiap rentang dengan jenis gauge yang mengukurnya.",
    ),
  ],

  objectives: [
    t("Convert between Pa, mbar, Torr and atm.", "Mengonversi antara Pa, mbar, Torr, dan atm."),
    t("Read and compare pressures written in scientific notation.", "Membaca dan membandingkan tekanan yang ditulis dalam notasi ilmiah."),
    t("Name the low, medium, high and ultra-high vacuum ranges.", "Menyebutkan rentang vakum rendah, menengah, tinggi, dan ultra-tinggi."),
    t("Explain how Pirani, capacitance and ionization gauges work and where each is used.", "Menjelaskan cara kerja gauge Pirani, kapasitansi, dan ionisasi serta penggunaannya."),
  ],

  explanation: [
    { type: "heading", text: t("Units you will meet", "Satuan yang akan Anda temui") },
    {
      type: "paragraph",
      text: t(
        "The pascal (Pa) is the SI unit. The millibar (mbar) equals exactly 100 Pa and is common on European instruments. The torr comes from the old mercury barometer: 760 Torr is one standard atmosphere, so 1 Torr ≈ 133.32 Pa ≈ 1.333 mbar. Small vacuum pressures are often written in mTorr (millitorr). A tool may show Torr while its manual quotes Pa; always convert before comparing.",
        "Pascal (Pa) adalah satuan SI. Milibar (mbar) tepat sama dengan 100 Pa dan umum pada instrumen Eropa. Torr berasal dari barometer air raksa lama: 760 Torr adalah satu atmosfer standar, sehingga 1 Torr ≈ 133,32 Pa ≈ 1,333 mbar. Tekanan vakum kecil sering ditulis dalam mTorr (militorr). Sebuah alat bisa menampilkan Torr sementara manualnya menyebut Pa; selalu konversikan sebelum membandingkan.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "Because vacuum values are so small, they are written in scientific notation: 3.0E-5 Torr means 3.0 × 10⁻⁵ Torr. Each step of the exponent is a factor of ten, so 1E-6 is ten times lower than 1E-5. When a pressure falls from 1E-3 to 1E-6, it has dropped by a factor of one thousand.",
        "Karena nilai vakum sangat kecil, nilainya ditulis dalam notasi ilmiah: 3.0E-5 Torr berarti 3,0 × 10⁻⁵ Torr. Setiap langkah pangkat adalah faktor sepuluh, jadi 1E-6 sepuluh kali lebih rendah daripada 1E-5. Jika tekanan turun dari 1E-3 ke 1E-6, tekanan itu turun seribu kali lipat.",
      ),
    },
    { type: "heading", text: t("Vacuum ranges", "Rentang vakum") },
    {
      type: "paragraph",
      text: t(
        "The international standard ISO 3529-1 names the ranges: low (rough) vacuum from atmosphere down to 100 Pa, medium vacuum from 100 Pa to 0.1 Pa, high vacuum from 0.1 Pa to 10⁻⁶ Pa, and ultra-high vacuum below 10⁻⁶ Pa. Load locks work mostly in low and medium vacuum; many process chambers run with process gas in the medium range after first being pumped to a much lower base pressure.",
        "Standar internasional ISO 3529-1 menamai rentangnya: vakum rendah (rough) dari atmosfer hingga 100 Pa, vakum menengah dari 100 Pa hingga 0,1 Pa, vakum tinggi dari 0,1 Pa hingga 10⁻⁶ Pa, dan vakum ultra-tinggi di bawah 10⁻⁶ Pa. Load lock sebagian besar bekerja pada vakum rendah dan menengah; banyak chamber proses beroperasi dengan gas proses pada rentang menengah setelah terlebih dahulu dipompa ke tekanan dasar (base pressure) yang jauh lebih rendah.",
      ),
    },
    {
      type: "diagram",
      diagram: "vacuum-ranges",
      caption: t(
        "Vacuum ranges on a logarithmic scale (ISO 3529-1) and the gauges that cover them.",
        "Rentang vakum pada skala logaritmik (ISO 3529-1) dan gauge yang mencakupnya.",
      ),
    },
    { type: "heading", text: t("How vacuum gauges measure", "Cara gauge vakum mengukur") },
    {
      type: "paragraph",
      text: t(
        "A capacitance manometer measures the deflection of a thin diaphragm under pressure, so it measures true force per area and its reading does not depend on the type of gas. Each unit covers about four decades below its full scale, which is why process chambers often use one for accurate pressure control.",
        "Capacitance manometer mengukur lendutan diafragma tipis akibat tekanan, sehingga mengukur gaya per luas yang sebenarnya dan pembacaannya tidak bergantung pada jenis gas. Setiap unit mencakup sekitar empat dekade di bawah skala penuhnya, itulah sebabnya chamber proses sering menggunakannya untuk kontrol tekanan yang akurat.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "A Pirani gauge heats a fine wire and measures how quickly the surrounding gas carries heat away; fewer molecules carry away less heat. It is cheap and covers roughly atmosphere down to about 0.1 Pa, but its reading depends on the gas, because different gases conduct heat differently. An ionization gauge ionizes the remaining molecules and measures the ion current; it works in high and ultra-high vacuum and is also gas-dependent. Hot-cathode ion gauges must only be switched on once the pressure is already low.",
        "Gauge Pirani memanaskan kawat halus dan mengukur seberapa cepat gas di sekitarnya membawa panas pergi; molekul yang lebih sedikit membawa panas lebih sedikit. Gauge ini murah dan mencakup kira-kira dari atmosfer hingga sekitar 0,1 Pa, tetapi pembacaannya bergantung pada jenis gas karena setiap gas menghantarkan panas secara berbeda. Gauge ionisasi mengionisasi molekul yang tersisa dan mengukur arus ion; gauge ini bekerja pada vakum tinggi dan ultra-tinggi dan juga bergantung pada jenis gas. Gauge ion katode panas hanya boleh dinyalakan setelah tekanan sudah rendah.",
      ),
    },
    {
      type: "callout",
      tone: "note",
      text: t(
        "Thermal and ionization gauges are usually calibrated for nitrogen. In argon or helium their reading is wrong unless a gas correction factor is applied. A capacitance manometer does not have this problem.",
        "Gauge termal dan ionisasi biasanya dikalibrasi untuk nitrogen. Dalam argon atau helium, pembacaannya salah kecuali diterapkan faktor koreksi gas. Capacitance manometer tidak memiliki masalah ini.",
      ),
    },
  ],

  terminology: [
    { term: t("Millibar (mbar)", "Milibar (mbar)"), definition: t("100 Pa.", "100 Pa.") },
    { term: t("Torr / mTorr", "Torr / mTorr"), definition: t("1/760 atm ≈ 133.32 Pa; 1 mTorr ≈ 0.133 Pa.", "1/760 atm ≈ 133,32 Pa; 1 mTorr ≈ 0,133 Pa.") },
    { term: t("Scientific notation", "Notasi ilmiah"), definition: t("A number written as a × 10ⁿ (e.g. 2E-6).", "Angka yang ditulis sebagai a × 10ⁿ (mis. 2E-6).") },
    { term: t("Base pressure", "Tekanan dasar (base pressure)"), definition: t("Lowest pressure a pumped system reaches with no gas flowing in.", "Tekanan terendah yang dicapai sistem saat dipompa tanpa aliran gas masuk.") },
    { term: t("Capacitance manometer", "Capacitance manometer"), definition: t("Diaphragm gauge; gas-independent, accurate.", "Gauge diafragma; tidak bergantung jenis gas, akurat.") },
    { term: t("Pirani gauge", "Gauge Pirani"), definition: t("Thermal-conductivity gauge for rough and medium vacuum.", "Gauge konduktivitas termal untuk vakum rendah dan menengah.") },
    { term: t("Ionization gauge", "Gauge ionisasi"), definition: t("Measures ion current; for high and ultra-high vacuum.", "Mengukur arus ion; untuk vakum tinggi dan ultra-tinggi.") },
    { term: t("Gas correction factor", "Faktor koreksi gas"), definition: t("Multiplier that corrects a gas-dependent gauge reading.", "Pengali untuk mengoreksi pembacaan gauge yang bergantung pada jenis gas.") },
  ],

  equations: [
    {
      expression: "1 atm = 101 325 Pa = 1013.25 mbar = 760 Torr",
      meaning: t("The anchor for converting between vacuum units.", "Patokan untuk konversi antarsatuan vakum."),
      variables: [
        { symbol: "Pa", name: t("pascal", "pascal"), unit: "N/m²" },
        { symbol: "mbar", name: t("millibar", "milibar"), unit: "100 Pa" },
        { symbol: "Torr", name: t("torr", "torr"), unit: "≈ 133.32 Pa" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Torr to pascal", "Torr ke pascal"),
      problem: t("A base pressure reads 5E-6 Torr. Express it in Pa and mbar.", "Tekanan dasar terbaca 5E-6 Torr. Nyatakan dalam Pa dan mbar."),
      steps: [
        t("Pa: 5 × 10⁻⁶ × 133.32 = 6.7 × 10⁻⁴ Pa", "Pa: 5 × 10⁻⁶ × 133,32 = 6,7 × 10⁻⁴ Pa"),
        t("mbar: 6.7 × 10⁻⁴ Pa ÷ 100 = 6.7 × 10⁻⁶ mbar", "mbar: 6,7 × 10⁻⁴ Pa ÷ 100 = 6,7 × 10⁻⁶ mbar"),
      ],
      answer: t("6.7 × 10⁻⁴ Pa = 6.7 × 10⁻⁶ mbar (high vacuum)", "6,7 × 10⁻⁴ Pa = 6,7 × 10⁻⁶ mbar (vakum tinggi)"),
    },
    {
      title: t("Which range?", "Rentang mana?"),
      problem: t("A recipe runs at 30 mTorr. Which vacuum range is that?", "Sebuah recipe berjalan pada 30 mTorr. Termasuk rentang vakum mana?"),
      steps: [
        t("30 mTorr = 0.030 Torr × 133.32 = 4.0 Pa", "30 mTorr = 0,030 Torr × 133,32 = 4,0 Pa"),
        t("Between 100 Pa and 0.1 Pa", "Di antara 100 Pa dan 0,1 Pa"),
      ],
      answer: t("Medium vacuum", "Vakum menengah"),
    },
  ],

  applications: [
    t(
      "Process pressure is usually controlled from a capacitance manometer reading, by adjusting a throttle valve in front of the pump.",
      "Tekanan proses biasanya dikendalikan berdasarkan pembacaan capacitance manometer, dengan menyetel throttle valve di depan pompa.",
    ),
    t(
      "Pirani gauges on load locks and foreline (pump) lines tell the controller when it is safe to open a valve to the next stage.",
      "Gauge Pirani pada load lock dan saluran foreline (pompa) memberi tahu controller kapan aman membuka valve ke tahap berikutnya.",
    ),
    t(
      "A base-pressure check before production (reaching a specified low pressure within a time limit) is a quick test for leaks and contamination.",
      "Pemeriksaan tekanan dasar sebelum produksi (mencapai tekanan rendah tertentu dalam batas waktu) adalah uji cepat untuk kebocoran dan kontaminasi.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Comparing a Torr reading with a Pa specification directly.", "Membandingkan pembacaan Torr dengan spesifikasi Pa secara langsung."),
      correction: t("Convert first; the factor is about 133.", "Konversikan dahulu; faktornya sekitar 133."),
    },
    {
      mistake: t("Reading 1E-5 as smaller than 1E-6.", "Membaca 1E-5 lebih kecil dari 1E-6."),
      correction: t("A more negative exponent is a lower pressure: 1E-6 < 1E-5.", "Pangkat yang lebih negatif berarti tekanan lebih rendah: 1E-6 < 1E-5."),
    },
    {
      mistake: t("Trusting a Pirani reading in argon or helium.", "Memercayai pembacaan Pirani dalam argon atau helium."),
      correction: t("Thermal gauges are gas-dependent; use a capacitance manometer or a correction factor.", "Gauge termal bergantung jenis gas; gunakan capacitance manometer atau faktor koreksi."),
    },
  ],

  exercises: [
    {
      prompt: t("Convert 2 mbar to Pa and Torr.", "Konversikan 2 mbar ke Pa dan Torr."),
      solution: t("200 Pa; 200 / 133.32 ≈ 1.5 Torr.", "200 Pa; 200 / 133,32 ≈ 1,5 Torr."),
    },
    {
      prompt: t("Put in order from highest to lowest pressure: 3E-4 Pa, 0.2 Pa, 7E-7 Pa, 50 Pa. Name each range.", "Urutkan dari tekanan tertinggi ke terendah: 3E-4 Pa, 0,2 Pa, 7E-7 Pa, 50 Pa. Sebutkan rentang masing-masing."),
      solution: t(
        "50 Pa (medium), 0.2 Pa (medium), 3E-4 Pa (high), 7E-7 Pa (ultra-high).",
        "50 Pa (menengah), 0,2 Pa (menengah), 3E-4 Pa (tinggi), 7E-7 Pa (ultra-tinggi).",
      ),
    },
  ],

  knowledgeCheck: [
    {
      question: t("1 mbar equals…", "1 mbar sama dengan…"),
      options: [t("1 Pa", "1 Pa"), t("100 Pa", "100 Pa"), t("133 Pa", "133 Pa"), t("1000 Pa", "1000 Pa")],
      correctIndex: 1,
      explanation: t("The millibar is exactly 100 Pa.", "Milibar tepat 100 Pa."),
    },
    {
      question: t("Which gauge reading does NOT depend on the gas type?", "Pembacaan gauge mana yang TIDAK bergantung pada jenis gas?"),
      options: [t("Pirani", "Pirani"), t("Hot-cathode ion gauge", "Gauge ion katode panas"), t("Capacitance manometer", "Capacitance manometer"), t("Cold-cathode gauge", "Gauge katode dingin")],
      correctIndex: 2,
      explanation: t("It measures diaphragm deflection, i.e. true force per area.", "Gauge ini mengukur lendutan diafragma, yaitu gaya per luas yang sebenarnya."),
    },
    {
      question: t("A pressure of 2 × 10⁻⁵ Pa is in which range?", "Tekanan 2 × 10⁻⁵ Pa berada di rentang mana?"),
      options: [t("Low", "Rendah"), t("Medium", "Menengah"), t("High", "Tinggi"), t("Ultra-high", "Ultra-tinggi")],
      correctIndex: 2,
      explanation: t("High vacuum spans 0.1 Pa to 10⁻⁶ Pa.", "Vakum tinggi mencakup 0,1 Pa hingga 10⁻⁶ Pa."),
    },
  ],

  summary: [
    t("1 atm = 101 325 Pa = 1013.25 mbar = 760 Torr; 1 mbar = 100 Pa; 1 Torr ≈ 133.32 Pa.", "1 atm = 101 325 Pa = 1013,25 mbar = 760 Torr; 1 mbar = 100 Pa; 1 Torr ≈ 133,32 Pa."),
    t("Vacuum values use scientific notation; each exponent step is ×10.", "Nilai vakum memakai notasi ilmiah; setiap langkah pangkat adalah ×10."),
    t("Ranges (ISO 3529-1): low > 100 Pa, medium 100–0.1 Pa, high 0.1–10⁻⁶ Pa, UHV < 10⁻⁶ Pa.", "Rentang (ISO 3529-1): rendah > 100 Pa, menengah 100–0,1 Pa, tinggi 0,1–10⁻⁶ Pa, UHV < 10⁻⁶ Pa."),
    t("Capacitance manometers are gas-independent; Pirani and ion gauges are gas-dependent.", "Capacitance manometer tidak bergantung jenis gas; Pirani dan gauge ion bergantung jenis gas."),
  ],

  references: [
    { title: "Vacuum Technology", publisher: "Kurt J. Lesker Company", url: "https://www.lesker.com/newweb/techinfo.cfm?section=vacuum-technology", verifiedOn: VERIFIED },
    { title: "Vacuum Education", publisher: "Kurt J. Lesker Company", url: "https://www.lesker.com/vacuum-education/", verifiedOn: VERIFIED },
    { title: "Special Publication 811: Guide for the Use of the SI", publisher: "NIST", url: "https://www.nist.gov/pml/special-publication-811", verifiedOn: VERIFIED },
  ],
};
