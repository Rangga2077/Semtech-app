import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

export const physicalQuantitiesAndUnits: Lesson = {
  slug: "physical-quantities-and-units",
  title: t("Physical Quantities, Units and Measurement", "Besaran Fisika, Satuan, dan Pengukuran"),
  difficulty: "beginner",
  estimatedMinutes: 35,
  topics: ["Physics fundamentals", "Measurement"],

  introduction: [
    t(
      "Every engineering conversation is built from numbers with units: a chamber at 5 mTorr, a heater at 60 °C, a motor drawing 2 A. A number without its unit means nothing, and a number with the wrong unit can damage equipment.",
      "Setiap percakapan teknik dibangun dari angka yang disertai satuan: chamber pada 5 mTorr, heater pada 60 °C, motor yang menarik arus 2 A. Angka tanpa satuan tidak bermakna, dan angka dengan satuan yang salah dapat merusak peralatan.",
    ),
    t(
      "This lesson starts at zero. You will learn what a physical quantity is, the international system of units (SI) that engineers worldwide share, how prefixes such as milli and kilo work, and how to judge whether a measurement can be trusted.",
      "Pelajaran ini dimulai dari nol. Anda akan mempelajari apa itu besaran fisika, sistem satuan internasional (SI) yang digunakan engineer di seluruh dunia, cara kerja awalan seperti mili dan kilo, serta cara menilai apakah suatu hasil pengukuran dapat dipercaya.",
    ),
  ],

  objectives: [
    t("Explain the difference between a quantity, a value and a unit.", "Menjelaskan perbedaan antara besaran, nilai, dan satuan."),
    t("Name the SI base units for length, mass, time, electric current and temperature.", "Menyebutkan satuan dasar SI untuk panjang, massa, waktu, arus listrik, dan suhu."),
    t("Convert values using the prefixes nano, micro, milli, kilo and mega.", "Mengonversi nilai menggunakan awalan nano, mikro, mili, kilo, dan mega."),
    t("Distinguish accuracy, precision and resolution of an instrument.", "Membedakan akurasi, presisi, dan resolusi suatu alat ukur."),
    t("Convert a vacuum pressure between torr and pascal.", "Mengonversi tekanan vakum antara torr dan pascal."),
  ],

  explanation: [
    { type: "heading", text: t("Quantity, value, unit", "Besaran, nilai, satuan") },
    {
      type: "paragraph",
      text: t(
        "A physical quantity is a property you can measure: length, time, temperature, electric current. Writing it down always needs two parts: a number (the value) and a unit that says what the number counts. In \"3.5 m\", length is the quantity, 3.5 is the value and the metre (m) is the unit.",
        "Besaran fisika adalah sifat yang dapat diukur: panjang, waktu, suhu, arus listrik. Menuliskannya selalu membutuhkan dua bagian: angka (nilai) dan satuan yang menyatakan apa yang dihitung oleh angka itu. Pada \"3,5 m\", panjang adalah besarannya, 3,5 adalah nilainya, dan meter (m) adalah satuannya.",
      ),
    },
    {
      type: "callout",
      tone: "analogy",
      text: t(
        "Think of a unit as the size of one step. \"Walk 10\" is useless until someone says 10 steps, 10 metres or 10 kilometres. The unit tells you the size of the step; the value tells you how many steps.",
        "Bayangkan satuan sebagai ukuran satu langkah. \"Berjalan 10\" tidak berguna sampai seseorang menyebut 10 langkah, 10 meter, atau 10 kilometer. Satuan memberi tahu ukuran langkahnya; nilai memberi tahu berapa banyak langkahnya.",
      ),
    },
    { type: "heading", text: t("The SI: one shared language", "SI: satu bahasa bersama") },
    {
      type: "paragraph",
      text: t(
        "The International System of Units (SI) defines seven base units. The ones you will use constantly are the metre (m) for length, the kilogram (kg) for mass, the second (s) for time, the ampere (A) for electric current and the kelvin (K) for temperature. The other two are the mole (mol) and the candela (cd). Every other unit is built from these. For example, the newton (force) is kg·m/s², and the pascal (pressure) is one newton per square metre.",
        "Sistem Satuan Internasional (SI) mendefinisikan tujuh satuan dasar. Yang akan sering Anda gunakan adalah meter (m) untuk panjang, kilogram (kg) untuk massa, sekon (s) untuk waktu, ampere (A) untuk arus listrik, dan kelvin (K) untuk suhu. Dua lainnya adalah mol (mol) dan kandela (cd). Semua satuan lain dibangun dari satuan-satuan ini. Contohnya, newton (gaya) adalah kg·m/s², dan pascal (tekanan) adalah satu newton per meter persegi.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "Temperature appears in two scales. Kelvin starts at absolute zero; Celsius is the same step size shifted, so T(K) = T(°C) + 273.15. A change of 1 °C equals a change of 1 K.",
        "Suhu muncul dalam dua skala. Kelvin dimulai dari nol mutlak; Celsius memiliki ukuran langkah yang sama tetapi digeser, sehingga T(K) = T(°C) + 273,15. Perubahan 1 °C sama dengan perubahan 1 K.",
      ),
    },
    { type: "heading", text: t("Prefixes: scaling by powers of ten", "Awalan: penskalaan dengan pangkat sepuluh") },
    {
      type: "paragraph",
      text: t(
        "Engineering values span huge ranges: a sensor signal of 0.000004 A, a pump motor of 3000 W. Prefixes keep these readable. Each prefix multiplies the unit by a power of ten: 4 µA means 4 × 10⁻⁶ A, and 3 kW means 3 × 10³ W.",
        "Nilai teknik mencakup rentang yang sangat lebar: sinyal sensor 0,000004 A, motor pompa 3000 W. Awalan membuat nilai-nilai ini mudah dibaca. Setiap awalan mengalikan satuan dengan pangkat sepuluh: 4 µA berarti 4 × 10⁻⁶ A, dan 3 kW berarti 3 × 10³ W.",
      ),
    },
    {
      type: "diagram",
      diagram: "si-prefix-scale",
      caption: t(
        "Common SI prefixes. Each step to the right multiplies by 1000.",
        "Awalan SI yang umum. Setiap langkah ke kanan dikalikan 1000.",
      ),
    },
    {
      type: "callout",
      tone: "note",
      text: t(
        "Case matters: m (milli, 10⁻³) and M (mega, 10⁶) differ by a factor of one billion. 5 mΩ and 5 MΩ are completely different resistors.",
        "Huruf besar dan kecil itu penting: m (mili, 10⁻³) dan M (mega, 10⁶) berbeda satu miliar kali. 5 mΩ dan 5 MΩ adalah resistor yang sama sekali berbeda.",
      ),
    },
    { type: "heading", text: t("Can you trust the reading?", "Bisakah hasil bacaan dipercaya?") },
    {
      type: "paragraph",
      text: t(
        "Three words describe measurement quality. Accuracy is how close a reading is to the true value. Precision is how close repeated readings are to each other. Resolution is the smallest change the instrument can display. A gauge can be precise but inaccurate: if it always reads 2 % high, the readings agree with each other but all are wrong. Calibration compares an instrument with a trusted reference to correct this.",
        "Tiga kata menggambarkan kualitas pengukuran. Akurasi adalah seberapa dekat hasil bacaan dengan nilai sebenarnya. Presisi adalah seberapa dekat hasil bacaan berulang satu sama lain. Resolusi adalah perubahan terkecil yang dapat ditampilkan alat ukur. Sebuah gauge bisa presisi tetapi tidak akurat: jika selalu terbaca 2 % lebih tinggi, hasil bacaannya saling konsisten tetapi semuanya salah. Kalibrasi membandingkan alat ukur dengan acuan tepercaya untuk mengoreksi hal ini.",
      ),
    },
    {
      type: "diagram",
      diagram: "accuracy-precision",
      caption: t(
        "Accuracy versus precision, shown as shots at a target.",
        "Akurasi dibandingkan presisi, digambarkan sebagai tembakan ke sasaran.",
      ),
    },
    { type: "heading", text: t("A unit you will meet in vacuum work: the torr", "Satuan yang akan Anda temui dalam pekerjaan vakum: torr") },
    {
      type: "paragraph",
      text: t(
        "The SI unit of pressure is the pascal (Pa). Vacuum equipment, however, often displays torr (and millitorr, mTorr). One standard atmosphere is defined as 101 325 Pa and also as 760 torr, so 1 torr = 101 325 / 760 ≈ 133.32 Pa. Some tools use millibar instead: 1 mbar = 100 Pa. Always check which unit a gauge or recipe uses before comparing numbers.",
        "Satuan SI untuk tekanan adalah pascal (Pa). Namun, peralatan vakum sering menampilkan torr (dan militorr, mTorr). Satu atmosfer standar didefinisikan sebagai 101 325 Pa dan juga sebagai 760 torr, sehingga 1 torr = 101 325 / 760 ≈ 133,32 Pa. Beberapa alat menggunakan milibar: 1 mbar = 100 Pa. Selalu periksa satuan yang digunakan gauge atau recipe sebelum membandingkan angka.",
      ),
    },
  ],

  terminology: [
    { term: t("Physical quantity", "Besaran fisika"), definition: t("A measurable property, such as length, time or current.", "Sifat yang dapat diukur, seperti panjang, waktu, atau arus.") },
    { term: t("Unit", "Satuan"), definition: t("The agreed reference size that a value counts in multiples of.", "Ukuran acuan yang disepakati, yang kelipatannya dihitung oleh suatu nilai.") },
    { term: t("SI base unit", "Satuan dasar SI"), definition: t("One of the seven units from which all other SI units are derived.", "Salah satu dari tujuh satuan yang menjadi dasar semua satuan SI lainnya.") },
    { term: t("Derived unit", "Satuan turunan"), definition: t("A unit built from base units, e.g. the pascal = N/m² = kg/(m·s²).", "Satuan yang dibangun dari satuan dasar, misalnya pascal = N/m² = kg/(m·s²).") },
    { term: t("Prefix", "Awalan"), definition: t("A symbol that multiplies a unit by a power of ten (k = 10³, m = 10⁻³).", "Simbol yang mengalikan satuan dengan pangkat sepuluh (k = 10³, m = 10⁻³).") },
    { term: t("Accuracy", "Akurasi"), definition: t("Closeness of a measurement to the true value.", "Kedekatan hasil pengukuran dengan nilai sebenarnya.") },
    { term: t("Precision", "Presisi"), definition: t("Closeness of repeated measurements to each other.", "Kedekatan hasil pengukuran berulang satu sama lain.") },
    { term: t("Resolution", "Resolusi"), definition: t("The smallest change an instrument can show.", "Perubahan terkecil yang dapat ditampilkan alat ukur.") },
    { term: t("Calibration", "Kalibrasi"), definition: t("Comparing an instrument with a trusted reference and correcting its error.", "Membandingkan alat ukur dengan acuan tepercaya dan mengoreksi kesalahannya.") },
    { term: t("Torr", "Torr"), definition: t("A pressure unit common in vacuum work; 760 torr = 1 standard atmosphere.", "Satuan tekanan yang umum dalam pekerjaan vakum; 760 torr = 1 atmosfer standar.") },
  ],

  equations: [
    {
      expression: "T(K) = T(°C) + 273.15",
      meaning: t("Converts a Celsius temperature to kelvin.", "Mengonversi suhu Celsius ke kelvin."),
      variables: [
        { symbol: "T(K)", name: t("Temperature in kelvin", "Suhu dalam kelvin"), unit: "K" },
        { symbol: "T(°C)", name: t("Temperature in degrees Celsius", "Suhu dalam derajat Celsius"), unit: "°C" },
      ],
    },
    {
      expression: "p(Pa) = p(torr) × 133.32",
      meaning: t("Converts a pressure in torr to pascal (1 torr = 101 325 / 760 Pa).", "Mengonversi tekanan dalam torr ke pascal (1 torr = 101 325 / 760 Pa)."),
      variables: [
        { symbol: "p(Pa)", name: t("Pressure in pascal", "Tekanan dalam pascal"), unit: "Pa" },
        { symbol: "p(torr)", name: t("Pressure in torr", "Tekanan dalam torr"), unit: "torr" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Reading a resistor value", "Membaca nilai resistor"),
      problem: t("A resistor is labelled 4.7 kΩ. What is its resistance in ohms?", "Sebuah resistor berlabel 4,7 kΩ. Berapa hambatannya dalam ohm?"),
      steps: [
        t("The prefix k means × 10³ = × 1000.", "Awalan k berarti × 10³ = × 1000."),
        t("4.7 kΩ = 4.7 × 1000 Ω.", "4,7 kΩ = 4,7 × 1000 Ω."),
      ],
      answer: t("4700 Ω", "4700 Ω"),
    },
    {
      title: t("Chamber pressure in pascal", "Tekanan chamber dalam pascal"),
      problem: t("A process recipe sets the chamber to 250 mTorr. Express this in pascal.", "Sebuah recipe proses mengatur chamber pada 250 mTorr. Nyatakan dalam pascal."),
      steps: [
        t("Remove the prefix: 250 mTorr = 250 × 10⁻³ torr = 0.250 torr.", "Hilangkan awalan: 250 mTorr = 250 × 10⁻³ torr = 0,250 torr."),
        t("Convert: 0.250 torr × 133.32 Pa/torr = 33.33 Pa.", "Konversi: 0,250 torr × 133,32 Pa/torr = 33,33 Pa."),
      ],
      answer: t("≈ 33.3 Pa", "≈ 33,3 Pa"),
    },
    {
      title: t("Heater temperature in kelvin", "Suhu heater dalam kelvin"),
      problem: t("A wafer chuck is held at 60 °C. What is this in kelvin?", "Sebuah wafer chuck dijaga pada 60 °C. Berapa nilainya dalam kelvin?"),
      steps: [t("T(K) = 60 + 273.15.", "T(K) = 60 + 273,15.")],
      answer: t("333.15 K", "333,15 K"),
    },
  ],

  applications: [
    t(
      "Process recipes specify pressure, temperature, gas flow and time. Mixing up torr and pascal, or mTorr and torr, makes a recipe wrong by a factor of 133 or 1000.",
      "Recipe proses menetapkan tekanan, suhu, aliran gas, dan waktu. Tertukar antara torr dan pascal, atau mTorr dan torr, membuat recipe salah sebesar faktor 133 atau 1000.",
    ),
    t(
      "Gas flow on process tools is commonly given in sccm (standard cubic centimetres per minute), a volume flow referenced to standard conditions. You will meet it in the vacuum and process tracks.",
      "Aliran gas pada peralatan proses umumnya dinyatakan dalam sccm (standard cubic centimetres per minute), yaitu aliran volume yang mengacu pada kondisi standar. Anda akan menemuinya di jalur vakum dan proses.",
    ),
    t(
      "Gauges, thermocouples and flow controllers are calibrated on a schedule. Understanding accuracy versus precision helps you decide whether a drifting reading is a real process change or an instrument problem.",
      "Gauge, termokopel, dan flow controller dikalibrasi sesuai jadwal. Memahami akurasi dan presisi membantu Anda menentukan apakah pembacaan yang bergeser adalah perubahan proses yang nyata atau masalah alat ukur.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Writing a value without its unit.", "Menulis nilai tanpa satuannya."),
      correction: t("Always write value and unit together: \"50 mTorr\", not \"50\".", "Selalu tulis nilai dan satuan bersama: \"50 mTorr\", bukan \"50\"."),
    },
    {
      mistake: t("Confusing m (milli) with M (mega).", "Tertukar antara m (mili) dan M (mega)."),
      correction: t("Lower-case m is 10⁻³; upper-case M is 10⁶. Read the case carefully.", "Huruf kecil m adalah 10⁻³; huruf besar M adalah 10⁶. Perhatikan huruf besar-kecilnya."),
    },
    {
      mistake: t("Assuming a precise instrument is accurate.", "Menganggap alat ukur yang presisi pasti akurat."),
      correction: t("Repeatable readings can all be wrong by the same offset. Check calibration status.", "Pembacaan yang konsisten bisa salah dengan selisih yang sama. Periksa status kalibrasi."),
    },
    {
      mistake: t("Comparing gauges that display different units.", "Membandingkan gauge yang menampilkan satuan berbeda."),
      correction: t("Convert both readings to the same unit first (for example, Pa).", "Konversikan kedua pembacaan ke satuan yang sama terlebih dahulu (misalnya Pa)."),
    },
  ],

  exercises: [
    {
      prompt: t("Convert 0.0035 A to milliamperes.", "Konversikan 0,0035 A ke miliampere."),
      hint: t("1 A = 1000 mA.", "1 A = 1000 mA."),
      solution: t("0.0035 × 1000 = 3.5 mA.", "0,0035 × 1000 = 3,5 mA."),
    },
    {
      prompt: t("A base pressure reads 2 × 10⁻⁶ torr. Express it in pascal.", "Tekanan dasar terbaca 2 × 10⁻⁶ torr. Nyatakan dalam pascal."),
      hint: t("Multiply by 133.32.", "Kalikan dengan 133,32."),
      solution: t("2 × 10⁻⁶ × 133.32 ≈ 2.67 × 10⁻⁴ Pa.", "2 × 10⁻⁶ × 133,32 ≈ 2,67 × 10⁻⁴ Pa."),
    },
    {
      prompt: t(
        "Five readings of the same 100.0 °C reference are 101.9, 102.0, 102.1, 101.9 and 102.1 °C. Is the thermometer accurate, precise, both or neither?",
        "Lima pembacaan dari acuan 100,0 °C yang sama adalah 101,9; 102,0; 102,1; 101,9; dan 102,1 °C. Apakah termometer ini akurat, presisi, keduanya, atau tidak keduanya?",
      ),
      solution: t(
        "Precise (readings agree within 0.2 °C) but not accurate (about 2 °C high). It needs calibration.",
        "Presisi (pembacaan konsisten dalam 0,2 °C) tetapi tidak akurat (sekitar 2 °C terlalu tinggi). Perlu dikalibrasi.",
      ),
    },
  ],

  knowledgeCheck: [
    {
      question: t("Which of these is an SI base unit?", "Manakah yang merupakan satuan dasar SI?"),
      options: [t("Volt", "Volt"), t("Ampere", "Ampere"), t("Pascal", "Pascal"), t("Torr", "Torr")],
      correctIndex: 1,
      explanation: t(
        "The ampere is one of the seven base units. The volt and pascal are derived units, and the torr is not an SI unit.",
        "Ampere adalah salah satu dari tujuh satuan dasar. Volt dan pascal adalah satuan turunan, dan torr bukan satuan SI.",
      ),
    },
    {
      question: t("How many ohms is 2.2 MΩ?", "Berapa ohm nilai 2,2 MΩ?"),
      options: [t("0.0022 Ω", "0,0022 Ω"), t("2200 Ω", "2200 Ω"), t("2 200 000 Ω", "2 200 000 Ω"), t("22 000 Ω", "22 000 Ω")],
      correctIndex: 2,
      explanation: t("M (mega) means × 10⁶, so 2.2 × 1 000 000 = 2 200 000 Ω.", "M (mega) berarti × 10⁶, jadi 2,2 × 1 000 000 = 2 200 000 Ω."),
    },
    {
      question: t(
        "Repeated readings agree closely but are all far from the true value. The instrument is…",
        "Pembacaan berulang sangat konsisten tetapi semuanya jauh dari nilai sebenarnya. Alat ukur tersebut…",
      ),
      options: [
        t("accurate but not precise", "akurat tetapi tidak presisi"),
        t("precise but not accurate", "presisi tetapi tidak akurat"),
        t("both accurate and precise", "akurat sekaligus presisi"),
        t("high resolution, so it must be correct", "beresolusi tinggi, jadi pasti benar"),
      ],
      correctIndex: 1,
      explanation: t(
        "Agreement between readings is precision; closeness to the truth is accuracy. Resolution says nothing about correctness.",
        "Konsistensi antarpembacaan adalah presisi; kedekatan dengan nilai sebenarnya adalah akurasi. Resolusi tidak menunjukkan kebenaran hasil.",
      ),
    },
    {
      question: t("Approximately how many pascal is 1 torr?", "Kira-kira berapa pascal nilai 1 torr?"),
      options: [t("1 Pa", "1 Pa"), t("100 Pa", "100 Pa"), t("133 Pa", "133 Pa"), t("760 Pa", "760 Pa")],
      correctIndex: 2,
      explanation: t("1 torr = 101 325 / 760 ≈ 133.32 Pa. (100 Pa is one millibar.)", "1 torr = 101 325 / 760 ≈ 133,32 Pa. (100 Pa adalah satu milibar.)"),
    },
  ],

  summary: [
    t("A measurement is a value and a unit; one without the other is meaningless.", "Pengukuran adalah nilai dan satuan; salah satunya saja tidak bermakna."),
    t("SI base units include m, kg, s, A and K; others such as N and Pa are derived from them.", "Satuan dasar SI meliputi m, kg, s, A, dan K; satuan lain seperti N dan Pa diturunkan darinya."),
    t("Prefixes scale by powers of ten; watch m versus M.", "Awalan menskalakan dengan pangkat sepuluh; perhatikan perbedaan m dan M."),
    t("Accuracy is closeness to truth, precision is repeatability, resolution is the smallest visible step.", "Akurasi adalah kedekatan dengan nilai sebenarnya, presisi adalah keterulangan, resolusi adalah langkah terkecil yang terlihat."),
    t("In vacuum work, 1 torr ≈ 133.32 Pa and 1 mbar = 100 Pa.", "Dalam pekerjaan vakum, 1 torr ≈ 133,32 Pa dan 1 mbar = 100 Pa."),
  ],

  references: [
    { title: "The International System of Units (SI Brochure)", publisher: "BIPM", url: "https://www.bipm.org/en/publications/si-brochure", verifiedOn: "2026-11-29" },
    { title: "SI Units", publisher: "NIST", url: "https://www.nist.gov/pml/owm/metric-si/si-units", verifiedOn: "2026-11-29" },
    { title: "Metric (SI) Prefixes", publisher: "NIST", url: "https://www.nist.gov/pml/owm/metric-si-prefixes", verifiedOn: "2026-11-29" },
    { title: "College Physics 2e", publisher: "OpenStax", url: "https://openstax.org/details/books/college-physics-2e", verifiedOn: "2026-11-29" },
  ],
};
