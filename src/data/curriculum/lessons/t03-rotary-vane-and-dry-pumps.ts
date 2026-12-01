import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const rotaryVaneAndDryPumps: Lesson = {
  slug: "rotary-vane-and-dry-pumps",
  title: t("Rotary Vane and Dry Pumps", "Pompa Rotary Vane dan Pompa Kering"),
  difficulty: "beginner",
  estimatedMinutes: 45,
  topics: ["Rotary vane pumps", "Dry pumps"],

  introduction: [
    t(
      "Every vacuum system starts with a pump that can work against atmospheric pressure. These \"rough\" or \"backing\" pumps take a chamber from atmosphere into the low and medium vacuum ranges, and later support high-vacuum pumps by removing their exhaust.",
      "Setiap sistem vakum dimulai dengan pompa yang dapat bekerja melawan tekanan atmosfer. Pompa \"rough\" atau \"backing\" ini membawa chamber dari tekanan atmosfer ke rentang vakum rendah dan menengah, lalu mendukung pompa vakum tinggi dengan membuang gas buangnya.",
    ),
    t(
      "You will learn how a positive-displacement pump moves gas, how an oil-sealed rotary vane pump works, why semiconductor fabs mostly use dry pumps, and how to estimate pump-down time.",
      "Anda akan mempelajari bagaimana pompa positive-displacement memindahkan gas, cara kerja pompa rotary vane bersegel oli, mengapa fab semikonduktor sebagian besar memakai pompa kering, dan cara memperkirakan waktu pump-down.",
    ),
  ],

  objectives: [
    t("Explain the trap–compress–exhaust cycle of a positive-displacement pump.", "Menjelaskan siklus jebak–tekan–buang pada pompa positive-displacement."),
    t("Describe how a rotary vane pump works and why it needs oil.", "Menjelaskan cara kerja pompa rotary vane dan mengapa membutuhkan oli."),
    t("Explain why dry pumps are preferred on semiconductor process tools.", "Menjelaskan mengapa pompa kering lebih disukai pada peralatan proses semikonduktor."),
    t("Define pumping speed and throughput.", "Mendefinisikan kecepatan pemompaan dan throughput."),
    t("Estimate ideal pump-down time from volume and pumping speed.", "Memperkirakan waktu pump-down ideal dari volume dan kecepatan pemompaan."),
  ],

  explanation: [
    { type: "heading", text: t("Positive displacement", "Positive displacement") },
    {
      type: "paragraph",
      text: t(
        "Rough pumps are positive-displacement pumps. They repeatedly trap a pocket of gas from the inlet, shrink that pocket to compress the gas above atmospheric pressure, and push it out of the exhaust. Each cycle removes a fixed volume of gas at inlet pressure, so as the chamber pressure falls, each cycle removes fewer molecules.",
        "Pompa rough adalah pompa positive-displacement. Pompa ini berulang kali menjebak sekantong gas dari inlet, memperkecil kantong itu untuk menekan gas hingga di atas tekanan atmosfer, lalu mendorongnya keluar dari exhaust. Setiap siklus memindahkan volume gas yang tetap pada tekanan inlet, sehingga saat tekanan chamber turun, setiap siklus memindahkan lebih sedikit molekul.",
      ),
    },
    { type: "heading", text: t("The rotary vane pump", "Pompa rotary vane") },
    {
      type: "paragraph",
      text: t(
        "A rotary vane pump has a rotor mounted off-centre inside a cylindrical housing. Spring-loaded vanes slide in slots in the rotor and press against the housing wall. As the rotor turns, the space between two vanes grows on the inlet side (drawing gas in), then shrinks on the exhaust side (compressing it) until the gas pushes open an exhaust valve. Oil seals the gaps between vanes and housing, lubricates and cools.",
        "Pompa rotary vane memiliki rotor yang dipasang tidak di tengah (eksentrik) di dalam rumah berbentuk silinder. Vane berpegas bergeser di dalam alur rotor dan menekan dinding rumah. Saat rotor berputar, ruang di antara dua vane membesar di sisi inlet (menarik gas masuk), lalu mengecil di sisi exhaust (menekannya) hingga gas mendorong terbuka valve exhaust. Oli menyegel celah antara vane dan rumah, melumasi, dan mendinginkan.",
      ),
    },
    {
      type: "diagram",
      diagram: "rotary-vane-pump",
      caption: t(
        "Eccentric rotor with vanes: the gas pocket grows at the inlet and shrinks toward the exhaust.",
        "Rotor eksentrik dengan vane: kantong gas membesar di inlet dan mengecil menuju exhaust.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "Two-stage rotary vane pumps typically reach ultimate pressures in the order of 0.1 Pa. Their weakness is the oil: oil vapour can flow back toward the chamber (backstreaming), and reactive process gases degrade the oil.",
        "Pompa rotary vane dua tahap biasanya mencapai tekanan akhir (ultimate pressure) dalam orde 0,1 Pa. Kelemahannya adalah oli: uap oli dapat mengalir balik ke arah chamber (backstreaming), dan gas proses yang reaktif merusak oli.",
      ),
    },
    { type: "heading", text: t("Dry pumps", "Pompa kering") },
    {
      type: "paragraph",
      text: t(
        "Dry pumps have no oil in the gas path. Interlocking rotors (screw, claw, Roots or scroll designs) turn with tiny clearances and never touch each other, so no sealing fluid is needed. Because hydrocarbon contamination ruins wafers and process gases attack oil, semiconductor process tools mostly use dry pumps, often with a Roots booster stage for higher pumping speed.",
        "Pompa kering tidak memiliki oli di jalur gas. Rotor yang saling mengunci (desain screw, claw, Roots, atau scroll) berputar dengan celah sangat kecil dan tidak pernah saling bersentuhan, sehingga tidak diperlukan fluida penyegel. Karena kontaminasi hidrokarbon merusak wafer dan gas proses menyerang oli, peralatan proses semikonduktor sebagian besar memakai pompa kering, sering dengan tahap booster Roots untuk kecepatan pemompaan yang lebih tinggi.",
      ),
    },
    {
      type: "callout",
      tone: "safety",
      text: t(
        "Pumps on process tools can contain toxic, corrosive or flammable residues from process gases, and run hot. Servicing them is done only by trained personnel following the site's procedures for hazardous materials and energy isolation.",
        "Pompa pada peralatan proses dapat mengandung residu beracun, korosif, atau mudah terbakar dari gas proses, dan bekerja dalam keadaan panas. Perawatannya hanya dilakukan oleh personel terlatih yang mengikuti prosedur lokasi untuk bahan berbahaya dan isolasi energi.",
      ),
    },
    { type: "heading", text: t("Pumping speed and pump-down time", "Kecepatan pemompaan dan waktu pump-down") },
    {
      type: "paragraph",
      text: t(
        "Pumping speed S is the volume of gas, measured at the pump inlet, removed per unit time, in L/s or m³/h (1 L/s = 3.6 m³/h). Throughput Q = p × S is the actual gas flow in Pa·m³/s. For an ideal chamber of volume V with constant pumping speed and no leaks or outgassing, pressure falls exponentially: t = (V / S) × ln(p₀ / p₁). Real systems are slower, especially at low pressure where water vapour released from the walls dominates.",
        "Kecepatan pemompaan S adalah volume gas, diukur di inlet pompa, yang dipindahkan per satuan waktu, dalam L/s atau m³/h (1 L/s = 3,6 m³/h). Throughput Q = p × S adalah aliran gas sebenarnya dalam Pa·m³/s. Untuk chamber ideal bervolume V dengan kecepatan pemompaan konstan tanpa kebocoran atau outgassing, tekanan turun secara eksponensial: t = (V / S) × ln(p₀ / p₁). Sistem nyata lebih lambat, terutama pada tekanan rendah ketika uap air yang dilepaskan dari dinding mendominasi.",
      ),
    },
  ],

  terminology: [
    { term: t("Positive-displacement pump", "Pompa positive-displacement"), definition: t("Traps, compresses and expels fixed gas volumes.", "Menjebak, menekan, dan membuang volume gas yang tetap.") },
    { term: t("Rough / backing pump", "Pompa rough / backing"), definition: t("Pump that works from atmosphere; backs a high-vacuum pump.", "Pompa yang bekerja dari atmosfer; mendukung pompa vakum tinggi.") },
    { term: t("Ultimate pressure", "Tekanan akhir (ultimate)"), definition: t("Lowest pressure a pump can reach.", "Tekanan terendah yang dapat dicapai pompa.") },
    { term: t("Backstreaming", "Backstreaming"), definition: t("Pump oil vapour flowing back toward the chamber.", "Uap oli pompa yang mengalir balik ke arah chamber.") },
    { term: t("Dry pump", "Pompa kering"), definition: t("Pump with no oil in the gas path.", "Pompa tanpa oli di jalur gas.") },
    { term: t("Roots booster", "Booster Roots"), definition: t("Two lobed rotors that raise pumping speed in front of a backing pump.", "Dua rotor berlobus yang menaikkan kecepatan pemompaan di depan pompa backing.") },
    { term: t("Pumping speed (S)", "Kecepatan pemompaan (S)"), definition: t("Volume flow at the inlet, L/s or m³/h.", "Aliran volume di inlet, L/s atau m³/h.") },
    { term: t("Throughput (Q)", "Throughput (Q)"), definition: t("Gas flow Q = p × S, in Pa·m³/s.", "Aliran gas Q = p × S, dalam Pa·m³/s.") },
    { term: t("Outgassing", "Outgassing"), definition: t("Gas released from chamber surfaces and materials.", "Gas yang dilepaskan dari permukaan dan bahan chamber.") },
  ],

  equations: [
    {
      expression: "Q = p × S",
      meaning: t("Throughput equals pressure times pumping speed.", "Throughput sama dengan tekanan dikali kecepatan pemompaan."),
      variables: [
        { symbol: "Q", name: t("Throughput", "Throughput"), unit: "Pa·m³/s" },
        { symbol: "p", name: t("Inlet pressure", "Tekanan inlet"), unit: "Pa" },
        { symbol: "S", name: t("Pumping speed", "Kecepatan pemompaan"), unit: "m³/s" },
      ],
    },
    {
      expression: "t = (V / S) × ln(p₀ / p₁)",
      meaning: t("Ideal pump-down time (constant S, no leaks or outgassing).", "Waktu pump-down ideal (S konstan, tanpa kebocoran atau outgassing)."),
      variables: [
        { symbol: "t", name: t("Time", "Waktu"), unit: "s" },
        { symbol: "V", name: t("Chamber volume", "Volume chamber"), unit: "m³ or L" },
        { symbol: "p₀, p₁", name: t("Start and end pressure", "Tekanan awal dan akhir"), unit: "Pa" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Load-lock pump-down", "Pump-down load lock"),
      problem: t(
        "A 20 L load lock is pumped from 101 325 Pa to 10 Pa with an effective speed of 10 L/s. Estimate the ideal time.",
        "Load lock 20 L dipompa dari 101 325 Pa ke 10 Pa dengan kecepatan efektif 10 L/s. Perkirakan waktu idealnya.",
      ),
      steps: [
        t("V / S = 20 L / 10 L/s = 2 s", "V / S = 20 L / 10 L/s = 2 s"),
        t("ln(101 325 / 10) = ln(10 132) ≈ 9.22", "ln(101 325 / 10) = ln(10 132) ≈ 9,22"),
        t("t = 2 × 9.22", "t = 2 × 9,22"),
      ],
      answer: t("≈ 18 s (real systems take longer)", "≈ 18 s (sistem nyata membutuhkan waktu lebih lama)"),
    },
    {
      title: t("Unit conversion", "Konversi satuan"),
      problem: t("A dry pump is rated 100 m³/h. What is that in L/s?", "Sebuah pompa kering memiliki rating 100 m³/h. Berapa nilainya dalam L/s?"),
      steps: [t("1 L/s = 3.6 m³/h, so 100 / 3.6", "1 L/s = 3,6 m³/h, jadi 100 / 3,6")],
      answer: t("≈ 27.8 L/s", "≈ 27,8 L/s"),
    },
  ],

  applications: [
    t(
      "Process tools use dry pumps, often in a sub-fab below the cleanroom, connected to the chamber by a long foreline.",
      "Peralatan proses memakai pompa kering, sering berada di sub-fab di bawah cleanroom, dihubungkan ke chamber melalui foreline yang panjang.",
    ),
    t(
      "A slow load-lock pump-down is a common alarm: possible causes include a leaking door seal, a partially closed valve, or a degraded pump.",
      "Pump-down load lock yang lambat adalah alarm yang umum: kemungkinan penyebabnya termasuk seal pintu yang bocor, valve yang tertutup sebagian, atau pompa yang menurun kinerjanya.",
    ),
    t(
      "Pump current, temperature and vibration are monitored to plan pump replacement before failure interrupts production.",
      "Arus, suhu, dan getaran pompa dipantau untuk merencanakan penggantian pompa sebelum kerusakan mengganggu produksi.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Expecting the pump-down formula to predict high-vacuum times.", "Mengharapkan rumus pump-down memprediksi waktu vakum tinggi."),
      correction: t("Below about 1 Pa, outgassing dominates; the ideal formula underestimates the time.", "Di bawah sekitar 1 Pa, outgassing mendominasi; rumus ideal meremehkan waktunya."),
    },
    {
      mistake: t("Mixing L/s and m³/h in one calculation.", "Mencampur L/s dan m³/h dalam satu perhitungan."),
      correction: t("Convert first: 1 L/s = 3.6 m³/h.", "Konversikan dahulu: 1 L/s = 3,6 m³/h."),
    },
    {
      mistake: t("Assuming pumping speed stays the same at any pressure.", "Menganggap kecepatan pemompaan selalu sama pada tekanan berapa pun."),
      correction: t("Real speed curves fall near the pump's ultimate pressure.", "Kurva kecepatan nyata menurun mendekati tekanan akhir pompa."),
    },
  ],

  exercises: [
    {
      prompt: t("What throughput does a pump with S = 0.02 m³/s carry at 5 Pa?", "Berapa throughput pompa dengan S = 0,02 m³/s pada 5 Pa?"),
      solution: t("Q = 5 × 0.02 = 0.1 Pa·m³/s.", "Q = 5 × 0,02 = 0,1 Pa·m³/s."),
    },
    {
      prompt: t(
        "Estimate the ideal time to pump 100 L from atmosphere to 100 Pa at 25 L/s.",
        "Perkirakan waktu ideal memompa 100 L dari atmosfer ke 100 Pa pada 25 L/s.",
      ),
      hint: t("ln(1013) ≈ 6.92", "ln(1013) ≈ 6,92"),
      solution: t("t = (100 / 25) × 6.92 ≈ 28 s.", "t = (100 / 25) × 6,92 ≈ 28 s."),
    },
  ],

  knowledgeCheck: [
    {
      question: t("Why do semiconductor tools mostly use dry pumps?", "Mengapa peralatan semikonduktor sebagian besar memakai pompa kering?"),
      options: [
        t("They are always cheaper", "Selalu lebih murah"),
        t("No oil can contaminate the chamber or be attacked by process gases", "Tidak ada oli yang dapat mencemari chamber atau diserang gas proses"),
        t("They reach ultra-high vacuum alone", "Dapat mencapai vakum ultra-tinggi sendirian"),
        t("They need no electricity", "Tidak membutuhkan listrik"),
      ],
      correctIndex: 1,
      explanation: t("Oil backstreaming and oil degradation are the main reasons.", "Backstreaming oli dan kerusakan oli adalah alasan utamanya."),
    },
    {
      question: t("In a rotary vane pump, oil is used to…", "Pada pompa rotary vane, oli digunakan untuk…"),
      options: [t("generate vacuum by evaporating", "menghasilkan vakum dengan menguap"), t("seal, lubricate and cool", "menyegel, melumasi, dan mendinginkan"), t("measure pressure", "mengukur tekanan"), t("ionize the gas", "mengionisasi gas")],
      correctIndex: 1,
      explanation: t("Oil seals the clearances between vanes and housing and lubricates the moving parts.", "Oli menyegel celah antara vane dan rumah serta melumasi komponen bergerak."),
    },
    {
      question: t("Doubling the pumping speed (ideal case) makes the pump-down time…", "Menggandakan kecepatan pemompaan (kasus ideal) membuat waktu pump-down…"),
      options: [t("double", "menjadi dua kali"), t("halve", "menjadi setengah"), t("unchanged", "tidak berubah"), t("quadruple", "menjadi empat kali")],
      correctIndex: 1,
      explanation: t("t is proportional to V / S.", "t sebanding dengan V / S."),
    },
  ],

  summary: [
    t("Rough pumps trap, compress and expel gas, working from atmosphere.", "Pompa rough menjebak, menekan, dan membuang gas, bekerja dari tekanan atmosfer."),
    t("Rotary vane pumps use oil to seal; they risk oil backstreaming.", "Pompa rotary vane memakai oli untuk menyegel; berisiko backstreaming oli."),
    t("Dry pumps (screw, claw, Roots, scroll) keep oil out of the gas path, so fabs prefer them.", "Pompa kering (screw, claw, Roots, scroll) menjauhkan oli dari jalur gas, sehingga disukai fab."),
    t("Throughput Q = p × S; ideal pump-down t = (V/S) ln(p₀/p₁).", "Throughput Q = p × S; pump-down ideal t = (V/S) ln(p₀/p₁)."),
    t("Process pumps hold hazardous residues: service only by trained staff.", "Pompa proses menyimpan residu berbahaya: perawatan hanya oleh staf terlatih."),
  ],

  references: [
    { title: "Vacuum Pumps Technical Notes", publisher: "Kurt J. Lesker Company", url: "https://www.lesker.com/newweb/vacuum_pumps/vacuumpumps_technicalnotes_1.cfm", verifiedOn: VERIFIED },
    { title: "Vacuum Technology", publisher: "Kurt J. Lesker Company", url: "https://www.lesker.com/newweb/techinfo.cfm?section=vacuum-technology", verifiedOn: VERIFIED },
  ],
};
