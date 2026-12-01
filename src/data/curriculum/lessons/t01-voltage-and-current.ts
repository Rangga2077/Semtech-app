import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

export const voltageAndCurrent: Lesson = {
  slug: "voltage-and-current",
  title: t("Electric Charge, Current and Voltage", "Muatan Listrik, Arus, dan Tegangan"),
  difficulty: "beginner",
  estimatedMinutes: 40,
  topics: ["Voltage", "Current", "AC and DC"],

  introduction: [
    t(
      "Almost every fault you will diagnose on semiconductor equipment involves electricity somewhere: a sensor with no signal, a valve that will not open, a pump that trips. To reason about any of them you need two ideas first: current (how much charge flows) and voltage (how strongly it is pushed).",
      "Hampir setiap gangguan yang akan Anda diagnosis pada peralatan semikonduktor melibatkan listrik di suatu tempat: sensor tanpa sinyal, valve yang tidak mau membuka, pompa yang trip. Untuk menalar semua itu, Anda membutuhkan dua konsep terlebih dahulu: arus (berapa banyak muatan yang mengalir) dan tegangan (seberapa kuat muatan itu didorong).",
    ),
    t(
      "We start from electric charge itself and build up to a complete circuit, then look at how a technician measures both quantities safely.",
      "Kita mulai dari muatan listrik itu sendiri dan membangun hingga rangkaian yang lengkap, lalu melihat bagaimana teknisi mengukur kedua besaran tersebut dengan aman.",
    ),
  ],

  objectives: [
    t("Describe electric charge and its unit, the coulomb.", "Menjelaskan muatan listrik dan satuannya, coulomb."),
    t("Define current as the rate of flow of charge and calculate it with I = Q / t.", "Mendefinisikan arus sebagai laju aliran muatan dan menghitungnya dengan I = Q / t."),
    t("Define voltage as energy per unit charge and calculate it with V = W / Q.", "Mendefinisikan tegangan sebagai energi per satuan muatan dan menghitungnya dengan V = W / Q."),
    t("Explain why a circuit must be a closed loop for current to flow.", "Menjelaskan mengapa rangkaian harus berupa loop tertutup agar arus dapat mengalir."),
    t("State how a voltmeter and an ammeter are connected.", "Menyebutkan cara menghubungkan voltmeter dan amperemeter."),
    t("Tell DC from AC.", "Membedakan DC dan AC."),
  ],

  explanation: [
    { type: "heading", text: t("Electric charge", "Muatan listrik") },
    {
      type: "paragraph",
      text: t(
        "All matter is made of atoms. Each atom has a nucleus with positively charged protons and, around it, negatively charged electrons. Charges of the same sign repel; opposite signs attract. Charge is measured in coulombs (C). One electron carries about 1.602 × 10⁻¹⁹ C, so one coulomb is the charge of roughly 6.24 × 10¹⁸ electrons.",
        "Semua materi tersusun dari atom. Setiap atom memiliki inti dengan proton bermuatan positif dan, di sekelilingnya, elektron bermuatan negatif. Muatan sejenis saling tolak; muatan berlawanan saling tarik. Muatan diukur dalam coulomb (C). Satu elektron membawa sekitar 1,602 × 10⁻¹⁹ C, sehingga satu coulomb adalah muatan dari kira-kira 6,24 × 10¹⁸ elektron.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "In metals such as copper, some electrons are only loosely held and can drift from atom to atom. These free electrons make metals good conductors. In insulators such as rubber or glass, electrons are tightly bound, so charge cannot move easily.",
        "Pada logam seperti tembaga, sebagian elektron hanya terikat lemah dan dapat berpindah dari atom ke atom. Elektron bebas inilah yang membuat logam menjadi konduktor yang baik. Pada isolator seperti karet atau kaca, elektron terikat kuat sehingga muatan tidak mudah bergerak.",
      ),
    },
    { type: "heading", text: t("Current: charge in motion", "Arus: muatan yang bergerak") },
    {
      type: "paragraph",
      text: t(
        "Electric current is the amount of charge passing a point each second. Its unit, the ampere (A), is one coulomb per second. If 2 C pass through a wire in 1 s, the current is 2 A. Small currents are written in milliamperes (mA) or microamperes (µA).",
        "Arus listrik adalah jumlah muatan yang melewati suatu titik setiap detik. Satuannya, ampere (A), adalah satu coulomb per sekon. Jika 2 C melewati kawat dalam 1 s, arusnya 2 A. Arus kecil ditulis dalam miliampere (mA) atau mikroampere (µA).",
      ),
    },
    {
      type: "callout",
      tone: "note",
      text: t(
        "Conventional current is drawn flowing from + to −. Electrons actually drift the other way, from − to +. Circuit diagrams and calculations use conventional current; the direction choice does not change any result.",
        "Arus konvensional digambarkan mengalir dari + ke −. Elektron sebenarnya bergerak ke arah sebaliknya, dari − ke +. Diagram rangkaian dan perhitungan menggunakan arus konvensional; pilihan arah ini tidak mengubah hasil apa pun.",
      ),
    },
    { type: "heading", text: t("Voltage: the push", "Tegangan: dorongannya") },
    {
      type: "paragraph",
      text: t(
        "Charges do not move on their own; something must give them energy. Voltage (potential difference) is the energy given to, or released by, each coulomb of charge between two points. Its unit, the volt (V), is one joule per coulomb. A 12 V battery gives 12 J of energy to every coulomb it pushes around a circuit.",
        "Muatan tidak bergerak dengan sendirinya; harus ada yang memberinya energi. Tegangan (beda potensial) adalah energi yang diberikan kepada, atau dilepaskan oleh, setiap coulomb muatan di antara dua titik. Satuannya, volt (V), adalah satu joule per coulomb. Baterai 12 V memberikan energi 12 J kepada setiap coulomb yang didorongnya mengelilingi rangkaian.",
      ),
    },
    {
      type: "callout",
      tone: "analogy",
      text: t(
        "Water analogy: voltage is like the pressure difference produced by a pump, current is like the flow rate of water in the pipe. A pressure difference with a closed valve gives no flow, just as a battery with an open switch gives voltage but no current. Analogies help at first but break down later, so treat this one as a starting point.",
        "Analogi air: tegangan seperti beda tekanan yang dihasilkan pompa, arus seperti laju aliran air di dalam pipa. Beda tekanan dengan valve tertutup tidak menghasilkan aliran, sama seperti baterai dengan sakelar terbuka memiliki tegangan tetapi tidak ada arus. Analogi membantu di awal tetapi tidak berlaku sepenuhnya di tahap lanjut, jadi anggaplah ini sebagai titik awal.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "Voltage is always between two points. \"The sensor output is 5 V\" really means 5 V between the output terminal and a reference point called ground or common (0 V).",
        "Tegangan selalu berada di antara dua titik. \"Output sensor 5 V\" sebenarnya berarti 5 V antara terminal output dan titik acuan yang disebut ground atau common (0 V).",
      ),
    },
    { type: "heading", text: t("A complete circuit", "Rangkaian yang lengkap") },
    {
      type: "paragraph",
      text: t(
        "Current flows only around a closed loop: from the source, through the load (a lamp, motor or heater), and back to the source. Open the loop anywhere (a switch, a broken wire, a loose connector) and the current stops everywhere in that loop at once. Current is not used up by the load; the same current leaves and returns. What the load uses is energy.",
        "Arus hanya mengalir dalam loop tertutup: dari sumber, melalui beban (lampu, motor, atau heater), dan kembali ke sumber. Buka loop di titik mana pun (sakelar, kabel putus, konektor longgar) dan arus berhenti di seluruh loop itu sekaligus. Arus tidak habis dipakai oleh beban; arus yang sama keluar dan kembali. Yang digunakan oleh beban adalah energinya.",
      ),
    },
    {
      type: "diagram",
      diagram: "simple-circuit",
      caption: t(
        "A source, switch and lamp in one closed loop. Arrows show conventional current.",
        "Sumber, sakelar, dan lampu dalam satu loop tertutup. Panah menunjukkan arus konvensional.",
      ),
    },
    { type: "heading", text: t("Measuring voltage and current", "Mengukur tegangan dan arus") },
    {
      type: "paragraph",
      text: t(
        "A voltmeter compares two points, so it is connected across (in parallel with) the component. An ammeter must have the current pass through it, so the circuit is opened and the ammeter is inserted in series. A digital multimeter does both, but the probe sockets and range must match the measurement.",
        "Voltmeter membandingkan dua titik, sehingga dihubungkan melintang (paralel) terhadap komponen. Amperemeter harus dilewati arus, sehingga rangkaian dibuka dan amperemeter disisipkan secara seri. Multimeter digital dapat melakukan keduanya, tetapi soket probe dan rentang ukurnya harus sesuai dengan pengukuran.",
      ),
    },
    {
      type: "diagram",
      diagram: "meter-connections",
      caption: t(
        "Voltmeter across the load (parallel); ammeter in the loop (series).",
        "Voltmeter melintang beban (paralel); amperemeter di dalam loop (seri).",
      ),
    },
    {
      type: "callout",
      tone: "safety",
      text: t(
        "Practise only on low-voltage battery circuits (≤ 12 V). Never probe mains wiring or equipment cabinets: that is work for trained, authorised people following lock-out/tag-out procedures. An ammeter connected across a voltage source is a short circuit and can destroy the meter.",
        "Berlatihlah hanya pada rangkaian baterai tegangan rendah (≤ 12 V). Jangan pernah mengukur instalasi listrik PLN atau kabinet peralatan: itu adalah pekerjaan orang terlatih dan berwenang yang mengikuti prosedur lock-out/tag-out. Amperemeter yang dihubungkan melintang sumber tegangan sama dengan hubung singkat dan dapat merusak alat ukur.",
      ),
    },
    { type: "heading", text: t("DC and AC", "DC dan AC") },
    {
      type: "paragraph",
      text: t(
        "Direct current (DC) flows in one direction at a steady value; batteries and the 24 V supplies in equipment control cabinets are DC. Alternating current (AC) reverses direction many times per second; building mains is AC at 50 Hz or 60 Hz depending on the country (Taiwan uses 60 Hz, Indonesia 50 Hz). This lesson works only with DC.",
        "Arus searah (DC) mengalir dalam satu arah dengan nilai tetap; baterai dan catu daya 24 V di kabinet kontrol peralatan adalah DC. Arus bolak-balik (AC) berbalik arah berkali-kali per detik; listrik gedung adalah AC dengan frekuensi 50 Hz atau 60 Hz tergantung negaranya (Taiwan menggunakan 60 Hz, Indonesia 50 Hz). Pelajaran ini hanya membahas DC.",
      ),
    },
  ],

  terminology: [
    { term: t("Electric charge (Q)", "Muatan listrik (Q)"), definition: t("A property of particles that causes electric forces; measured in coulombs (C).", "Sifat partikel yang menimbulkan gaya listrik; diukur dalam coulomb (C).") },
    { term: t("Conductor", "Konduktor"), definition: t("A material in which charge moves easily, e.g. copper.", "Bahan yang memungkinkan muatan bergerak dengan mudah, misalnya tembaga.") },
    { term: t("Insulator", "Isolator"), definition: t("A material in which charge cannot move easily, e.g. rubber.", "Bahan yang tidak memungkinkan muatan bergerak dengan mudah, misalnya karet.") },
    { term: t("Current (I)", "Arus (I)"), definition: t("Rate of flow of charge; measured in amperes (A = C/s).", "Laju aliran muatan; diukur dalam ampere (A = C/s).") },
    { term: t("Voltage (V)", "Tegangan (V)"), definition: t("Energy per unit charge between two points; measured in volts (V = J/C).", "Energi per satuan muatan di antara dua titik; diukur dalam volt (V = J/C).") },
    { term: t("Ground / common", "Ground / common"), definition: t("The reference point defined as 0 V.", "Titik acuan yang ditetapkan sebagai 0 V.") },
    { term: t("Closed circuit", "Rangkaian tertutup"), definition: t("An unbroken loop through which current can flow.", "Loop tanpa putus yang dapat dilalui arus.") },
    { term: t("Open circuit", "Rangkaian terbuka"), definition: t("A loop with a break; no current flows.", "Loop yang terputus; tidak ada arus yang mengalir.") },
    { term: t("Series / parallel", "Seri / paralel"), definition: t("In series, components share one path; in parallel, they share the same two connection points.", "Dalam seri, komponen berbagi satu jalur; dalam paralel, komponen berbagi dua titik sambungan yang sama.") },
    { term: t("DC / AC", "DC / AC"), definition: t("Direct current flows one way; alternating current reverses periodically.", "Arus searah mengalir satu arah; arus bolak-balik berbalik arah secara berkala.") },
  ],

  equations: [
    {
      expression: "I = Q / t",
      meaning: t("Current equals the charge passing a point divided by the time taken.", "Arus sama dengan muatan yang melewati suatu titik dibagi waktu yang dibutuhkan."),
      variables: [
        { symbol: "I", name: t("Current", "Arus"), unit: "A" },
        { symbol: "Q", name: t("Charge", "Muatan"), unit: "C" },
        { symbol: "t", name: t("Time", "Waktu"), unit: "s" },
      ],
    },
    {
      expression: "V = W / Q",
      meaning: t("Voltage equals the energy transferred divided by the charge moved.", "Tegangan sama dengan energi yang dipindahkan dibagi muatan yang dipindahkan."),
      variables: [
        { symbol: "V", name: t("Voltage", "Tegangan"), unit: "V" },
        { symbol: "W", name: t("Energy (work)", "Energi (usaha)"), unit: "J" },
        { symbol: "Q", name: t("Charge", "Muatan"), unit: "C" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Current from charge and time", "Arus dari muatan dan waktu"),
      problem: t("6 C of charge flow through a lamp in 3 s. What is the current?", "Muatan 6 C mengalir melalui lampu dalam 3 s. Berapa arusnya?"),
      steps: [t("I = Q / t", "I = Q / t"), t("I = 6 C / 3 s", "I = 6 C / 3 s")],
      answer: t("2 A", "2 A"),
    },
    {
      title: t("Voltage from energy and charge", "Tegangan dari energi dan muatan"),
      problem: t(
        "A source transfers 48 J of energy to 2 C of charge. What is its voltage?",
        "Sebuah sumber memindahkan energi 48 J kepada muatan 2 C. Berapa tegangannya?",
      ),
      steps: [t("V = W / Q", "V = W / Q"), t("V = 48 J / 2 C", "V = 48 J / 2 C")],
      answer: t("24 V, a typical control-circuit supply voltage.", "24 V, tegangan catu yang umum untuk rangkaian kontrol."),
    },
    {
      title: t("Charge in a sensor signal", "Muatan dalam sinyal sensor"),
      problem: t(
        "A sensor loop carries 20 mA for one minute. How much charge passes?",
        "Loop sensor membawa arus 20 mA selama satu menit. Berapa muatan yang lewat?",
      ),
      steps: [
        t("Rearrange: Q = I × t.", "Susun ulang: Q = I × t."),
        t("Convert units: 20 mA = 0.020 A, 1 min = 60 s.", "Konversi satuan: 20 mA = 0,020 A, 1 menit = 60 s."),
        t("Q = 0.020 A × 60 s.", "Q = 0,020 A × 60 s."),
      ],
      answer: t("1.2 C", "1,2 C"),
    },
  ],

  applications: [
    t(
      "Equipment control circuits commonly run on 24 V DC: sensors, solenoid valves, relays and PLC inputs. Many \"valve will not open\" faults are a missing 24 V at the valve coil.",
      "Rangkaian kontrol peralatan umumnya bekerja pada 24 V DC: sensor, solenoid valve, relay, dan input PLC. Banyak gangguan \"valve tidak mau membuka\" disebabkan oleh tidak adanya 24 V pada koil valve.",
    ),
    t(
      "Industrial analogue sensors often signal with current, using the 4–20 mA standard. Current is the same everywhere in a series loop, so long cables do not change the reading, and 0 mA clearly means a broken wire rather than a valid low value.",
      "Sensor analog industri sering mengirim sinyal dengan arus, menggunakan standar 4–20 mA. Arus sama di setiap titik pada loop seri, sehingga kabel panjang tidak mengubah pembacaan, dan 0 mA jelas menandakan kabel putus, bukan nilai rendah yang valid.",
    ),
    t(
      "Plasma process tools use power supplies that drive current through gas in the chamber. The same ideas, charge, current and voltage, explain how they work, at far higher energies.",
      "Peralatan proses plasma menggunakan catu daya yang mengalirkan arus melalui gas di dalam chamber. Konsep yang sama, yaitu muatan, arus, dan tegangan, menjelaskan cara kerjanya, pada energi yang jauh lebih tinggi.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Thinking the load \"uses up\" current.", "Mengira beban \"menghabiskan\" arus."),
      correction: t(
        "In a single loop the current is the same everywhere. The load converts energy, not charge.",
        "Dalam satu loop, arusnya sama di setiap titik. Beban mengubah energi, bukan muatan.",
      ),
    },
    {
      mistake: t("Talking about the voltage \"at\" one point with no reference.", "Membicarakan tegangan \"di\" satu titik tanpa acuan."),
      correction: t("Voltage is between two points. State the reference, usually ground (0 V).", "Tegangan berada di antara dua titik. Sebutkan acuannya, biasanya ground (0 V)."),
    },
    {
      mistake: t("Connecting an ammeter in parallel with a source.", "Menghubungkan amperemeter secara paralel dengan sumber."),
      correction: t(
        "An ammeter has very low resistance and goes in series. Across a source it becomes a short circuit.",
        "Amperemeter memiliki hambatan sangat rendah dan dipasang seri. Jika melintang sumber, ia menjadi hubung singkat.",
      ),
    },
    {
      mistake: t("Forgetting to convert mA to A before calculating.", "Lupa mengonversi mA ke A sebelum menghitung."),
      correction: t("Use base units (A, C, s, J, V) in formulas, then add prefixes to the answer.", "Gunakan satuan dasar (A, C, s, J, V) dalam rumus, lalu tambahkan awalan pada jawabannya."),
    },
  ],

  exercises: [
    {
      prompt: t("A motor draws 1.5 A for 10 s. How much charge flows through it?", "Sebuah motor menarik arus 1,5 A selama 10 s. Berapa muatan yang mengalir melaluinya?"),
      hint: t("Q = I × t", "Q = I × t"),
      solution: t("Q = 1.5 A × 10 s = 15 C.", "Q = 1,5 A × 10 s = 15 C."),
    },
    {
      prompt: t("A 9 V battery moves 0.5 C of charge. How much energy does it transfer?", "Baterai 9 V memindahkan muatan 0,5 C. Berapa energi yang dipindahkannya?"),
      hint: t("Rearrange V = W / Q.", "Susun ulang V = W / Q."),
      solution: t("W = V × Q = 9 V × 0.5 C = 4.5 J.", "W = V × Q = 9 V × 0,5 C = 4,5 J."),
    },
    {
      prompt: t(
        "A solenoid valve does not open. You measure 0 V across its coil while the controller says the output is on. Name two possible causes.",
        "Sebuah solenoid valve tidak membuka. Anda mengukur 0 V pada koilnya padahal controller menyatakan output menyala. Sebutkan dua kemungkinan penyebab.",
      ),
      solution: t(
        "Any break in the loop: a broken wire or loose connector, a blown fuse, a failed output on the controller, or a missing 24 V supply. (A failed coil with 24 V present would be a different symptom.)",
        "Putusnya loop di titik mana pun: kabel putus atau konektor longgar, sekring putus, output controller rusak, atau catu 24 V tidak ada. (Koil rusak dengan 24 V tersedia akan menunjukkan gejala yang berbeda.)",
      ),
    },
  ],

  knowledgeCheck: [
    {
      question: t("One ampere equals…", "Satu ampere sama dengan…"),
      options: [t("one joule per second", "satu joule per sekon"), t("one coulomb per second", "satu coulomb per sekon"), t("one joule per coulomb", "satu joule per coulomb"), t("one volt per ohm per second", "satu volt per ohm per sekon")],
      correctIndex: 1,
      explanation: t("Current is charge per time: 1 A = 1 C/s. One joule per coulomb is the volt.", "Arus adalah muatan per waktu: 1 A = 1 C/s. Satu joule per coulomb adalah volt."),
    },
    {
      question: t("A battery is connected to a lamp, but the switch is open. What is true?", "Baterai terhubung ke lampu, tetapi sakelarnya terbuka. Pernyataan mana yang benar?"),
      options: [
        t("There is current but no voltage.", "Ada arus tetapi tidak ada tegangan."),
        t("There is voltage across the battery but no current.", "Ada tegangan pada baterai tetapi tidak ada arus."),
        t("The lamp glows dimly.", "Lampu menyala redup."),
        t("Current flows only up to the switch.", "Arus hanya mengalir sampai sakelar."),
      ],
      correctIndex: 1,
      explanation: t(
        "The battery still has its voltage, but an open loop carries no current anywhere.",
        "Baterai tetap memiliki tegangannya, tetapi loop yang terbuka tidak membawa arus di titik mana pun.",
      ),
    },
    {
      question: t("How is a voltmeter connected to measure the voltage across a lamp?", "Bagaimana voltmeter dihubungkan untuk mengukur tegangan pada lampu?"),
      options: [t("In series with the lamp", "Seri dengan lampu"), t("In parallel with the lamp", "Paralel dengan lampu"), t("Between the lamp and the switch, with the circuit opened", "Di antara lampu dan sakelar, dengan rangkaian dibuka"), t("Either way works", "Cara mana pun bisa")],
      correctIndex: 1,
      explanation: t("A voltmeter compares two points, so it goes across the component, in parallel.", "Voltmeter membandingkan dua titik, jadi dipasang melintang komponen, secara paralel."),
    },
    {
      question: t("Why do industrial sensors often send a 4–20 mA signal instead of a voltage?", "Mengapa sensor industri sering mengirim sinyal 4–20 mA dan bukan tegangan?"),
      options: [
        t("Current in a series loop is the same along the cable, and 0 mA reveals a broken wire.", "Arus pada loop seri sama di sepanjang kabel, dan 0 mA menunjukkan kabel putus."),
        t("Current signals need no power supply.", "Sinyal arus tidak memerlukan catu daya."),
        t("Milliamperes are safer than volts at any level.", "Miliampere selalu lebih aman daripada volt pada tingkat berapa pun."),
        t("Voltage cannot be measured by a PLC.", "Tegangan tidak dapat diukur oleh PLC."),
      ],
      correctIndex: 0,
      explanation: t(
        "Series current does not change with cable length, and a live zero of 4 mA lets the controller tell \"low value\" from \"broken loop\".",
        "Arus seri tidak berubah karena panjang kabel, dan nol hidup 4 mA memungkinkan controller membedakan \"nilai rendah\" dari \"loop putus\".",
      ),
    },
  ],

  summary: [
    t("Charge is measured in coulombs; one electron carries about 1.602 × 10⁻¹⁹ C.", "Muatan diukur dalam coulomb; satu elektron membawa sekitar 1,602 × 10⁻¹⁹ C."),
    t("Current is charge per second (I = Q / t), measured in amperes.", "Arus adalah muatan per sekon (I = Q / t), diukur dalam ampere."),
    t("Voltage is energy per coulomb between two points (V = W / Q), measured in volts.", "Tegangan adalah energi per coulomb di antara dua titik (V = W / Q), diukur dalam volt."),
    t("Current flows only in a closed loop and is the same everywhere in a single loop.", "Arus hanya mengalir dalam loop tertutup dan sama di setiap titik pada satu loop."),
    t("Voltmeters connect in parallel; ammeters connect in series.", "Voltmeter dipasang paralel; amperemeter dipasang seri."),
    t("DC flows one way (24 V control circuits); AC reverses (mains, 50/60 Hz).", "DC mengalir satu arah (rangkaian kontrol 24 V); AC berbalik arah (listrik PLN, 50/60 Hz)."),
  ],

  references: [
    { title: "University Physics Volume 2, Chapter 9: Current and Resistance", publisher: "OpenStax", url: "https://openstax.org/books/university-physics-volume-2/pages/9-introduction", verifiedOn: "2026-11-29" },
    { title: "Voltage and Current (Lessons in Electric Circuits, Vol. I)", publisher: "All About Circuits", url: "https://www.allaboutcircuits.com/textbook/direct-current/chpt-1/voltage-current/", verifiedOn: "2026-11-29" },
    { title: "What is a Meter? (DC Metering Circuits)", publisher: "All About Circuits", url: "https://www.allaboutcircuits.com/textbook/direct-current/chpt-8/what-is-a-meter/", verifiedOn: "2026-11-29" },
  ],
};
