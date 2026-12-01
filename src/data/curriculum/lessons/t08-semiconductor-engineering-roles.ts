import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const semiconductorEngineeringRoles: Lesson = {
  slug: "semiconductor-engineering-roles",
  title: t("Who Does What: Engineering Roles in Semiconductors", "Siapa Mengerjakan Apa: Peran Teknik di Industri Semikonduktor"),
  difficulty: "beginner",
  estimatedMinutes: 30,
  topics: ["Semiconductor engineering roles"],

  introduction: [
    t(
      "\"Semiconductor engineer\" covers many different jobs. Some people own a process recipe, some own the machines, some travel between customer fabs fixing tools. Knowing the map helps you choose a target role, read job descriptions correctly and plan which skills to build.",
      "\"Engineer semikonduktor\" mencakup banyak pekerjaan yang berbeda. Sebagian orang bertanggung jawab atas recipe proses, sebagian atas mesinnya, sebagian lagi berpindah antar-fab pelanggan memperbaiki peralatan. Memahami petanya membantu Anda memilih peran tujuan, membaca deskripsi pekerjaan dengan tepat, dan merencanakan keterampilan yang perlu dibangun.",
    ),
  ],

  objectives: [
    t("Distinguish chipmakers from equipment suppliers.", "Membedakan pembuat chip dari pemasok peralatan."),
    t("Describe the main engineering roles on each side.", "Menjelaskan peran teknik utama di masing-masing pihak."),
    t("Explain how process, equipment and field service engineers work together.", "Menjelaskan bagaimana process engineer, equipment engineer, dan field service engineer bekerja sama."),
    t("Map your Information Management skills to these roles.", "Memetakan keterampilan Manajemen Informasi Anda ke peran-peran ini."),
  ],

  explanation: [
    { type: "heading", text: t("Two kinds of employer", "Dua jenis pemberi kerja") },
    {
      type: "paragraph",
      text: t(
        "Chipmakers run fabs and make chips: foundries that manufacture for other companies, memory makers, and integrated device manufacturers that design and build their own. Equipment suppliers design, build, install and service the tools those fabs use; well-known examples include ASML (lithography), Lam Research and Tokyo Electron (etch and deposition), and KLA (metrology and inspection). Taiwan has a dense cluster of both, with fabs in science parks in Hsinchu, Taichung and Tainan.",
        "Pembuat chip menjalankan fab dan memproduksi chip: foundry yang memproduksi untuk perusahaan lain, produsen memori, dan integrated device manufacturer yang merancang dan membuat produknya sendiri. Pemasok peralatan merancang, membuat, memasang, dan merawat peralatan yang digunakan fab tersebut; contoh terkenal antara lain ASML (litografi), Lam Research dan Tokyo Electron (etsa dan deposisi), serta KLA (metrologi dan inspeksi). Taiwan memiliki kluster padat dari keduanya, dengan fab di taman sains di Hsinchu, Taichung, dan Tainan.",
      ),
    },
    { type: "heading", text: t("Roles inside a fab", "Peran di dalam fab") },
    {
      type: "paragraph",
      text: t(
        "A process engineer owns a process step (for example a specific etch) and its results on the wafer: recipe, film thickness, uniformity, defects. An equipment engineer owns the tools: uptime, PM schedules, troubleshooting, spare parts and improvement projects. A yield engineer analyses why some dies fail and traces problems back to steps or tools. A process integration engineer makes all the steps work together into a working device. Technicians carry out much of the hands-on maintenance under engineers' direction.",
        "Process engineer bertanggung jawab atas satu langkah proses (misalnya etsa tertentu) dan hasilnya pada wafer: recipe, ketebalan film, keseragaman, cacat. Equipment engineer bertanggung jawab atas peralatan: uptime, jadwal PM, troubleshooting, suku cadang, dan proyek perbaikan. Yield engineer menganalisis mengapa sebagian die gagal dan menelusuri masalah kembali ke langkah atau peralatan. Process integration engineer membuat semua langkah bekerja bersama menjadi perangkat yang berfungsi. Teknisi melaksanakan sebagian besar perawatan langsung di bawah arahan engineer.",
      ),
    },
    { type: "heading", text: t("Roles at an equipment supplier", "Peran di pemasok peralatan") },
    {
      type: "paragraph",
      text: t(
        "A field service engineer (FSE) is the supplier's engineer at the customer's fab: installing new tools, performing PMs and repairs, and resolving problems on site. Customer or product support engineers handle escalated, harder problems remotely or on site. Applications or process engineers at the supplier help customers tune recipes on the supplier's tools. Behind them are design, manufacturing, software and reliability engineers who build the tools.",
        "Field service engineer (FSE) adalah engineer pemasok yang bekerja di fab pelanggan: memasang peralatan baru, melakukan PM dan perbaikan, serta menyelesaikan masalah di lokasi. Customer support atau product support engineer menangani masalah eskalasi yang lebih sulit secara jarak jauh atau di lokasi. Applications engineer atau process engineer di pemasok membantu pelanggan menyetel recipe pada peralatan pemasok. Di belakang mereka ada engineer desain, manufaktur, perangkat lunak, dan keandalan yang membuat peralatan.",
      ),
    },
    {
      type: "flow",
      steps: [
        t("Fab process engineer: \"etch rate drifted\"", "Process engineer fab: \"laju etsa bergeser\""),
        t("Fab equipment engineer checks the tool", "Equipment engineer fab memeriksa peralatan"),
        t("Supplier FSE diagnoses and repairs on site", "FSE pemasok mendiagnosis dan memperbaiki di lokasi"),
        t("Supplier support engineer helps if escalated", "Support engineer pemasok membantu jika dieskalasi"),
        t("Tool requalified; process engineer confirms results", "Peralatan dikualifikasi ulang; process engineer mengonfirmasi hasil"),
      ],
      caption: t("How roles hand a problem along (a typical, simplified path).", "Bagaimana peran-peran meneruskan suatu masalah (jalur umum yang disederhanakan)."),
    },
    {
      type: "callout",
      tone: "note",
      text: t(
        "Your background is useful. Equipment teams run on data: alarm statistics, sensor trends, PM records and SQL queries. An engineer who understands both the machine and the data is valuable, and the mechanical and electrical tracks of this academy are how you add the machine side.",
        "Latar belakang Anda berguna. Tim peralatan bekerja dengan data: statistik alarm, tren sensor, catatan PM, dan query SQL. Engineer yang memahami mesin sekaligus datanya sangat bernilai, dan jalur mekanik serta kelistrikan di akademi ini adalah cara Anda menambahkan sisi mesinnya.",
      ),
    },
  ],

  terminology: [
    { term: t("Foundry", "Foundry"), definition: t("A chipmaker that manufactures chips designed by other companies.", "Pembuat chip yang memproduksi chip rancangan perusahaan lain.") },
    { term: t("IDM", "IDM"), definition: t("Integrated device manufacturer: designs and makes its own chips.", "Integrated device manufacturer: merancang dan membuat chip sendiri.") },
    { term: t("Equipment supplier (OEM)", "Pemasok peralatan (OEM)"), definition: t("Company that builds and services fab tools.", "Perusahaan yang membuat dan merawat peralatan fab.") },
    { term: t("Process engineer", "Process engineer"), definition: t("Owns a process step and its wafer results.", "Bertanggung jawab atas satu langkah proses dan hasil wafernya.") },
    { term: t("Equipment engineer", "Equipment engineer"), definition: t("Owns tool uptime, maintenance and troubleshooting in a fab.", "Bertanggung jawab atas uptime, perawatan, dan troubleshooting peralatan di fab.") },
    { term: t("Field service engineer (FSE)", "Field service engineer (FSE)"), definition: t("Supplier engineer who installs and services tools at customer sites.", "Engineer pemasok yang memasang dan merawat peralatan di lokasi pelanggan.") },
    { term: t("Yield", "Yield"), definition: t("Share of dies on a wafer that work.", "Porsi die pada wafer yang berfungsi.") },
    { term: t("Escalation", "Eskalasi"), definition: t("Passing a problem to a more specialised team.", "Meneruskan masalah ke tim yang lebih khusus.") },
  ],

  equations: [],

  workedExamples: [
    {
      title: t("Who owns this problem?", "Siapa pemilik masalah ini?"),
      problem: t(
        "Film thickness on wafers from chamber B is 3 % thin, but the tool shows no alarms. Who leads the investigation, and who else is involved?",
        "Ketebalan film pada wafer dari chamber B 3 % lebih tipis, tetapi peralatan tidak menunjukkan alarm. Siapa yang memimpin investigasi, dan siapa lagi yang terlibat?",
      ),
      steps: [
        t("It is a wafer-result problem: the process engineer leads.", "Ini masalah hasil wafer: process engineer memimpin."),
        t("The equipment engineer checks hardware (heaters, gas flow, pressure control).", "Equipment engineer memeriksa perangkat keras (heater, aliran gas, kontrol tekanan)."),
        t("If a hardware fault is suspected, the supplier's FSE is called.", "Jika diduga ada kerusakan perangkat keras, FSE pemasok dipanggil."),
      ],
      answer: t("Process engineer leads; equipment engineer and FSE support.", "Process engineer memimpin; equipment engineer dan FSE mendukung."),
    },
    {
      title: t("Reading a job title", "Membaca judul pekerjaan"),
      problem: t(
        "A posting says \"Customer Engineer: install, maintain and troubleshoot etch systems at customer sites; shift and on-call work.\" Which role is this?",
        "Sebuah lowongan menyebut \"Customer Engineer: memasang, merawat, dan melakukan troubleshooting sistem etsa di lokasi pelanggan; kerja shift dan on-call.\" Peran apa ini?",
      ),
      steps: [t("Supplier employee, working at customer sites, hands-on tool work.", "Karyawan pemasok, bekerja di lokasi pelanggan, pekerjaan langsung pada peralatan.")],
      answer: t("A field service engineer role under another title.", "Peran field service engineer dengan judul yang berbeda."),
    },
  ],

  applications: [
    t(
      "Job titles vary between companies (customer engineer, service engineer, equipment engineer); read the responsibilities, not just the title.",
      "Judul pekerjaan berbeda antarperusahaan (customer engineer, service engineer, equipment engineer); baca tanggung jawabnya, bukan hanya judulnya.",
    ),
    t(
      "FSE roles are a common entry point into the industry and build hands-on knowledge of many tools and fabs.",
      "Peran FSE adalah pintu masuk yang umum ke industri ini dan membangun pengetahuan langsung tentang banyak peralatan dan fab.",
    ),
    t(
      "Data-heavy roles (yield, equipment data, smart manufacturing) value SQL and Python alongside equipment knowledge.",
      "Peran yang banyak berurusan dengan data (yield, data peralatan, smart manufacturing) menghargai SQL dan Python di samping pengetahuan peralatan.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Assuming all semiconductor jobs require a physics PhD.", "Mengira semua pekerjaan semikonduktor membutuhkan gelar doktor fisika."),
      correction: t("Equipment and service roles hire from many engineering and technical backgrounds.", "Peran peralatan dan servis merekrut dari banyak latar belakang teknik dan teknis."),
    },
    {
      mistake: t("Confusing process engineering with equipment engineering.", "Tertukar antara process engineering dan equipment engineering."),
      correction: t("Process owns wafer results; equipment owns the tool's health.", "Process bertanggung jawab atas hasil wafer; equipment atas kesehatan peralatan."),
    },
    {
      mistake: t("Ignoring shift, on-call and cleanroom realities when choosing a role.", "Mengabaikan kenyataan kerja shift, on-call, dan cleanroom saat memilih peran."),
      correction: t("Ask about schedules and working conditions in interviews.", "Tanyakan jadwal dan kondisi kerja saat wawancara."),
    },
  ],

  exercises: [
    {
      prompt: t("List three skills from your studies that transfer to an equipment engineering team.", "Sebutkan tiga keterampilan dari studi Anda yang dapat diterapkan di tim equipment engineering."),
      solution: t(
        "Examples: SQL and database design (alarm and PM records), Python data analysis (sensor trends), structured documentation and process thinking (procedures, reports).",
        "Contoh: SQL dan desain database (catatan alarm dan PM), analisis data dengan Python (tren sensor), dokumentasi terstruktur dan pola pikir proses (prosedur, laporan).",
      ),
    },
    {
      prompt: t("Find two FSE job postings and list the requirements they share.", "Cari dua lowongan FSE dan sebutkan persyaratan yang sama di keduanya."),
      solution: t(
        "Commonly shared: technical degree or diploma, mechanical/electrical troubleshooting, English communication, willingness to work shifts and travel, safety awareness. Your list should come from the real postings you found.",
        "Yang umum sama: gelar atau diploma teknik, troubleshooting mekanik/listrik, komunikasi bahasa Inggris, kesediaan bekerja shift dan bepergian, kesadaran keselamatan. Daftar Anda harus berasal dari lowongan nyata yang Anda temukan.",
      ),
    },
  ],

  knowledgeCheck: [
    {
      question: t("Who usually installs a new tool at a fab?", "Siapa yang biasanya memasang peralatan baru di fab?"),
      options: [t("Yield engineer", "Yield engineer"), t("Supplier field service engineer", "Field service engineer pemasok"), t("Process integration engineer", "Process integration engineer"), t("Chip designer", "Perancang chip")],
      correctIndex: 1,
      explanation: t("Installation and start-up are core FSE tasks.", "Pemasangan dan start-up adalah tugas inti FSE."),
    },
    {
      question: t("Which role owns the uptime of tools in a fab?", "Peran mana yang bertanggung jawab atas uptime peralatan di fab?"),
      options: [t("Equipment engineer", "Equipment engineer"), t("Process engineer", "Process engineer"), t("Sales engineer", "Sales engineer"), t("Facilities guard", "Petugas fasilitas")],
      correctIndex: 0,
      explanation: t("Tool health, PM and troubleshooting belong to equipment engineering.", "Kesehatan peralatan, PM, dan troubleshooting adalah bagian equipment engineering."),
    },
    {
      question: t("A foundry is a company that…", "Foundry adalah perusahaan yang…"),
      options: [t("builds lithography machines", "membuat mesin litografi"), t("manufactures chips designed by others", "memproduksi chip rancangan pihak lain"), t("only designs chips", "hanya merancang chip"), t("sells wafers to consumers", "menjual wafer ke konsumen")],
      correctIndex: 1,
      explanation: t("Foundries provide manufacturing as a service.", "Foundry menyediakan manufaktur sebagai layanan."),
    },
  ],

  summary: [
    t("Chipmakers run fabs; equipment suppliers build and service the tools.", "Pembuat chip menjalankan fab; pemasok peralatan membuat dan merawat peralatannya."),
    t("In the fab: process, equipment, yield and integration engineers, plus technicians.", "Di fab: process, equipment, yield, dan integration engineer, serta teknisi."),
    t("At suppliers: field service, support, applications and design engineers.", "Di pemasok: field service, support, applications, dan design engineer."),
    t("Read responsibilities, not titles; data skills are a real advantage.", "Baca tanggung jawabnya, bukan judulnya; keterampilan data adalah keunggulan nyata."),
  ],

  references: [
    { title: "Careers at Lam Research", publisher: "Lam Research", url: "https://careers.lamresearch.com/", verifiedOn: VERIFIED },
    { title: "Careers", publisher: "ASML", url: "https://www.asml.com/en/careers", verifiedOn: VERIFIED },
    { title: "TEL Careers", publisher: "Tokyo Electron", url: "https://www.tel.com/careers/", verifiedOn: VERIFIED },
  ],
};
