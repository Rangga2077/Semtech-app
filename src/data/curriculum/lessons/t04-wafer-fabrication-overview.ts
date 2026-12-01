import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const waferFabricationOverview: Lesson = {
  slug: "wafer-fabrication-overview",
  title: t("From Sand to Wafer, and the Fab Process Loop", "Dari Pasir ke Wafer, dan Siklus Proses Fab"),
  difficulty: "beginner",
  estimatedMinutes: 40,
  topics: ["Wafer fabrication"],

  introduction: [
    t(
      "Before any chip is built, ordinary silica must become one of the purest and most perfect crystals humans make. Then that crystal, sliced into wafers, passes through the fab hundreds of times, visiting the same few kinds of tools again and again.",
      "Sebelum chip apa pun dibuat, silika biasa harus menjadi salah satu kristal paling murni dan paling sempurna yang dibuat manusia. Kemudian kristal itu, dipotong menjadi wafer, melewati fab ratusan kali, mendatangi beberapa jenis peralatan yang sama berulang-ulang.",
    ),
    t(
      "This lesson follows the wafer from raw material to polished disc, and then introduces the repeating process loop that the rest of Track 04 explores step by step.",
      "Pelajaran ini mengikuti wafer dari bahan mentah hingga piringan yang dipoles, lalu memperkenalkan siklus proses berulang yang akan dibahas langkah demi langkah di sisa Jalur 04.",
    ),
  ],

  objectives: [
    t("Outline how silicon is purified and grown into a single crystal.", "Menguraikan bagaimana silikon dimurnikan dan ditumbuhkan menjadi kristal tunggal."),
    t("Describe how wafers are sliced and finished.", "Menjelaskan bagaimana wafer dipotong dan diselesaikan."),
    t("Name the main front-end process steps and the loop they form.", "Menyebutkan langkah-langkah utama proses front-end dan siklus yang dibentuknya."),
    t("Estimate wafer area and the number of dies per wafer.", "Memperkirakan luas wafer dan jumlah die per wafer."),
  ],

  explanation: [
    { type: "heading", text: t("Making the crystal", "Membuat kristal") },
    {
      type: "paragraph",
      text: t(
        "Silicon starts as silica (SiO₂), found in quartz. Heated with carbon in an electric arc furnace, it becomes metallurgical-grade silicon, roughly 98–99 % pure. That is far too impure for electronics, so it is converted into a gas such as trichlorosilane, distilled, and deposited back as electronic-grade polysilicon, typically purer than 99.9999999 % (\"nine nines\").",
        "Silikon berawal dari silika (SiO₂) yang terdapat dalam kuarsa. Dipanaskan bersama karbon dalam tungku busur listrik, silika menjadi silikon kelas metalurgi dengan kemurnian sekitar 98–99 %. Itu terlalu tidak murni untuk elektronik, sehingga diubah menjadi gas seperti triklorosilan, didistilasi, lalu diendapkan kembali sebagai polisilikon kelas elektronik, biasanya dengan kemurnian lebih dari 99,9999999 % (\"sembilan angka sembilan\").",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "Polysilicon is made of many small crystals, but devices need one continuous crystal. In the Czochralski method, polysilicon is melted in a quartz crucible (silicon melts at about 1414 °C), a small seed crystal is dipped into the melt and slowly pulled up while rotating. Atoms freeze onto the seed in the same orientation, growing a single-crystal ingot. Dopant added to the melt sets the wafer's starting type and resistivity.",
        "Polisilikon tersusun dari banyak kristal kecil, tetapi perangkat membutuhkan satu kristal yang menyatu. Pada metode Czochralski, polisilikon dilelehkan dalam wadah kuarsa (silikon meleleh pada sekitar 1414 °C), kristal benih kecil dicelupkan ke dalam lelehan lalu ditarik perlahan sambil diputar. Atom-atom membeku pada benih dengan orientasi yang sama, menumbuhkan ingot kristal tunggal. Dopan yang ditambahkan ke lelehan menentukan tipe dan resistivitas awal wafer.",
      ),
    },
    {
      type: "flow",
      steps: [
        t("Quartz (SiO₂)", "Kuarsa (SiO₂)"),
        t("Metallurgical-grade Si", "Si kelas metalurgi"),
        t("Purified polysilicon", "Polisilikon murni"),
        t("Czochralski ingot", "Ingot Czochralski"),
        t("Slicing", "Pemotongan"),
        t("Lapping, etching, polishing", "Lapping, etsa, pemolesan"),
        t("Finished wafer", "Wafer jadi"),
      ],
      caption: t("From raw material to a polished wafer.", "Dari bahan mentah hingga wafer yang dipoles."),
    },
    { type: "heading", text: t("Making the wafer", "Membuat wafer") },
    {
      type: "paragraph",
      text: t(
        "The ingot is ground to an exact diameter, marked with a notch to show crystal orientation, and sliced with a wire saw. The slices are lapped flat, etched to remove damage and polished to a mirror finish. A modern 300 mm wafer is about 0.775 mm thick; 200 mm wafers are still widely used for many products.",
        "Ingot digerinda hingga diameter yang tepat, diberi takik (notch) untuk menunjukkan orientasi kristal, lalu dipotong dengan gergaji kawat. Potongannya diratakan (lapping), dietsa untuk menghilangkan kerusakan, dan dipoles hingga mengilap seperti cermin. Wafer 300 mm modern tebalnya sekitar 0,775 mm; wafer 200 mm masih banyak digunakan untuk berbagai produk.",
      ),
    },
    { type: "heading", text: t("The front-end process loop", "Siklus proses front-end") },
    {
      type: "paragraph",
      text: t(
        "A chip is built layer by layer. For each layer the wafer goes through a similar sequence: a film is deposited or grown, lithography prints a pattern in light-sensitive resist, etching transfers the pattern into the film, ion implantation may dope exposed regions, the resist is stripped and the wafer cleaned, and chemical-mechanical polishing (CMP) flattens the surface. Metrology measures the result between steps. Repeating this loop dozens of times builds transistors and then many levels of metal wiring.",
        "Chip dibangun lapis demi lapis. Untuk setiap lapisan, wafer melalui urutan yang serupa: lapisan film dideposisikan atau ditumbuhkan, litografi mencetak pola pada resist yang peka cahaya, etsa memindahkan pola itu ke dalam film, implantasi ion dapat mendoping daerah yang terbuka, resist dilepas dan wafer dibersihkan, lalu chemical-mechanical polishing (CMP) meratakan permukaan. Metrologi mengukur hasilnya di antara langkah-langkah. Mengulang siklus ini puluhan kali membangun transistor dan kemudian banyak tingkat kabel logam.",
      ),
    },
    {
      type: "flow",
      steps: [
        t("Deposit / grow film", "Deposisi / tumbuhkan film"),
        t("Lithography", "Litografi"),
        t("Etch", "Etsa"),
        t("Implant (some layers)", "Implantasi (beberapa lapisan)"),
        t("Strip & clean", "Lepas resist & bersihkan"),
        t("CMP", "CMP"),
        t("Metrology → next layer", "Metrologi → lapisan berikutnya"),
      ],
      caption: t("One pass of the repeating front-end loop.", "Satu putaran siklus front-end yang berulang."),
    },
    {
      type: "callout",
      tone: "note",
      text: t(
        "All of this happens in a cleanroom, where air is filtered so heavily that the number of particles per cubic metre is many orders of magnitude lower than in normal room air. A single particle on a wafer can kill a die.",
        "Semua ini berlangsung di cleanroom, tempat udara disaring sangat ketat sehingga jumlah partikel per meter kubik jauh lebih rendah, hingga beberapa orde besaran, dibandingkan udara ruangan biasa. Satu partikel pada wafer dapat merusak satu die.",
      ),
    },
  ],

  terminology: [
    { term: t("Polysilicon", "Polisilikon"), definition: t("Silicon made of many small crystals.", "Silikon yang tersusun dari banyak kristal kecil.") },
    { term: t("Czochralski (CZ) method", "Metode Czochralski (CZ)"), definition: t("Pulling a single crystal from molten silicon using a seed.", "Menarik kristal tunggal dari silikon cair menggunakan benih.") },
    { term: t("Ingot", "Ingot"), definition: t("The cylindrical single crystal grown in CZ.", "Kristal tunggal berbentuk silinder hasil CZ.") },
    { term: t("Wafer", "Wafer"), definition: t("A thin polished slice of single-crystal silicon.", "Irisan tipis silikon kristal tunggal yang dipoles.") },
    { term: t("Die", "Die"), definition: t("One chip on a wafer, before it is cut out.", "Satu chip pada wafer, sebelum dipotong.") },
    { term: t("Front end of line (FEOL)", "Front end of line (FEOL)"), definition: t("Process steps that build the transistors.", "Langkah proses yang membangun transistor.") },
    { term: t("Back end of line (BEOL)", "Back end of line (BEOL)"), definition: t("Process steps that build metal wiring layers.", "Langkah proses yang membangun lapisan kabel logam.") },
    { term: t("CMP", "CMP"), definition: t("Chemical-mechanical polishing: flattening a wafer surface.", "Chemical-mechanical polishing: meratakan permukaan wafer.") },
    { term: t("Metrology", "Metrologi"), definition: t("Measuring films, patterns and defects on wafers.", "Pengukuran film, pola, dan cacat pada wafer.") },
  ],

  equations: [
    {
      expression: "A = π × (d / 2)²",
      meaning: t("Area of a wafer of diameter d.", "Luas wafer berdiameter d."),
      variables: [
        { symbol: "A", name: t("Wafer area", "Luas wafer"), unit: "mm²" },
        { symbol: "d", name: t("Wafer diameter", "Diameter wafer"), unit: "mm" },
      ],
    },
    {
      expression: "DPW ≈ π d² / (4 S) − π d / √(2 S)",
      meaning: t("Common estimate of gross dies per wafer; the second term accounts for partial dies at the edge.", "Perkiraan umum jumlah die kotor per wafer; suku kedua memperhitungkan die tidak utuh di tepi."),
      variables: [
        { symbol: "DPW", name: t("Dies per wafer", "Die per wafer"), unit: "—" },
        { symbol: "S", name: t("Die area", "Luas die"), unit: "mm²" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Area of a 300 mm wafer", "Luas wafer 300 mm"),
      problem: t("What is the area of a 300 mm wafer?", "Berapa luas wafer 300 mm?"),
      steps: [t("A = π × 150²", "A = π × 150²")],
      answer: t("≈ 70 700 mm² (707 cm²), about 2.25 times a 200 mm wafer", "≈ 70 700 mm² (707 cm²), sekitar 2,25 kali wafer 200 mm"),
    },
    {
      title: t("Dies per wafer", "Die per wafer"),
      problem: t("Estimate gross dies for 100 mm² dies on a 300 mm wafer.", "Perkirakan jumlah die kotor untuk die 100 mm² pada wafer 300 mm."),
      steps: [
        t("π × 300² / (4 × 100) = 706.9", "π × 300² / (4 × 100) = 706,9"),
        t("π × 300 / √(200) = 66.6", "π × 300 / √(200) = 66,6"),
        t("706.9 − 66.6", "706,9 − 66,6"),
      ],
      answer: t("≈ 640 dies (before yield losses)", "≈ 640 die (sebelum kerugian yield)"),
    },
  ],

  applications: [
    t(
      "Each step of the loop has its own tool families: deposition (CVD, ALD, PVD), lithography scanners, etch chambers, implanters, cleaning tools, CMP polishers and metrology systems.",
      "Setiap langkah siklus memiliki keluarga peralatannya sendiri: deposisi (CVD, ALD, PVD), scanner litografi, chamber etsa, implanter, peralatan pembersih, mesin poles CMP, dan sistem metrologi.",
    ),
    t(
      "Because a wafer revisits tools many times, one drifting tool can affect many layers; that is why equipment engineers watch tool health so closely.",
      "Karena wafer mendatangi peralatan berkali-kali, satu peralatan yang bergeser kinerjanya dapat memengaruhi banyak lapisan; itulah sebabnya equipment engineer memantau kesehatan peralatan dengan sangat cermat.",
    ),
    t(
      "Wafers travel between tools in sealed carriers (FOUPs for 300 mm) moved by automated overhead transport.",
      "Wafer berpindah antarperalatan di dalam wadah tertutup (FOUP untuk 300 mm) yang dipindahkan oleh transport otomatis di atas (overhead).",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Thinking a chip is made in one machine.", "Mengira chip dibuat di satu mesin."),
      correction: t("A wafer passes through hundreds of steps on many different tools.", "Wafer melewati ratusan langkah pada banyak peralatan yang berbeda."),
    },
    {
      mistake: t("Dividing wafer area by die area and calling it the die count.", "Membagi luas wafer dengan luas die dan menyebutnya jumlah die."),
      correction: t("Edge dies are incomplete; use the edge-corrected estimate, then apply yield.", "Die di tepi tidak utuh; gunakan perkiraan dengan koreksi tepi, lalu terapkan yield."),
    },
    {
      mistake: t("Confusing polysilicon feedstock with the single-crystal wafer.", "Tertukar antara bahan baku polisilikon dan wafer kristal tunggal."),
      correction: t("Polysilicon is melted and regrown as one crystal before slicing.", "Polisilikon dilelehkan dan ditumbuhkan kembali menjadi satu kristal sebelum dipotong."),
    },
  ],

  exercises: [
    {
      prompt: t("How many times larger is a 300 mm wafer's area than a 200 mm wafer's?", "Berapa kali lebih besar luas wafer 300 mm dibanding wafer 200 mm?"),
      hint: t("Area scales with diameter squared.", "Luas sebanding dengan kuadrat diameter."),
      solution: t("(300/200)² = 2.25.", "(300/200)² = 2,25."),
    },
    {
      prompt: t("List the steps of one front-end loop in order.", "Sebutkan langkah-langkah satu siklus front-end secara berurutan."),
      solution: t(
        "Deposit/grow film → lithography → etch → (implant) → strip and clean → CMP → metrology.",
        "Deposisi/tumbuhkan film → litografi → etsa → (implantasi) → lepas resist dan bersihkan → CMP → metrologi.",
      ),
    },
  ],

  knowledgeCheck: [
    {
      question: t("The Czochralski method produces…", "Metode Czochralski menghasilkan…"),
      options: [t("polysilicon chunks", "bongkahan polisilikon"), t("a single-crystal ingot", "ingot kristal tunggal"), t("finished chips", "chip jadi"), t("photoresist", "photoresist")],
      correctIndex: 1,
      explanation: t("A seed is pulled from molten silicon, growing one continuous crystal.", "Benih ditarik dari silikon cair, menumbuhkan satu kristal yang menyatu."),
    },
    {
      question: t("Which step transfers a resist pattern into the underlying film?", "Langkah mana yang memindahkan pola resist ke film di bawahnya?"),
      options: [t("Deposition", "Deposisi"), t("Etch", "Etsa"), t("CMP", "CMP"), t("Metrology", "Metrologi")],
      correctIndex: 1,
      explanation: t("Etching removes film where the resist does not protect it.", "Etsa menghilangkan film di bagian yang tidak dilindungi resist."),
    },
    {
      question: t("Why are many tool types visited repeatedly by the same wafer?", "Mengapa banyak jenis peralatan didatangi berulang kali oleh wafer yang sama?"),
      options: [
        t("To fix mistakes", "Untuk memperbaiki kesalahan"),
        t("Chips are built layer by layer with a repeating loop", "Chip dibangun lapis demi lapis dengan siklus berulang"),
        t("To cool the wafer", "Untuk mendinginkan wafer"),
        t("Because tools are slow", "Karena peralatan lambat"),
      ],
      correctIndex: 1,
      explanation: t("Each layer needs deposition, patterning, etching and so on.", "Setiap lapisan membutuhkan deposisi, pembentukan pola, etsa, dan seterusnya."),
    },
  ],

  summary: [
    t("Silica → metallurgical Si → ultra-pure polysilicon → CZ single-crystal ingot.", "Silika → Si metalurgi → polisilikon ultra-murni → ingot kristal tunggal CZ."),
    t("Ingots are sliced, lapped, etched and polished into wafers (300 mm ≈ 0.775 mm thick).", "Ingot dipotong, di-lapping, dietsa, dan dipoles menjadi wafer (300 mm ≈ 0,775 mm tebal)."),
    t("Front-end loop: deposit, lithography, etch, implant, clean, CMP, measure, repeat.", "Siklus front-end: deposisi, litografi, etsa, implantasi, bersihkan, CMP, ukur, ulangi."),
    t("Dies per wafer depend on die size and edge losses.", "Jumlah die per wafer bergantung pada ukuran die dan kerugian di tepi."),
  ],

  references: [
    { title: "Micro/Nano Processing Technology (6.152J)", publisher: "MIT OpenCourseWare", url: "https://ocw.mit.edu/courses/6-152j-micro-nano-processing-technology-fall-2005/", verifiedOn: VERIFIED },
    { title: "University Physics Volume 3, 9.7 Semiconductor Devices", publisher: "OpenStax", url: "https://openstax.org/books/university-physics-volume-3/pages/9-7-semiconductor-devices", verifiedOn: VERIFIED },
  ],
};
