import type { Lesson, VocabularyEntry } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

const v = (hanzi: string, pinyin: string, en: string, id: string): VocabularyEntry => ({ hanzi, pinyin, meaning: { en, id } });

export const technicalChineseVocabulary: Lesson = {
  slug: "technical-chinese-vocabulary",
  title: t("Technical Chinese for the Fab (Traditional Characters + Pinyin)", "Bahasa Mandarin Teknik untuk Fab (Aksara Tradisional + Pinyin)"),
  difficulty: "beginner",
  estimatedMinutes: 40,
  topics: ["Traditional Chinese engineering vocabulary with Pinyin"],

  introduction: [
    t(
      "In Taiwanese fabs, technical conversation mixes Mandarin with English terms. Shift handovers, alarm discussions and maintenance notes often use a core vocabulary of a few dozen words. Knowing them, in Traditional characters as written in Taiwan and with Pinyin for pronunciation, makes you faster and more trusted on the floor.",
      "Di fab Taiwan, percakapan teknis memadukan bahasa Mandarin dengan istilah bahasa Inggris. Serah terima shift, diskusi alarm, dan catatan perawatan sering memakai kosakata inti beberapa puluh kata. Menguasainya, dalam aksara Tradisional seperti yang ditulis di Taiwan dan dengan Pinyin untuk pelafalan, membuat Anda lebih cepat dan lebih dipercaya di lantai produksi.",
    ),
  ],

  objectives: [
    t("Read and pronounce core equipment and physics terms in Traditional Chinese.", "Membaca dan melafalkan istilah inti peralatan dan fisika dalam aksara Mandarin Tradisional."),
    t("Use maintenance and status vocabulary in short sentences.", "Menggunakan kosakata perawatan dan status dalam kalimat pendek."),
    t("Recognise which terms are usually said in English on the floor.", "Mengenali istilah mana yang biasanya diucapkan dalam bahasa Inggris di lantai produksi."),
    t("Label the parts of a vacuum system in Chinese.", "Memberi label bagian-bagian sistem vakum dalam bahasa Mandarin."),
  ],

  explanation: [
    { type: "heading", text: t("How technical Mandarin works in Taiwan", "Cara kerja bahasa Mandarin teknik di Taiwan") },
    {
      type: "paragraph",
      text: t(
        "Taiwan uses Traditional characters (繁體字). Pinyin, the romanisation used here, shows pronunciation with tone marks: ā (1st, high level), á (2nd, rising), ǎ (3rd, dipping), à (4th, falling). Taiwanese schools also teach Zhuyin (注音, Bopomofo) symbols, which you will see on keyboards. Many technical words are simply said in English, such as PM, recipe, chamber, alarm and down, mixed into Mandarin sentences.",
        "Taiwan memakai aksara Tradisional (繁體字). Pinyin, romanisasi yang dipakai di sini, menunjukkan pelafalan dengan tanda nada: ā (nada 1, tinggi datar), á (nada 2, naik), ǎ (nada 3, turun-naik), à (nada 4, turun). Sekolah di Taiwan juga mengajarkan simbol Zhuyin (注音, Bopomofo), yang akan Anda lihat pada papan ketik. Banyak istilah teknis cukup diucapkan dalam bahasa Inggris, seperti PM, recipe, chamber, alarm, dan down, dicampur dalam kalimat Mandarin.",
      ),
    },
    { type: "heading", text: t("Equipment and physics", "Peralatan dan fisika") },
    {
      type: "paragraph",
      text: t(
        "Look for shared characters: they carry meaning and make words easier to remember. 電 (diàn, electricity) starts 電壓 (voltage, \"electric pressure\"), 電流 (current, \"electric flow\") and 電阻 (resistance, \"electric obstruction\"). 機 (jī, machine) appears in 機台 (tool) and 停機 (tool down). 真空 (vacuum) plus 計 (meter) gives 真空計, a vacuum gauge.",
        "Perhatikan aksara yang sama: aksara itu membawa makna dan membuat kata lebih mudah diingat. 電 (diàn, listrik) mengawali 電壓 (tegangan, \"tekanan listrik\"), 電流 (arus, \"aliran listrik\"), dan 電阻 (hambatan, \"halangan listrik\"). 機 (jī, mesin) muncul pada 機台 (peralatan) dan 停機 (mesin berhenti). 真空 (vakum) ditambah 計 (alat ukur) menjadi 真空計, gauge vakum.",
      ),
    },
    {
      type: "vocabulary",
      entries: [
        v("晶圓", "jīngyuán", "wafer", "wafer"),
        v("機台", "jītái", "tool, machine", "mesin, peralatan (tool)"),
        v("腔體", "qiāngtǐ", "chamber", "chamber (ruang proses)"),
        v("真空", "zhēnkōng", "vacuum", "vakum"),
        v("幫浦", "bāngpǔ", "pump", "pompa"),
        v("閥門", "fámén", "valve", "valve (katup)"),
        v("真空計", "zhēnkōngjì", "vacuum gauge", "gauge vakum"),
        v("感測器", "gǎncèqì", "sensor", "sensor"),
        v("壓力", "yālì", "pressure", "tekanan"),
        v("溫度", "wēndù", "temperature", "suhu"),
        v("電壓", "diànyā", "voltage", "tegangan"),
        v("電流", "diànliú", "current", "arus listrik"),
        v("電阻", "diànzǔ", "resistance", "hambatan"),
      ],
    },
    {
      type: "diagram",
      diagram: "vacuum-system-zh",
      caption: t(
        "A simple vacuum system labelled in Traditional Chinese with Pinyin.",
        "Sistem vakum sederhana yang diberi label dalam aksara Mandarin Tradisional dengan Pinyin.",
      ),
    },
    { type: "heading", text: t("Process, maintenance and status", "Proses, perawatan, dan status") },
    {
      type: "vocabulary",
      entries: [
        v("製程", "zhìchéng", "process (manufacturing)", "proses (manufaktur)"),
        v("無塵室", "wúchénshì", "cleanroom", "cleanroom (ruang bersih)"),
        v("蝕刻", "shíkè", "etching", "etsa"),
        v("沉積", "chénjī", "deposition", "deposisi"),
        v("微影", "wēiyǐng", "lithography", "litografi"),
        v("薄膜", "bómó", "thin film", "lapisan tipis (film)"),
        v("良率", "liánglǜ", "yield", "yield (persentase hasil baik)"),
        v("保養", "bǎoyǎng", "maintenance (PM)", "perawatan (PM)"),
        v("故障", "gùzhàng", "fault, breakdown", "gangguan, kerusakan"),
        v("異常", "yìcháng", "abnormal", "tidak normal"),
        v("漏氣", "lòuqì", "gas leak", "kebocoran gas"),
        v("停機", "tíngjī", "tool down, stop", "mesin berhenti (down)"),
        v("警報", "jǐngbào", "alarm", "alarm"),
        v("校正", "jiàozhèng", "calibration", "kalibrasi"),
        v("交接", "jiāojiē", "handover", "serah terima"),
        v("上鎖掛牌", "shàngsuǒ guàpái", "lock-out/tag-out", "lock-out/tag-out (kunci dan label)"),
        v("工程師", "gōngchéngshī", "engineer", "engineer (insinyur)"),
        v("安全", "ānquán", "safety", "keselamatan"),
      ],
    },
    { type: "heading", text: t("Useful sentences", "Kalimat yang berguna") },
    {
      type: "vocabulary",
      entries: [
        v("機台停機了。", "Jītái tíngjī le.", "The tool is down.", "Mesinnya berhenti (down)."),
        v("腔體壓力異常。", "Qiāngtǐ yālì yìcháng.", "Chamber pressure is abnormal.", "Tekanan chamber tidak normal."),
        v("幫浦有異音。", "Bāngpǔ yǒu yìyīn.", "The pump is making an abnormal noise.", "Pompa mengeluarkan suara tidak normal."),
        v("請幫我確認真空計的讀值。", "Qǐng bāng wǒ quèrèn zhēnkōngjì de dúzhí.", "Please help me check the vacuum gauge reading.", "Tolong bantu saya memeriksa pembacaan gauge vakum."),
        v("先上鎖掛牌。", "Xiān shàngsuǒ guàpái.", "Lock out and tag out first.", "Lakukan lock-out/tag-out terlebih dahulu."),
        v("保養完成，可以交機。", "Bǎoyǎng wánchéng, kěyǐ jiāojī.", "PM is finished; the tool can be handed back.", "PM selesai; mesin dapat diserahkan kembali."),
      ],
    },
    {
      type: "callout",
      tone: "note",
      text: t(
        "Usage differs between Taiwan and mainland China. For example, 幫浦 (bāngpǔ, a loanword from \"pump\") is common in Taiwan, while 泵 (bèng) is used in the mainland. Learn the Taiwanese forms for work in Taiwan, and check unfamiliar terms in the Ministry of Education dictionary.",
        "Penggunaan istilah berbeda antara Taiwan dan Tiongkok daratan. Misalnya, 幫浦 (bāngpǔ, kata serapan dari \"pump\") umum di Taiwan, sedangkan 泵 (bèng) dipakai di daratan Tiongkok. Pelajari bentuk Taiwan untuk bekerja di Taiwan, dan periksa istilah yang belum dikenal di kamus Kementerian Pendidikan.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "Practise in short daily sessions: say each word aloud with its tone, write the characters once, and use two or three in a sentence about something you learned in this academy. Pair this vocabulary with the matching technical lessons so the words attach to real understanding.",
        "Berlatihlah dalam sesi harian yang singkat: ucapkan setiap kata dengan nadanya, tulis aksaranya sekali, dan gunakan dua atau tiga kata dalam kalimat tentang sesuatu yang Anda pelajari di akademi ini. Pasangkan kosakata ini dengan pelajaran teknis yang sesuai agar kata-kata itu melekat pada pemahaman yang nyata.",
      ),
    },
  ],

  terminology: [
    { term: t("Traditional characters (繁體字)", "Aksara Tradisional (繁體字)"), definition: t("The character set used in Taiwan.", "Himpunan aksara yang dipakai di Taiwan.") },
    { term: t("Simplified characters (简体字)", "Aksara Sederhana (简体字)"), definition: t("The character set used in mainland China.", "Himpunan aksara yang dipakai di Tiongkok daratan.") },
    { term: t("Pinyin", "Pinyin"), definition: t("Latin-letter romanisation of Mandarin with tone marks.", "Romanisasi Mandarin dengan huruf Latin dan tanda nada.") },
    { term: t("Tone", "Nada (tone)"), definition: t("Pitch pattern that changes a syllable's meaning (four tones plus neutral).", "Pola tinggi-rendah suara yang mengubah makna suku kata (empat nada ditambah netral).") },
    { term: t("Zhuyin (注音)", "Zhuyin (注音)"), definition: t("Phonetic symbols (Bopomofo) taught in Taiwan.", "Simbol fonetik (Bopomofo) yang diajarkan di Taiwan.") },
    { term: t("Loanword", "Kata serapan"), definition: t("A word borrowed from another language, e.g. 幫浦 from \"pump\".", "Kata yang dipinjam dari bahasa lain, mis. 幫浦 dari \"pump\".") },
  ],

  equations: [],

  workedExamples: [
    {
      title: t("Reading a handover note", "Membaca catatan serah terima"),
      problem: t("Translate: 二號腔體漏氣，機台停機，等待保養。", "Terjemahkan: 二號腔體漏氣，機台停機，等待保養。"),
      steps: [
        t("二號腔體 (èr hào qiāngtǐ): chamber number 2", "二號腔體 (èr hào qiāngtǐ): chamber nomor 2"),
        t("漏氣 (lòuqì): gas leak; 機台停機 (jītái tíngjī): tool down", "漏氣 (lòuqì): kebocoran gas; 機台停機 (jītái tíngjī): mesin berhenti"),
        t("等待保養 (děngdài bǎoyǎng): waiting for maintenance", "等待保養 (děngdài bǎoyǎng): menunggu perawatan"),
      ],
      answer: t("\"Chamber 2 has a leak; the tool is down, waiting for maintenance.\"", "\"Chamber 2 bocor; mesin berhenti, menunggu perawatan.\""),
    },
    {
      title: t("Saying it yourself", "Mengucapkannya sendiri"),
      problem: t("How would you say \"The temperature is abnormal\"?", "Bagaimana Anda mengucapkan \"Suhunya tidak normal\"?"),
      steps: [t("溫度 (wēndù) + 異常 (yìcháng)", "溫度 (wēndù) + 異常 (yìcháng)")],
      answer: t("溫度異常。Wēndù yìcháng.", "溫度異常。Wēndù yìcháng."),
    },
  ],

  applications: [
    t(
      "Alarm descriptions on some tools, local procedures and maintenance logs at Taiwanese sites may be written in Traditional Chinese.",
      "Deskripsi alarm pada sebagian peralatan, prosedur lokal, dan log perawatan di lokasi Taiwan mungkin ditulis dalam aksara Mandarin Tradisional.",
    ),
    t(
      "Clear communication during shift handovers (交接) prevents repeated work and safety mistakes.",
      "Komunikasi yang jelas saat serah terima shift (交接) mencegah pekerjaan berulang dan kesalahan keselamatan.",
    ),
    t(
      "Technical English remains the shared language with global support teams; you will often switch between both in one conversation.",
      "Bahasa Inggris teknik tetap menjadi bahasa bersama dengan tim support global; Anda akan sering beralih di antara keduanya dalam satu percakapan.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Ignoring tones.", "Mengabaikan nada."),
      correction: t("Tones change meaning; practise words with their tone marks from the start.", "Nada mengubah makna; latih kata beserta tanda nadanya sejak awal."),
    },
    {
      mistake: t("Learning Simplified forms for work in Taiwan.", "Mempelajari bentuk aksara Sederhana untuk bekerja di Taiwan."),
      correction: t("Taiwan uses Traditional characters and some different terms (幫浦, not 泵).", "Taiwan memakai aksara Tradisional dan beberapa istilah yang berbeda (幫浦, bukan 泵)."),
    },
    {
      mistake: t("Translating every English term into Mandarin.", "Menerjemahkan setiap istilah bahasa Inggris ke dalam Mandarin."),
      correction: t("Many terms (PM, recipe, chamber) are normally said in English; listen to colleagues.", "Banyak istilah (PM, recipe, chamber) biasanya diucapkan dalam bahasa Inggris; dengarkan rekan kerja."),
    },
  ],

  exercises: [
    {
      prompt: t("Write in Chinese (with Pinyin): \"The pump is down.\"", "Tulis dalam bahasa Mandarin (dengan Pinyin): \"Pompanya berhenti (down).\""),
      solution: t("幫浦停機了。Bāngpǔ tíngjī le.", "幫浦停機了。Bāngpǔ tíngjī le."),
    },
    {
      prompt: t("Give the Chinese terms for: wafer, chamber, valve, calibration, yield.", "Berikan istilah Mandarin untuk: wafer, chamber, valve, kalibrasi, yield."),
      solution: t("晶圓 jīngyuán, 腔體 qiāngtǐ, 閥門 fámén, 校正 jiàozhèng, 良率 liánglǜ.", "晶圓 jīngyuán, 腔體 qiāngtǐ, 閥門 fámén, 校正 jiàozhèng, 良率 liánglǜ."),
    },
  ],

  knowledgeCheck: [
    {
      question: t("What does 腔體 (qiāngtǐ) mean?", "Apa arti 腔體 (qiāngtǐ)?"),
      options: [t("pump", "pompa"), t("chamber", "chamber"), t("wafer", "wafer"), t("valve", "valve")],
      correctIndex: 1,
      explanation: t("腔體 is the process chamber.", "腔體 adalah chamber proses."),
    },
    {
      question: t("Which term is used in Taiwan for \"pump\"?", "Istilah mana yang dipakai di Taiwan untuk \"pompa\"?"),
      options: [t("泵 bèng", "泵 bèng"), t("幫浦 bāngpǔ", "幫浦 bāngpǔ"), t("閥門 fámén", "閥門 fámén"), t("電流 diànliú", "電流 diànliú")],
      correctIndex: 1,
      explanation: t("幫浦 is the common Taiwanese loanword; 泵 is common in mainland China.", "幫浦 adalah kata serapan yang umum di Taiwan; 泵 umum di Tiongkok daratan."),
    },
    {
      question: t("停機 (tíngjī) means…", "停機 (tíngjī) berarti…"),
      options: [t("calibration", "kalibrasi"), t("tool down / stopped", "mesin berhenti / down"), t("handover", "serah terima"), t("cleanroom", "cleanroom")],
      correctIndex: 1,
      explanation: t("停 = stop, 機 = machine.", "停 = berhenti, 機 = mesin."),
    },
  ],

  summary: [
    t("Taiwan uses Traditional characters; Pinyin tone marks show pronunciation.", "Taiwan memakai aksara Tradisional; tanda nada Pinyin menunjukkan pelafalan."),
    t("Core equipment words: 晶圓, 機台, 腔體, 真空, 幫浦, 閥門, 感測器.", "Kata inti peralatan: 晶圓, 機台, 腔體, 真空, 幫浦, 閥門, 感測器."),
    t("Status and maintenance: 保養, 故障, 異常, 漏氣, 停機, 警報, 校正, 交接.", "Status dan perawatan: 保養, 故障, 異常, 漏氣, 停機, 警報, 校正, 交接."),
    t("Many terms stay in English; Taiwanese usage can differ from the mainland.", "Banyak istilah tetap dalam bahasa Inggris; penggunaan di Taiwan bisa berbeda dari daratan Tiongkok."),
  ],

  references: [
    { title: "Revised Mandarin Chinese Dictionary (重編國語辭典修訂本)", publisher: "Ministry of Education, Taiwan", url: "https://dict.revised.moe.edu.tw/", verifiedOn: VERIFIED },
    { title: "Terminology database (樂詞網)", publisher: "National Academy for Educational Research, Taiwan", url: "https://terms.naer.edu.tw/", verifiedOn: VERIFIED },
  ],
};
