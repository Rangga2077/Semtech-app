import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const bearingsAndGears: Lesson = {
  slug: "bearings-and-gears",
  title: t("Bearings and Gears", "Bearing dan Roda Gigi"),
  difficulty: "beginner",
  estimatedMinutes: 40,
  topics: ["Bearings", "Gears"],

  introduction: [
    t(
      "Almost every rotating part in equipment, from a pump rotor to a robot joint, turns on bearings and many are driven through gears. When a bearing wears out you hear it, feel it as vibration, and eventually see it as a failure.",
      "Hampir setiap komponen berputar pada peralatan, dari rotor pompa hingga sendi robot, berputar di atas bearing dan banyak yang digerakkan melalui roda gigi. Ketika bearing aus, Anda mendengarnya, merasakannya sebagai getaran, dan akhirnya melihatnya sebagai kerusakan.",
    ),
    t(
      "This lesson explains what bearings do and how they fail, and how gear pairs trade speed for torque.",
      "Pelajaran ini menjelaskan fungsi bearing dan cara kerusakannya, serta bagaimana pasangan roda gigi menukar kecepatan dengan torsi.",
    ),
  ],

  objectives: [
    t("Explain why bearings are used and name two main types.", "Menjelaskan mengapa bearing digunakan dan menyebutkan dua jenis utamanya."),
    t("Tell radial loads from axial loads.", "Membedakan beban radial dan beban aksial."),
    t("List common signs of bearing wear.", "Menyebutkan tanda-tanda umum keausan bearing."),
    t("Calculate a gear ratio and the resulting speed and torque.", "Menghitung rasio roda gigi serta kecepatan dan torsi yang dihasilkan."),
  ],

  explanation: [
    { type: "heading", text: t("Why bearings", "Mengapa bearing") },
    {
      type: "paragraph",
      text: t(
        "When two surfaces slide against each other, friction resists the motion and turns energy into heat and wear. A bearing supports a moving part while keeping friction low. Plain bearings (bushings) let a shaft slide on a smooth, often lubricated sleeve. Rolling-element bearings put balls or rollers between an inner and an outer ring, so the surfaces roll instead of slide, which gives much lower friction.",
        "Ketika dua permukaan saling bergesekan, gesekan melawan gerakan dan mengubah energi menjadi panas serta keausan. Bearing menopang komponen bergerak sambil menjaga gesekan tetap rendah. Plain bearing (bushing) membiarkan poros meluncur di dalam selongsong halus yang sering dilumasi. Rolling-element bearing menempatkan bola atau rol di antara cincin dalam dan cincin luar, sehingga permukaan menggelinding alih-alih meluncur, menghasilkan gesekan yang jauh lebih rendah.",
      ),
    },
    {
      type: "callout",
      tone: "analogy",
      text: t(
        "Dragging a heavy box across the floor is sliding friction. Putting it on a trolley with wheels is rolling: the same load moves with far less effort.",
        "Menyeret kotak berat di lantai adalah gesekan luncur. Meletakkannya di troli beroda adalah menggelinding: beban yang sama bergerak dengan usaha jauh lebih kecil.",
      ),
    },
    { type: "heading", text: t("Loads and lubrication", "Beban dan pelumasan") },
    {
      type: "paragraph",
      text: t(
        "A radial load pushes at right angles to the shaft, like the weight of a rotor. An axial (thrust) load pushes along the shaft. Deep-groove ball bearings handle mainly radial loads plus some axial load; angular-contact and thrust bearings are chosen when axial loads are large. Bearings need lubrication, usually grease or oil. In vacuum, ordinary lubricants evaporate and contaminate the chamber, so vacuum-compatible lubricants or dry-lubricated bearings are used.",
        "Beban radial menekan tegak lurus terhadap poros, seperti berat rotor. Beban aksial (thrust) menekan searah poros. Deep-groove ball bearing terutama menahan beban radial ditambah sedikit beban aksial; angular-contact bearing dan thrust bearing dipilih jika beban aksial besar. Bearing membutuhkan pelumasan, biasanya grease atau oli. Di dalam vakum, pelumas biasa menguap dan mencemari chamber, sehingga digunakan pelumas yang kompatibel dengan vakum atau bearing berpelumas kering.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "Worn bearings announce themselves: rising noise (grinding, whining), increasing vibration, higher temperature and higher motor current as friction grows. Trending these values is how failing bearings are caught before they seize.",
        "Bearing yang aus memberi tanda: suara yang makin keras (gerinda, dengung), getaran yang meningkat, suhu yang lebih tinggi, dan arus motor yang naik seiring bertambahnya gesekan. Memantau tren nilai-nilai ini adalah cara mendeteksi bearing yang hampir rusak sebelum macet.",
      ),
    },
    { type: "heading", text: t("Gears: trading speed for torque", "Roda gigi: menukar kecepatan dengan torsi") },
    {
      type: "paragraph",
      text: t(
        "Two meshing gears turn at speeds inversely proportional to their numbers of teeth. If a 12-tooth gear drives a 48-tooth gear, the large gear turns four times slower. The gear ratio is i = N_driven / N_driver = 48 / 12 = 4. Power is conserved apart from friction losses, so the slower output shaft delivers more torque: about four times as much, reduced by the gearbox efficiency η.",
        "Dua roda gigi yang bertautan berputar dengan kecepatan berbanding terbalik terhadap jumlah giginya. Jika roda gigi 12 gigi menggerakkan roda gigi 48 gigi, roda gigi besar berputar empat kali lebih lambat. Rasio roda gigi adalah i = N_digerakkan / N_penggerak = 48 / 12 = 4. Daya tetap kekal kecuali kerugian gesekan, sehingga poros output yang lebih lambat memberikan torsi lebih besar: sekitar empat kali lipat, dikurangi efisiensi gearbox η.",
      ),
    },
    {
      type: "diagram",
      diagram: "gear-pair",
      caption: t(
        "A small driver gear turns a larger driven gear: lower speed, higher torque.",
        "Roda gigi penggerak kecil memutar roda gigi besar: kecepatan lebih rendah, torsi lebih tinggi.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "Gear teeth never mesh perfectly; the small gap between them is called backlash. In precision positioning backlash causes a small dead zone when the direction reverses, which is why precision drives use low-backlash gearboxes or direct drives.",
        "Gigi roda gigi tidak pernah bertautan sempurna; celah kecil di antaranya disebut backlash. Dalam penempatan presisi, backlash menyebabkan zona mati kecil saat arah gerak berbalik, itulah sebabnya penggerak presisi memakai gearbox dengan backlash rendah atau penggerak langsung (direct drive).",
      ),
    },
  ],

  terminology: [
    { term: t("Friction", "Gesekan"), definition: t("Force resisting relative motion of surfaces in contact.", "Gaya yang melawan gerak relatif permukaan yang bersentuhan.") },
    { term: t("Plain bearing (bushing)", "Plain bearing (bushing)"), definition: t("A sleeve on which a shaft slides.", "Selongsong tempat poros meluncur.") },
    { term: t("Rolling-element bearing", "Rolling-element bearing"), definition: t("Bearing with balls or rollers between two rings.", "Bearing dengan bola atau rol di antara dua cincin.") },
    { term: t("Radial load", "Beban radial"), definition: t("Load at right angles to the shaft.", "Beban tegak lurus terhadap poros.") },
    { term: t("Axial (thrust) load", "Beban aksial (thrust)"), definition: t("Load along the shaft axis.", "Beban searah sumbu poros.") },
    { term: t("Gear ratio (i)", "Rasio roda gigi (i)"), definition: t("Teeth on driven gear ÷ teeth on driver gear.", "Jumlah gigi roda yang digerakkan ÷ jumlah gigi roda penggerak.") },
    { term: t("Backlash", "Backlash"), definition: t("Play between meshing gear teeth.", "Celah antara gigi roda gigi yang bertautan.") },
    { term: t("Efficiency (η)", "Efisiensi (η)"), definition: t("Output power ÷ input power, below 1 because of losses.", "Daya keluaran ÷ daya masukan, kurang dari 1 karena adanya kerugian.") },
  ],

  equations: [
    {
      expression: "i = N_driven / N_driver",
      meaning: t("Gear ratio from tooth counts.", "Rasio roda gigi dari jumlah gigi."),
      variables: [
        { symbol: "i", name: t("Gear ratio", "Rasio roda gigi"), unit: "—" },
        { symbol: "N", name: t("Number of teeth", "Jumlah gigi"), unit: "—" },
      ],
    },
    {
      expression: "n_out = n_in / i,   τ_out = τ_in × i × η",
      meaning: t("Output speed falls and output torque rises by the ratio, less losses.", "Kecepatan keluaran turun dan torsi keluaran naik sesuai rasio, dikurangi kerugian."),
      variables: [
        { symbol: "n", name: t("Rotational speed", "Kecepatan putar"), unit: "rpm" },
        { symbol: "τ", name: t("Torque", "Torsi"), unit: "N·m" },
        { symbol: "η", name: t("Efficiency", "Efisiensi"), unit: "0–1" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Gearbox output", "Keluaran gearbox"),
      problem: t(
        "A motor at 3000 rpm and 0.5 N·m drives a 10-tooth gear meshing with a 50-tooth gear. Efficiency is 0.9. Find the output speed and torque.",
        "Motor 3000 rpm dan 0,5 N·m menggerakkan roda gigi 10 gigi yang bertautan dengan roda gigi 50 gigi. Efisiensi 0,9. Hitung kecepatan dan torsi keluaran.",
      ),
      steps: [
        t("i = 50 / 10 = 5", "i = 50 / 10 = 5"),
        t("n_out = 3000 / 5 = 600 rpm", "n_out = 3000 / 5 = 600 rpm"),
        t("τ_out = 0.5 × 5 × 0.9 = 2.25 N·m", "τ_out = 0,5 × 5 × 0,9 = 2,25 N·m"),
      ],
      answer: t("600 rpm, 2.25 N·m", "600 rpm, 2,25 N·m"),
    },
    {
      title: t("Choosing a ratio", "Memilih rasio"),
      problem: t("A stage needs 60 rpm from a 1800 rpm motor. What ratio is needed?", "Sebuah stage membutuhkan 60 rpm dari motor 1800 rpm. Berapa rasio yang dibutuhkan?"),
      steps: [t("i = n_in / n_out = 1800 / 60", "i = n_in / n_out = 1800 / 60")],
      answer: t("i = 30 (for example a two-stage gearbox, 5 × 6)", "i = 30 (misalnya gearbox dua tahap, 5 × 6)"),
    },
  ],

  applications: [
    t(
      "Vacuum pumps spin rotors on bearings; rising vibration or bearing temperature on a pump is an early warning that maintenance is due.",
      "Pompa vakum memutar rotor di atas bearing; getaran atau suhu bearing pompa yang meningkat adalah peringatan dini bahwa perawatan diperlukan.",
    ),
    t(
      "Robot joints and wafer stages use reduction gearboxes or direct drives; backlash directly affects placement repeatability.",
      "Sendi robot dan wafer stage menggunakan gearbox reduksi atau penggerak langsung; backlash langsung memengaruhi keterulangan penempatan.",
    ),
    t(
      "Mechanisms inside vacuum need lubricants with very low vapour pressure, or the lubricant itself becomes a contamination source.",
      "Mekanisme di dalam vakum membutuhkan pelumas dengan tekanan uap sangat rendah, atau pelumas itu sendiri menjadi sumber kontaminasi.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Thinking a gearbox increases power.", "Mengira gearbox menambah daya."),
      correction: t("It trades speed for torque; output power is input power minus losses.", "Gearbox menukar kecepatan dengan torsi; daya keluaran adalah daya masukan dikurangi kerugian."),
    },
    {
      mistake: t("Using any grease on parts that operate in vacuum.", "Menggunakan sembarang grease pada komponen yang bekerja di vakum."),
      correction: t("Only lubricants specified as vacuum-compatible by the equipment maker.", "Hanya pelumas yang ditetapkan kompatibel vakum oleh pembuat peralatan."),
    },
    {
      mistake: t("Ignoring a slowly rising vibration trend.", "Mengabaikan tren getaran yang naik perlahan."),
      correction: t("Gradual change is the typical signature of wear; act before failure.", "Perubahan bertahap adalah tanda khas keausan; bertindaklah sebelum terjadi kerusakan."),
    },
  ],

  exercises: [
    {
      prompt: t("A 20-tooth gear drives a 60-tooth gear at 900 rpm input. What is the output speed?", "Roda gigi 20 gigi menggerakkan roda gigi 60 gigi dengan input 900 rpm. Berapa kecepatan keluarannya?"),
      solution: t("i = 3, n_out = 900 / 3 = 300 rpm.", "i = 3, n_out = 900 / 3 = 300 rpm."),
    },
    {
      prompt: t("Name three measurable signs that a pump bearing is wearing.", "Sebutkan tiga tanda terukur bahwa bearing pompa mulai aus."),
      solution: t("Rising vibration, rising bearing temperature, rising motor current (and audible noise).", "Getaran meningkat, suhu bearing meningkat, arus motor meningkat (dan suara yang terdengar)."),
    },
  ],

  knowledgeCheck: [
    {
      question: t("Rolling-element bearings mainly reduce…", "Rolling-element bearing terutama mengurangi…"),
      options: [t("voltage", "tegangan"), t("friction", "gesekan"), t("gear ratio", "rasio roda gigi"), t("pressure", "tekanan")],
      correctIndex: 1,
      explanation: t("Rolling replaces sliding, so friction is much lower.", "Menggelinding menggantikan meluncur, sehingga gesekan jauh lebih rendah."),
    },
    {
      question: t("A load pushing along the shaft is…", "Beban yang menekan searah poros adalah…"),
      options: [t("radial", "radial"), t("axial (thrust)", "aksial (thrust)"), t("torsional", "torsional"), t("static only", "hanya statis")],
      correctIndex: 1,
      explanation: t("Axial or thrust loads act along the shaft axis.", "Beban aksial atau thrust bekerja searah sumbu poros."),
    },
    {
      question: t("A 1:4 reduction (i = 4) makes the output…", "Reduksi 1:4 (i = 4) membuat keluaran…"),
      options: [t("4× faster, 4× less torque", "4× lebih cepat, torsi 4× lebih kecil"), t("4× slower, up to 4× more torque", "4× lebih lambat, torsi hingga 4× lebih besar"), t("same speed, more power", "kecepatan sama, daya lebih besar"), t("4× slower, same torque", "4× lebih lambat, torsi sama")],
      correctIndex: 1,
      explanation: t("Speed divides by i; torque multiplies by i, minus losses.", "Kecepatan dibagi i; torsi dikali i, dikurangi kerugian."),
    },
  ],

  summary: [
    t("Bearings support moving parts with low friction; rolling-element bearings roll instead of slide.", "Bearing menopang komponen bergerak dengan gesekan rendah; rolling-element bearing menggelinding alih-alih meluncur."),
    t("Radial loads act across the shaft, axial loads along it.", "Beban radial bekerja melintang poros, beban aksial searah poros."),
    t("Wear shows up as noise, vibration, heat and higher motor current.", "Keausan tampak sebagai suara, getaran, panas, dan arus motor yang lebih tinggi."),
    t("Gear ratio i = N_driven / N_driver: speed ÷ i, torque × i × η.", "Rasio roda gigi i = N_digerakkan / N_penggerak: kecepatan ÷ i, torsi × i × η."),
    t("Vacuum mechanisms need vacuum-compatible lubrication.", "Mekanisme vakum membutuhkan pelumasan yang kompatibel dengan vakum."),
  ],

  references: [
    { title: "University Physics Volume 1, 10.6 Torque", publisher: "OpenStax", url: "https://openstax.org/books/university-physics-volume-1/pages/10-6-torque", verifiedOn: VERIFIED },
    { title: "Design and Manufacturing I (2.007)", publisher: "MIT OpenCourseWare", url: "https://ocw.mit.edu/courses/2-007-design-and-manufacturing-i-spring-2009/", verifiedOn: VERIFIED },
  ],
};
