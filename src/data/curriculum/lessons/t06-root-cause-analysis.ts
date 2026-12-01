import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const rootCauseAnalysis: Lesson = {
  slug: "root-cause-analysis",
  title: t("Root Cause Analysis: 5 Whys and Fishbone Diagrams", "Root Cause Analysis: 5 Whys dan Diagram Fishbone"),
  difficulty: "beginner",
  estimatedMinutes: 40,
  topics: ["Root Cause Analysis", "5 Whys", "Fishbone diagrams"],

  introduction: [
    t(
      "Replacing a failed part gets a tool running again, but if you never find out why it failed, it will fail again. Root cause analysis (RCA) is the discipline of digging past the symptom to the underlying cause that, once fixed, stops the problem from coming back.",
      "Mengganti komponen yang rusak membuat peralatan berjalan kembali, tetapi jika Anda tidak pernah mencari tahu mengapa komponen itu rusak, kerusakan akan terulang. Root cause analysis (RCA) adalah disiplin menggali melewati gejala hingga ke penyebab mendasar yang, setelah diperbaiki, menghentikan masalah agar tidak kembali.",
    ),
  ],

  objectives: [
    t("Distinguish symptom, direct cause and root cause.", "Membedakan gejala, penyebab langsung, dan akar penyebab."),
    t("Follow the main steps of a root cause analysis.", "Mengikuti langkah-langkah utama root cause analysis."),
    t("Apply the 5 Whys technique to an equipment problem.", "Menerapkan teknik 5 Whys pada masalah peralatan."),
    t("Build a fishbone (Ishikawa) diagram using the 6M categories.", "Membuat diagram fishbone (Ishikawa) menggunakan kategori 6M."),
    t("Explain why causes must be verified with data.", "Menjelaskan mengapa penyebab harus diverifikasi dengan data."),
  ],

  explanation: [
    { type: "heading", text: t("Symptom, cause, root cause", "Gejala, penyebab, akar penyebab") },
    {
      type: "paragraph",
      text: t(
        "A symptom is what you observe: \"particle count on test wafers is high\". A direct cause is what physically produced it: \"film flaking from the chamber wall\". A root cause is the most basic cause you can control which, if removed, prevents recurrence: perhaps \"the procedure did not reset the wet-clean counter, so cleans were missed\". Fixing only the symptom, by cleaning the chamber, brings the problem back weeks later.",
        "Gejala adalah apa yang Anda amati: \"jumlah partikel pada wafer uji tinggi\". Penyebab langsung adalah apa yang secara fisik menghasilkannya: \"film terkelupas dari dinding chamber\". Akar penyebab adalah penyebab paling dasar yang dapat Anda kendalikan dan yang, jika dihilangkan, mencegah masalah terulang: mungkin \"prosedur tidak mereset penghitung wet clean, sehingga pembersihan terlewat\". Memperbaiki gejala saja, dengan membersihkan chamber, membuat masalah kembali beberapa minggu kemudian.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "A typical RCA runs: define the problem precisely (what, where, when, how much); contain it so no more bad wafers are made; collect data; identify possible causes; verify the root cause with evidence; implement corrective and preventive actions; and confirm they worked.",
        "RCA yang umum berjalan sebagai berikut: definisikan masalah dengan tepat (apa, di mana, kapan, seberapa banyak); batasi (contain) agar tidak ada lagi wafer buruk yang dihasilkan; kumpulkan data; identifikasi kemungkinan penyebab; verifikasi akar penyebab dengan bukti; terapkan tindakan korektif dan preventif; dan pastikan tindakan itu berhasil.",
      ),
    },
    { type: "heading", text: t("The 5 Whys", "5 Whys") },
    {
      type: "paragraph",
      text: t(
        "The 5 Whys asks \"why?\" repeatedly, each answer becoming the next question, until you reach a cause that is a process or system you can change. Five is a guideline, not a rule. Each answer should be a fact you can check, not a guess.",
        "5 Whys menanyakan \"mengapa?\" berulang kali, setiap jawaban menjadi pertanyaan berikutnya, hingga Anda mencapai penyebab berupa proses atau sistem yang dapat Anda ubah. Lima adalah pedoman, bukan aturan. Setiap jawaban harus berupa fakta yang dapat diperiksa, bukan dugaan.",
      ),
    },
    {
      type: "flow",
      steps: [
        t("Why high particles? Film flaking from chamber wall.", "Mengapa partikel tinggi? Film terkelupas dari dinding chamber."),
        t("Why flaking? Deposits grew too thick.", "Mengapa terkelupas? Endapan tumbuh terlalu tebal."),
        t("Why too thick? Wet clean overdue by 2000 wafers.", "Mengapa terlalu tebal? Wet clean terlambat 2000 wafer."),
        t("Why overdue? PM counter was not reset after last clean.", "Mengapa terlambat? Penghitung PM tidak direset setelah pembersihan terakhir."),
        t("Why not reset? The step is missing from the procedure.", "Mengapa tidak direset? Langkah itu tidak ada dalam prosedur."),
      ],
      caption: t(
        "A 5 Whys chain ending at a fixable process gap (an educational example).",
        "Rantai 5 Whys yang berakhir pada celah proses yang dapat diperbaiki (contoh edukatif).",
      ),
    },
    { type: "heading", text: t("Fishbone (Ishikawa) diagram", "Diagram fishbone (Ishikawa)") },
    {
      type: "paragraph",
      text: t(
        "When many causes are possible, a fishbone diagram organizes them. The problem is the fish's head; the bones are categories. A common set is the 6M: Machine (equipment, parts), Method (procedures, recipes), Material (gases, consumables, wafers), Man/People (training, handling), Measurement (gauges, metrology), and Mother Nature/Environment (temperature, humidity, facilities). The team brainstorms causes onto each bone, then tests the most likely ones.",
        "Ketika banyak penyebab mungkin terjadi, diagram fishbone mengorganisasikannya. Masalah adalah kepala ikan; tulang-tulangnya adalah kategori. Set yang umum adalah 6M: Machine (peralatan, komponen), Method (prosedur, recipe), Material (gas, bahan habis pakai, wafer), Man/People (pelatihan, penanganan), Measurement (gauge, metrologi), dan Mother Nature/Environment (suhu, kelembapan, fasilitas). Tim melakukan curah pendapat penyebab pada setiap tulang, lalu menguji yang paling mungkin.",
      ),
    },
    {
      type: "diagram",
      diagram: "fishbone",
      caption: t(
        "A fishbone diagram with the 6M categories for a \"chamber pressure unstable\" problem.",
        "Diagram fishbone dengan kategori 6M untuk masalah \"tekanan chamber tidak stabil\".",
      ),
    },
    {
      type: "callout",
      tone: "note",
      text: t(
        "A fishbone lists possibilities; it proves nothing. Each candidate must be confirmed with data: logs, measurements, a swap test, or reproducing the failure. Correlation in time is a clue, not proof.",
        "Fishbone mendaftar kemungkinan; tidak membuktikan apa pun. Setiap kandidat harus dikonfirmasi dengan data: log, pengukuran, uji tukar (swap test), atau mereproduksi kerusakan. Kebetulan waktu adalah petunjuk, bukan bukti.",
      ),
    },
  ],

  terminology: [
    { term: t("Symptom", "Gejala"), definition: t("The observed effect of a problem.", "Efek yang teramati dari suatu masalah.") },
    { term: t("Direct cause", "Penyebab langsung"), definition: t("The immediate physical cause of the symptom.", "Penyebab fisik langsung dari gejala.") },
    { term: t("Root cause", "Akar penyebab"), definition: t("The underlying controllable cause; removing it prevents recurrence.", "Penyebab mendasar yang dapat dikendalikan; menghilangkannya mencegah terulangnya masalah.") },
    { term: t("Containment", "Penahanan (containment)"), definition: t("Immediate action that stops further damage.", "Tindakan segera yang menghentikan kerusakan lebih lanjut.") },
    { term: t("Corrective action", "Tindakan korektif"), definition: t("Fix that removes the root cause.", "Perbaikan yang menghilangkan akar penyebab.") },
    { term: t("Preventive action", "Tindakan preventif"), definition: t("Change that stops similar problems elsewhere.", "Perubahan yang mencegah masalah serupa di tempat lain.") },
    { term: t("5 Whys", "5 Whys"), definition: t("Asking \"why\" repeatedly to reach a root cause.", "Bertanya \"mengapa\" berulang kali untuk mencapai akar penyebab.") },
    { term: t("Fishbone / Ishikawa diagram", "Diagram fishbone / Ishikawa"), definition: t("Cause-and-effect diagram grouped into categories.", "Diagram sebab-akibat yang dikelompokkan ke dalam kategori.") },
    { term: t("6M", "6M"), definition: t("Machine, Method, Material, Man, Measurement, Mother Nature.", "Machine, Method, Material, Man, Measurement, Mother Nature.") },
  ],

  equations: [],

  workedExamples: [
    {
      title: t("Separating symptom and cause", "Memisahkan gejala dan penyebab"),
      problem: t(
        "A robot drops a wafer. The engineer finds a worn vacuum-grip pad, replaces it and closes the case. What is missing?",
        "Sebuah robot menjatuhkan wafer. Engineer menemukan pad pencekam vakum yang aus, menggantinya, lalu menutup kasus. Apa yang terlewat?",
      ),
      steps: [
        t("The worn pad is the direct cause.", "Pad yang aus adalah penyebab langsung."),
        t("Ask why it wore early: wrong part? missed PM? misalignment rubbing?", "Tanyakan mengapa cepat aus: komponen salah? PM terlewat? ketidaksejajaran yang menggesek?"),
        t("Check other robots for the same wear.", "Periksa robot lain untuk keausan yang sama."),
      ],
      answer: t(
        "The root cause and preventive action: without them the drop will recur.",
        "Akar penyebab dan tindakan preventif: tanpa keduanya, wafer jatuh akan terulang.",
      ),
    },
    {
      title: t("Sorting causes into the 6M", "Memilah penyebab ke dalam 6M"),
      problem: t(
        "Place these causes: wrong O-ring fitted; gauge out of calibration; facility exhaust fluctuating; recipe pressure setpoint changed.",
        "Tempatkan penyebab berikut: O-ring yang salah dipasang; gauge tidak terkalibrasi; exhaust fasilitas berfluktuasi; setpoint tekanan recipe diubah.",
      ),
      steps: [t("Match each to the category it belongs to.", "Cocokkan masing-masing dengan kategorinya.")],
      answer: t(
        "Material (or Man, if fitting error); Measurement; Mother Nature/Environment; Method.",
        "Material (atau Man, jika kesalahan pemasangan); Measurement; Mother Nature/Environment; Method.",
      ),
    },
  ],

  applications: [
    t(
      "Fabs require formal RCA reports for significant excursions, often in an 8D or similar structured format.",
      "Fab mewajibkan laporan RCA formal untuk penyimpangan (excursion) yang signifikan, sering dalam format terstruktur 8D atau sejenisnya.",
    ),
    t(
      "Field service engineers use 5 Whys when a part fails repeatedly at one customer site, to find whether the tool, the procedure or the environment is to blame.",
      "Field service engineer menggunakan 5 Whys ketika suatu komponen berulang kali rusak di satu lokasi pelanggan, untuk menemukan apakah peralatan, prosedur, atau lingkungannya yang menjadi penyebab.",
    ),
    t(
      "Tool logs, alarm histories and sensor trends are the evidence used to confirm or reject candidate causes (see Track 07).",
      "Log peralatan, riwayat alarm, dan tren sensor adalah bukti yang digunakan untuk mengonfirmasi atau menolak kandidat penyebab (lihat Jalur 07).",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Stopping at the first part you replaced.", "Berhenti pada komponen pertama yang Anda ganti."),
      correction: t("Keep asking why until you reach something in the process or system.", "Terus tanyakan mengapa hingga mencapai sesuatu dalam proses atau sistem."),
    },
    {
      mistake: t("Ending a 5 Whys at \"human error\".", "Mengakhiri 5 Whys pada \"kesalahan manusia\"."),
      correction: t("Ask why the system allowed the error: unclear procedure, missing check, poor design.", "Tanyakan mengapa sistem memungkinkan kesalahan itu: prosedur tidak jelas, pemeriksaan tidak ada, desain buruk."),
    },
    {
      mistake: t("Treating brainstormed causes as proven.", "Menganggap penyebab hasil curah pendapat sudah terbukti."),
      correction: t("Verify each with data before acting on it.", "Verifikasi masing-masing dengan data sebelum bertindak."),
    },
  ],

  exercises: [
    {
      prompt: t(
        "Write a 5 Whys for: \"Load lock pump-down time doubled this week.\" Make each step a checkable fact.",
        "Tulis 5 Whys untuk: \"Waktu pump-down load lock menjadi dua kali lipat minggu ini.\" Jadikan setiap langkah sebagai fakta yang dapat diperiksa.",
      ),
      solution: t(
        "Example: leak rate is high → door O-ring has a cut → it was pinched when the door was reinstalled → no alignment check after door service → the service procedure lacks that step. Fix: add the check to the procedure.",
        "Contoh: laju kebocoran tinggi → O-ring pintu terpotong → terjepit saat pintu dipasang kembali → tidak ada pemeriksaan kesejajaran setelah servis pintu → prosedur servis tidak memuat langkah itu. Perbaikan: tambahkan pemeriksaan ke prosedur.",
      ),
    },
    {
      prompt: t("Name one possible cause for each 6M category for \"wafer temperature reads high\".", "Sebutkan satu kemungkinan penyebab untuk setiap kategori 6M untuk \"suhu wafer terbaca tinggi\"."),
      solution: t(
        "Machine: failing heater controller. Method: wrong recipe setpoint. Material: wafer type with different emissivity. Man: sensor installed incorrectly. Measurement: thermocouple drift. Mother Nature: cooling water too warm.",
        "Machine: controller heater rusak. Method: setpoint recipe salah. Material: jenis wafer dengan emisivitas berbeda. Man: sensor terpasang salah. Measurement: termokopel bergeser (drift). Mother Nature: air pendingin terlalu hangat.",
      ),
    },
  ],

  knowledgeCheck: [
    {
      question: t("Which is a root cause rather than a symptom?", "Manakah yang merupakan akar penyebab, bukan gejala?"),
      options: [
        t("Pressure alarm on chamber 2", "Alarm tekanan pada chamber 2"),
        t("Procedure omits torque check on lid bolts", "Prosedur tidak mencantumkan pemeriksaan torsi baut tutup"),
        t("High particle count", "Jumlah partikel tinggi"),
        t("Wafer scrapped", "Wafer menjadi scrap"),
      ],
      correctIndex: 1,
      explanation: t("It is a controllable system cause; fixing it prevents recurrence.", "Itu adalah penyebab sistem yang dapat dikendalikan; memperbaikinya mencegah terulangnya masalah."),
    },
    {
      question: t("In a fishbone diagram, the head represents…", "Pada diagram fishbone, kepala mewakili…"),
      options: [t("the root cause", "akar penyebab"), t("the problem (effect)", "masalah (efek)"), t("the team leader", "pemimpin tim"), t("the solution", "solusi")],
      correctIndex: 1,
      explanation: t("Causes branch toward the effect at the head.", "Penyebab bercabang menuju efek di kepala."),
    },
    {
      question: t("What should happen right after a problem is defined?", "Apa yang harus terjadi tepat setelah masalah didefinisikan?"),
      options: [t("Containment", "Penahanan (containment)"), t("Writing the final report", "Menulis laporan akhir"), t("Replacing all parts", "Mengganti semua komponen"), t("Closing the case", "Menutup kasus")],
      correctIndex: 0,
      explanation: t("Contain first so no more product is affected while you investigate.", "Lakukan penahanan terlebih dahulu agar tidak ada produk lain yang terdampak selama investigasi."),
    },
  ],

  summary: [
    t("Symptoms are observed; root causes are controllable and, when fixed, prevent recurrence.", "Gejala itu teramati; akar penyebab dapat dikendalikan dan, jika diperbaiki, mencegah terulangnya masalah."),
    t("RCA: define, contain, collect data, identify, verify, act, confirm.", "RCA: definisikan, tahan, kumpulkan data, identifikasi, verifikasi, bertindak, pastikan."),
    t("5 Whys chains factual answers down to a process or system gap.", "5 Whys merangkai jawaban faktual hingga ke celah proses atau sistem."),
    t("Fishbone diagrams organize possible causes in 6M categories.", "Diagram fishbone mengorganisasikan kemungkinan penyebab ke dalam kategori 6M."),
    t("Every candidate cause must be verified with data.", "Setiap kandidat penyebab harus diverifikasi dengan data."),
  ],

  references: [
    { title: "What is Root Cause Analysis (RCA)?", publisher: "ASQ", url: "https://asq.org/quality-resources/root-cause-analysis", verifiedOn: VERIFIED },
    { title: "Five Whys and Five Hows", publisher: "ASQ", url: "https://asq.org/quality-resources/five-whys", verifiedOn: VERIFIED },
    { title: "What is a Fishbone Diagram?", publisher: "ASQ", url: "https://asq.org/quality-resources/fishbone", verifiedOn: VERIFIED },
  ],
};
