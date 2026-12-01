import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const sealsAndPneumatics: Lesson = {
  slug: "seals-and-pneumatics",
  title: t("Seals and Pneumatics", "Seal dan Pneumatik"),
  difficulty: "beginner",
  estimatedMinutes: 40,
  topics: ["Seals", "Pneumatics"],

  introduction: [
    t(
      "A vacuum chamber is only as good as its seals, and most valves on a process tool are opened by compressed air. Seals and pneumatics are therefore two of the most frequent subjects of preventive maintenance and troubleshooting.",
      "Sebuah chamber vakum hanya sebaik seal-nya, dan sebagian besar valve pada peralatan proses dibuka dengan udara bertekanan. Karena itu seal dan pneumatik adalah dua hal yang paling sering menjadi subjek perawatan preventif dan troubleshooting.",
    ),
    t(
      "You will learn how an O-ring seals, which seal materials suit which conditions, and how a pneumatic cylinder turns air pressure into force.",
      "Anda akan mempelajari cara O-ring menyegel, bahan seal mana yang cocok untuk kondisi tertentu, dan bagaimana silinder pneumatik mengubah tekanan udara menjadi gaya.",
    ),
  ],

  objectives: [
    t("Explain how a compressed elastomer seal blocks a leak path.", "Menjelaskan bagaimana seal elastomer yang tertekan menutup jalur kebocoran."),
    t("Distinguish static and dynamic seals.", "Membedakan seal statis dan dinamis."),
    t("Name common seal materials and why material choice matters.", "Menyebutkan bahan seal umum dan mengapa pemilihan bahan penting."),
    t("Describe the parts of a pneumatic system.", "Menjelaskan bagian-bagian sistem pneumatik."),
    t("Calculate cylinder force with F = p × A.", "Menghitung gaya silinder dengan F = p × A."),
  ],

  explanation: [
    { type: "heading", text: t("How a seal works", "Cara kerja seal") },
    {
      type: "paragraph",
      text: t(
        "Even polished metal surfaces have microscopic peaks and valleys. Pressed together, they leave tiny channels that gas can pass through. A seal made of an elastomer (a rubber-like material) is squeezed between the surfaces, deforms into those irregularities and blocks the leak path. The O-ring, a ring with a round cross-section sitting in a groove, is the most common example.",
        "Bahkan permukaan logam yang dipoles memiliki puncak dan lembah mikroskopis. Ketika ditekan bersama, masih tersisa saluran kecil yang dapat dilewati gas. Seal dari elastomer (bahan mirip karet) dijepit di antara kedua permukaan, berubah bentuk mengisi ketidakrataan tersebut, dan menutup jalur kebocoran. O-ring, yaitu cincin berpenampang bulat yang duduk di dalam alur (groove), adalah contoh yang paling umum.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "The groove is designed so the O-ring is compressed by a specified amount, called squeeze. Too little squeeze and it leaks; too much and it is damaged or cannot recover. Seal manufacturers publish design guides with recommended squeeze and groove dimensions; equipment manuals specify which O-ring goes where.",
        "Alur dirancang agar O-ring tertekan sebesar nilai tertentu, yang disebut squeeze. Squeeze terlalu kecil menyebabkan bocor; terlalu besar membuatnya rusak atau tidak bisa kembali ke bentuk semula. Pembuat seal menerbitkan panduan desain berisi squeeze dan dimensi alur yang direkomendasikan; manual peralatan menetapkan O-ring mana yang dipasang di mana.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "Static seals sit between parts that do not move relative to each other, such as a flange or a chamber lid. Dynamic seals sit against a moving part, such as a rotating shaft or a sliding valve stem, and wear faster. Where motion must enter a vacuum without a sliding seal, a metal bellows is often used instead.",
        "Seal statis berada di antara komponen yang tidak bergerak relatif satu sama lain, seperti flange atau tutup chamber. Seal dinamis bersentuhan dengan komponen bergerak, seperti poros berputar atau batang valve yang bergeser, dan lebih cepat aus. Jika gerakan harus masuk ke dalam vakum tanpa seal luncur, sering digunakan bellows logam sebagai gantinya.",
      ),
    },
    {
      type: "callout",
      tone: "note",
      text: t(
        "Material matters. Fluorocarbon elastomers (FKM) are common in vacuum work; perfluoroelastomers (FFKM) resist aggressive plasma and chemicals better and are used in demanding process chambers. Always fit exactly the part number the manual specifies.",
        "Bahan sangat penting. Elastomer fluorokarbon (FKM) umum dipakai dalam pekerjaan vakum; perfluoroelastomer (FFKM) lebih tahan terhadap plasma dan bahan kimia agresif dan digunakan pada chamber proses yang berat. Selalu pasang tepat sesuai nomor komponen yang ditetapkan manual.",
      ),
    },
    { type: "heading", text: t("Pneumatics: power from compressed air", "Pneumatik: tenaga dari udara bertekanan") },
    {
      type: "paragraph",
      text: t(
        "A pneumatic system uses compressed air to do work. Air from the facility supply passes through a filter and regulator, which sets a steady pressure, often around 0.5 to 0.7 MPa (5 to 7 bar) in factories. An electrically operated solenoid valve directs the air into one side of a cylinder, pushing a piston; switching the valve sends air to the other side and returns it.",
        "Sistem pneumatik menggunakan udara bertekanan untuk melakukan kerja. Udara dari pasokan fasilitas melewati filter dan regulator yang menetapkan tekanan stabil, sering sekitar 0,5 sampai 0,7 MPa (5 sampai 7 bar) di pabrik. Solenoid valve yang dioperasikan secara listrik mengarahkan udara ke salah satu sisi silinder sehingga mendorong piston; mengganti posisi valve mengirim udara ke sisi lain dan mengembalikan piston.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "The force a cylinder produces is pressure times piston area: F = p × A, with A = π × d² / 4 for a piston of diameter d. Because pressure is in pascals (N/m²), use metres for the diameter.",
        "Gaya yang dihasilkan silinder adalah tekanan dikali luas piston: F = p × A, dengan A = π × d² / 4 untuk piston berdiameter d. Karena tekanan dalam pascal (N/m²), gunakan meter untuk diameter.",
      ),
    },
    {
      type: "diagram",
      diagram: "pneumatic-cylinder",
      caption: t(
        "Air pressure acting on the piston area produces the rod force.",
        "Tekanan udara yang bekerja pada luas piston menghasilkan gaya batang piston.",
      ),
    },
    {
      type: "callout",
      tone: "safety",
      text: t(
        "Compressed air stores energy. Lines and cylinders must be vented before work, and a cylinder can move unexpectedly when air returns. On real equipment this is part of the energy-isolation procedure done by trained staff.",
        "Udara bertekanan menyimpan energi. Saluran dan silinder harus dibuang tekanannya sebelum dikerjakan, dan silinder dapat bergerak tiba-tiba saat udara kembali. Pada peralatan sungguhan, ini termasuk prosedur isolasi energi yang dilakukan staf terlatih.",
      ),
    },
  ],

  terminology: [
    { term: t("Elastomer", "Elastomer"), definition: t("A rubber-like material that deforms and recovers.", "Bahan mirip karet yang dapat berubah bentuk lalu kembali.") },
    { term: t("O-ring", "O-ring"), definition: t("A round-section elastomer ring seated in a groove.", "Cincin elastomer berpenampang bulat yang duduk di dalam alur.") },
    { term: t("Squeeze", "Squeeze"), definition: t("The designed compression of a seal in its groove.", "Kompresi seal di dalam alurnya sesuai desain.") },
    { term: t("Static / dynamic seal", "Seal statis / dinamis"), definition: t("Seal between fixed parts / against a moving part.", "Seal di antara komponen diam / bersentuhan dengan komponen bergerak.") },
    { term: t("Bellows", "Bellows"), definition: t("A flexible metal tube that passes motion through a sealed wall.", "Tabung logam fleksibel yang meneruskan gerakan melalui dinding tersegel.") },
    { term: t("Regulator", "Regulator"), definition: t("Device that holds air pressure at a set value.", "Perangkat yang menjaga tekanan udara pada nilai yang ditetapkan.") },
    { term: t("Solenoid valve", "Solenoid valve"), definition: t("Electrically switched valve that directs air or gas.", "Valve yang dialihkan secara listrik untuk mengarahkan udara atau gas.") },
    { term: t("Pneumatic cylinder", "Silinder pneumatik"), definition: t("A piston in a tube, moved by compressed air.", "Piston di dalam tabung yang digerakkan udara bertekanan.") },
  ],

  equations: [
    {
      expression: "F = p × A,   A = π × d² / 4",
      meaning: t("Force from pressure acting on a piston of diameter d.", "Gaya dari tekanan yang bekerja pada piston berdiameter d."),
      variables: [
        { symbol: "F", name: t("Force", "Gaya"), unit: "N" },
        { symbol: "p", name: t("Gauge pressure", "Tekanan gauge"), unit: "Pa" },
        { symbol: "A", name: t("Piston area", "Luas piston"), unit: "m²" },
        { symbol: "d", name: t("Piston diameter", "Diameter piston"), unit: "m" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Cylinder force", "Gaya silinder"),
      problem: t("A cylinder with a 32 mm bore runs on 0.6 MPa. What is its extending force (ignoring friction)?", "Silinder dengan diameter 32 mm bekerja pada 0,6 MPa. Berapa gaya dorongnya (gesekan diabaikan)?"),
      steps: [
        t("d = 0.032 m; A = π × 0.032² / 4 = 8.04 × 10⁻⁴ m²", "d = 0,032 m; A = π × 0,032² / 4 = 8,04 × 10⁻⁴ m²"),
        t("p = 0.6 MPa = 6 × 10⁵ Pa", "p = 0,6 MPa = 6 × 10⁵ Pa"),
        t("F = 6 × 10⁵ × 8.04 × 10⁻⁴", "F = 6 × 10⁵ × 8,04 × 10⁻⁴"),
      ],
      answer: t("≈ 483 N", "≈ 483 N"),
    },
    {
      title: t("Effect of low supply pressure", "Pengaruh tekanan pasokan rendah"),
      problem: t("The supply drops to 0.4 MPa. What happens to the force of the same cylinder?", "Pasokan turun menjadi 0,4 MPa. Apa yang terjadi pada gaya silinder yang sama?"),
      steps: [t("Force is proportional to pressure: 483 N × 0.4 / 0.6", "Gaya sebanding dengan tekanan: 483 N × 0,4 / 0,6")],
      answer: t("≈ 322 N; a valve may now open slowly or not fully.", "≈ 322 N; valve mungkin kini membuka lambat atau tidak penuh."),
    },
  ],

  applications: [
    t(
      "Chamber lids, view ports and flanges are sealed with O-rings that are replaced during scheduled maintenance; a nicked or twisted O-ring is a classic leak cause.",
      "Tutup chamber, view port, dan flange disegel dengan O-ring yang diganti saat perawatan terjadwal; O-ring yang tergores atau terpuntir adalah penyebab kebocoran klasik.",
    ),
    t(
      "Gate valves and many process valves are opened and closed pneumatically, with position switches confirming the result to the controller.",
      "Gate valve dan banyak valve proses dibuka dan ditutup secara pneumatik, dengan sakelar posisi yang mengonfirmasi hasilnya ke controller.",
    ),
    t(
      "Low facility air pressure is a common cause of \"valve open/close timeout\" alarms.",
      "Tekanan udara fasilitas yang rendah adalah penyebab umum alarm \"valve open/close timeout\".",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Re-using an old O-ring after opening a chamber.", "Memakai ulang O-ring lama setelah membuka chamber."),
      correction: t("Follow the manual; many procedures require a new seal every time.", "Ikuti manual; banyak prosedur mewajibkan seal baru setiap kali."),
    },
    {
      mistake: t("Using millimetres directly in F = p × A.", "Menggunakan milimeter langsung dalam F = p × A."),
      correction: t("Convert to metres so area is in m² and the result is in newtons.", "Konversikan ke meter agar luas dalam m² dan hasilnya dalam newton."),
    },
    {
      mistake: t("Blaming the valve when the air supply is low.", "Menyalahkan valve padahal pasokan udara rendah."),
      correction: t("Check supply pressure at the regulator before replacing parts.", "Periksa tekanan pasokan di regulator sebelum mengganti komponen."),
    },
  ],

  exercises: [
    {
      prompt: t("What force does a 50 mm cylinder produce at 0.5 MPa?", "Berapa gaya yang dihasilkan silinder 50 mm pada 0,5 MPa?"),
      hint: t("A = π × 0.05² / 4", "A = π × 0,05² / 4"),
      solution: t("A = 1.963 × 10⁻³ m²; F = 5 × 10⁵ × 1.963 × 10⁻³ ≈ 982 N.", "A = 1,963 × 10⁻³ m²; F = 5 × 10⁵ × 1,963 × 10⁻³ ≈ 982 N."),
    },
    {
      prompt: t("Why do dynamic seals usually need replacing more often than static seals?", "Mengapa seal dinamis biasanya perlu diganti lebih sering daripada seal statis?"),
      solution: t("A moving surface rubs against them, so they wear by friction; static seals only stay compressed.", "Permukaan bergerak bergesekan dengannya sehingga aus karena gesekan; seal statis hanya tetap tertekan."),
    },
  ],

  knowledgeCheck: [
    {
      question: t("An O-ring seals because it…", "O-ring menyegel karena…"),
      options: [t("is glued to the surfaces", "direkatkan ke permukaan"), t("deforms into surface irregularities when compressed", "berubah bentuk mengisi ketidakrataan permukaan saat ditekan"), t("expands in vacuum", "mengembang di dalam vakum"), t("is magnetic", "bersifat magnetis")],
      correctIndex: 1,
      explanation: t("Compression makes the elastomer fill the microscopic leak paths.", "Kompresi membuat elastomer mengisi jalur kebocoran mikroskopis."),
    },
    {
      question: t("Doubling the piston diameter at the same pressure multiplies force by…", "Menggandakan diameter piston pada tekanan yang sama mengalikan gaya dengan…"),
      options: [t("2", "2"), t("4", "4"), t("π", "π"), t("1 (no change)", "1 (tidak berubah)")],
      correctIndex: 1,
      explanation: t("Area depends on d², so doubling d gives 4× area and 4× force.", "Luas bergantung pada d², jadi menggandakan d menghasilkan luas dan gaya 4×."),
    },
    {
      question: t("Which part sets the working air pressure?", "Komponen mana yang menetapkan tekanan kerja udara?"),
      options: [t("Cylinder", "Silinder"), t("Regulator", "Regulator"), t("O-ring", "O-ring"), t("Bellows", "Bellows")],
      correctIndex: 1,
      explanation: t("The regulator reduces supply pressure to a steady set value.", "Regulator menurunkan tekanan pasokan menjadi nilai tetap yang stabil."),
    },
  ],

  summary: [
    t("Compressed elastomer seals block microscopic leak paths; the groove sets the squeeze.", "Seal elastomer yang tertekan menutup jalur kebocoran mikroskopis; alur menentukan squeeze."),
    t("Static seals sit between fixed parts; dynamic seals wear against moving parts.", "Seal statis berada di antara komponen diam; seal dinamis aus karena bergesekan dengan komponen bergerak."),
    t("Material choice (e.g. FKM, FFKM) depends on temperature, chemistry and plasma.", "Pemilihan bahan (mis. FKM, FFKM) bergantung pada suhu, bahan kimia, dan plasma."),
    t("Pneumatics: filter, regulator, solenoid valve, cylinder.", "Pneumatik: filter, regulator, solenoid valve, silinder."),
    t("Cylinder force F = p × A grows with the square of the diameter.", "Gaya silinder F = p × A bertambah sebanding kuadrat diameter."),
  ],

  references: [
    { title: "University Physics Volume 1, 14.1 Fluids, Density, and Pressure", publisher: "OpenStax", url: "https://openstax.org/books/university-physics-volume-1/pages/14-1-fluids-density-and-pressure", verifiedOn: VERIFIED },
    { title: "University Physics Volume 1, 14.3 Pascal's Principle and Hydraulics", publisher: "OpenStax", url: "https://openstax.org/books/university-physics-volume-1/pages/14-3-pascals-principle-and-hydraulics", verifiedOn: VERIFIED },
    { title: "Control of Hazardous Energy (Lockout/Tagout)", publisher: "OSHA", url: "https://www.osha.gov/control-hazardous-energy", verifiedOn: VERIFIED },
  ],
};
