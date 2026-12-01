import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const mechanicalComponentsAndActuators: Lesson = {
  slug: "mechanical-components-and-actuators",
  title: t("Mechanical Components, Motion and Actuators", "Komponen Mekanis, Gerak, dan Aktuator"),
  difficulty: "beginner",
  estimatedMinutes: 40,
  topics: ["Mechanical components", "Motors and actuators"],

  introduction: [
    t(
      "Open the side panel of any semiconductor tool and you will see more mechanics than electronics: robot arms that carry wafers, lift pins that raise them, valves that open and close, doors that seal. Each motion is produced by an actuator and guided by mechanical components.",
      "Buka panel samping peralatan semikonduktor mana pun dan Anda akan melihat lebih banyak mekanik daripada elektronik: lengan robot yang membawa wafer, lift pin yang mengangkatnya, valve yang membuka dan menutup, pintu yang menyegel. Setiap gerakan dihasilkan oleh aktuator dan dipandu oleh komponen mekanis.",
    ),
    t(
      "This lesson introduces the two basic kinds of motion, the components that transmit and guide them, and the actuators that create them, including the idea of torque, the rotational version of force.",
      "Pelajaran ini memperkenalkan dua jenis gerak dasar, komponen yang meneruskan dan memandunya, serta aktuator yang menghasilkannya, termasuk konsep torsi, yaitu versi rotasi dari gaya.",
    ),
  ],

  objectives: [
    t("Distinguish linear and rotary motion.", "Membedakan gerak linear dan gerak rotasi."),
    t("Name common mechanical components and what each one does.", "Menyebutkan komponen mekanis umum dan fungsinya masing-masing."),
    t("Define torque and calculate it with τ = F × r.", "Mendefinisikan torsi dan menghitungnya dengan τ = F × r."),
    t("Compare electric, pneumatic and solenoid actuators.", "Membandingkan aktuator listrik, pneumatik, dan solenoid."),
    t("Relate motor power, torque and speed.", "Menghubungkan daya motor, torsi, dan kecepatan."),
  ],

  explanation: [
    { type: "heading", text: t("Two kinds of motion", "Dua jenis gerak") },
    {
      type: "paragraph",
      text: t(
        "Linear motion is movement along a straight line: a lift pin rising 10 mm, a door sliding shut. Rotary motion is turning about an axis: a motor shaft, a robot joint, a pump rotor. Many mechanisms convert one into the other; a lead screw, for example, turns rotation into precise linear travel.",
        "Gerak linear adalah gerakan sepanjang garis lurus: lift pin naik 10 mm, pintu bergeser menutup. Gerak rotasi adalah berputar terhadap suatu sumbu: poros motor, sendi robot, rotor pompa. Banyak mekanisme mengubah satu jenis gerak menjadi jenis lainnya; misalnya lead screw mengubah putaran menjadi gerak linear yang presisi.",
      ),
    },
    { type: "heading", text: t("Components that transmit and guide motion", "Komponen yang meneruskan dan memandu gerak") },
    {
      type: "paragraph",
      text: t(
        "A shaft carries rotation from one place to another. A coupling joins two shafts and tolerates small misalignment. Bearings let a shaft turn with little friction. Linear guides (rails with carriages) keep straight motion straight. Fasteners such as screws and bolts hold parts together, and springs store energy or return a part to its rest position.",
        "Poros (shaft) membawa putaran dari satu tempat ke tempat lain. Kopling (coupling) menyambung dua poros dan menoleransi sedikit ketidaksejajaran. Bearing memungkinkan poros berputar dengan gesekan kecil. Pemandu linear (rel dengan carriage) menjaga gerak lurus tetap lurus. Pengencang seperti sekrup dan baut menyatukan komponen, dan pegas menyimpan energi atau mengembalikan komponen ke posisi diamnya.",
      ),
    },
    { type: "heading", text: t("Torque: turning force", "Torsi: gaya pemutar") },
    {
      type: "paragraph",
      text: t(
        "A force applied at a distance from an axis tends to rotate things. This turning effect is torque (τ, tau): the force multiplied by the perpendicular distance from the axis, τ = F × r, measured in newton-metres (N·m). The same force produces more torque on a longer wrench, which is why long handles make bolts easier to turn.",
        "Gaya yang bekerja pada jarak tertentu dari suatu sumbu cenderung memutar benda. Efek memutar ini disebut torsi (τ, tau): gaya dikalikan jarak tegak lurus dari sumbu, τ = F × r, diukur dalam newton-meter (N·m). Gaya yang sama menghasilkan torsi lebih besar pada kunci pas yang lebih panjang, itulah sebabnya gagang panjang membuat baut lebih mudah diputar.",
      ),
    },
    {
      type: "diagram",
      diagram: "torque-lever",
      caption: t(
        "Torque equals force times the perpendicular distance from the axis.",
        "Torsi sama dengan gaya dikali jarak tegak lurus dari sumbu.",
      ),
    },
    {
      type: "callout",
      tone: "note",
      text: t(
        "Bolts on vacuum flanges and chamber lids are tightened to a specified torque with a torque wrench, often in a set pattern. Too little and the seal leaks; too much and threads, seals or windows can be damaged.",
        "Baut pada flange vakum dan tutup chamber dikencangkan sampai torsi tertentu menggunakan kunci torsi, sering kali dengan pola urutan tertentu. Terlalu kecil dan seal bocor; terlalu besar dan ulir, seal, atau jendela bisa rusak.",
      ),
    },
    { type: "heading", text: t("Actuators: what makes things move", "Aktuator: penggerak benda") },
    {
      type: "paragraph",
      text: t(
        "An actuator converts energy into motion. Electric motors turn electrical energy into rotation; stepper motors move in fixed angular steps, and servo motors use a position sensor (encoder) to reach a commanded position precisely, which is why wafer-handling robots use servos. Pneumatic cylinders use compressed air to push a piston in a straight line and are simple, fast and strong. Solenoids use an electromagnet to pull a plunger over a short stroke, for example to switch a valve.",
        "Aktuator mengubah energi menjadi gerak. Motor listrik mengubah energi listrik menjadi putaran; motor stepper bergerak dalam langkah sudut yang tetap, dan motor servo menggunakan sensor posisi (encoder) untuk mencapai posisi yang diperintahkan secara presisi, itulah sebabnya robot penanganan wafer memakai servo. Silinder pneumatik menggunakan udara bertekanan untuk mendorong piston dalam garis lurus, sederhana, cepat, dan kuat. Solenoid menggunakan elektromagnet untuk menarik plunger pada langkah pendek, misalnya untuk mengganti posisi valve.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "Rotating power depends on both torque and speed: P = τ × ω, where ω (omega) is the angular speed in radians per second. One revolution is 2π radians, so ω = 2π × rpm / 60. A motor can deliver high torque at low speed or lower torque at high speed for the same power.",
        "Daya putar bergantung pada torsi dan kecepatan sekaligus: P = τ × ω, dengan ω (omega) adalah kecepatan sudut dalam radian per sekon. Satu putaran adalah 2π radian, sehingga ω = 2π × rpm / 60. Untuk daya yang sama, motor dapat memberikan torsi tinggi pada kecepatan rendah atau torsi lebih rendah pada kecepatan tinggi.",
      ),
    },
    {
      type: "callout",
      tone: "safety",
      text: t(
        "Moving mechanisms can crush or pinch. On real equipment, motion is only worked on with the tool in a safe state (interlocks active, energy isolated by trained staff). Never reach into a robot's or door's path.",
        "Mekanisme bergerak dapat menjepit atau menghancurkan. Pada peralatan sungguhan, pekerjaan pada bagian bergerak hanya dilakukan saat peralatan dalam kondisi aman (interlock aktif, energi diisolasi oleh staf terlatih). Jangan pernah menjangkau ke jalur gerak robot atau pintu.",
      ),
    },
  ],

  terminology: [
    { term: t("Linear motion", "Gerak linear"), definition: t("Movement along a straight line.", "Gerakan sepanjang garis lurus.") },
    { term: t("Rotary motion", "Gerak rotasi"), definition: t("Turning about an axis.", "Berputar terhadap suatu sumbu.") },
    { term: t("Shaft", "Poros (shaft)"), definition: t("A rod that transmits rotation.", "Batang yang meneruskan putaran.") },
    { term: t("Coupling", "Kopling"), definition: t("A part that connects two shafts.", "Komponen yang menyambung dua poros.") },
    { term: t("Torque (τ)", "Torsi (τ)"), definition: t("Turning effect of a force; τ = F × r, in N·m.", "Efek memutar dari gaya; τ = F × r, dalam N·m.") },
    { term: t("Actuator", "Aktuator"), definition: t("A device that converts energy into motion.", "Perangkat yang mengubah energi menjadi gerak.") },
    { term: t("Servo motor", "Motor servo"), definition: t("A motor with position feedback for precise positioning.", "Motor dengan umpan balik posisi untuk penempatan presisi.") },
    { term: t("Stepper motor", "Motor stepper"), definition: t("A motor that moves in fixed angular steps.", "Motor yang bergerak dalam langkah sudut tetap.") },
    { term: t("Encoder", "Encoder"), definition: t("A sensor that reports shaft position or speed.", "Sensor yang melaporkan posisi atau kecepatan poros.") },
    { term: t("Lead screw", "Lead screw"), definition: t("A threaded rod that converts rotation into linear motion.", "Batang berulir yang mengubah putaran menjadi gerak linear.") },
  ],

  equations: [
    {
      expression: "τ = F × r",
      meaning: t("Torque from a force applied perpendicular to a lever arm.", "Torsi dari gaya yang bekerja tegak lurus pada lengan."),
      variables: [
        { symbol: "τ", name: t("Torque", "Torsi"), unit: "N·m" },
        { symbol: "F", name: t("Force", "Gaya"), unit: "N" },
        { symbol: "r", name: t("Perpendicular distance from the axis", "Jarak tegak lurus dari sumbu"), unit: "m" },
      ],
    },
    {
      expression: "P = τ × ω,  ω = 2π × n / 60",
      meaning: t("Mechanical power of a rotating shaft; n is speed in rpm.", "Daya mekanis poros berputar; n adalah kecepatan dalam rpm."),
      variables: [
        { symbol: "P", name: t("Power", "Daya"), unit: "W" },
        { symbol: "ω", name: t("Angular speed", "Kecepatan sudut"), unit: "rad/s" },
        { symbol: "n", name: t("Rotational speed", "Kecepatan putar"), unit: "rpm" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Torque on a wrench", "Torsi pada kunci pas"),
      problem: t("You push with 40 N at the end of a 0.25 m wrench, at right angles. What torque do you apply?", "Anda mendorong dengan gaya 40 N di ujung kunci pas 0,25 m, tegak lurus. Berapa torsi yang Anda berikan?"),
      steps: [t("τ = F × r", "τ = F × r"), t("τ = 40 N × 0.25 m", "τ = 40 N × 0,25 m")],
      answer: t("10 N·m", "10 N·m"),
    },
    {
      title: t("Motor power", "Daya motor"),
      problem: t("A motor delivers 2 N·m at 1500 rpm. What mechanical power is that?", "Sebuah motor memberikan 2 N·m pada 1500 rpm. Berapa daya mekanisnya?"),
      steps: [
        t("ω = 2π × 1500 / 60 = 157.1 rad/s", "ω = 2π × 1500 / 60 = 157,1 rad/s"),
        t("P = τ × ω = 2 × 157.1", "P = τ × ω = 2 × 157,1"),
      ],
      answer: t("≈ 314 W", "≈ 314 W"),
    },
  ],

  applications: [
    t(
      "Wafer-transfer robots in vacuum and atmospheric modules use servo motors with encoders so a wafer is placed in the same spot every time.",
      "Robot transfer wafer pada modul vakum dan atmosferik menggunakan motor servo dengan encoder agar wafer diletakkan di titik yang sama setiap kali.",
    ),
    t(
      "Lift pins that raise a wafer off the chuck are often driven by a pneumatic cylinder or a motor with a lead screw.",
      "Lift pin yang mengangkat wafer dari chuck sering digerakkan oleh silinder pneumatik atau motor dengan lead screw.",
    ),
    t(
      "Solenoid valves switch compressed air to open and close pneumatic process valves, linking electrical control to mechanical motion.",
      "Solenoid valve mengalirkan udara bertekanan untuk membuka dan menutup valve proses pneumatik, menghubungkan kontrol listrik dengan gerak mekanis.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Using the full wrench length when the force is not at right angles.", "Menggunakan seluruh panjang kunci padahal gaya tidak tegak lurus."),
      correction: t("Only the perpendicular distance counts. An angled push gives less torque.", "Hanya jarak tegak lurus yang dihitung. Dorongan miring menghasilkan torsi lebih kecil."),
    },
    {
      mistake: t("Plugging rpm straight into P = τ × ω.", "Memasukkan rpm langsung ke P = τ × ω."),
      correction: t("Convert to rad/s first: ω = 2π × rpm / 60.", "Konversikan ke rad/s terlebih dahulu: ω = 2π × rpm / 60."),
    },
    {
      mistake: t("Assuming a stepper motor always knows where it is.", "Menganggap motor stepper selalu tahu posisinya."),
      correction: t(
        "A stepper without feedback can lose steps under load without noticing; servos measure position.",
        "Stepper tanpa umpan balik bisa kehilangan langkah saat dibebani tanpa menyadarinya; servo mengukur posisinya.",
      ),
    },
  ],

  exercises: [
    {
      prompt: t("What force is needed at 0.5 m to produce 30 N·m of torque?", "Berapa gaya yang dibutuhkan pada jarak 0,5 m untuk menghasilkan torsi 30 N·m?"),
      hint: t("Rearrange: F = τ / r.", "Susun ulang: F = τ / r."),
      solution: t("F = 30 / 0.5 = 60 N.", "F = 30 / 0,5 = 60 N."),
    },
    {
      prompt: t("A 400 W motor runs at 3000 rpm. What torque does it deliver?", "Motor 400 W berputar pada 3000 rpm. Berapa torsi yang diberikannya?"),
      hint: t("τ = P / ω", "τ = P / ω"),
      solution: t("ω = 2π × 3000 / 60 = 314.2 rad/s; τ = 400 / 314.2 ≈ 1.27 N·m.", "ω = 2π × 3000 / 60 = 314,2 rad/s; τ = 400 / 314,2 ≈ 1,27 N·m."),
    },
  ],

  knowledgeCheck: [
    {
      question: t("Which actuator gives precise positioning using feedback?", "Aktuator mana yang memberikan penempatan presisi menggunakan umpan balik?"),
      options: [t("Solenoid", "Solenoid"), t("Servo motor", "Motor servo"), t("Spring", "Pegas"), t("Pneumatic cylinder without sensors", "Silinder pneumatik tanpa sensor")],
      correctIndex: 1,
      explanation: t("A servo motor uses an encoder to measure and correct its position.", "Motor servo menggunakan encoder untuk mengukur dan mengoreksi posisinya."),
    },
    {
      question: t("Doubling the wrench length at the same force…", "Menggandakan panjang kunci pas dengan gaya yang sama…"),
      options: [t("halves the torque", "membuat torsi menjadi setengah"), t("doubles the torque", "menggandakan torsi"), t("does not change torque", "tidak mengubah torsi"), t("quadruples the torque", "membuat torsi empat kali lipat")],
      correctIndex: 1,
      explanation: t("τ = F × r, so torque is proportional to r.", "τ = F × r, jadi torsi sebanding dengan r."),
    },
    {
      question: t("A lead screw converts…", "Lead screw mengubah…"),
      options: [t("linear motion into electricity", "gerak linear menjadi listrik"), t("rotation into linear motion", "putaran menjadi gerak linear"), t("pressure into heat", "tekanan menjadi panas"), t("torque into voltage", "torsi menjadi tegangan")],
      correctIndex: 1,
      explanation: t("Turning the threaded rod moves the nut along it in a straight line.", "Memutar batang berulir menggerakkan mur di sepanjang batang dalam garis lurus."),
    },
  ],

  summary: [
    t("Motion is linear (straight) or rotary (turning); mechanisms convert between them.", "Gerak bersifat linear (lurus) atau rotasi (berputar); mekanisme dapat mengubah satu ke yang lain."),
    t("Shafts, couplings, bearings, guides, fasteners and springs transmit and guide motion.", "Poros, kopling, bearing, pemandu, pengencang, dan pegas meneruskan dan memandu gerak."),
    t("Torque τ = F × r is the turning effect of a force, in N·m.", "Torsi τ = F × r adalah efek memutar dari gaya, dalam N·m."),
    t("Actuators: motors (stepper, servo), pneumatic cylinders and solenoids.", "Aktuator: motor (stepper, servo), silinder pneumatik, dan solenoid."),
    t("Rotating power P = τ × ω links torque and speed.", "Daya putar P = τ × ω menghubungkan torsi dan kecepatan."),
  ],

  references: [
    { title: "University Physics Volume 1, 10.6 Torque", publisher: "OpenStax", url: "https://openstax.org/books/university-physics-volume-1/pages/10-6-torque", verifiedOn: VERIFIED },
    { title: "Design and Manufacturing I (2.007)", publisher: "MIT OpenCourseWare", url: "https://ocw.mit.edu/courses/2-007-design-and-manufacturing-i-spring-2009/", verifiedOn: VERIFIED },
  ],
};
