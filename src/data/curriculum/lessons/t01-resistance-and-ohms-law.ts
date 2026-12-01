import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

export const resistanceAndOhmsLaw: Lesson = {
  slug: "resistance-and-ohms-law",
  title: t("Resistance and Ohm's Law", "Hambatan dan Hukum Ohm"),
  difficulty: "beginner",
  estimatedMinutes: 45,
  topics: ["Resistance", "Ohm's Law", "Resistors"],

  introduction: [
    t(
      "You now know that voltage pushes charge and current is the resulting flow. The missing piece is how much a component opposes that flow. This is resistance, and the simple rule that links all three, Ohm's law, is the most used equation in electrical troubleshooting.",
      "Anda sekarang tahu bahwa tegangan mendorong muatan dan arus adalah aliran yang dihasilkannya. Bagian yang belum ada adalah seberapa besar suatu komponen melawan aliran itu. Inilah hambatan, dan aturan sederhana yang menghubungkan ketiganya, hukum Ohm, adalah persamaan yang paling sering digunakan dalam troubleshooting kelistrikan.",
    ),
    t(
      "By the end you will be able to predict a current from a voltage, check whether a measured value makes sense, and recognise when Ohm's law does not apply.",
      "Di akhir pelajaran Anda akan mampu memprediksi arus dari tegangan, memeriksa apakah nilai terukur masuk akal, dan mengenali kapan hukum Ohm tidak berlaku.",
    ),
  ],

  objectives: [
    t("Define resistance and its unit, the ohm.", "Mendefinisikan hambatan dan satuannya, ohm."),
    t("Explain how material, length, cross-section and temperature affect resistance.", "Menjelaskan pengaruh bahan, panjang, luas penampang, dan suhu terhadap hambatan."),
    t("Use V = I × R and its rearrangements to find any one quantity from the other two.", "Menggunakan V = I × R dan bentuk susunannya untuk mencari satu besaran dari dua besaran lainnya."),
    t("Read a V–I graph and tell an ohmic from a non-ohmic component.", "Membaca grafik V–I dan membedakan komponen ohmik dari non-ohmik."),
    t("Measure resistance safely with a multimeter.", "Mengukur hambatan dengan aman menggunakan multimeter."),
  ],

  explanation: [
    { type: "heading", text: t("What resistance is", "Apa itu hambatan") },
    {
      type: "paragraph",
      text: t(
        "As free electrons drift through a material they collide with its atoms, losing energy as heat. Resistance (R) measures how strongly a component opposes current. Its unit is the ohm (Ω): a component has 1 Ω when 1 V across it drives 1 A through it.",
        "Saat elektron bebas bergerak melalui suatu bahan, elektron bertumbukan dengan atom-atomnya dan kehilangan energi dalam bentuk panas. Hambatan (R) mengukur seberapa kuat suatu komponen melawan arus. Satuannya adalah ohm (Ω): sebuah komponen bernilai 1 Ω jika tegangan 1 V padanya menghasilkan arus 1 A.",
      ),
    },
    {
      type: "callout",
      tone: "analogy",
      text: t(
        "In the water picture, resistance is a narrow section of pipe. With the same pump pressure, a narrower pipe lets less water through.",
        "Dalam gambaran air, hambatan adalah bagian pipa yang menyempit. Dengan tekanan pompa yang sama, pipa yang lebih sempit meloloskan air lebih sedikit.",
      ),
    },
    { type: "heading", text: t("What sets the resistance of a wire", "Apa yang menentukan hambatan kawat") },
    {
      type: "paragraph",
      text: t(
        "Four things matter. Material: each material has a resistivity ρ (rho); copper is about 1.68 × 10⁻⁸ Ω·m at 20 °C, which is why it is used for wiring. Length: a longer wire means more collisions, so R grows in proportion to length. Cross-sectional area: a thicker wire gives more paths, so R falls as area grows. Temperature: in metals, resistance rises as temperature rises.",
        "Empat hal berpengaruh. Bahan: setiap bahan memiliki resistivitas ρ (rho); tembaga sekitar 1,68 × 10⁻⁸ Ω·m pada 20 °C, itulah sebabnya tembaga dipakai untuk kabel. Panjang: kawat yang lebih panjang berarti lebih banyak tumbukan, sehingga R bertambah sebanding dengan panjang. Luas penampang: kawat yang lebih tebal memberi lebih banyak jalur, sehingga R berkurang saat luas bertambah. Suhu: pada logam, hambatan naik ketika suhu naik.",
      ),
    },
    {
      type: "diagram",
      diagram: "wire-resistance",
      caption: t(
        "Doubling the length doubles R; doubling the area halves R.",
        "Menggandakan panjang menggandakan R; menggandakan luas membuat R menjadi setengah.",
      ),
    },
    { type: "heading", text: t("Ohm's law", "Hukum Ohm") },
    {
      type: "paragraph",
      text: t(
        "For many components the current is directly proportional to the voltage: double the voltage and the current doubles. The constant that links them is the resistance: V = I × R. The same relation rearranged gives I = V / R (current from voltage) and R = V / I (resistance from a measured voltage and current).",
        "Pada banyak komponen, arus berbanding lurus dengan tegangan: gandakan tegangan maka arus menjadi dua kali lipat. Konstanta yang menghubungkan keduanya adalah hambatan: V = I × R. Hubungan yang sama jika disusun ulang menjadi I = V / R (arus dari tegangan) dan R = V / I (hambatan dari tegangan dan arus terukur).",
      ),
    },
    {
      type: "diagram",
      diagram: "ohms-law-graph",
      caption: t(
        "V–I lines for two resistors. The steeper line carries more current per volt, so it has lower resistance.",
        "Garis V–I untuk dua resistor. Garis yang lebih curam membawa arus lebih besar per volt, jadi hambatannya lebih rendah.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "A component that follows a straight line through the origin is called ohmic. Many do not: a diode passes almost no current until a threshold voltage, and a lamp filament's resistance rises sharply as it heats up. For those, R = V / I gives a value that holds only at that one operating point.",
        "Komponen yang mengikuti garis lurus melalui titik nol disebut ohmik. Banyak yang tidak: dioda hampir tidak meloloskan arus sampai tegangan ambang, dan hambatan filamen lampu naik tajam saat memanas. Untuk komponen seperti itu, R = V / I hanya berlaku pada satu titik kerja tersebut.",
      ),
    },
    { type: "heading", text: t("Resistors", "Resistor") },
    {
      type: "paragraph",
      text: t(
        "A resistor is a component made to have a known resistance. It limits current (for example to protect an LED), sets voltage levels, and converts a sensor's current into a voltage a controller can read. Resistors are marked with a value and a tolerance, e.g. 1 kΩ ± 5 %, meaning the real value lies between 950 Ω and 1050 Ω.",
        "Resistor adalah komponen yang dibuat untuk memiliki hambatan yang diketahui. Resistor membatasi arus (misalnya untuk melindungi LED), mengatur tingkat tegangan, dan mengubah arus sensor menjadi tegangan yang dapat dibaca controller. Resistor ditandai dengan nilai dan toleransi, misalnya 1 kΩ ± 5 %, artinya nilai sebenarnya berada antara 950 Ω dan 1050 Ω.",
      ),
    },
    { type: "heading", text: t("Measuring resistance", "Mengukur hambatan") },
    {
      type: "paragraph",
      text: t(
        "A multimeter on its Ω range measures resistance by sending a small current of its own through the component. The circuit must therefore be switched off, and ideally the component is disconnected on one side so other parallel paths do not falsify the reading. A reading of \"OL\" (overload) means the resistance is above the range, as with an open circuit or broken wire; a reading near 0 Ω means continuity.",
        "Multimeter pada rentang Ω mengukur hambatan dengan mengalirkan arus kecil miliknya sendiri melalui komponen. Karena itu rangkaian harus dimatikan, dan sebaiknya satu sisi komponen dilepas agar jalur paralel lain tidak membuat pembacaan salah. Pembacaan \"OL\" (overload) berarti hambatan melebihi rentang, seperti pada rangkaian terbuka atau kabel putus; pembacaan mendekati 0 Ω berarti ada kontinuitas.",
      ),
    },
    {
      type: "callout",
      tone: "safety",
      text: t(
        "Never measure resistance on a powered circuit. Besides damaging the meter, the reading is meaningless. Practise on loose resistors and battery circuits with the battery removed.",
        "Jangan pernah mengukur hambatan pada rangkaian yang bertegangan. Selain dapat merusak alat ukur, hasilnya juga tidak bermakna. Berlatihlah pada resistor lepas dan rangkaian baterai dengan baterai dilepas.",
      ),
    },
  ],

  terminology: [
    { term: t("Resistance (R)", "Hambatan (R)"), definition: t("Opposition to current; measured in ohms (Ω = V/A).", "Perlawanan terhadap arus; diukur dalam ohm (Ω = V/A).") },
    { term: t("Resistivity (ρ)", "Resistivitas (ρ)"), definition: t("A material property: the resistance of a 1 m cube; unit Ω·m.", "Sifat bahan: hambatan sebuah kubus 1 m; satuan Ω·m.") },
    { term: t("Ohm's law", "Hukum Ohm"), definition: t("V = I × R for components whose current is proportional to voltage.", "V = I × R untuk komponen yang arusnya sebanding dengan tegangan.") },
    { term: t("Ohmic component", "Komponen ohmik"), definition: t("A component with a straight-line V–I graph through the origin.", "Komponen dengan grafik V–I berupa garis lurus melalui titik nol.") },
    { term: t("Resistor", "Resistor"), definition: t("A component made to have a specific resistance.", "Komponen yang dibuat untuk memiliki hambatan tertentu.") },
    { term: t("Tolerance", "Toleransi"), definition: t("The allowed deviation of a component's real value from its marked value.", "Penyimpangan yang diizinkan antara nilai sebenarnya dan nilai yang tertera pada komponen.") },
    { term: t("Continuity", "Kontinuitas"), definition: t("An unbroken, low-resistance path between two points.", "Jalur tanpa putus dengan hambatan rendah antara dua titik.") },
    { term: t("Short circuit", "Hubung singkat"), definition: t("An unintended near-zero-resistance path, causing very high current.", "Jalur yang tidak disengaja dengan hambatan mendekati nol, menyebabkan arus sangat tinggi.") },
  ],

  equations: [
    {
      expression: "V = I × R",
      meaning: t("Ohm's law. Rearranged: I = V / R and R = V / I.", "Hukum Ohm. Bentuk susunan: I = V / R dan R = V / I."),
      variables: [
        { symbol: "V", name: t("Voltage across the component", "Tegangan pada komponen"), unit: "V" },
        { symbol: "I", name: t("Current through the component", "Arus melalui komponen"), unit: "A" },
        { symbol: "R", name: t("Resistance", "Hambatan"), unit: "Ω" },
      ],
    },
    {
      expression: "R = ρ × L / A",
      meaning: t("Resistance of a uniform wire from its material, length and cross-section.", "Hambatan kawat seragam berdasarkan bahan, panjang, dan luas penampangnya."),
      variables: [
        { symbol: "ρ", name: t("Resistivity", "Resistivitas"), unit: "Ω·m" },
        { symbol: "L", name: t("Length", "Panjang"), unit: "m" },
        { symbol: "A", name: t("Cross-sectional area", "Luas penampang"), unit: "m²" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Current through a resistor", "Arus melalui resistor"),
      problem: t("A 240 Ω resistor is connected to a 12 V supply. What current flows?", "Resistor 240 Ω dihubungkan ke catu 12 V. Berapa arus yang mengalir?"),
      steps: [t("I = V / R", "I = V / R"), t("I = 12 V / 240 Ω = 0.05 A", "I = 12 V / 240 Ω = 0,05 A")],
      answer: t("0.05 A = 50 mA", "0,05 A = 50 mA"),
    },
    {
      title: t("Resistance from a measurement", "Hambatan dari hasil pengukuran"),
      problem: t(
        "A heater element has 24 V across it and draws 2 A. What is its resistance at that operating point?",
        "Sebuah elemen heater memiliki tegangan 24 V dan menarik arus 2 A. Berapa hambatannya pada titik kerja tersebut?",
      ),
      steps: [t("R = V / I", "R = V / I"), t("R = 24 V / 2 A", "R = 24 V / 2 A")],
      answer: t("12 Ω", "12 Ω"),
    },
    {
      title: t("Resistance of a cable", "Hambatan sebuah kabel"),
      problem: t(
        "What is the resistance of 10 m of copper wire with a 1 mm² cross-section at 20 °C?",
        "Berapa hambatan kawat tembaga sepanjang 10 m dengan luas penampang 1 mm² pada 20 °C?",
      ),
      steps: [
        t("Convert area: 1 mm² = 1 × 10⁻⁶ m².", "Konversi luas: 1 mm² = 1 × 10⁻⁶ m²."),
        t("R = ρ × L / A = 1.68 × 10⁻⁸ Ω·m × 10 m / 1 × 10⁻⁶ m².", "R = ρ × L / A = 1,68 × 10⁻⁸ Ω·m × 10 m / 1 × 10⁻⁶ m²."),
        t("R = 0.168 Ω.", "R = 0,168 Ω."),
      ],
      answer: t(
        "≈ 0.17 Ω. Small, but at 10 A it would drop about 1.7 V, which matters on a 24 V circuit.",
        "≈ 0,17 Ω. Kecil, tetapi pada arus 10 A akan terjadi penurunan tegangan sekitar 1,7 V, dan itu berpengaruh pada rangkaian 24 V.",
      ),
    },
  ],

  applications: [
    t(
      "Temperature sensors called RTDs rely on resistance rising with temperature. A Pt100 is a platinum element of 100 Ω at 0 °C; the controller converts its resistance into a temperature reading.",
      "Sensor suhu yang disebut RTD bekerja berdasarkan hambatan yang naik seiring suhu. Pt100 adalah elemen platina bernilai 100 Ω pada 0 °C; controller mengubah hambatannya menjadi pembacaan suhu.",
    ),
    t(
      "Resistive heaters warm chamber walls, gas lines and wafer chucks. Comparing a heater's measured resistance (power off) with its specification is a standard first check when a zone will not reach temperature.",
      "Heater resistif memanaskan dinding chamber, saluran gas, dan wafer chuck. Membandingkan hambatan heater yang terukur (dalam keadaan mati) dengan spesifikasinya adalah pemeriksaan awal yang umum ketika suatu zona tidak mencapai suhunya.",
    ),
    t(
      "A 4–20 mA sensor signal is often read by passing it through a precision resistor: 20 mA through 250 Ω gives 5 V, 4 mA gives 1 V. That is Ohm's law inside the controller.",
      "Sinyal sensor 4–20 mA sering dibaca dengan melewatkannya melalui resistor presisi: 20 mA melalui 250 Ω menghasilkan 5 V, 4 mA menghasilkan 1 V. Itulah hukum Ohm di dalam controller.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Measuring resistance with the circuit powered.", "Mengukur hambatan saat rangkaian bertegangan."),
      correction: t("Switch off and isolate first; the meter supplies its own test current.", "Matikan dan isolasi terlebih dahulu; multimeter menyediakan arus ujinya sendiri."),
    },
    {
      mistake: t("Plugging kΩ or mA into V = I × R without converting.", "Memasukkan kΩ atau mA ke V = I × R tanpa dikonversi."),
      correction: t("Convert to V, A and Ω first, or keep a consistent set such as V, mA and kΩ.", "Konversikan ke V, A, dan Ω terlebih dahulu, atau gunakan set yang konsisten seperti V, mA, dan kΩ."),
    },
    {
      mistake: t("Applying one resistance value to a lamp or diode at every voltage.", "Menggunakan satu nilai hambatan untuk lampu atau dioda pada semua tegangan."),
      correction: t("Non-ohmic parts change resistance with operating point. Use their V–I curve.", "Komponen non-ohmik berubah hambatannya sesuai titik kerja. Gunakan kurva V–I-nya."),
    },
    {
      mistake: t("Reading \"OL\" as zero.", "Mengartikan \"OL\" sebagai nol."),
      correction: t("OL means above range, an open circuit. Zero ohms means continuity.", "OL berarti di atas rentang, yaitu rangkaian terbuka. Nol ohm berarti ada kontinuitas."),
    },
  ],

  exercises: [
    {
      prompt: t("What current flows through a 1 kΩ resistor connected to 5 V?", "Berapa arus yang mengalir melalui resistor 1 kΩ yang dihubungkan ke 5 V?"),
      hint: t("1 kΩ = 1000 Ω.", "1 kΩ = 1000 Ω."),
      solution: t("I = 5 V / 1000 Ω = 0.005 A = 5 mA.", "I = 5 V / 1000 Ω = 0,005 A = 5 mA."),
    },
    {
      prompt: t("What voltage appears across a 250 Ω resistor carrying 12 mA?", "Berapa tegangan pada resistor 250 Ω yang dialiri arus 12 mA?"),
      solution: t("V = 0.012 A × 250 Ω = 3 V.", "V = 0,012 A × 250 Ω = 3 V."),
    },
    {
      prompt: t(
        "A heater rated 12 Ω reads OL on the multimeter (power off, disconnected). What does this suggest?",
        "Sebuah heater dengan rating 12 Ω terbaca OL pada multimeter (dalam keadaan mati, terlepas). Apa artinya?",
      ),
      solution: t(
        "The element is open: broken internally or at its connection. It cannot draw current, so the zone will not heat.",
        "Elemennya terbuka: putus di dalam atau di sambungannya. Elemen tidak dapat menarik arus, sehingga zona tidak akan panas.",
      ),
    },
  ],

  knowledgeCheck: [
    {
      question: t("If the voltage across a fixed resistor is doubled, the current…", "Jika tegangan pada resistor tetap digandakan, arusnya…"),
      options: [t("halves", "menjadi setengah"), t("stays the same", "tetap sama"), t("doubles", "menjadi dua kali lipat"), t("quadruples", "menjadi empat kali lipat")],
      correctIndex: 2,
      explanation: t("With R fixed, I = V / R is proportional to V.", "Dengan R tetap, I = V / R sebanding dengan V."),
    },
    {
      question: t("A 24 V supply drives 0.5 A through a load. Its resistance is…", "Catu 24 V mengalirkan arus 0,5 A melalui beban. Hambatannya adalah…"),
      options: [t("12 Ω", "12 Ω"), t("48 Ω", "48 Ω"), t("24.5 Ω", "24,5 Ω"), t("0.02 Ω", "0,02 Ω")],
      correctIndex: 1,
      explanation: t("R = V / I = 24 / 0.5 = 48 Ω.", "R = V / I = 24 / 0,5 = 48 Ω."),
    },
    {
      question: t("Which change lowers the resistance of a copper wire?", "Perubahan mana yang menurunkan hambatan kawat tembaga?"),
      options: [t("Making it longer", "Membuatnya lebih panjang"), t("Making it thicker", "Membuatnya lebih tebal"), t("Heating it", "Memanaskannya"), t("Replacing it with steel", "Menggantinya dengan baja")],
      correctIndex: 1,
      explanation: t("A larger cross-sectional area gives lower resistance (R = ρL/A).", "Luas penampang yang lebih besar menghasilkan hambatan lebih rendah (R = ρL/A)."),
    },
    {
      question: t("Why must the circuit be off when measuring resistance?", "Mengapa rangkaian harus mati saat mengukur hambatan?"),
      options: [
        t("The meter uses its own small current; circuit voltage falsifies the reading and can damage the meter.", "Multimeter menggunakan arus kecilnya sendiri; tegangan rangkaian membuat pembacaan salah dan dapat merusak alat ukur."),
        t("Resistance only exists when there is no current.", "Hambatan hanya ada ketika tidak ada arus."),
        t("It is only a convention.", "Itu hanya kebiasaan."),
        t("So the resistor cools to 0 °C.", "Agar resistor mendingin sampai 0 °C."),
      ],
      correctIndex: 0,
      explanation: t(
        "An ohmmeter injects a known test current. Any external voltage adds an unknown current and can overload the meter.",
        "Ohmmeter menyuntikkan arus uji yang diketahui. Tegangan dari luar menambah arus yang tidak diketahui dan dapat membebani alat ukur.",
      ),
    },
  ],

  summary: [
    t("Resistance opposes current and is measured in ohms (Ω = V/A).", "Hambatan melawan arus dan diukur dalam ohm (Ω = V/A)."),
    t("A wire's resistance rises with length and temperature and falls with cross-section: R = ρL/A.", "Hambatan kawat naik seiring panjang dan suhu, dan turun seiring luas penampang: R = ρL/A."),
    t("Ohm's law V = I × R links voltage, current and resistance; rearrange it for any unknown.", "Hukum Ohm V = I × R menghubungkan tegangan, arus, dan hambatan; susun ulang untuk mencari besaran yang tidak diketahui."),
    t("Ohmic parts give a straight V–I line; lamps and diodes do not.", "Komponen ohmik menghasilkan garis V–I lurus; lampu dan dioda tidak."),
    t("Measure resistance only with power off; OL means open, ~0 Ω means continuity.", "Ukur hambatan hanya saat daya mati; OL berarti terbuka, ~0 Ω berarti ada kontinuitas."),
  ],

  references: [
    { title: "University Physics Volume 2, Chapter 9: Current and Resistance", publisher: "OpenStax", url: "https://openstax.org/books/university-physics-volume-2/pages/9-introduction", verifiedOn: "2026-11-29" },
    { title: "How Voltage, Current, and Resistance Relate (Ohm's Law)", publisher: "All About Circuits", url: "https://www.allaboutcircuits.com/textbook/direct-current/chpt-2/voltage-current-resistance-relate/", verifiedOn: "2026-11-29" },
    { title: "Lessons in Electric Circuits, Volume I: DC", publisher: "All About Circuits", url: "https://www.allaboutcircuits.com/textbook/direct-current/", verifiedOn: "2026-11-29" },
  ],
};
