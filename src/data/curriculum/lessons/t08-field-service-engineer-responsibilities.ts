import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const fieldServiceEngineerResponsibilities: Lesson = {
  slug: "field-service-engineer-responsibilities",
  title: t("A Field Service Engineer's Job", "Pekerjaan Seorang Field Service Engineer"),
  difficulty: "beginner",
  estimatedMinutes: 35,
  topics: ["Field Service Engineer responsibilities", "Technical documentation"],

  introduction: [
    t(
      "Field service engineers keep the customer's tools running. The job mixes hands-on technical work, structured problem solving, careful safety practice, clear communication and good paperwork. This lesson walks through what that looks like day to day.",
      "Field service engineer menjaga peralatan pelanggan tetap beroperasi. Pekerjaan ini memadukan kerja teknis langsung, pemecahan masalah yang terstruktur, praktik keselamatan yang cermat, komunikasi yang jelas, dan dokumentasi yang baik. Pelajaran ini membahas seperti apa pekerjaan itu sehari-hari.",
    ),
  ],

  objectives: [
    t("List the main responsibilities of an FSE.", "Menyebutkan tanggung jawab utama seorang FSE."),
    t("Describe the steps of a typical service call.", "Menjelaskan langkah-langkah panggilan servis yang umum."),
    t("Explain the safety practices FSEs follow.", "Menjelaskan praktik keselamatan yang diikuti FSE."),
    t("Write a clear service report and escalation message.", "Menulis laporan servis dan pesan eskalasi yang jelas."),
  ],

  explanation: [
    { type: "heading", text: t("Responsibilities", "Tanggung jawab") },
    {
      type: "paragraph",
      text: t(
        "Installation and start-up: receiving a new tool, connecting it to facilities (power, gases, exhaust, cooling water), bringing it up and proving it meets specifications. Preventive maintenance on schedule. Corrective maintenance: diagnosing and repairing failures, often under time pressure because the customer's production is waiting. Upgrades and modifications. Ordering and managing spare parts. Documenting everything, and keeping the customer informed.",
        "Pemasangan dan start-up: menerima peralatan baru, menghubungkannya ke fasilitas (listrik, gas, exhaust, air pendingin), menyalakannya, dan membuktikan bahwa peralatan memenuhi spesifikasi. Perawatan preventif sesuai jadwal. Perawatan korektif: mendiagnosis dan memperbaiki kerusakan, sering di bawah tekanan waktu karena produksi pelanggan menunggu. Upgrade dan modifikasi. Memesan dan mengelola suku cadang. Mendokumentasikan semuanya, dan menjaga agar pelanggan selalu mendapat informasi.",
      ),
    },
    { type: "heading", text: t("Anatomy of a service call", "Anatomi panggilan servis") },
    {
      type: "flow",
      steps: [
        t("Receive call; gather symptoms and alarm history", "Terima panggilan; kumpulkan gejala dan riwayat alarm"),
        t("Agree a plan with the customer", "Sepakati rencana dengan pelanggan"),
        t("Make the tool safe (LOTO, permits)", "Buat peralatan aman (LOTO, izin kerja)"),
        t("Diagnose systematically", "Diagnosis secara sistematis"),
        t("Repair; escalate if needed", "Perbaiki; eskalasi jika perlu"),
        t("Test and requalify", "Uji dan kualifikasi ulang"),
        t("Report and hand back", "Laporkan dan serahkan kembali"),
      ],
      caption: t("A typical corrective service call.", "Panggilan servis korektif yang umum."),
    },
    {
      type: "paragraph",
      text: t(
        "Good diagnosis starts by listening and reading the data before touching anything: what changed, when, which alarms came first, what has already been tried. Then test hypotheses from the most likely and cheapest to check. Swapping parts at random wastes money and hides the real cause.",
        "Diagnosis yang baik dimulai dengan mendengarkan dan membaca data sebelum menyentuh apa pun: apa yang berubah, kapan, alarm mana yang muncul pertama, apa yang sudah dicoba. Kemudian uji hipotesis dari yang paling mungkin dan paling murah untuk diperiksa. Mengganti komponen secara acak membuang uang dan menyembunyikan penyebab sebenarnya.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "Escalation is a skill, not a failure. When a problem exceeds your knowledge or the agreed time, escalate early to support engineering with a complete, factual summary: tool and module, symptom, data, what you checked and the results, what you suspect, and what you need.",
        "Eskalasi adalah keterampilan, bukan kegagalan. Ketika masalah melampaui pengetahuan Anda atau waktu yang disepakati, lakukan eskalasi lebih awal ke support engineering dengan ringkasan yang lengkap dan faktual: peralatan dan modul, gejala, data, apa yang sudah diperiksa dan hasilnya, apa yang Anda curigai, dan apa yang Anda butuhkan.",
      ),
    },
    {
      type: "callout",
      tone: "safety",
      text: t(
        "Fab tools combine hazardous energy (high voltage, RF, mechanical motion, compressed gases) with hazardous chemicals and process residues. FSEs work only after formal training and qualification, follow the customer site's permits and lock-out/tag-out rules, wear the required protective equipment, and stop work when anything is unclear.",
        "Peralatan fab menggabungkan energi berbahaya (tegangan tinggi, RF, gerak mekanis, gas bertekanan) dengan bahan kimia dan residu proses yang berbahaya. FSE hanya bekerja setelah pelatihan dan kualifikasi formal, mengikuti izin kerja dan aturan lock-out/tag-out di lokasi pelanggan, memakai alat pelindung diri yang diwajibkan, dan menghentikan pekerjaan ketika ada hal yang tidak jelas.",
      ),
    },
    { type: "heading", text: t("Documentation and communication", "Dokumentasi dan komunikasi") },
    {
      type: "paragraph",
      text: t(
        "Every visit ends in a service report. It is a legal and technical record, the basis for the next engineer's work, and often what the customer's manager reads. A good report is factual, specific and structured: symptom, actions, findings, root cause (or \"not yet determined\"), parts used, current status and next steps. Write it so someone who was not there can continue the work.",
        "Setiap kunjungan diakhiri dengan laporan servis. Laporan ini adalah catatan hukum dan teknis, dasar pekerjaan engineer berikutnya, dan sering kali yang dibaca manajer pelanggan. Laporan yang baik bersifat faktual, spesifik, dan terstruktur: gejala, tindakan, temuan, akar penyebab (atau \"belum ditentukan\"), suku cadang yang digunakan, status saat ini, dan langkah selanjutnya. Tulislah sedemikian rupa sehingga orang yang tidak hadir dapat melanjutkan pekerjaan.",
      ),
    },
    {
      type: "code",
      language: "text",
      code: "Tool / module : ETCH-03 / PM2\nSymptom       : Chamber pressure unstable (±15 %) during step 3 since 08:40.\nActions       : Checked throttle-valve response; leak-checked lid and view port.\nFindings      : Throttle valve slow to respond; leak rate within spec.\nRoot cause    : Not yet confirmed. Suspect throttle-valve actuator.\nParts used    : None.\nStatus        : Tool DOWN. Actuator ordered (ETA tomorrow 10:00).\nNext steps    : Replace actuator, run pressure-control test and process qual.",
      caption: t("A structured service report (educational example).", "Laporan servis terstruktur (contoh edukatif)."),
    },
  ],

  terminology: [
    { term: t("Installation / start-up", "Instalasi / start-up"), definition: t("Bringing a new tool into service at a fab.", "Mulai mengoperasikan peralatan baru di fab.") },
    { term: t("Facilities", "Fasilitas"), definition: t("Utilities a tool needs: power, gases, exhaust, cooling water.", "Utilitas yang dibutuhkan peralatan: listrik, gas, exhaust, air pendingin.") },
    { term: t("Service report", "Laporan servis"), definition: t("Written record of a service visit.", "Catatan tertulis dari kunjungan servis.") },
    { term: t("Escalation", "Eskalasi"), definition: t("Bringing in specialised support for a problem.", "Melibatkan dukungan khusus untuk suatu masalah.") },
    { term: t("Work permit", "Izin kerja"), definition: t("Site authorisation required before hazardous work.", "Otorisasi lokasi yang diwajibkan sebelum pekerjaan berbahaya.") },
    { term: t("PPE", "APD (PPE)"), definition: t("Personal protective equipment.", "Alat pelindung diri.") },
    { term: t("On-call", "On-call"), definition: t("Being available to respond outside normal hours.", "Siap merespons di luar jam kerja normal.") },
    { term: t("Requalification", "Kualifikasi ulang"), definition: t("Tests proving the tool is fit for production after work.", "Uji yang membuktikan peralatan layak produksi setelah dikerjakan.") },
  ],

  equations: [],

  workedExamples: [
    {
      title: t("Improving a vague report", "Memperbaiki laporan yang samar"),
      problem: t("Rewrite: \"Fixed pressure problem, tool OK.\"", "Tulis ulang: \"Masalah tekanan diperbaiki, peralatan OK.\""),
      steps: [
        t("State the symptom with numbers and time.", "Nyatakan gejala dengan angka dan waktu."),
        t("List what was checked and found.", "Cantumkan apa yang diperiksa dan ditemukan."),
        t("Name the part replaced and the test that proved the fix.", "Sebutkan komponen yang diganti dan uji yang membuktikan perbaikannya."),
      ],
      answer: t(
        "\"Pressure unstable ±15 % in step 3 since 08:40. Throttle-valve actuator slow; replaced (P/N …). Pressure-control test and process qual passed 14:20. Tool released to production.\"",
        "\"Tekanan tidak stabil ±15 % pada langkah 3 sejak 08:40. Aktuator throttle valve lambat; diganti (P/N …). Uji kontrol tekanan dan kualifikasi proses lolos pukul 14:20. Peralatan diserahkan ke produksi.\"",
      ),
    },
    {
      title: t("Deciding to escalate", "Memutuskan eskalasi"),
      problem: t(
        "After 3 hours you have ruled out the usual causes of an RF-reflected-power alarm. The customer needs the tool by the end of the shift. What do you do?",
        "Setelah 3 jam Anda telah mengesampingkan penyebab umum alarm RF reflected power. Pelanggan membutuhkan peralatan sebelum akhir shift. Apa yang Anda lakukan?",
      ),
      steps: [
        t("Escalate now, not at the end of the shift.", "Lakukan eskalasi sekarang, bukan di akhir shift."),
        t("Send data: alarm logs, measurements, checks done and results.", "Kirim data: log alarm, pengukuran, pemeriksaan yang dilakukan beserta hasilnya."),
        t("Tell the customer the status and realistic timeline.", "Beri tahu pelanggan status dan perkiraan waktu yang realistis."),
      ],
      answer: t("Early, data-rich escalation plus honest customer communication.", "Eskalasi lebih awal yang kaya data, ditambah komunikasi yang jujur dengan pelanggan."),
    },
  ],

  applications: [
    t(
      "Service reports feed the supplier's databases, where engineers analyse failure trends across many customer tools.",
      "Laporan servis masuk ke database pemasok, tempat engineer menganalisis tren kerusakan di banyak peralatan pelanggan.",
    ),
    t(
      "Clear handover notes between shifts keep a repair moving 24/7 without repeating work.",
      "Catatan serah terima yang jelas antar-shift menjaga perbaikan terus berjalan 24/7 tanpa mengulang pekerjaan.",
    ),
    t(
      "Technical English and local language skills (for example Mandarin in Taiwan) make communication with customers and support teams faster and more accurate.",
      "Keterampilan bahasa Inggris teknik dan bahasa setempat (misalnya Mandarin di Taiwan) membuat komunikasi dengan pelanggan dan tim support lebih cepat dan akurat.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Replacing parts before gathering information.", "Mengganti komponen sebelum mengumpulkan informasi."),
      correction: t("Read alarms and logs and ask what changed first.", "Baca alarm dan log serta tanyakan apa yang berubah terlebih dahulu."),
    },
    {
      mistake: t("Escalating too late to avoid looking inexperienced.", "Melakukan eskalasi terlalu terlambat agar tidak terlihat kurang berpengalaman."),
      correction: t("Early escalation with good data is a sign of professionalism.", "Eskalasi lebih awal dengan data yang baik adalah tanda profesionalisme."),
    },
    {
      mistake: t("Skipping a safety step because the job is \"quick\".", "Melewatkan langkah keselamatan karena pekerjaannya \"cepat\"."),
      correction: t("Safety procedures apply to every job, every time.", "Prosedur keselamatan berlaku untuk setiap pekerjaan, setiap saat."),
    },
  ],

  exercises: [
    {
      prompt: t(
        "Write an escalation message for: wafer-handling robot drops wafers intermittently (2 times in 24 h); grip pads and vacuum level already checked and OK.",
        "Tulis pesan eskalasi untuk: robot penanganan wafer menjatuhkan wafer secara hilang-timbul (2 kali dalam 24 jam); pad pencekam dan level vakum sudah diperiksa dan OK.",
      ),
      solution: t(
        "Include tool and module, symptom with times, wafer positions involved, checks done with values (pad condition, vacuum reading), logs attached, current hypothesis (e.g. teaching position or end-effector sensor), and the support you need with urgency.",
        "Sertakan peralatan dan modul, gejala beserta waktunya, posisi wafer yang terlibat, pemeriksaan yang dilakukan beserta nilainya (kondisi pad, pembacaan vakum), log terlampir, hipotesis saat ini (mis. posisi teaching atau sensor end-effector), dan dukungan yang dibutuhkan beserta tingkat urgensinya.",
      ),
    },
    {
      prompt: t("List five facilities a tool must be connected to during installation.", "Sebutkan lima fasilitas yang harus dihubungkan ke peralatan saat instalasi."),
      solution: t(
        "Electrical power, process gases, compressed air or nitrogen, exhaust, cooling water (and network connection to the factory host).",
        "Listrik, gas proses, udara bertekanan atau nitrogen, exhaust, air pendingin (serta koneksi jaringan ke sistem host pabrik).",
      ),
    },
  ],

  knowledgeCheck: [
    {
      question: t("What should a service report allow?", "Apa yang harus dimungkinkan oleh laporan servis?"),
      options: [
        t("Only the author to understand it", "Hanya penulisnya yang dapat memahaminya"),
        t("Someone who was not there to continue the work", "Orang yang tidak hadir dapat melanjutkan pekerjaan"),
        t("Hiding unresolved issues", "Menyembunyikan masalah yang belum selesai"),
        t("Avoiding numbers", "Menghindari angka"),
      ],
      correctIndex: 1,
      explanation: t("Reports are the record and the handover for the next engineer.", "Laporan adalah catatan dan serah terima bagi engineer berikutnya."),
    },
    {
      question: t("When should you escalate a problem?", "Kapan Anda harus melakukan eskalasi masalah?"),
      options: [
        t("Never; solve everything alone", "Tidak pernah; selesaikan semuanya sendiri"),
        t("Early, when it exceeds your knowledge or the agreed time", "Lebih awal, ketika melampaui pengetahuan Anda atau waktu yang disepakati"),
        t("Only after the customer complains", "Hanya setelah pelanggan mengeluh"),
        t("At the end of the week", "Di akhir minggu"),
      ],
      correctIndex: 1,
      explanation: t("Early escalation shortens downtime.", "Eskalasi lebih awal memperpendek downtime."),
    },
    {
      question: t("Which comes first on a corrective call?", "Apa yang pertama dilakukan pada panggilan korektif?"),
      options: [t("Replace the most expensive part", "Ganti komponen termahal"), t("Gather symptoms and alarm history", "Kumpulkan gejala dan riwayat alarm"), t("Write the final report", "Tulis laporan akhir"), t("Restart the tool repeatedly", "Nyalakan ulang peralatan berulang kali")],
      correctIndex: 1,
      explanation: t("Information first, then a plan, then safe hands-on work.", "Informasi terlebih dahulu, lalu rencana, lalu kerja langsung yang aman."),
    },
  ],

  summary: [
    t("FSEs install, maintain, repair and upgrade tools at customer sites.", "FSE memasang, merawat, memperbaiki, dan meng-upgrade peralatan di lokasi pelanggan."),
    t("Service call: gather, plan, make safe, diagnose, repair/escalate, requalify, report.", "Panggilan servis: kumpulkan, rencanakan, buat aman, diagnosis, perbaiki/eskalasi, kualifikasi ulang, laporkan."),
    t("Escalate early with complete, factual data.", "Lakukan eskalasi lebih awal dengan data yang lengkap dan faktual."),
    t("Safety procedures and permits apply to every job.", "Prosedur keselamatan dan izin kerja berlaku untuk setiap pekerjaan."),
    t("Structured reports let others continue your work.", "Laporan yang terstruktur memungkinkan orang lain melanjutkan pekerjaan Anda."),
  ],

  references: [
    { title: "Control of Hazardous Energy (Lockout/Tagout)", publisher: "OSHA", url: "https://www.osha.gov/control-hazardous-energy", verifiedOn: VERIFIED },
    { title: "Careers at Lam Research", publisher: "Lam Research", url: "https://careers.lamresearch.com/", verifiedOn: VERIFIED },
    { title: "What is Root Cause Analysis (RCA)?", publisher: "ASQ", url: "https://asq.org/quality-resources/root-cause-analysis", verifiedOn: VERIFIED },
  ],
};
