import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const relaysAndContactors: Lesson = {
  slug: "relays-and-contactors",
  title: t("Relays and Contactors", "Relay dan Kontaktor"),
  difficulty: "beginner",
  estimatedMinutes: 40,
  topics: ["Relays", "Contactors"],

  introduction: [
    t(
      "A PLC output can supply only a small current, yet it must start pumps, heaters and motors. Relays and contactors solve this: a small control current energizes a coil, and the coil's magnetic field closes contacts that switch a much larger load, often in a completely separate circuit.",
      "Keluaran PLC hanya dapat menyuplai arus kecil, padahal harus menyalakan pompa, heater, dan motor. Relay dan kontaktor menyelesaikan masalah ini: arus kontrol kecil memberi energi pada koil, dan medan magnet koil menutup kontak yang mengalihkan beban jauh lebih besar, sering kali pada rangkaian yang sepenuhnya terpisah.",
    ),
  ],

  objectives: [
    t("Explain how an electromechanical relay works.", "Menjelaskan cara kerja relay elektromekanis."),
    t("Identify COM, NO and NC contacts and predict their state.", "Mengidentifikasi kontak COM, NO, dan NC serta memprediksi keadaannya."),
    t("Explain why relays isolate control circuits from power circuits.", "Menjelaskan mengapa relay mengisolasi rangkaian kontrol dari rangkaian daya."),
    t("Calculate coil current and explain the flyback diode.", "Menghitung arus koil dan menjelaskan dioda flyback."),
    t("Tell when a contactor is used instead of a relay.", "Mengetahui kapan kontaktor digunakan sebagai pengganti relay."),
  ],

  explanation: [
    { type: "heading", text: t("Inside a relay", "Bagian dalam relay") },
    {
      type: "paragraph",
      text: t(
        "A relay has two separate parts. The coil is a winding of wire around an iron core; current through it makes an electromagnet. The contacts are switch blades. When the coil is energized, the magnet pulls a movable armature, which moves the contacts. When the coil is de-energized, a spring returns them.",
        "Relay memiliki dua bagian terpisah. Koil adalah lilitan kawat di sekitar inti besi; arus yang melaluinya menghasilkan elektromagnet. Kontak adalah bilah sakelar. Ketika koil diberi energi, magnet menarik armature yang dapat bergerak, yang kemudian menggerakkan kontak. Ketika energi koil dilepas, pegas mengembalikannya.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "Contacts are labelled by their state when the coil is OFF. A normally open (NO) contact is open at rest and closes when energized. A normally closed (NC) contact is closed at rest and opens when energized. Both connect to a common (COM) terminal; a relay with COM, NO and NC is a changeover (SPDT) relay.",
        "Kontak diberi label berdasarkan keadaannya saat koil OFF. Kontak normally open (NO) terbuka saat diam dan menutup saat diberi energi. Kontak normally closed (NC) tertutup saat diam dan membuka saat diberi energi. Keduanya terhubung ke terminal common (COM); relay dengan COM, NO, dan NC disebut relay changeover (SPDT).",
      ),
    },
    {
      type: "diagram",
      diagram: "relay-schematic",
      caption: t(
        "A 24 V coil circuit (left) moves contacts in an isolated load circuit (right).",
        "Rangkaian koil 24 V (kiri) menggerakkan kontak pada rangkaian beban yang terisolasi (kanan).",
      ),
    },
    { type: "heading", text: t("Why use a relay", "Mengapa memakai relay") },
    {
      type: "paragraph",
      text: t(
        "There is no electrical connection between coil and contacts, only a magnetic and mechanical one. This isolation lets a 24 V DC control circuit safely switch a different voltage, and keeps faults on the load side from reaching the controller. It also amplifies: a coil drawing about 20 mA can switch contacts rated for several amperes.",
        "Tidak ada sambungan listrik antara koil dan kontak, hanya sambungan magnetis dan mekanis. Isolasi ini memungkinkan rangkaian kontrol 24 V DC dengan aman mengalihkan tegangan yang berbeda, dan menjaga agar gangguan di sisi beban tidak mencapai controller. Relay juga memperkuat: koil yang menarik sekitar 20 mA dapat mengalihkan kontak berating beberapa ampere.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "A coil is an inductor: it resists sudden changes of current. When a DC coil is switched off, the collapsing magnetic field produces a high voltage spike that can damage the transistor output driving it. A flyback diode connected across the coil, in reverse, gives that energy a safe path. Many relay sockets and PLC output modules include one.",
        "Koil adalah induktor: ia melawan perubahan arus yang mendadak. Ketika koil DC dimatikan, medan magnet yang runtuh menghasilkan lonjakan tegangan tinggi yang dapat merusak keluaran transistor yang menggerakkannya. Dioda flyback yang dipasang melintang koil dengan arah terbalik memberi jalur aman bagi energi tersebut. Banyak soket relay dan modul keluaran PLC sudah dilengkapi dioda ini.",
      ),
    },
    { type: "heading", text: t("Contactors", "Kontaktor") },
    {
      type: "paragraph",
      text: t(
        "A contactor is a heavy-duty relay built to switch large loads such as motors and heater banks, usually with three main power poles plus small auxiliary contacts that report its state to the controller. Contact ratings (current, voltage, AC or DC, load type) must be respected: switching current beyond the rating causes arcing, welding of contacts and failure.",
        "Kontaktor adalah relay tugas berat yang dibuat untuk mengalihkan beban besar seperti motor dan kumpulan heater, biasanya dengan tiga kutub daya utama ditambah kontak bantu kecil yang melaporkan keadaannya ke controller. Rating kontak (arus, tegangan, AC atau DC, jenis beban) harus dipatuhi: mengalihkan arus melebihi rating menyebabkan busur api, kontak menempel (welding), dan kerusakan.",
      ),
    },
    {
      type: "callout",
      tone: "safety",
      text: t(
        "Contactors in equipment cabinets switch mains voltage. Observe and measure only on low-voltage training circuits. Cabinet work is for authorised people after energy isolation.",
        "Kontaktor di kabinet peralatan mengalihkan tegangan jala-jala. Amati dan ukur hanya pada rangkaian latihan tegangan rendah. Pekerjaan di kabinet hanya untuk orang berwenang setelah isolasi energi.",
      ),
    },
  ],

  terminology: [
    { term: t("Coil", "Koil"), definition: t("Wire winding that becomes an electromagnet when energized.", "Lilitan kawat yang menjadi elektromagnet saat diberi energi.") },
    { term: t("Armature", "Armature"), definition: t("Movable iron part pulled by the coil, moving the contacts.", "Bagian besi yang dapat bergerak, ditarik koil dan menggerakkan kontak.") },
    { term: t("Normally open (NO)", "Normally open (NO)"), definition: t("Contact open when the coil is off.", "Kontak terbuka saat koil mati.") },
    { term: t("Normally closed (NC)", "Normally closed (NC)"), definition: t("Contact closed when the coil is off.", "Kontak tertutup saat koil mati.") },
    { term: t("Common (COM)", "Common (COM)"), definition: t("Shared terminal of a changeover contact.", "Terminal bersama pada kontak changeover.") },
    { term: t("Galvanic isolation", "Isolasi galvanik"), definition: t("No direct electrical path between two circuits.", "Tidak ada jalur listrik langsung antara dua rangkaian.") },
    { term: t("Flyback diode", "Dioda flyback"), definition: t("Diode across a DC coil that absorbs the turn-off voltage spike.", "Dioda melintang koil DC yang menyerap lonjakan tegangan saat dimatikan.") },
    { term: t("Contactor", "Kontaktor"), definition: t("Heavy-duty relay for switching motors and heaters.", "Relay tugas berat untuk mengalihkan motor dan heater.") },
    { term: t("Auxiliary contact", "Kontak bantu"), definition: t("Small extra contact that reports a contactor's state.", "Kontak tambahan kecil yang melaporkan keadaan kontaktor.") },
  ],

  equations: [
    {
      expression: "I_coil = V_coil / R_coil,   P_coil = V_coil × I_coil",
      meaning: t("Ohm's law applied to a DC relay coil.", "Hukum Ohm yang diterapkan pada koil relay DC."),
      variables: [
        { symbol: "V_coil", name: t("Coil voltage", "Tegangan koil"), unit: "V" },
        { symbol: "R_coil", name: t("Coil resistance", "Hambatan koil"), unit: "Ω" },
        { symbol: "P_coil", name: t("Coil power", "Daya koil"), unit: "W" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Coil current", "Arus koil"),
      problem: t("A 24 V DC relay coil measures 1200 Ω. What current and power does it draw?", "Koil relay 24 V DC terukur 1200 Ω. Berapa arus dan daya yang ditariknya?"),
      steps: [t("I = 24 / 1200 = 0.02 A = 20 mA", "I = 24 / 1200 = 0,02 A = 20 mA"), t("P = 24 × 0.02 = 0.48 W", "P = 24 × 0,02 = 0,48 W")],
      answer: t("20 mA, 0.48 W: well within a typical 0.5 A PLC output", "20 mA, 0,48 W: jauh di bawah keluaran PLC umum 0,5 A"),
    },
    {
      title: t("Predicting contact states", "Memprediksi keadaan kontak"),
      problem: t(
        "A lamp is wired through COM and NC. The coil is energized. Is the lamp on?",
        "Sebuah lampu dihubungkan melalui COM dan NC. Koil diberi energi. Apakah lampu menyala?",
      ),
      steps: [t("NC is closed at rest and opens when the coil is energized", "NC tertutup saat diam dan membuka saat koil diberi energi")],
      answer: t("No, the lamp is off.", "Tidak, lampu mati."),
    },
  ],

  applications: [
    t(
      "PLC outputs drive interposing relays that in turn switch solenoid valves, contactors and indicator stacks.",
      "Keluaran PLC menggerakkan relay perantara (interposing relay) yang selanjutnya mengalihkan solenoid valve, kontaktor, dan menara indikator.",
    ),
    t(
      "Heater and pump contactors include auxiliary contacts so the controller can detect a contactor that failed to pull in.",
      "Kontaktor heater dan pompa dilengkapi kontak bantu agar controller dapat mendeteksi kontaktor yang gagal menarik (pull in).",
    ),
    t(
      "Emergency-stop circuits use dedicated safety relays with mechanically linked contacts, so a welded contact is detected.",
      "Rangkaian emergency stop menggunakan safety relay khusus dengan kontak yang terhubung secara mekanis, sehingga kontak yang menempel dapat terdeteksi.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Labelling contacts by their state with the coil on.", "Memberi label kontak berdasarkan keadaannya saat koil menyala."),
      correction: t("NO and NC describe the de-energized (rest) state.", "NO dan NC menggambarkan keadaan tanpa energi (diam)."),
    },
    {
      mistake: t("Driving a DC coil from a transistor without a flyback diode.", "Menggerakkan koil DC dari transistor tanpa dioda flyback."),
      correction: t("Add the diode (reverse-biased across the coil) or use a module that includes one.", "Tambahkan dioda (bias mundur melintang koil) atau gunakan modul yang sudah dilengkapi."),
    },
    {
      mistake: t("Using a small relay to switch a motor directly.", "Memakai relay kecil untuk mengalihkan motor secara langsung."),
      correction: t("Check the contact rating; motors need contactors rated for their current.", "Periksa rating kontak; motor membutuhkan kontaktor yang sesuai arusnya."),
    },
  ],

  exercises: [
    {
      prompt: t("A 24 V coil draws 30 mA. What is its resistance?", "Koil 24 V menarik arus 30 mA. Berapa hambatannya?"),
      solution: t("R = 24 / 0.03 = 800 Ω.", "R = 24 / 0,03 = 800 Ω."),
    },
    {
      prompt: t(
        "The controller commands a pump contactor on, but its auxiliary contact never reports \"on\". Name three possible causes.",
        "Controller memerintahkan kontaktor pompa menyala, tetapi kontak bantunya tidak pernah melaporkan \"on\". Sebutkan tiga kemungkinan penyebab.",
      ),
      solution: t(
        "No coil voltage (failed output, broken wire, blown fuse), an open coil, a mechanically stuck contactor, or a faulty auxiliary contact or its wiring.",
        "Tidak ada tegangan koil (keluaran rusak, kabel putus, sekring putus), koil terbuka, kontaktor macet secara mekanis, atau kontak bantu atau kabelnya rusak.",
      ),
    },
  ],

  knowledgeCheck: [
    {
      question: t("With the coil OFF, a normally open contact is…", "Saat koil OFF, kontak normally open…"),
      options: [t("closed", "tertutup"), t("open", "terbuka"), t("half open", "setengah terbuka"), t("shorted to the coil", "terhubung singkat ke koil")],
      correctIndex: 1,
      explanation: t("\"Normally\" refers to the rest state with the coil off.", "\"Normally\" mengacu pada keadaan diam saat koil mati."),
    },
    {
      question: t("The main reason a relay protects the controller is…", "Alasan utama relay melindungi controller adalah…"),
      options: [t("it is faster", "lebih cepat"), t("coil and contacts are electrically isolated", "koil dan kontak terisolasi secara listrik"), t("it stores energy", "menyimpan energi"), t("it measures current", "mengukur arus")],
      correctIndex: 1,
      explanation: t("Only magnetism links the coil to the contacts.", "Hanya magnetisme yang menghubungkan koil dengan kontak."),
    },
    {
      question: t("A flyback diode protects against…", "Dioda flyback melindungi dari…"),
      options: [t("overcurrent in the load", "arus lebih pada beban"), t("the voltage spike when a DC coil is switched off", "lonjakan tegangan saat koil DC dimatikan"), t("contact welding", "kontak menempel"), t("low supply voltage", "tegangan catu rendah")],
      correctIndex: 1,
      explanation: t("It gives the coil's stored energy a safe path at turn-off.", "Dioda ini memberi jalur aman bagi energi yang tersimpan di koil saat dimatikan."),
    },
  ],

  summary: [
    t("A relay is a coil-operated switch: small coil current, larger contact current.", "Relay adalah sakelar yang dioperasikan koil: arus koil kecil, arus kontak lebih besar."),
    t("NO/NC describe contact states with the coil off; COM is the shared terminal.", "NO/NC menggambarkan keadaan kontak saat koil mati; COM adalah terminal bersama."),
    t("Coil and contacts are isolated, protecting the control circuit.", "Koil dan kontak terisolasi, melindungi rangkaian kontrol."),
    t("DC coils need flyback diodes; contacts must stay within their ratings.", "Koil DC membutuhkan dioda flyback; kontak harus tetap dalam batas ratingnya."),
    t("Contactors switch motors and heaters and report state through auxiliary contacts.", "Kontaktor mengalihkan motor dan heater serta melaporkan keadaan melalui kontak bantu."),
  ],

  references: [
    { title: "Relay Construction (Electromechanical Relays)", publisher: "All About Circuits", url: "https://www.allaboutcircuits.com/textbook/digital/chpt-5/relay-construction/", verifiedOn: VERIFIED },
    { title: "Contactors (Electromechanical Relays)", publisher: "All About Circuits", url: "https://www.allaboutcircuits.com/textbook/digital/chpt-5/contactors/", verifiedOn: VERIFIED },
  ],
};
