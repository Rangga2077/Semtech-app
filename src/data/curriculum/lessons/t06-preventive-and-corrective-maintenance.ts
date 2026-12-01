import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const preventiveAndCorrectiveMaintenance: Lesson = {
  slug: "preventive-and-corrective-maintenance",
  title: t("Preventive and Corrective Maintenance", "Perawatan Preventif dan Korektif"),
  difficulty: "beginner",
  estimatedMinutes: 35,
  topics: ["Preventive maintenance", "Corrective maintenance"],

  introduction: [
    t(
      "A fab tool that is down produces nothing, and every hour of downtime is expensive. Maintenance is how equipment engineers keep tools available: planned work done before things break, and fast, careful repair when they do.",
      "Peralatan fab yang mati tidak menghasilkan apa pun, dan setiap jam downtime itu mahal. Perawatan adalah cara equipment engineer menjaga peralatan tetap tersedia: pekerjaan terencana sebelum terjadi kerusakan, dan perbaikan yang cepat serta cermat ketika kerusakan terjadi.",
    ),
  ],

  objectives: [
    t("Define preventive, corrective and condition-based maintenance.", "Mendefinisikan perawatan preventif, korektif, dan berbasis kondisi."),
    t("Describe the stages of a typical preventive maintenance (PM) job.", "Menjelaskan tahapan pekerjaan perawatan preventif (PM) yang umum."),
    t("Explain the bathtub curve and what it means for maintenance planning.", "Menjelaskan kurva bathtub dan artinya bagi perencanaan perawatan."),
    t("Calculate tool availability.", "Menghitung ketersediaan (availability) peralatan."),
  ],

  explanation: [
    { type: "heading", text: t("Three approaches", "Tiga pendekatan") },
    {
      type: "paragraph",
      text: t(
        "Preventive maintenance (PM) is planned in advance and done on a schedule, either by time (every month) or by usage (every 2000 wafers, every 500 RF hours). Corrective maintenance happens after a failure: it restores a broken function and is unplanned by nature. Condition-based (predictive) maintenance watches the equipment's condition, such as vibration, current or particle counts, and acts when the data says wear is approaching a limit.",
        "Perawatan preventif (PM) direncanakan sebelumnya dan dilakukan sesuai jadwal, baik berdasarkan waktu (setiap bulan) maupun pemakaian (setiap 2000 wafer, setiap 500 jam RF). Perawatan korektif terjadi setelah kerusakan: memulihkan fungsi yang rusak dan pada dasarnya tidak terencana. Perawatan berbasis kondisi (prediktif) memantau kondisi peralatan, seperti getaran, arus, atau jumlah partikel, dan bertindak ketika data menunjukkan keausan mendekati batas.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "Unplanned downtime is the most costly, because it interrupts production without warning, may scrap wafers in process, and often needs parts that are not on hand. Good PM converts unplanned stops into shorter planned ones.",
        "Downtime tidak terencana adalah yang paling mahal, karena menghentikan produksi tanpa peringatan, dapat membuat wafer yang sedang diproses menjadi scrap, dan sering membutuhkan suku cadang yang tidak tersedia. PM yang baik mengubah henti tak terencana menjadi henti terencana yang lebih singkat.",
      ),
    },
    { type: "heading", text: t("Anatomy of a PM", "Anatomi sebuah PM") },
    {
      type: "flow",
      steps: [
        t("Plan: procedure, parts, tools", "Rencana: prosedur, suku cadang, alat"),
        t("Take tool down; make safe (LOTO)", "Matikan peralatan; buat aman (LOTO)"),
        t("Clean, inspect, replace parts", "Bersihkan, periksa, ganti suku cadang"),
        t("Reassemble; leak check", "Rakit kembali; uji kebocoran"),
        t("Qualification tests", "Uji kualifikasi"),
        t("Document; release to production", "Dokumentasikan; serahkan ke produksi"),
      ],
      caption: t("Typical stages of a preventive maintenance job.", "Tahapan umum pekerjaan perawatan preventif."),
    },
    {
      type: "paragraph",
      text: t(
        "A process-chamber PM might include a wet clean of chamber parts, replacement of O-rings and consumable parts, and calibration checks. Afterwards the tool must prove it is fit for production: leak rate, base pressure, particle counts on test wafers and a process qualification. Only then is it released. Careless reassembly is a well-known source of new failures.",
        "PM chamber proses dapat mencakup pembersihan basah (wet clean) komponen chamber, penggantian O-ring dan komponen habis pakai, serta pemeriksaan kalibrasi. Setelah itu peralatan harus membuktikan bahwa ia layak untuk produksi: laju kebocoran, tekanan dasar, jumlah partikel pada wafer uji, dan kualifikasi proses. Baru kemudian peralatan diserahkan. Perakitan kembali yang ceroboh adalah sumber kerusakan baru yang sudah dikenal.",
      ),
    },
    {
      type: "callout",
      tone: "safety",
      text: t(
        "Before any hands-on maintenance, hazardous energy (electrical, pneumatic, gas, thermal, mechanical) must be isolated and locked out by authorised people following lock-out/tag-out (LOTO). This course explains the concept; it does not authorise anyone to perform it.",
        "Sebelum perawatan langsung apa pun, energi berbahaya (listrik, pneumatik, gas, termal, mekanis) harus diisolasi dan dikunci oleh orang berwenang sesuai prosedur lock-out/tag-out (LOTO). Kursus ini menjelaskan konsepnya; tidak memberi wewenang kepada siapa pun untuk melakukannya.",
      ),
    },
    { type: "heading", text: t("The bathtub curve", "Kurva bathtub") },
    {
      type: "paragraph",
      text: t(
        "Plotting failure rate against age for many parts often gives a bathtub shape. Early on, failures are high (infant mortality: defects, installation errors). Then comes a long useful life with a low, roughly constant rate of random failures. Finally wear-out raises the rate again. PM aims to replace parts before wear-out, but every intervention also restarts the early-failure phase, so PM that is too frequent can cause failures rather than prevent them.",
        "Memplot laju kerusakan terhadap umur untuk banyak komponen sering menghasilkan bentuk bak mandi (bathtub). Di awal, kerusakan tinggi (infant mortality: cacat, kesalahan pemasangan). Kemudian datang masa pakai yang panjang dengan laju kerusakan acak yang rendah dan kira-kira konstan. Akhirnya keausan (wear-out) kembali menaikkan laju kerusakan. PM bertujuan mengganti komponen sebelum wear-out, tetapi setiap intervensi juga memulai ulang fase kerusakan awal, sehingga PM yang terlalu sering justru dapat menyebabkan kerusakan, bukan mencegahnya.",
      ),
    },
    {
      type: "diagram",
      diagram: "bathtub-curve",
      caption: t(
        "Failure rate over time: infant mortality, useful life, wear-out.",
        "Laju kerusakan terhadap waktu: infant mortality, masa pakai, wear-out.",
      ),
    },
  ],

  terminology: [
    { term: t("Preventive maintenance (PM)", "Perawatan preventif (PM)"), definition: t("Scheduled maintenance by time or usage.", "Perawatan terjadwal berdasarkan waktu atau pemakaian.") },
    { term: t("Corrective maintenance", "Perawatan korektif"), definition: t("Repair after a failure.", "Perbaikan setelah terjadi kerusakan.") },
    { term: t("Condition-based maintenance", "Perawatan berbasis kondisi"), definition: t("Maintenance triggered by measured condition.", "Perawatan yang dipicu oleh kondisi terukur.") },
    { term: t("Downtime", "Downtime"), definition: t("Time the tool cannot run production.", "Waktu peralatan tidak dapat menjalankan produksi.") },
    { term: t("Availability", "Ketersediaan (availability)"), definition: t("Fraction of time a tool is able to run.", "Fraksi waktu peralatan mampu beroperasi.") },
    { term: t("Qualification", "Kualifikasi"), definition: t("Tests proving a tool is fit for production after work.", "Uji yang membuktikan peralatan layak produksi setelah dikerjakan.") },
    { term: t("Lock-out/tag-out (LOTO)", "Lock-out/tag-out (LOTO)"), definition: t("Procedure to isolate and lock hazardous energy.", "Prosedur untuk mengisolasi dan mengunci energi berbahaya.") },
    { term: t("Bathtub curve", "Kurva bathtub"), definition: t("Failure rate vs. age: early, random, wear-out.", "Laju kerusakan terhadap umur: awal, acak, wear-out.") },
  ],

  equations: [
    {
      expression: "Availability = uptime / (uptime + downtime)",
      meaning: t("Share of scheduled time the tool is able to run.", "Porsi waktu terjadwal saat peralatan mampu beroperasi."),
      variables: [
        { symbol: "uptime", name: t("Time able to run", "Waktu mampu beroperasi"), unit: "h" },
        { symbol: "downtime", name: t("Planned + unplanned down time", "Waktu henti terencana + tak terencana"), unit: "h" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Weekly availability", "Ketersediaan mingguan"),
      problem: t(
        "In a 168-hour week a tool has a 6-hour PM and 4 hours of unplanned repair. What is its availability?",
        "Dalam seminggu 168 jam, sebuah peralatan menjalani PM 6 jam dan perbaikan tak terencana 4 jam. Berapa ketersediaannya?",
      ),
      steps: [t("Downtime = 6 + 4 = 10 h; uptime = 158 h", "Downtime = 6 + 4 = 10 jam; uptime = 158 jam"), t("158 / 168", "158 / 168")],
      answer: t("≈ 94 %", "≈ 94 %"),
    },
    {
      title: t("Usage-based PM", "PM berbasis pemakaian"),
      problem: t(
        "A chamber needs a wet clean every 3000 wafers and processes 450 wafers per day. How often is the PM due?",
        "Sebuah chamber perlu wet clean setiap 3000 wafer dan memproses 450 wafer per hari. Seberapa sering PM jatuh tempo?",
      ),
      steps: [t("3000 / 450 ≈ 6.7 days", "3000 / 450 ≈ 6,7 hari")],
      answer: t("About once a week", "Sekitar seminggu sekali"),
    },
  ],

  applications: [
    t(
      "Fabs schedule PMs around production plans so that not all tools of one type are down at once.",
      "Fab menjadwalkan PM menyesuaikan rencana produksi agar tidak semua peralatan sejenis mati bersamaan.",
    ),
    t(
      "Usage counters (wafer counts, RF hours) in the tool software trigger PM-due warnings.",
      "Penghitung pemakaian (jumlah wafer, jam RF) dalam perangkat lunak peralatan memicu peringatan PM jatuh tempo.",
    ),
    t(
      "Post-PM particle and leak tests catch reassembly mistakes before production wafers are at risk.",
      "Uji partikel dan kebocoran setelah PM menangkap kesalahan perakitan sebelum wafer produksi terancam.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Believing more frequent PM is always better.", "Mengira PM yang lebih sering selalu lebih baik."),
      correction: t("Each intervention risks new early failures and costs uptime; optimise the interval.", "Setiap intervensi berisiko menimbulkan kerusakan awal baru dan mengurangi uptime; optimalkan intervalnya."),
    },
    {
      mistake: t("Releasing a tool without qualification after maintenance.", "Menyerahkan peralatan tanpa kualifikasi setelah perawatan."),
      correction: t("Always run the specified qualification tests first.", "Selalu jalankan uji kualifikasi yang ditetapkan terlebih dahulu."),
    },
    {
      mistake: t("Skipping documentation after the job.", "Melewatkan dokumentasi setelah pekerjaan."),
      correction: t("Records of what was replaced and found are the data future troubleshooting relies on.", "Catatan tentang apa yang diganti dan ditemukan adalah data yang diandalkan troubleshooting di masa depan."),
    },
  ],

  exercises: [
    {
      prompt: t("A tool was down 2 h planned and 7 h unplanned in a 720-hour month. Calculate availability.", "Sebuah peralatan mati 2 jam terencana dan 7 jam tak terencana dalam sebulan 720 jam. Hitung ketersediaannya."),
      solution: t("(720 − 9) / 720 = 98.75 %.", "(720 − 9) / 720 = 98,75 %."),
    },
    {
      prompt: t("Classify: replacing a pump after it seized; replacing O-rings every 3 months; replacing a bearing because vibration crossed a limit.", "Klasifikasikan: mengganti pompa setelah macet; mengganti O-ring setiap 3 bulan; mengganti bearing karena getaran melewati batas."),
      solution: t("Corrective; preventive (time-based); condition-based.", "Korektif; preventif (berbasis waktu); berbasis kondisi."),
    },
  ],

  knowledgeCheck: [
    {
      question: t("Which type of maintenance is triggered by measured vibration rising?", "Jenis perawatan mana yang dipicu oleh getaran terukur yang meningkat?"),
      options: [t("Corrective", "Korektif"), t("Condition-based", "Berbasis kondisi"), t("Time-based PM", "PM berbasis waktu"), t("None", "Tidak ada")],
      correctIndex: 1,
      explanation: t("It acts on measured condition rather than a fixed schedule.", "Bertindak berdasarkan kondisi terukur, bukan jadwal tetap."),
    },
    {
      question: t("In the bathtub curve, the flat middle region represents…", "Pada kurva bathtub, daerah datar di tengah mewakili…"),
      options: [t("wear-out", "wear-out"), t("random failures at a low, roughly constant rate", "kerusakan acak dengan laju rendah dan kira-kira konstan"), t("installation errors", "kesalahan pemasangan"), t("no failures at all", "tidak ada kerusakan sama sekali")],
      correctIndex: 1,
      explanation: t("The useful-life period has a low, roughly constant failure rate.", "Masa pakai memiliki laju kerusakan yang rendah dan kira-kira konstan."),
    },
    {
      question: t("What must happen before a tool returns to production after PM?", "Apa yang harus terjadi sebelum peralatan kembali ke produksi setelah PM?"),
      options: [t("Nothing", "Tidak ada"), t("Qualification tests pass", "Uji kualifikasi lolos"), t("The PM counter is reset only", "Hanya penghitung PM yang direset"), t("A new recipe is written", "Recipe baru ditulis")],
      correctIndex: 1,
      explanation: t("Qualification proves the tool is fit for production.", "Kualifikasi membuktikan peralatan layak untuk produksi."),
    },
  ],

  summary: [
    t("PM is scheduled; corrective follows failure; condition-based acts on data.", "PM terjadwal; korektif mengikuti kerusakan; berbasis kondisi bertindak berdasarkan data."),
    t("A PM: plan, make safe, work, reassemble, qualify, document.", "Sebuah PM: rencana, buat aman, kerjakan, rakit kembali, kualifikasi, dokumentasikan."),
    t("Bathtub curve: early failures, random useful life, wear-out.", "Kurva bathtub: kerusakan awal, masa pakai acak, wear-out."),
    t("Availability = uptime / (uptime + downtime).", "Ketersediaan = uptime / (uptime + downtime)."),
  ],

  references: [
    { title: "8.1.2.4 \"Bathtub\" curve (NIST/SEMATECH e-Handbook of Statistical Methods)", publisher: "NIST", url: "https://www.itl.nist.gov/div898/handbook/apr/section1/apr124.htm", verifiedOn: VERIFIED },
    { title: "Control of Hazardous Energy (Lockout/Tagout)", publisher: "OSHA", url: "https://www.osha.gov/control-hazardous-energy", verifiedOn: VERIFIED },
  ],
};
