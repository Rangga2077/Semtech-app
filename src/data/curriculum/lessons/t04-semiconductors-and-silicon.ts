import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const semiconductorsAndSilicon: Lesson = {
  slug: "semiconductors-and-silicon",
  title: t("What Is a Semiconductor? Silicon and Doping", "Apa Itu Semikonduktor? Silikon dan Doping"),
  difficulty: "beginner",
  estimatedMinutes: 45,
  topics: ["Semiconductor fundamentals", "Silicon"],

  introduction: [
    t(
      "Every machine in a fab exists to change a slice of silicon in some controlled way. To understand why those changes matter, you first need to know what makes silicon special: it is a semiconductor whose electrical behaviour can be tuned by adding tiny, precise amounts of other elements.",
      "Setiap mesin di fab ada untuk mengubah sepotong silikon dengan cara yang terkendali. Untuk memahami mengapa perubahan itu penting, Anda perlu tahu terlebih dahulu apa yang membuat silikon istimewa: silikon adalah semikonduktor yang perilaku listriknya dapat diatur dengan menambahkan unsur lain dalam jumlah sangat kecil dan tepat.",
    ),
  ],

  objectives: [
    t("Place conductors, semiconductors and insulators on a resistivity scale.", "Menempatkan konduktor, semikonduktor, dan isolator pada skala resistivitas."),
    t("Describe the silicon crystal and its covalent bonds.", "Menjelaskan kristal silikon dan ikatan kovalennya."),
    t("Explain electrons, holes and the band gap in simple terms.", "Menjelaskan elektron, hole, dan celah pita (band gap) secara sederhana."),
    t("Explain n-type and p-type doping and name typical dopants.", "Menjelaskan doping tipe-n dan tipe-p serta menyebutkan dopan yang umum."),
    t("Estimate conductivity with σ = q × n × μ.", "Memperkirakan konduktivitas dengan σ = q × n × μ."),
  ],

  explanation: [
    { type: "heading", text: t("Between conductor and insulator", "Di antara konduktor dan isolator") },
    {
      type: "paragraph",
      text: t(
        "Recall resistivity ρ from Track 01. Copper has about 1.7 × 10⁻⁸ Ω·m; glass is above 10¹⁰ Ω·m. Pure silicon at room temperature sits in between, around 2.3 × 10³ Ω·m. The useful part is not that middle value but that it can be changed over many orders of magnitude, deliberately and locally, by doping.",
        "Ingat resistivitas ρ dari Jalur 01. Tembaga sekitar 1,7 × 10⁻⁸ Ω·m; kaca di atas 10¹⁰ Ω·m. Silikon murni pada suhu ruang berada di antaranya, sekitar 2,3 × 10³ Ω·m. Yang berguna bukan nilai tengah itu, melainkan bahwa nilainya dapat diubah hingga banyak orde besaran, secara sengaja dan lokal, melalui doping.",
      ),
    },
    { type: "heading", text: t("The silicon crystal", "Kristal silikon") },
    {
      type: "paragraph",
      text: t(
        "A silicon atom has four outer (valence) electrons. In a crystal, each atom shares one electron with each of four neighbours, forming four covalent bonds in a regular three-dimensional lattice. When all bonds are complete, electrons are held in place and cannot carry current, which is why very pure, cold silicon conducts poorly.",
        "Atom silikon memiliki empat elektron terluar (valensi). Dalam kristal, setiap atom berbagi satu elektron dengan masing-masing dari empat atom tetangganya, membentuk empat ikatan kovalen dalam kisi tiga dimensi yang teratur. Ketika semua ikatan lengkap, elektron tertahan di tempatnya dan tidak dapat membawa arus, itulah sebabnya silikon yang sangat murni dan dingin sulit menghantarkan listrik.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "With enough energy (heat or light) an electron can break free of its bond. It becomes a free electron that moves through the crystal, and it leaves behind an empty bond called a hole. A neighbouring electron can hop into the hole, so the hole effectively moves too, behaving like a positive charge. The minimum energy needed to free an electron is the band gap, about 1.12 eV for silicon at room temperature.",
        "Dengan energi yang cukup (panas atau cahaya), sebuah elektron dapat lepas dari ikatannya. Elektron itu menjadi elektron bebas yang bergerak di dalam kristal, dan meninggalkan ikatan kosong yang disebut hole. Elektron tetangga dapat melompat ke hole tersebut, sehingga hole seolah-olah ikut bergerak dan berperilaku seperti muatan positif. Energi minimum yang dibutuhkan untuk membebaskan elektron adalah celah pita (band gap), sekitar 1,12 eV untuk silikon pada suhu ruang.",
      ),
    },
    { type: "heading", text: t("Doping", "Doping") },
    {
      type: "paragraph",
      text: t(
        "Doping replaces a few silicon atoms with atoms of another element. Phosphorus or arsenic have five valence electrons: four form bonds and the fifth is easily freed, adding free electrons. This is n-type silicon (negative carriers). Boron has three valence electrons, leaving a missing bond, a hole, at each boron atom. This is p-type silicon (positive carriers).",
        "Doping menggantikan sebagian kecil atom silikon dengan atom unsur lain. Fosfor atau arsen memiliki lima elektron valensi: empat membentuk ikatan dan yang kelima mudah dibebaskan, sehingga menambah elektron bebas. Ini adalah silikon tipe-n (pembawa muatan negatif). Boron memiliki tiga elektron valensi, meninggalkan satu ikatan yang hilang, yaitu hole, di setiap atom boron. Ini adalah silikon tipe-p (pembawa muatan positif).",
      ),
    },
    {
      type: "diagram",
      diagram: "silicon-lattice",
      caption: t(
        "A flattened silicon lattice: phosphorus adds a free electron (n-type), boron leaves a hole (p-type).",
        "Kisi silikon yang digambar datar: fosfor menambah elektron bebas (tipe-n), boron meninggalkan hole (tipe-p).",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "The amounts are tiny. Silicon has about 5 × 10²² atoms per cm³; typical doping levels range from about 10¹⁵ to over 10²⁰ dopant atoms per cm³. Even one dopant atom per fifty million silicon atoms changes conductivity dramatically, which is also why contamination at similar levels can ruin a device.",
        "Jumlahnya sangat kecil. Silikon memiliki sekitar 5 × 10²² atom per cm³; tingkat doping yang umum berkisar dari sekitar 10¹⁵ hingga lebih dari 10²⁰ atom dopan per cm³. Bahkan satu atom dopan per lima puluh juta atom silikon mengubah konduktivitas secara drastis, itulah juga sebabnya kontaminasi pada tingkat yang serupa dapat merusak perangkat.",
      ),
    },
    {
      type: "callout",
      tone: "note",
      text: t(
        "Where n-type and p-type regions meet, they form a p–n junction, the building block of diodes and transistors. Process tools create these regions with ion implantation and diffusion.",
        "Di tempat daerah tipe-n dan tipe-p bertemu, terbentuk sambungan p–n, blok dasar dioda dan transistor. Peralatan proses membuat daerah-daerah ini dengan implantasi ion dan difusi.",
      ),
    },
  ],

  terminology: [
    { term: t("Semiconductor", "Semikonduktor"), definition: t("A material whose conductivity lies between conductors and insulators and can be controlled.", "Bahan yang konduktivitasnya di antara konduktor dan isolator serta dapat dikendalikan.") },
    { term: t("Valence electron", "Elektron valensi"), definition: t("An outer-shell electron that forms bonds.", "Elektron kulit terluar yang membentuk ikatan.") },
    { term: t("Covalent bond", "Ikatan kovalen"), definition: t("A bond formed by two atoms sharing electrons.", "Ikatan yang terbentuk ketika dua atom berbagi elektron.") },
    { term: t("Hole", "Hole"), definition: t("A missing electron in a bond; acts as a positive carrier.", "Elektron yang hilang dari ikatan; berperilaku sebagai pembawa positif.") },
    { term: t("Band gap", "Celah pita (band gap)"), definition: t("Minimum energy to free an electron; ~1.12 eV in Si.", "Energi minimum untuk membebaskan elektron; ~1,12 eV pada Si.") },
    { term: t("Dopant", "Dopan"), definition: t("An impurity added on purpose to control conductivity.", "Pengotor yang ditambahkan sengaja untuk mengendalikan konduktivitas.") },
    { term: t("n-type / p-type", "Tipe-n / tipe-p"), definition: t("Silicon doped to have mainly free electrons / holes.", "Silikon yang didoping agar sebagian besar pembawanya elektron bebas / hole.") },
    { term: t("Carrier mobility (μ)", "Mobilitas pembawa (μ)"), definition: t("How easily carriers move in an electric field.", "Seberapa mudah pembawa muatan bergerak dalam medan listrik.") },
    { term: t("p–n junction", "Sambungan p–n"), definition: t("Boundary between p-type and n-type regions.", "Batas antara daerah tipe-p dan tipe-n.") },
  ],

  equations: [
    {
      expression: "σ = 1 / ρ",
      meaning: t("Conductivity is the inverse of resistivity.", "Konduktivitas adalah kebalikan dari resistivitas."),
      variables: [
        { symbol: "σ", name: t("Conductivity", "Konduktivitas"), unit: "S/m" },
        { symbol: "ρ", name: t("Resistivity", "Resistivitas"), unit: "Ω·m" },
      ],
    },
    {
      expression: "σ ≈ q × n × μₙ   (n-type)",
      meaning: t("Conductivity from carrier density and mobility (one carrier type dominating).", "Konduktivitas dari kerapatan pembawa dan mobilitas (satu jenis pembawa dominan)."),
      variables: [
        { symbol: "q", name: t("Elementary charge", "Muatan elementer"), unit: "1.602 × 10⁻¹⁹ C" },
        { symbol: "n", name: t("Free electron density", "Kerapatan elektron bebas"), unit: "m⁻³" },
        { symbol: "μₙ", name: t("Electron mobility", "Mobilitas elektron"), unit: "m²/(V·s)" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Resistivity of doped silicon", "Resistivitas silikon yang didoping"),
      problem: t(
        "n-type silicon has 10¹⁶ electrons/cm³ (10²² m⁻³) with mobility ≈ 0.135 m²/(V·s). Estimate its resistivity.",
        "Silikon tipe-n memiliki 10¹⁶ elektron/cm³ (10²² m⁻³) dengan mobilitas ≈ 0,135 m²/(V·s). Perkirakan resistivitasnya.",
      ),
      steps: [
        t("σ = 1.602 × 10⁻¹⁹ × 10²² × 0.135 ≈ 216 S/m", "σ = 1,602 × 10⁻¹⁹ × 10²² × 0,135 ≈ 216 S/m"),
        t("ρ = 1 / σ ≈ 4.6 × 10⁻³ Ω·m", "ρ = 1 / σ ≈ 4,6 × 10⁻³ Ω·m"),
      ],
      answer: t(
        "≈ 0.005 Ω·m (0.5 Ω·cm), about half a million times lower than pure silicon.",
        "≈ 0,005 Ω·m (0,5 Ω·cm), sekitar setengah juta kali lebih rendah daripada silikon murni.",
      ),
    },
    {
      title: t("How dilute is doping?", "Seberapa encer doping itu?"),
      problem: t("At 10¹⁵ dopant atoms/cm³, how many silicon atoms are there per dopant atom?", "Pada 10¹⁵ atom dopan/cm³, berapa atom silikon untuk setiap atom dopan?"),
      steps: [t("5 × 10²² / 10¹⁵", "5 × 10²² / 10¹⁵")],
      answer: t("5 × 10⁷: one dopant per fifty million silicon atoms", "5 × 10⁷: satu dopan per lima puluh juta atom silikon"),
    },
  ],

  applications: [
    t(
      "Ion implanters fire dopant ions such as boron, phosphorus or arsenic into the wafer at controlled energy and dose to create n- and p-type regions.",
      "Ion implanter menembakkan ion dopan seperti boron, fosfor, atau arsen ke dalam wafer dengan energi dan dosis terkendali untuk membuat daerah tipe-n dan tipe-p.",
    ),
    t(
      "Metal contamination at parts-per-billion levels can change device behaviour, which is why tool materials, cleaning and particle control matter so much.",
      "Kontaminasi logam pada tingkat bagian per miliar dapat mengubah perilaku perangkat, itulah sebabnya bahan peralatan, pembersihan, dan pengendalian partikel sangat penting.",
    ),
    t(
      "Four-point probe and sheet-resistance measurements on test wafers verify that doping steps hit their targets.",
      "Pengukuran four-point probe dan sheet resistance pada wafer uji memverifikasi bahwa langkah doping mencapai targetnya.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Thinking holes are particles like electrons.", "Mengira hole adalah partikel seperti elektron."),
      correction: t("A hole is a missing electron in a bond; its movement is electrons moving the other way.", "Hole adalah elektron yang hilang dari ikatan; pergerakannya adalah elektron yang bergerak ke arah sebaliknya."),
    },
    {
      mistake: t("Assuming n-type silicon is negatively charged.", "Menganggap silikon tipe-n bermuatan negatif."),
      correction: t("It is electrically neutral; each freed electron leaves a fixed positive dopant ion.", "Silikon tipe-n netral secara listrik; setiap elektron yang dibebaskan meninggalkan ion dopan positif yang diam."),
    },
    {
      mistake: t("Thinking more doping is always better.", "Mengira semakin banyak doping selalu semakin baik."),
      correction: t("Each region needs a specific level; devices depend on precise profiles.", "Setiap daerah membutuhkan tingkat tertentu; perangkat bergantung pada profil yang tepat."),
    },
  ],

  exercises: [
    {
      prompt: t("Is silicon doped with arsenic n-type or p-type? Why?", "Apakah silikon yang didoping arsen bertipe-n atau tipe-p? Mengapa?"),
      solution: t("n-type: arsenic has five valence electrons, so one extra electron is freed.", "Tipe-n: arsen memiliki lima elektron valensi, sehingga satu elektron tambahan dibebaskan."),
    },
    {
      prompt: t("A sample has σ = 50 S/m. What is its resistivity?", "Sebuah sampel memiliki σ = 50 S/m. Berapa resistivitasnya?"),
      solution: t("ρ = 1 / 50 = 0.02 Ω·m.", "ρ = 1 / 50 = 0,02 Ω·m."),
    },
  ],

  knowledgeCheck: [
    {
      question: t("Boron in silicon creates…", "Boron dalam silikon menghasilkan…"),
      options: [t("free electrons (n-type)", "elektron bebas (tipe-n)"), t("holes (p-type)", "hole (tipe-p)"), t("an insulator", "isolator"), t("a metal", "logam")],
      correctIndex: 1,
      explanation: t("Boron has three valence electrons, leaving a hole.", "Boron memiliki tiga elektron valensi, meninggalkan sebuah hole."),
    },
    {
      question: t("How many covalent bonds does each silicon atom form in the crystal?", "Berapa ikatan kovalen yang dibentuk setiap atom silikon dalam kristal?"),
      options: [t("2", "2"), t("3", "3"), t("4", "4"), t("5", "5")],
      correctIndex: 2,
      explanation: t("Four valence electrons, shared with four neighbours.", "Empat elektron valensi, dibagi dengan empat tetangga."),
    },
    {
      question: t("Why does tiny contamination matter in a fab?", "Mengapa kontaminasi sekecil apa pun penting di fab?"),
      options: [
        t("It changes the colour of the wafer", "Mengubah warna wafer"),
        t("Impurities at doping-like levels change electrical behaviour", "Pengotor pada tingkat setara doping mengubah perilaku listrik"),
        t("It increases wafer weight", "Menambah berat wafer"),
        t("It only matters for appearance", "Hanya berpengaruh pada tampilan"),
      ],
      correctIndex: 1,
      explanation: t("Doping itself works at parts-per-million levels, so unwanted impurities at similar levels have real effects.", "Doping sendiri bekerja pada tingkat bagian per juta, sehingga pengotor yang tidak diinginkan pada tingkat serupa berdampak nyata."),
    },
  ],

  summary: [
    t("Semiconductors sit between conductors and insulators, and their conductivity can be controlled.", "Semikonduktor berada di antara konduktor dan isolator, dan konduktivitasnya dapat dikendalikan."),
    t("Silicon atoms form four covalent bonds; freed electrons leave holes.", "Atom silikon membentuk empat ikatan kovalen; elektron yang terlepas meninggalkan hole."),
    t("Band gap of Si ≈ 1.12 eV.", "Celah pita Si ≈ 1,12 eV."),
    t("P or As → n-type (electrons); B → p-type (holes).", "P atau As → tipe-n (elektron); B → tipe-p (hole)."),
    t("σ ≈ q n μ: tiny dopant amounts change conductivity by orders of magnitude.", "σ ≈ q n μ: jumlah dopan yang sangat kecil mengubah konduktivitas hingga beberapa orde besaran."),
  ],

  references: [
    { title: "University Physics Volume 3, 9.6 Semiconductors and Doping", publisher: "OpenStax", url: "https://openstax.org/books/university-physics-volume-3/pages/9-6-semiconductors-and-doping", verifiedOn: VERIFIED },
    { title: "Micro/Nano Processing Technology (6.152J)", publisher: "MIT OpenCourseWare", url: "https://ocw.mit.edu/courses/6-152j-micro-nano-processing-technology-fall-2005/", verifiedOn: VERIFIED },
  ],
};
