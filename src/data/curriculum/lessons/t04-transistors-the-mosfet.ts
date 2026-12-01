import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const transistorsTheMosfet: Lesson = {
  slug: "transistors-the-mosfet",
  title: t("Transistors: the MOSFET as a Switch", "Transistor: MOSFET sebagai Sakelar"),
  difficulty: "beginner",
  estimatedMinutes: 40,
  topics: ["Transistors"],

  introduction: [
    t(
      "A modern processor contains tens of billions of transistors. Nearly all are MOSFETs, tiny switches that a voltage turns on and off. Every deposition, lithography, etch and implant step in a fab exists to build these switches and wire them together.",
      "Prosesor modern berisi puluhan miliar transistor. Hampir semuanya adalah MOSFET, sakelar kecil yang dinyalakan dan dimatikan oleh tegangan. Setiap langkah deposisi, litografi, etsa, dan implantasi di fab ada untuk membangun sakelar-sakelar ini dan menghubungkannya.",
    ),
  ],

  objectives: [
    t("Name the parts of a MOSFET: source, drain, gate, gate oxide, channel.", "Menyebutkan bagian MOSFET: source, drain, gate, oksida gate, kanal."),
    t("Explain how a gate voltage turns the transistor on.", "Menjelaskan bagaimana tegangan gate menyalakan transistor."),
    t("Explain why CMOS logic uses n- and p-type transistors together.", "Menjelaskan mengapa logika CMOS memakai transistor tipe-n dan tipe-p bersamaan."),
    t("Map MOSFET structures to the process steps that create them.", "Memetakan struktur MOSFET ke langkah proses yang membuatnya."),
    t("Apply the doubling idea behind Moore's law.", "Menerapkan konsep penggandaan di balik hukum Moore."),
  ],

  explanation: [
    { type: "heading", text: t("Structure", "Struktur") },
    {
      type: "paragraph",
      text: t(
        "MOSFET stands for metal–oxide–semiconductor field-effect transistor. An n-channel MOSFET (nMOS) is built on p-type silicon. Two heavily doped n-type regions, the source and the drain, sit a short distance apart. Above the gap between them lies a very thin insulating layer, the gate dielectric (originally silicon dioxide, today often a high-k material), and on top of that the gate electrode.",
        "MOSFET adalah singkatan dari metal–oxide–semiconductor field-effect transistor. MOSFET kanal-n (nMOS) dibangun di atas silikon tipe-p. Dua daerah tipe-n yang didoping berat, yaitu source dan drain, terletak berdekatan. Di atas celah di antara keduanya terdapat lapisan isolator yang sangat tipis, yaitu dielektrik gate (awalnya silikon dioksida, kini sering bahan high-k), dan di atasnya elektroda gate.",
      ),
    },
    {
      type: "diagram",
      diagram: "mosfet-cross-section",
      caption: t(
        "Cross-section of an n-channel MOSFET. A positive gate voltage forms a conducting channel.",
        "Penampang MOSFET kanal-n. Tegangan gate positif membentuk kanal yang menghantarkan.",
      ),
    },
    { type: "heading", text: t("How it switches", "Cara kerjanya sebagai sakelar") },
    {
      type: "paragraph",
      text: t(
        "With 0 V on the gate, the p-type region between source and drain blocks electron flow: the switch is off. Apply a positive gate voltage and its electric field, acting through the thin dielectric, pushes holes away and attracts electrons to the surface. Above a threshold voltage (Vth), enough electrons gather to form a thin n-type channel connecting source and drain, and current flows: the switch is on. No current flows into the gate itself, because the dielectric insulates it; the gate controls the channel only by its field.",
        "Dengan 0 V pada gate, daerah tipe-p di antara source dan drain menghalangi aliran elektron: sakelar mati. Berikan tegangan gate positif, dan medan listriknya, yang bekerja melalui dielektrik tipis, mendorong hole menjauh dan menarik elektron ke permukaan. Di atas tegangan ambang (Vth), cukup banyak elektron berkumpul membentuk kanal tipis tipe-n yang menghubungkan source dan drain, dan arus mengalir: sakelar menyala. Tidak ada arus yang masuk ke gate itu sendiri karena dielektrik mengisolasinya; gate mengendalikan kanal hanya melalui medannya.",
      ),
    },
    {
      type: "callout",
      tone: "analogy",
      text: t(
        "Think of the gate as a hand hovering over a water hose without touching it. Its \"field\" pinches the hose open or shut. The water (current) flows between source and drain, never through the hand.",
        "Bayangkan gate sebagai tangan yang melayang di atas selang air tanpa menyentuhnya. \"Medannya\" membuka atau menjepit selang. Air (arus) mengalir di antara source dan drain, tidak pernah melalui tangan.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "A p-channel MOSFET (pMOS) is the mirror image: built in n-type silicon, it turns on with a negative gate voltage relative to its source. CMOS (complementary MOS) logic pairs nMOS and pMOS so that in either stable state one of them is off, so very little current flows except while switching. This low standby power is why CMOS dominates digital chips.",
        "MOSFET kanal-p (pMOS) adalah kebalikannya: dibangun di silikon tipe-n, menyala dengan tegangan gate negatif terhadap source-nya. Logika CMOS (complementary MOS) memasangkan nMOS dan pMOS sehingga pada kedua keadaan stabil salah satunya mati, sehingga hampir tidak ada arus yang mengalir kecuali saat berganti keadaan. Daya siaga yang rendah inilah alasan CMOS mendominasi chip digital.",
      ),
    },
    { type: "heading", text: t("How the fab builds it", "Bagaimana fab membangunnya") },
    {
      type: "paragraph",
      text: t(
        "Isolation trenches separate neighbouring transistors (etch, deposition, CMP). The gate dielectric is grown or deposited in a layer only a few nanometres thick. The gate is deposited, patterned by lithography and etched. Source and drain are doped by ion implantation, then annealed. Finally contacts and many levels of metal interconnect connect the transistors into circuits. Real leading-edge transistors are three-dimensional (FinFET and gate-all-around), but they switch by the same principle.",
        "Parit isolasi memisahkan transistor yang bersebelahan (etsa, deposisi, CMP). Dielektrik gate ditumbuhkan atau dideposisikan sebagai lapisan setebal hanya beberapa nanometer. Gate dideposisikan, dibentuk polanya dengan litografi, lalu dietsa. Source dan drain didoping dengan implantasi ion, lalu dipanaskan (anneal). Terakhir, kontak dan banyak tingkat interkoneksi logam menghubungkan transistor menjadi rangkaian. Transistor mutakhir sebenarnya berbentuk tiga dimensi (FinFET dan gate-all-around), tetapi bekerja dengan prinsip yang sama.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "In 1965 Gordon Moore observed that the number of components on a chip was doubling regularly; in 1975 he revised the pace to roughly every two years. This \"Moore's law\" is an industry trend, not a law of physics, and it has slowed, but it explains the relentless push toward smaller features.",
        "Pada tahun 1965 Gordon Moore mengamati bahwa jumlah komponen pada chip berlipat ganda secara teratur; pada tahun 1975 ia merevisi lajunya menjadi kira-kira setiap dua tahun. \"Hukum Moore\" ini adalah tren industri, bukan hukum fisika, dan lajunya telah melambat, tetapi menjelaskan dorongan tanpa henti menuju fitur yang semakin kecil.",
      ),
    },
  ],

  terminology: [
    { term: t("MOSFET", "MOSFET"), definition: t("Metal–oxide–semiconductor field-effect transistor.", "Metal–oxide–semiconductor field-effect transistor.") },
    { term: t("Source / drain", "Source / drain"), definition: t("Doped regions where current enters and leaves the channel.", "Daerah terdoping tempat arus masuk dan keluar kanal.") },
    { term: t("Gate", "Gate"), definition: t("Electrode whose voltage controls the channel.", "Elektroda yang tegangannya mengendalikan kanal.") },
    { term: t("Gate dielectric", "Dielektrik gate"), definition: t("Thin insulator between gate and channel (SiO₂ or high-k).", "Isolator tipis antara gate dan kanal (SiO₂ atau high-k).") },
    { term: t("Channel", "Kanal"), definition: t("Conducting layer formed under the gate when on.", "Lapisan penghantar yang terbentuk di bawah gate saat menyala.") },
    { term: t("Threshold voltage (Vth)", "Tegangan ambang (Vth)"), definition: t("Gate voltage at which the channel forms.", "Tegangan gate saat kanal terbentuk.") },
    { term: t("CMOS", "CMOS"), definition: t("Logic using complementary nMOS and pMOS pairs.", "Logika yang memakai pasangan nMOS dan pMOS komplementer.") },
    { term: t("Interconnect", "Interkoneksi"), definition: t("Metal wiring that connects transistors.", "Kabel logam yang menghubungkan transistor.") },
    { term: t("FinFET / GAA", "FinFET / GAA"), definition: t("3-D transistor designs where the gate wraps the channel.", "Desain transistor 3-D dengan gate yang membungkus kanal.") },
  ],

  equations: [
    {
      expression: "N = N₀ × 2^(t / T)",
      meaning: t("Growth by repeated doubling, with doubling time T.", "Pertumbuhan dengan penggandaan berulang, dengan waktu penggandaan T."),
      variables: [
        { symbol: "N₀", name: t("Starting count", "Jumlah awal"), unit: "—" },
        { symbol: "t", name: t("Elapsed time", "Waktu berlalu"), unit: "years" },
        { symbol: "T", name: t("Doubling time", "Waktu penggandaan"), unit: "years" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Ten years of doubling", "Sepuluh tahun penggandaan"),
      problem: t("If transistor count doubles every 2 years, how much does it grow in 10 years?", "Jika jumlah transistor berlipat ganda setiap 2 tahun, berapa pertumbuhannya dalam 10 tahun?"),
      steps: [t("t / T = 10 / 2 = 5", "t / T = 10 / 2 = 5"), t("2⁵ = 32", "2⁵ = 32")],
      answer: t("32 times", "32 kali"),
    },
    {
      title: t("Is the switch on?", "Apakah sakelar menyala?"),
      problem: t(
        "An nMOS transistor has Vth = 0.4 V. Is it on with 0.2 V on the gate? With 0.8 V?",
        "Transistor nMOS memiliki Vth = 0,4 V. Apakah menyala dengan 0,2 V pada gate? Dengan 0,8 V?",
      ),
      steps: [
        t("0.2 V < Vth: no channel forms", "0,2 V < Vth: kanal tidak terbentuk"),
        t("0.8 V > Vth: channel forms", "0,8 V > Vth: kanal terbentuk"),
      ],
      answer: t("Off at 0.2 V, on at 0.8 V", "Mati pada 0,2 V, menyala pada 0,8 V"),
    },
  ],

  applications: [
    t(
      "Gate dielectrics only a few nanometres thick are deposited by ALD tools, where thickness is controlled almost atom layer by atom layer.",
      "Dielektrik gate setebal hanya beberapa nanometer dideposisikan dengan peralatan ALD, tempat ketebalan dikendalikan hampir lapis atom demi lapis atom.",
    ),
    t(
      "Gate patterning pushes lithography and etch tools to their tightest dimensional control; a small variation in gate length changes transistor speed.",
      "Pembentukan pola gate mendorong peralatan litografi dan etsa ke kontrol dimensi paling ketat; variasi kecil pada panjang gate mengubah kecepatan transistor.",
    ),
    t(
      "Implanters set source/drain and channel doping; a dose error shifts the threshold voltage across a whole wafer.",
      "Implanter menetapkan doping source/drain dan kanal; kesalahan dosis menggeser tegangan ambang di seluruh wafer.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Thinking current flows through the gate.", "Mengira arus mengalir melalui gate."),
      correction: t("The gate is insulated; it controls the channel by its electric field.", "Gate terisolasi; gate mengendalikan kanal melalui medan listriknya."),
    },
    {
      mistake: t("Calling Moore's law a physical law.", "Menyebut hukum Moore sebagai hukum fisika."),
      correction: t("It is an observed industry trend that has slowed over time.", "Itu adalah tren industri yang diamati dan lajunya melambat seiring waktu."),
    },
    {
      mistake: t("Assuming nMOS and pMOS turn on with the same gate polarity.", "Menganggap nMOS dan pMOS menyala dengan polaritas gate yang sama."),
      correction: t("nMOS needs a positive gate voltage; pMOS needs a negative one relative to its source.", "nMOS membutuhkan tegangan gate positif; pMOS membutuhkan tegangan negatif terhadap source-nya."),
    },
  ],

  exercises: [
    {
      prompt: t("Which process step creates the source and drain regions?", "Langkah proses mana yang membuat daerah source dan drain?"),
      solution: t("Ion implantation (followed by an anneal).", "Implantasi ion (diikuti anneal)."),
    },
    {
      prompt: t("Why does CMOS draw very little power when not switching?", "Mengapa CMOS hampir tidak menarik daya saat tidak berganti keadaan?"),
      solution: t(
        "In each stable state either the nMOS or the pMOS is off, so there is no direct path for current from supply to ground.",
        "Pada setiap keadaan stabil, nMOS atau pMOS dalam keadaan mati, sehingga tidak ada jalur langsung bagi arus dari catu ke ground.",
      ),
    },
  ],

  knowledgeCheck: [
    {
      question: t("What forms the conducting channel in an nMOS transistor?", "Apa yang membentuk kanal penghantar pada transistor nMOS?"),
      options: [
        t("Holes pushed to the surface", "Hole yang didorong ke permukaan"),
        t("Electrons attracted under the gate by a positive voltage", "Elektron yang ditarik ke bawah gate oleh tegangan positif"),
        t("Current flowing out of the gate", "Arus yang mengalir keluar dari gate"),
        t("Metal deposited between source and drain", "Logam yang dideposisikan di antara source dan drain"),
      ],
      correctIndex: 1,
      explanation: t("Above Vth, electrons accumulate at the surface and form an n-type channel.", "Di atas Vth, elektron berkumpul di permukaan dan membentuk kanal tipe-n."),
    },
    {
      question: t("The gate dielectric must be…", "Dielektrik gate harus…"),
      options: [t("a good conductor", "konduktor yang baik"), t("a thin insulator", "isolator tipis"), t("thick metal", "logam tebal"), t("p-type silicon", "silikon tipe-p")],
      correctIndex: 1,
      explanation: t("It insulates the gate while letting its field reach the silicon.", "Lapisan ini mengisolasi gate sambil membiarkan medannya mencapai silikon."),
    },
    {
      question: t("Doubling every two years for 6 years gives growth of…", "Penggandaan setiap dua tahun selama 6 tahun menghasilkan pertumbuhan…"),
      options: [t("3×", "3×"), t("6×", "6×"), t("8×", "8×"), t("12×", "12×")],
      correctIndex: 2,
      explanation: t("6 / 2 = 3 doublings → 2³ = 8.", "6 / 2 = 3 penggandaan → 2³ = 8."),
    },
  ],

  summary: [
    t("A MOSFET is a voltage-controlled switch: source, drain, gate, gate dielectric, channel.", "MOSFET adalah sakelar yang dikendalikan tegangan: source, drain, gate, dielektrik gate, kanal."),
    t("Above Vth the gate field forms a channel and current flows; the gate draws no current.", "Di atas Vth medan gate membentuk kanal dan arus mengalir; gate tidak menarik arus."),
    t("CMOS pairs nMOS and pMOS for low standby power.", "CMOS memasangkan nMOS dan pMOS untuk daya siaga rendah."),
    t("Deposition, lithography, etch, implant and metallization build each transistor.", "Deposisi, litografi, etsa, implantasi, dan metalisasi membangun setiap transistor."),
    t("Moore's law: an observed doubling trend, roughly every two years, now slowing.", "Hukum Moore: tren penggandaan yang diamati, kira-kira setiap dua tahun, kini melambat."),
  ],

  references: [
    { title: "University Physics Volume 3, 9.7 Semiconductor Devices", publisher: "OpenStax", url: "https://openstax.org/books/university-physics-volume-3/pages/9-7-semiconductor-devices", verifiedOn: VERIFIED },
    { title: "Micro/Nano Processing Technology (6.152J)", publisher: "MIT OpenCourseWare", url: "https://ocw.mit.edu/courses/6-152j-micro-nano-processing-technology-fall-2005/", verifiedOn: VERIFIED },
  ],
};
