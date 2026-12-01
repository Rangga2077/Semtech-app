import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const atmosphericPressureAndVacuum: Lesson = {
  slug: "atmospheric-pressure-and-vacuum",
  title: t("Atmospheric Pressure and What Vacuum Really Is", "Tekanan Atmosfer dan Apa Sebenarnya Vakum Itu"),
  difficulty: "beginner",
  estimatedMinutes: 40,
  topics: ["Atmospheric pressure", "Vacuum fundamentals"],

  introduction: [
    t(
      "Most front-end semiconductor processes happen in vacuum chambers. Yet \"vacuum\" never means empty space: even the best process chamber still holds billions of gas molecules in every cubic centimetre.",
      "Sebagian besar proses front-end semikonduktor berlangsung di dalam chamber vakum. Namun \"vakum\" tidak pernah berarti ruang kosong: bahkan chamber proses terbaik masih berisi miliaran molekul gas di setiap sentimeter kubik.",
    ),
    t(
      "This lesson builds the idea of pressure from moving gas molecules, explains atmospheric pressure, and shows why removing gas changes how particles, plasma and chemistry behave.",
      "Pelajaran ini membangun konsep tekanan dari molekul gas yang bergerak, menjelaskan tekanan atmosfer, dan menunjukkan mengapa mengurangi gas mengubah perilaku partikel, plasma, dan reaksi kimia.",
    ),
  ],

  objectives: [
    t("Define pressure as force per area and explain it in terms of gas molecules.", "Mendefinisikan tekanan sebagai gaya per luas dan menjelaskannya dengan molekul gas."),
    t("State the value of standard atmospheric pressure.", "Menyebutkan nilai tekanan atmosfer standar."),
    t("Define vacuum and explain why it is never truly empty.", "Mendefinisikan vakum dan menjelaskan mengapa vakum tidak pernah benar-benar kosong."),
    t("Use p = n k T to estimate how many molecules remain.", "Menggunakan p = n k T untuk memperkirakan jumlah molekul yang tersisa."),
    t("Explain mean free path and why processes need vacuum.", "Menjelaskan jalan bebas rata-rata (mean free path) dan mengapa proses membutuhkan vakum."),
  ],

  explanation: [
    { type: "heading", text: t("Pressure from molecules", "Tekanan dari molekul") },
    {
      type: "paragraph",
      text: t(
        "Pressure is force per unit area, p = F / A, measured in pascals (1 Pa = 1 N/m²). In a gas, the force comes from molecules. They fly around at hundreds of metres per second and constantly hit the walls of their container. Each impact gives a tiny push; billions of impacts per second on every square millimetre add up to a steady pressure.",
        "Tekanan adalah gaya per satuan luas, p = F / A, diukur dalam pascal (1 Pa = 1 N/m²). Pada gas, gaya itu berasal dari molekul. Molekul bergerak dengan kecepatan ratusan meter per detik dan terus-menerus menumbuk dinding wadahnya. Setiap tumbukan memberi dorongan kecil; miliaran tumbukan per detik pada setiap milimeter persegi menghasilkan tekanan yang stabil.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "Fewer molecules means fewer impacts and lower pressure. For an ideal gas the link is p = n k T, where n is the number of molecules per cubic metre, T the absolute temperature in kelvin and k Boltzmann's constant (1.381 × 10⁻²³ J/K).",
        "Molekul yang lebih sedikit berarti tumbukan yang lebih sedikit dan tekanan yang lebih rendah. Untuk gas ideal, hubungannya adalah p = n k T, dengan n jumlah molekul per meter kubik, T suhu mutlak dalam kelvin, dan k konstanta Boltzmann (1,381 × 10⁻²³ J/K).",
      ),
    },
    { type: "heading", text: t("The atmosphere", "Atmosfer") },
    {
      type: "paragraph",
      text: t(
        "We live at the bottom of an ocean of air. The weight of the air above us produces atmospheric pressure, about 101 325 Pa at sea level (defined as one standard atmosphere, 1 atm). That is roughly 10 tonnes-force on every square metre. We do not feel it because the air inside our bodies pushes back equally.",
        "Kita hidup di dasar lautan udara. Berat udara di atas kita menghasilkan tekanan atmosfer, sekitar 101 325 Pa di permukaan laut (didefinisikan sebagai satu atmosfer standar, 1 atm). Itu kira-kira setara gaya 10 ton pada setiap meter persegi. Kita tidak merasakannya karena udara di dalam tubuh kita menekan balik dengan besar yang sama.",
      ),
    },
    {
      type: "callout",
      tone: "analogy",
      text: t(
        "Pressing a suction cup onto glass squeezes air out from under it. The atmosphere outside now pushes harder than the little air left inside, and holds the cup firmly. A vacuum chamber door is held shut the same way.",
        "Menekan alat pengisap (suction cup) ke kaca mengeluarkan udara dari bawahnya. Atmosfer di luar kini menekan lebih kuat daripada sedikit udara yang tersisa di dalam, dan menahan pengisap dengan kuat. Pintu chamber vakum tertahan dengan cara yang sama.",
      ),
    },
    { type: "heading", text: t("What vacuum means", "Arti vakum") },
    {
      type: "paragraph",
      text: t(
        "A vacuum is any space where the gas pressure is lower than the surrounding atmosphere. It is a matter of degree. At 1 Pa, about a hundred-thousandth of an atmosphere, there are still about 2.5 × 10²⁰ molecules in each cubic metre. Vacuum technology is about removing enough molecules for a process to work and keeping out the ones that would spoil it.",
        "Vakum adalah ruang mana pun yang tekanan gasnya lebih rendah daripada atmosfer di sekitarnya. Ini soal tingkatan. Pada 1 Pa, sekitar seperseratus ribu atmosfer, masih ada sekitar 2,5 × 10²⁰ molekul di setiap meter kubik. Teknologi vakum adalah tentang mengeluarkan cukup banyak molekul agar proses dapat berjalan, dan menjaga agar molekul yang merusak proses tidak masuk.",
      ),
    },
    {
      type: "diagram",
      diagram: "gas-density",
      caption: t(
        "Same volume, fewer molecules: lower pressure and longer free flight between collisions.",
        "Volume sama, molekul lebih sedikit: tekanan lebih rendah dan lintasan bebas lebih panjang di antara tumbukan.",
      ),
    },
    { type: "heading", text: t("Mean free path: why processes need vacuum", "Jalan bebas rata-rata: mengapa proses membutuhkan vakum") },
    {
      type: "paragraph",
      text: t(
        "The mean free path λ is the average distance a molecule travels before hitting another one. In air at room temperature, λ is roughly 6.6 mm at 1 Pa and grows in inverse proportion to pressure: about 66 nm at atmospheric pressure, about 5 cm at 0.13 Pa (1 mTorr). When λ is longer than the chamber, atoms leaving a sputter target or ions crossing a plasma sheath travel straight to the wafer without being scattered.",
        "Jalan bebas rata-rata λ adalah jarak rata-rata yang ditempuh molekul sebelum menumbuk molekul lain. Di udara pada suhu ruang, λ kira-kira 6,6 mm pada 1 Pa dan bertambah berbanding terbalik dengan tekanan: sekitar 66 nm pada tekanan atmosfer, sekitar 5 cm pada 0,13 Pa (1 mTorr). Ketika λ lebih panjang dari ukuran chamber, atom yang terlepas dari target sputter atau ion yang melintasi sheath plasma bergerak lurus ke wafer tanpa terhambur.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "Vacuum also removes oxygen and water vapour that would react with fresh films, lets a plasma be ignited and sustained at controlled conditions, and allows exactly measured amounts of process gas to be added.",
        "Vakum juga menghilangkan oksigen dan uap air yang akan bereaksi dengan lapisan film yang baru terbentuk, memungkinkan plasma dinyalakan dan dipertahankan pada kondisi terkendali, dan memungkinkan gas proses ditambahkan dalam jumlah yang terukur tepat.",
      ),
    },
  ],

  terminology: [
    { term: t("Pressure (p)", "Tekanan (p)"), definition: t("Force per unit area; unit pascal (Pa = N/m²).", "Gaya per satuan luas; satuan pascal (Pa = N/m²).") },
    { term: t("Standard atmosphere (atm)", "Atmosfer standar (atm)"), definition: t("Defined as 101 325 Pa.", "Didefinisikan sebagai 101 325 Pa.") },
    { term: t("Vacuum", "Vakum"), definition: t("A space with gas pressure below atmospheric.", "Ruang dengan tekanan gas di bawah atmosfer.") },
    { term: t("Number density (n)", "Kerapatan jumlah (n)"), definition: t("Molecules per cubic metre.", "Jumlah molekul per meter kubik.") },
    { term: t("Boltzmann constant (k)", "Konstanta Boltzmann (k)"), definition: t("1.381 × 10⁻²³ J/K; links molecular energy and temperature.", "1,381 × 10⁻²³ J/K; menghubungkan energi molekul dan suhu.") },
    { term: t("Mean free path (λ)", "Jalan bebas rata-rata (λ)"), definition: t("Average distance a molecule travels between collisions.", "Jarak rata-rata yang ditempuh molekul di antara tumbukan.") },
    { term: t("Absolute pressure", "Tekanan absolut"), definition: t("Pressure measured from perfect vacuum (zero).", "Tekanan yang diukur dari vakum sempurna (nol).") },
    { term: t("Gauge pressure", "Tekanan gauge"), definition: t("Pressure measured relative to the surrounding atmosphere.", "Tekanan yang diukur relatif terhadap atmosfer sekitar.") },
  ],

  equations: [
    {
      expression: "p = F / A",
      meaning: t("Pressure is force per unit area.", "Tekanan adalah gaya per satuan luas."),
      variables: [
        { symbol: "p", name: t("Pressure", "Tekanan"), unit: "Pa" },
        { symbol: "F", name: t("Force", "Gaya"), unit: "N" },
        { symbol: "A", name: t("Area", "Luas"), unit: "m²" },
      ],
    },
    {
      expression: "p = n × k × T",
      meaning: t("Ideal-gas pressure from number density and temperature.", "Tekanan gas ideal dari kerapatan jumlah dan suhu."),
      variables: [
        { symbol: "n", name: t("Number density", "Kerapatan jumlah"), unit: "m⁻³" },
        { symbol: "k", name: t("Boltzmann constant", "Konstanta Boltzmann"), unit: "J/K" },
        { symbol: "T", name: t("Absolute temperature", "Suhu mutlak"), unit: "K" },
      ],
    },
    {
      expression: "λ ≈ 6.6 × 10⁻³ / p   (air, ~20 °C; λ in m, p in Pa)",
      meaning: t("Rule of thumb for the mean free path in air.", "Aturan praktis untuk jalan bebas rata-rata di udara."),
      variables: [
        { symbol: "λ", name: t("Mean free path", "Jalan bebas rata-rata"), unit: "m" },
        { symbol: "p", name: t("Pressure", "Tekanan"), unit: "Pa" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Force on a chamber door", "Gaya pada pintu chamber"),
      problem: t(
        "A chamber door measures 0.4 m × 0.5 m. The chamber is pumped to near vacuum. What force does the atmosphere exert on the door?",
        "Pintu chamber berukuran 0,4 m × 0,5 m. Chamber dipompa hingga mendekati vakum. Berapa gaya yang diberikan atmosfer pada pintu itu?",
      ),
      steps: [
        t("A = 0.4 × 0.5 = 0.20 m²", "A = 0,4 × 0,5 = 0,20 m²"),
        t("F = p × A = 101 325 Pa × 0.20 m²", "F = p × A = 101 325 Pa × 0,20 m²"),
      ],
      answer: t("≈ 20 300 N, about the weight of a 2-tonne car.", "≈ 20 300 N, kira-kira seberat mobil 2 ton."),
    },
    {
      title: t("Molecules left at 1 Pa", "Molekul yang tersisa pada 1 Pa"),
      problem: t("How many molecules per cubic metre remain at 1 Pa and 293 K?", "Berapa molekul per meter kubik yang tersisa pada 1 Pa dan 293 K?"),
      steps: [
        t("n = p / (k T)", "n = p / (k T)"),
        t("n = 1 / (1.381 × 10⁻²³ × 293)", "n = 1 / (1,381 × 10⁻²³ × 293)"),
      ],
      answer: t("≈ 2.5 × 10²⁰ molecules/m³", "≈ 2,5 × 10²⁰ molekul/m³"),
    },
    {
      title: t("Mean free path in a process chamber", "Jalan bebas rata-rata di chamber proses"),
      problem: t("Estimate λ in air at 0.5 Pa.", "Perkirakan λ di udara pada 0,5 Pa."),
      steps: [t("λ ≈ 6.6 × 10⁻³ / 0.5", "λ ≈ 6,6 × 10⁻³ / 0,5")],
      answer: t("≈ 0.013 m = 13 mm", "≈ 0,013 m = 13 mm"),
    },
  ],

  applications: [
    t(
      "Physical vapour deposition (sputtering) needs a mean free path long enough for target atoms to reach the wafer without excessive scattering.",
      "Physical vapour deposition (sputtering) membutuhkan jalan bebas rata-rata yang cukup panjang agar atom target mencapai wafer tanpa terlalu banyak terhambur.",
    ),
    t(
      "Plasma etch chambers run at controlled low pressures where a stable plasma forms; the pressure setpoint is a key recipe parameter.",
      "Chamber etsa plasma beroperasi pada tekanan rendah terkendali tempat plasma stabil terbentuk; setpoint tekanan adalah parameter recipe yang penting.",
    ),
    t(
      "Load locks pump wafers down from atmosphere so the process chamber itself never has to be vented for each wafer.",
      "Load lock memompa wafer dari tekanan atmosfer sehingga chamber proses itu sendiri tidak perlu dibuka ke atmosfer untuk setiap wafer.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Thinking vacuum \"sucks\" things.", "Mengira vakum \"menyedot\" benda."),
      correction: t("Vacuum does not pull; the higher pressure outside pushes.", "Vakum tidak menarik; tekanan yang lebih tinggi di luar yang mendorong."),
    },
    {
      mistake: t("Believing a chamber at low pressure is empty.", "Menganggap chamber bertekanan rendah itu kosong."),
      correction: t("Even at 10⁻⁴ Pa there are about 10¹⁶ molecules per m³.", "Bahkan pada 10⁻⁴ Pa masih ada sekitar 10¹⁶ molekul per m³."),
    },
    {
      mistake: t("Mixing gauge and absolute pressure.", "Mencampuradukkan tekanan gauge dan tekanan absolut."),
      correction: t("Vacuum readings are absolute; compressed-air readings are usually gauge.", "Pembacaan vakum adalah absolut; pembacaan udara bertekanan biasanya gauge."),
    },
  ],

  exercises: [
    {
      prompt: t("What force does the atmosphere put on a 0.1 m diameter viewport at vacuum?", "Berapa gaya atmosfer pada viewport berdiameter 0,1 m saat vakum?"),
      hint: t("A = π × d² / 4", "A = π × d² / 4"),
      solution: t("A = 7.85 × 10⁻³ m²; F = 101 325 × 7.85 × 10⁻³ ≈ 796 N.", "A = 7,85 × 10⁻³ m²; F = 101 325 × 7,85 × 10⁻³ ≈ 796 N."),
    },
    {
      prompt: t("By what factor does the mean free path change when pressure drops from 10 Pa to 0.1 Pa?", "Berapa kali jalan bebas rata-rata berubah saat tekanan turun dari 10 Pa ke 0,1 Pa?"),
      solution: t("λ ∝ 1/p, so it becomes 100 times longer (0.66 mm → 66 mm).", "λ ∝ 1/p, jadi menjadi 100 kali lebih panjang (0,66 mm → 66 mm)."),
    },
  ],

  knowledgeCheck: [
    {
      question: t("Gas pressure is caused by…", "Tekanan gas disebabkan oleh…"),
      options: [t("the weight of the container", "berat wadah"), t("molecules hitting the walls", "molekul yang menumbuk dinding"), t("electric charge", "muatan listrik"), t("vacuum pulling inward", "vakum yang menarik ke dalam")],
      correctIndex: 1,
      explanation: t("Countless molecular impacts per second produce a steady force per area.", "Tumbukan molekul yang tak terhitung setiap detik menghasilkan gaya per luas yang stabil."),
    },
    {
      question: t("Standard atmospheric pressure is about…", "Tekanan atmosfer standar kira-kira…"),
      options: [t("1 Pa", "1 Pa"), t("1013 Pa", "1013 Pa"), t("101 325 Pa", "101 325 Pa"), t("10⁻³ Pa", "10⁻³ Pa")],
      correctIndex: 2,
      explanation: t("1 atm is defined as 101 325 Pa (1013.25 mbar).", "1 atm didefinisikan sebagai 101 325 Pa (1013,25 mbar)."),
    },
    {
      question: t("If pressure halves, the mean free path…", "Jika tekanan menjadi setengah, jalan bebas rata-rata…"),
      options: [t("halves", "menjadi setengah"), t("doubles", "menjadi dua kali"), t("stays the same", "tetap sama"), t("becomes zero", "menjadi nol")],
      correctIndex: 1,
      explanation: t("λ is inversely proportional to pressure.", "λ berbanding terbalik dengan tekanan."),
    },
  ],

  summary: [
    t("Pressure p = F / A comes from molecules striking surfaces.", "Tekanan p = F / A berasal dari molekul yang menumbuk permukaan."),
    t("1 atm = 101 325 Pa; it presses about 10 tonnes-force on each square metre.", "1 atm = 101 325 Pa; menekan sekitar 10 ton-gaya pada setiap meter persegi."),
    t("Vacuum is reduced pressure, never empty: p = n k T.", "Vakum adalah tekanan yang dikurangi, tidak pernah kosong: p = n k T."),
    t("Mean free path grows as pressure falls (≈ 6.6 mm at 1 Pa in air).", "Jalan bebas rata-rata bertambah saat tekanan turun (≈ 6,6 mm pada 1 Pa di udara)."),
    t("Processes need vacuum for straight-line transport, plasma control and clean chemistry.", "Proses membutuhkan vakum untuk transport lurus, kontrol plasma, dan kimia yang bersih."),
  ],

  references: [
    { title: "University Physics Volume 1, 14.1 Fluids, Density, and Pressure", publisher: "OpenStax", url: "https://openstax.org/books/university-physics-volume-1/pages/14-1-fluids-density-and-pressure", verifiedOn: VERIFIED },
    { title: "University Physics Volume 2, 2.2 Pressure, Temperature, and RMS Speed", publisher: "OpenStax", url: "https://openstax.org/books/university-physics-volume-2/pages/2-2-pressure-temperature-and-rms-speed", verifiedOn: VERIFIED },
    { title: "Vacuum Technology", publisher: "Kurt J. Lesker Company", url: "https://www.lesker.com/newweb/techinfo.cfm?section=vacuum-technology", verifiedOn: VERIFIED },
  ],
};
