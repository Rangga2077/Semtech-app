import type { LocalizedText } from "@/types/content";

/**
 * The six guided projects. Each is a complete brief: objectives,
 * prerequisites, instructions, a task checklist, expected results, a
 * submission template, an evaluation rubric and reflection questions.
 * Numbers quoted in expected results come from the academy's simulator
 * models and are checked by tests (tests/unit/workspace.test.ts).
 */
export interface ProjectTask {
  /** Stable id: stored with the learner's progress, never renamed. */
  id: string;
  text: LocalizedText;
}

export interface RubricCriterion {
  criterion: LocalizedText;
  /** Beginning, developing, proficient. */
  levels: [LocalizedText, LocalizedText, LocalizedText];
}

export interface ProjectDefinition {
  code: string;
  slug: string;
  title: LocalizedText;
  trackSlug: string;
  summary: LocalizedText;
  estimatedHours: number;
  objectives: LocalizedText[];
  prerequisites: { lessons: string[]; simulations: string[] };
  safety: LocalizedText | null;
  instructions: LocalizedText[];
  tasks: ProjectTask[];
  expectedResults: LocalizedText[];
  /** Markdown skeleton placed in the submission area when the learner starts. */
  submissionTemplate: LocalizedText;
  rubric: RubricCriterion[];
  reflection: LocalizedText[];
}

const l = (en: string, id: string): LocalizedText => ({ en, id });

export const projects: readonly ProjectDefinition[] = [
  {
    code: "P01",
    slug: "basic-electrical-circuit",
    title: l("Basic Electrical Circuit", "Rangkaian Listrik Dasar"),
    trackSlug: "engineering-fundamentals",
    summary: l(
      "Predict the currents, voltages and power in series and parallel resistor circuits by hand, check every number in the circuit simulator, and find the safe operating limit.",
      "Hitung arus, tegangan, dan daya pada rangkaian resistor seri dan paralel secara manual, periksa setiap angka di simulator rangkaian, dan temukan batas operasi yang aman.",
    ),
    estimatedHours: 3,
    objectives: [
      l("Apply Ohm's law (V = I × R) and the power equation (P = V × I).", "Menerapkan hukum Ohm (V = I × R) dan persamaan daya (P = V × I)."),
      l("Explain why current is the same everywhere in a series circuit and voltage is the same across parallel branches.", "Menjelaskan mengapa arus sama di seluruh rangkaian seri dan tegangan sama di setiap cabang paralel."),
      l("Check results with Kirchhoff's voltage and current laws.", "Memeriksa hasil dengan hukum tegangan dan arus Kirchhoff."),
      l("Recognise when a component is overloaded and choose a safe supply voltage.", "Mengenali saat komponen kelebihan beban dan memilih tegangan suplai yang aman."),
    ],
    prerequisites: { lessons: ["physical-quantities-and-units", "voltage-and-current", "resistance-and-ohms-law"], simulations: ["electrical-circuit"] },
    safety: l(
      "Everything here runs in the simulator. If you also build it on a breadboard, use a 9 V battery or less and never connect anything to mains (wall socket) power.",
      "Semua bagian proyek ini berjalan di simulator. Jika Anda juga merakitnya di breadboard, gunakan baterai 9 V atau kurang dan jangan pernah menghubungkan apa pun ke listrik PLN (stopkontak).",
    ),
    instructions: [
      l("Use three resistors: R1 = 100 Ω, R2 = 220 Ω, R3 = 560 Ω, and a 12 V DC supply. Each resistor is rated 0.25 W.", "Gunakan tiga resistor: R1 = 100 Ω, R2 = 220 Ω, R3 = 560 Ω, dan suplai DC 12 V. Setiap resistor memiliki rating 0,25 W."),
      l("Work out every value on paper first, showing the formula and units. Only then open the simulator and compare.", "Hitung setiap nilai di kertas lebih dulu, tunjukkan rumus dan satuannya. Baru kemudian buka simulator dan bandingkan."),
      l("Record your results in a table: resistor, voltage, current, power, and whether the power is within the 0.25 W rating.", "Catat hasil dalam tabel: resistor, tegangan, arus, daya, dan apakah daya masih dalam rating 0,25 W."),
      l("Where your numbers and the simulator disagree, find the mistake before moving on. Write down what it was.", "Jika angka Anda dan simulator berbeda, temukan kesalahannya sebelum lanjut. Tuliskan apa kesalahannya."),
    ],
    tasks: [
      { id: "series-hand", text: l("Calculate total resistance, current, each voltage drop and each power for the series circuit.", "Hitung hambatan total, arus, setiap tegangan jatuh, dan setiap daya untuk rangkaian seri.") },
      { id: "series-sim", text: l("Build the series circuit in the simulator and compare it with your calculations.", "Susun rangkaian seri di simulator dan bandingkan dengan perhitungan Anda.") },
      { id: "series-kvl", text: l("Check that the three voltage drops add up to the supply voltage (KVL).", "Periksa bahwa ketiga tegangan jatuh berjumlah sama dengan tegangan suplai (KVL).") },
      { id: "parallel-hand", text: l("Calculate each branch current, total current, equivalent resistance and each power for the parallel circuit.", "Hitung arus setiap cabang, arus total, hambatan ekuivalen, dan daya setiap resistor untuk rangkaian paralel.") },
      { id: "parallel-sim", text: l("Build the parallel circuit in the simulator, compare, and note which resistors exceed 0.25 W.", "Susun rangkaian paralel di simulator, bandingkan, dan catat resistor mana yang melebihi 0,25 W.") },
      { id: "safe-voltage", text: l("Find the highest supply voltage at which no resistor in the parallel circuit exceeds 0.25 W. Show the calculation.", "Temukan tegangan suplai tertinggi saat tidak ada resistor dalam rangkaian paralel yang melebihi 0,25 W. Tunjukkan perhitungannya.") },
      { id: "write-up", text: l("Write a short conclusion: what is different between series and parallel, and what did the overload teach you?", "Tulis kesimpulan singkat: apa perbedaan seri dan paralel, dan apa pelajaran dari kelebihan beban tadi?") },
    ],
    expectedResults: [
      l("Series: R_total = 880 Ω, I ≈ 13.6 mA; V1 ≈ 1.36 V, V2 = 3.00 V, V3 ≈ 7.64 V; P1 ≈ 0.019 W, P2 ≈ 0.041 W, P3 ≈ 0.104 W. All within rating.", "Seri: R_total = 880 Ω, I ≈ 13,6 mA; V1 ≈ 1,36 V, V2 = 3,00 V, V3 ≈ 7,64 V; P1 ≈ 0,019 W, P2 ≈ 0,041 W, P3 ≈ 0,104 W. Semua dalam rating."),
      l("Parallel: I1 = 120 mA, I2 ≈ 54.5 mA, I3 ≈ 21.4 mA, I_total ≈ 196 mA, R_eq ≈ 61.2 Ω; P1 = 1.44 W, P2 ≈ 0.65 W, P3 ≈ 0.26 W. All three exceed 0.25 W, and the simulator warns.", "Paralel: I1 = 120 mA, I2 ≈ 54,5 mA, I3 ≈ 21,4 mA, I_total ≈ 196 mA, R_eq ≈ 61,2 Ω; P1 = 1,44 W, P2 ≈ 0,65 W, P3 ≈ 0,26 W. Ketiganya melebihi 0,25 W, dan simulator memberi peringatan."),
      l("Safe voltage: the 100 Ω resistor limits it. P = V²/R → V = √(0.25 × 100) = 5 V.", "Tegangan aman: resistor 100 Ω yang membatasi. P = V²/R → V = √(0,25 × 100) = 5 V."),
    ],
    submissionTemplate: l(
      "## Series circuit\n\n| Resistor | V (V) | I (mA) | P (W) | Within 0.25 W? |\n| --- | --- | --- | --- | --- |\n| R1 100 Ω |  |  |  |  |\n| R2 220 Ω |  |  |  |  |\n| R3 560 Ω |  |  |  |  |\n\nKVL check:\n\n## Parallel circuit\n\n| Resistor | V (V) | I (mA) | P (W) | Within 0.25 W? |\n| --- | --- | --- | --- | --- |\n| R1 100 Ω |  |  |  |  |\n| R2 220 Ω |  |  |  |  |\n| R3 560 Ω |  |  |  |  |\n\nKCL check:\n\n## Safe supply voltage\n\n## Mistakes I found and fixed\n\n## Conclusion\n",
      "## Rangkaian seri\n\n| Resistor | V (V) | I (mA) | P (W) | Dalam 0,25 W? |\n| --- | --- | --- | --- | --- |\n| R1 100 Ω |  |  |  |  |\n| R2 220 Ω |  |  |  |  |\n| R3 560 Ω |  |  |  |  |\n\nPemeriksaan KVL:\n\n## Rangkaian paralel\n\n| Resistor | V (V) | I (mA) | P (W) | Dalam 0,25 W? |\n| --- | --- | --- | --- | --- |\n| R1 100 Ω |  |  |  |  |\n| R2 220 Ω |  |  |  |  |\n| R3 560 Ω |  |  |  |  |\n\nPemeriksaan KCL:\n\n## Tegangan suplai aman\n\n## Kesalahan yang saya temukan dan perbaiki\n\n## Kesimpulan\n",
    ),
    rubric: [
      {
        criterion: l("Correct calculations", "Perhitungan benar"),
        levels: [l("Several values wrong or missing.", "Beberapa nilai salah atau tidak ada."), l("Most values right; a few slips.", "Sebagian besar benar; ada sedikit kekeliruan."), l("All values right, matching the simulator.", "Semua nilai benar, sesuai simulator.")],
      },
      {
        criterion: l("Working and units", "Langkah dan satuan"),
        levels: [l("Answers only, units missing.", "Hanya jawaban, tanpa satuan."), l("Formulas shown, units sometimes missing.", "Rumus ditunjukkan, satuan kadang hilang."), l("Every step shows formula, numbers and units.", "Setiap langkah menunjukkan rumus, angka, dan satuan.")],
      },
      {
        criterion: l("Verification (KVL/KCL)", "Verifikasi (KVL/KCL)"),
        levels: [l("No check done.", "Tidak ada pemeriksaan."), l("One law checked.", "Satu hukum diperiksa."), l("Both laws checked, differences explained.", "Kedua hukum diperiksa, perbedaan dijelaskan.")],
      },
      {
        criterion: l("Safety reasoning", "Penalaran keselamatan"),
        levels: [l("Overload not noticed.", "Kelebihan beban tidak disadari."), l("Overload noticed, limit not calculated.", "Kelebihan beban disadari, batas tidak dihitung."), l("Overload explained and safe voltage calculated.", "Kelebihan beban dijelaskan dan tegangan aman dihitung.")],
      },
    ],
    reflection: [
      l("Which result surprised you, and why?", "Hasil mana yang mengejutkan Anda, dan mengapa?"),
      l("Where would you meet series and parallel wiring inside semiconductor equipment?", "Di mana Anda akan menemukan rangkaian seri dan paralel di dalam peralatan semikonduktor?"),
      l("What would you check first if a real resistor were running hot?", "Apa yang akan Anda periksa lebih dulu jika resistor sungguhan menjadi panas?"),
    ],
  },
  {
    code: "P02",
    slug: "vacuum-system-concept-diagram",
    title: l("Vacuum System Concept Diagram", "Diagram Konsep Sistem Vakum"),
    trackSlug: "vacuum-technology",
    summary: l(
      "Draw and explain a simple roughing vacuum system, then use the vacuum simulator to measure a pump-down and run a rate-of-rise leak test.",
      "Gambar dan jelaskan sistem vakum roughing sederhana, lalu gunakan simulator vakum untuk mengukur pump-down dan menjalankan uji kebocoran rate-of-rise.",
    ),
    estimatedHours: 3,
    objectives: [
      l("Name the parts of a roughing vacuum system and what each one does.", "Menyebutkan bagian sistem vakum roughing dan fungsi masing-masing."),
      l("Read a pump-down curve on a logarithmic pressure axis.", "Membaca kurva pump-down pada sumbu tekanan logaritmik."),
      l("Explain the rate-of-rise test and calculate a rise rate from a leak rate (rise rate = Q / V).", "Menjelaskan uji rate-of-rise dan menghitung laju kenaikan dari laju kebocoran (laju kenaikan = Q / V)."),
    ],
    prerequisites: { lessons: ["atmospheric-pressure-and-vacuum", "vacuum-units-and-gauges", "rotary-vane-and-dry-pumps"], simulations: ["vacuum-system"] },
    safety: l(
      "This is a paper and simulator exercise. Do not open, vent or service real vacuum equipment, pumps or gas lines without training and supervision.",
      "Ini latihan di kertas dan simulator. Jangan membuka, membuang vakum, atau merawat peralatan vakum, pompa, atau saluran gas sungguhan tanpa pelatihan dan pengawasan.",
    ),
    instructions: [
      l("Draw the system by hand or in any drawing tool: chamber, isolation valve, foreline, roughing pump, exhaust, vent valve and a pressure gauge. Label the direction of gas flow.", "Gambar sistem dengan tangan atau alat gambar apa pun: chamber, katup isolasi, foreline, pompa roughing, exhaust, katup vent, dan gauge tekanan. Beri label arah aliran gas."),
      l("Describe the system in your submission as a list of components and connections, so the drawing can be understood from text alone.", "Jelaskan sistem dalam submisi sebagai daftar komponen dan sambungan, agar gambar dapat dipahami dari teks saja."),
      l("In the simulator, start from atmosphere with no leak and record the time to reach base pressure.", "Di simulator, mulai dari tekanan atmosfer tanpa kebocoran dan catat waktu mencapai tekanan dasar."),
      l("Set a leak of 1 × 10⁻² Pa·m³/s, wait for the pressure to settle, then close the isolation valve and watch the pressure rise.", "Atur kebocoran 1 × 10⁻² Pa·m³/s, tunggu tekanan stabil, lalu tutup katup isolasi dan amati tekanan naik."),
    ],
    tasks: [
      { id: "diagram", text: l("Draw the labelled system diagram with gas-flow arrows.", "Gambar diagram sistem berlabel dengan panah aliran gas.") },
      { id: "components", text: l("Write one or two sentences on the job of each component.", "Tulis satu atau dua kalimat tentang fungsi setiap komponen.") },
      { id: "pumpdown", text: l("Record a clean pump-down in the simulator and describe the shape of the curve.", "Rekam pump-down tanpa bocor di simulator dan jelaskan bentuk kurvanya.") },
      { id: "leak-base", text: l("Add the 1 × 10⁻² Pa·m³/s leak and compare the new base pressure with the clean one.", "Tambahkan kebocoran 1 × 10⁻² Pa·m³/s dan bandingkan tekanan dasar baru dengan yang tanpa bocor.") },
      { id: "rate-of-rise", text: l("Run the rate-of-rise test and compare the measured rise with Q / V.", "Jalankan uji rate-of-rise dan bandingkan kenaikan terukur dengan Q / V.") },
      { id: "explain", text: l("Explain how an engineer would use a rate-of-rise test to decide between a leak and outgassing.", "Jelaskan bagaimana engineer memakai uji rate-of-rise untuk membedakan kebocoran dan outgassing.") },
    ],
    expectedResults: [
      l("Pump-down: pressure falls fast at first and then levels off toward the base pressure. On the log axis it looks like a curve that flattens.", "Pump-down: tekanan turun cepat di awal lalu mendatar menuju tekanan dasar. Pada sumbu log terlihat sebagai kurva yang mendatar."),
      l("With the leak the base pressure settles near 1.5 Pa instead of about 0.5 Pa (extra pressure = leak / pumping speed = 10⁻² / 0.01 = 1 Pa), and the simulator flags a suspected leak.", "Dengan kebocoran, tekanan dasar stabil di sekitar 1,5 Pa, bukan sekitar 0,5 Pa (tekanan tambahan = kebocoran / kecepatan pompa = 10⁻² / 0,01 = 1 Pa), dan simulator menandai dugaan kebocoran."),
      l("Rate of rise with the valve closed: (leak + outgassing) / V = (10⁻² + 10⁻⁵) / 0.05 ≈ 0.2 Pa/s, about 12 Pa per minute, rising in a straight line.", "Laju kenaikan dengan katup tertutup: (kebocoran + outgassing) / V = (10⁻² + 10⁻⁵) / 0,05 ≈ 0,2 Pa/s, sekitar 12 Pa per menit, naik lurus."),
    ],
    submissionTemplate: l(
      "## Components and connections\n\n- Chamber →\n- Isolation valve →\n- Foreline →\n- Roughing pump →\n- Exhaust →\n- Vent valve →\n- Pressure gauge →\n\n## Diagram\n\n(Describe or link your drawing.)\n\n## Pump-down without leak\n\nTime to base pressure:\nBase pressure:\nCurve shape:\n\n## With a 1 × 10⁻² Pa·m³/s leak\n\nBase pressure:\n\n## Rate-of-rise test\n\nMeasured rise:\nCalculated Q / V:\n\n## Leak or outgassing?\n",
      "## Komponen dan sambungan\n\n- Chamber →\n- Katup isolasi →\n- Foreline →\n- Pompa roughing →\n- Exhaust →\n- Katup vent →\n- Gauge tekanan →\n\n## Diagram\n\n(Jelaskan atau tautkan gambar Anda.)\n\n## Pump-down tanpa kebocoran\n\nWaktu ke tekanan dasar:\nTekanan dasar:\nBentuk kurva:\n\n## Dengan kebocoran 1 × 10⁻² Pa·m³/s\n\nTekanan dasar:\n\n## Uji rate-of-rise\n\nKenaikan terukur:\nPerhitungan Q / V:\n\n## Kebocoran atau outgassing?\n",
    ),
    rubric: [
      {
        criterion: l("Diagram completeness", "Kelengkapan diagram"),
        levels: [l("Major parts missing.", "Bagian utama tidak ada."), l("All parts shown; flow or labels unclear.", "Semua bagian ada; aliran atau label kurang jelas."), l("All parts, labels and flow direction clear.", "Semua bagian, label, dan arah aliran jelas.")],
      },
      {
        criterion: l("Component understanding", "Pemahaman komponen"),
        levels: [l("Functions missing or wrong.", "Fungsi tidak ada atau salah."), l("Most functions right.", "Sebagian besar fungsi benar."), l("Every function correct and in plain words.", "Setiap fungsi benar dan dengan bahasa sederhana.")],
      },
      {
        criterion: l("Measurements", "Pengukuran"),
        levels: [l("Values not recorded.", "Nilai tidak dicatat."), l("Values recorded without units or comparison.", "Nilai dicatat tanpa satuan atau perbandingan."), l("Values with units, compared with calculations.", "Nilai dengan satuan, dibandingkan dengan perhitungan.")],
      },
      {
        criterion: l("Diagnostic reasoning", "Penalaran diagnostik"),
        levels: [l("No explanation.", "Tidak ada penjelasan."), l("Explains the test, not how to interpret it.", "Menjelaskan uji, bukan cara menafsirkannya."), l("Explains how the curve shape separates a leak from outgassing.", "Menjelaskan bagaimana bentuk kurva membedakan kebocoran dari outgassing.")],
      },
    ],
    reflection: [
      l("Why do engineers plot pressure on a logarithmic scale?", "Mengapa engineer memplot tekanan pada skala logaritmik?"),
      l("What does the simulator leave out that a real system has?", "Apa yang tidak dimodelkan simulator tetapi ada pada sistem nyata?"),
      l("Which part of the diagram would you check first if pump-down became slow?", "Bagian mana dari diagram yang akan Anda periksa lebih dulu jika pump-down menjadi lambat?"),
    ],
  },
  {
    code: "P03",
    slug: "plc-motor-control-simulation",
    title: l("PLC Motor Control Simulation", "Simulasi Kontrol Motor PLC"),
    trackSlug: "electrical-control-automation",
    summary: l(
      "Explain a start/stop motor circuit with seal-in, E-stop, guard and end-of-travel, then prove it works with a written test plan executed in the PLC simulator.",
      "Jelaskan rangkaian motor start/stop dengan seal-in, E-stop, pengaman, dan batas akhir, lalu buktikan bekerja dengan rencana uji tertulis yang dijalankan di simulator PLC.",
    ),
    estimatedHours: 3,
    objectives: [
      l("Read a ladder program rung by rung and predict the outputs.", "Membaca program ladder per anak tangga dan memprediksi output."),
      l("Explain the seal-in contact and why Stop and E-stop are wired normally closed.", "Menjelaskan kontak seal-in dan mengapa Stop dan E-stop dirangkai normally closed."),
      l("Write and run test cases that cover normal operation and faults.", "Menulis dan menjalankan kasus uji yang mencakup operasi normal dan gangguan."),
    ],
    prerequisites: { lessons: ["relays-and-contactors", "sensors-and-actuators", "analog-and-digital-signals"], simulations: ["plc-motor-control"] },
    safety: l(
      "Real machines use certified safety relays and safety-rated components for E-stops and guards, designed by qualified engineers. This project is about logic, not about building safety circuits.",
      "Mesin nyata memakai relai keselamatan bersertifikat dan komponen berperingkat keselamatan untuk E-stop dan pengaman, dirancang oleh engineer yang berkualifikasi. Proyek ini tentang logika, bukan membangun rangkaian keselamatan.",
    ),
    instructions: [
      l("Copy the three rungs from the simulator into your submission and explain each contact and coil in your own words.", "Salin tiga anak tangga dari simulator ke submisi dan jelaskan setiap kontak dan coil dengan kata-kata Anda."),
      l("Before touching the simulator, fill in the test table with the output you expect for every case.", "Sebelum menyentuh simulator, isi tabel uji dengan output yang Anda harapkan untuk setiap kasus."),
      l("Then run each case in the simulator and record what actually happened. Mark pass or fail.", "Lalu jalankan setiap kasus di simulator dan catat apa yang terjadi. Tandai lulus atau gagal."),
      l("For any failed case, decide whether your expectation or the program was wrong, and explain.", "Untuk kasus yang gagal, tentukan apakah harapan Anda atau programnya yang salah, dan jelaskan."),
    ],
    tasks: [
      { id: "explain-rungs", text: l("Explain all three rungs, contact by contact.", "Jelaskan ketiga anak tangga, kontak demi kontak.") },
      { id: "seal-in", text: l("Explain what happens to the motor when Start is released, and why.", "Jelaskan apa yang terjadi pada motor saat Start dilepas, dan mengapa.") },
      { id: "nc-wiring", text: l("Explain why a broken Stop wire stops the motor instead of leaving it running.", "Jelaskan mengapa kabel Stop yang putus menghentikan motor alih-alih membiarkannya berjalan.") },
      { id: "test-plan", text: l("Write at least eight test cases (normal start/stop, E-stop, guard open, end of travel, Start held while Stop pressed…).", "Tulis minimal delapan kasus uji (start/stop normal, E-stop, pengaman terbuka, batas akhir, Start ditahan saat Stop ditekan…).") },
      { id: "run-tests", text: l("Run every case in the simulator and record pass/fail.", "Jalankan setiap kasus di simulator dan catat lulus/gagal.") },
      { id: "restart", text: l("Check and explain whether the motor restarts by itself after the E-stop is released.", "Periksa dan jelaskan apakah motor menyala sendiri setelah E-stop dilepas.") },
    ],
    expectedResults: [
      l("Pressing Start runs the motor; releasing Start keeps it running through the seal-in contact Q0.0.", "Menekan Start menjalankan motor; melepas Start tetap membuatnya berjalan melalui kontak seal-in Q0.0."),
      l("Stop, E-stop, guard open or end of travel each drop the motor, and it stays off until Start is pressed again: no automatic restart.", "Stop, E-stop, pengaman terbuka, atau batas akhir masing-masing mematikan motor, dan motor tetap mati sampai Start ditekan lagi: tidak menyala otomatis."),
      l("E-stop pressed or guard open lights the fault lamp Q0.2. Start held while Stop is pressed does not run the motor (Stop wins).", "E-stop ditekan atau pengaman terbuka menyalakan lampu gangguan Q0.2. Start ditahan saat Stop ditekan tidak menjalankan motor (Stop menang)."),
    ],
    submissionTemplate: l(
      "## The program\n\nRung 1:\nRung 2:\nRung 3:\n\n## Seal-in\n\n## Why Stop and E-stop are normally closed\n\n## Test plan\n\n| # | Starting state | Action | Expected | Actual | Pass? |\n| --- | --- | --- | --- | --- | --- |\n| 1 | Motor off | Press and release Start |  |  |  |\n| 2 |  |  |  |  |  |\n| 3 |  |  |  |  |  |\n| 4 |  |  |  |  |  |\n| 5 |  |  |  |  |  |\n| 6 |  |  |  |  |  |\n| 7 |  |  |  |  |  |\n| 8 |  |  |  |  |  |\n\n## Failed cases and what I learned\n",
      "## Programnya\n\nAnak tangga 1:\nAnak tangga 2:\nAnak tangga 3:\n\n## Seal-in\n\n## Mengapa Stop dan E-stop normally closed\n\n## Rencana uji\n\n| # | Kondisi awal | Aksi | Harapan | Hasil | Lulus? |\n| --- | --- | --- | --- | --- | --- |\n| 1 | Motor mati | Tekan dan lepas Start |  |  |  |\n| 2 |  |  |  |  |  |\n| 3 |  |  |  |  |  |\n| 4 |  |  |  |  |  |\n| 5 |  |  |  |  |  |\n| 6 |  |  |  |  |  |\n| 7 |  |  |  |  |  |\n| 8 |  |  |  |  |  |\n\n## Kasus gagal dan pelajarannya\n",
    ),
    rubric: [
      {
        criterion: l("Ladder logic explanation", "Penjelasan logika ladder"),
        levels: [l("Rungs described vaguely.", "Anak tangga dijelaskan samar."), l("Most contacts explained.", "Sebagian besar kontak dijelaskan."), l("Every contact and coil explained correctly.", "Setiap kontak dan coil dijelaskan dengan benar.")],
      },
      {
        criterion: l("Fail-safe reasoning", "Penalaran fail-safe"),
        levels: [l("Not addressed.", "Tidak dibahas."), l("Says NC is safer without saying why.", "Mengatakan NC lebih aman tanpa alasan."), l("Explains broken-wire behaviour and no automatic restart.", "Menjelaskan perilaku kabel putus dan tidak ada restart otomatis.")],
      },
      {
        criterion: l("Test coverage", "Cakupan uji"),
        levels: [l("Fewer than five cases, normal operation only.", "Kurang dari lima kasus, hanya operasi normal."), l("Normal and some fault cases.", "Kasus normal dan beberapa gangguan."), l("Eight or more cases including every stop condition and conflicting inputs.", "Delapan kasus atau lebih termasuk setiap kondisi stop dan input yang bertentangan.")],
      },
      {
        criterion: l("Evidence", "Bukti"),
        levels: [l("Expected results only.", "Hanya hasil yang diharapkan."), l("Actual results recorded for most cases.", "Hasil aktual dicatat untuk sebagian besar kasus."), l("Every case run, recorded and judged pass/fail.", "Setiap kasus dijalankan, dicatat, dan dinilai lulus/gagal.")],
      },
    ],
    reflection: [
      l("Why should a machine not restart by itself when an E-stop is released?", "Mengapa mesin tidak boleh menyala sendiri saat E-stop dilepas?"),
      l("Which test case would you add if this motor drove a wafer-handling robot?", "Kasus uji apa yang akan Anda tambahkan jika motor ini menggerakkan robot penanganan wafer?"),
      l("What did writing expectations before testing change?", "Apa yang berubah karena menulis harapan sebelum menguji?"),
    ],
  },
  {
    code: "P04",
    slug: "semiconductor-process-flow",
    title: l("Semiconductor Process Flow", "Alur Proses Semikonduktor"),
    trackSlug: "semiconductor-manufacturing",
    summary: l(
      "Write the process flow for one patterned layer, then use the process simulator to tune etch time and explain selectivity, over-etch and resist failure.",
      "Tulis alur proses untuk satu lapisan berpola, lalu gunakan simulator proses untuk menyetel waktu etsa dan menjelaskan selektivitas, over-etch, dan kegagalan resist.",
    ),
    estimatedHours: 3,
    objectives: [
      l("Put the steps of patterning one layer in the right order and say what each step does.", "Menyusun langkah pemolaan satu lapisan dengan urutan benar dan menjelaskan fungsi setiap langkah."),
      l("Calculate film thickness, time to clear and over-etch.", "Menghitung ketebalan film, waktu clear, dan over-etch."),
      l("Explain selectivity and predict when the resist mask fails.", "Menjelaskan selektivitas dan memprediksi kapan masker resist gagal."),
    ],
    prerequisites: { lessons: ["semiconductors-and-silicon", "wafer-fabrication-overview"], simulations: ["semiconductor-process"] },
    safety: null,
    instructions: [
      l("List the steps from a clean wafer to an inspected, patterned film: clean, deposit, coat resist, expose, develop, etch, strip, inspect. For each, write its purpose and what could go wrong.", "Daftar langkah dari wafer bersih hingga film berpola yang diinspeksi: clean, deposit, coat resist, expose, develop, etch, strip, inspect. Untuk masing-masing, tulis tujuannya dan apa yang bisa salah."),
      l("Use the simulator's default recipe: deposition 50 nm/min for 10 min, resist 800 nm, etch 100 nm/min, resist selectivity 3 : 1, substrate selectivity 10 : 1.", "Gunakan resep bawaan simulator: deposisi 50 nm/menit selama 10 menit, resist 800 nm, etsa 100 nm/menit, selektivitas resist 3 : 1, selektivitas substrat 10 : 1."),
      l("Calculate before you simulate, then confirm each number in the simulator.", "Hitung sebelum simulasi, lalu konfirmasi setiap angka di simulator."),
      l("Finally, make the resist fail on purpose (thinner resist or longer etch) and explain what happened.", "Terakhir, buat resist gagal dengan sengaja (resist lebih tipis atau etsa lebih lama) dan jelaskan yang terjadi."),
    ],
    tasks: [
      { id: "flow", text: l("Write the eight-step flow with the purpose of each step.", "Tulis alur delapan langkah beserta tujuan setiap langkah.") },
      { id: "failure-modes", text: l("Add one possible failure for each step.", "Tambahkan satu kemungkinan kegagalan untuk setiap langkah.") },
      { id: "calc", text: l("Calculate film thickness, time to clear, and the etch time for 20 % over-etch.", "Hitung ketebalan film, waktu clear, dan waktu etsa untuk over-etch 20 %.") },
      { id: "losses", text: l("Calculate resist loss, resist left and substrate loss at that etch time.", "Hitung kehilangan resist, sisa resist, dan kehilangan substrat pada waktu etsa itu.") },
      { id: "simulate", text: l("Confirm every number in the simulator.", "Konfirmasi setiap angka di simulator.") },
      { id: "resist-failure", text: l("Cause a resist failure and explain it using selectivity.", "Buat kegagalan resist dan jelaskan menggunakan selektivitas.") },
    ],
    expectedResults: [
      l("Film = 50 × 10 = 500 nm. Time to clear = 500 / 100 = 5 min. 20 % over-etch → etch for 6 min.", "Film = 50 × 10 = 500 nm. Waktu clear = 500 / 100 = 5 menit. Over-etch 20 % → etsa 6 menit."),
      l("Resist loss = 6 × 100 / 3 = 200 nm, so 600 nm of resist remains. Substrate loss = 1 min × 100 / 10 = 10 nm. Outcome: cleared.", "Kehilangan resist = 6 × 100 / 3 = 200 nm, jadi sisa resist 600 nm. Kehilangan substrat = 1 menit × 100 / 10 = 10 nm. Hasil: cleared."),
      l("Resist failure: e.g. at selectivity 3 : 1 an 800 nm resist is gone after 24 min of etch; after that the protected film is attacked too.", "Kegagalan resist: misalnya pada selektivitas 3 : 1 resist 800 nm habis setelah etsa 24 menit; setelah itu film yang dilindungi ikut tergerus."),
    ],
    submissionTemplate: l(
      "## Process flow\n\n| # | Step | Purpose | What could go wrong |\n| --- | --- | --- | --- |\n| 1 | Clean |  |  |\n| 2 | Deposit |  |  |\n| 3 | Coat resist |  |  |\n| 4 | Expose |  |  |\n| 5 | Develop |  |  |\n| 6 | Etch |  |  |\n| 7 | Strip |  |  |\n| 8 | Inspect |  |  |\n\n## Calculations\n\nFilm thickness:\nTime to clear:\nEtch time for 20 % over-etch:\nResist loss / resist left:\nSubstrate loss:\n\n## Simulator check\n\n## Resist failure experiment\n",
      "## Alur proses\n\n| # | Langkah | Tujuan | Apa yang bisa salah |\n| --- | --- | --- | --- |\n| 1 | Clean |  |  |\n| 2 | Deposit |  |  |\n| 3 | Coat resist |  |  |\n| 4 | Expose |  |  |\n| 5 | Develop |  |  |\n| 6 | Etch |  |  |\n| 7 | Strip |  |  |\n| 8 | Inspect |  |  |\n\n## Perhitungan\n\nKetebalan film:\nWaktu clear:\nWaktu etsa untuk over-etch 20 %:\nKehilangan resist / sisa resist:\nKehilangan substrat:\n\n## Pemeriksaan simulator\n\n## Eksperimen kegagalan resist\n",
    ),
    rubric: [
      {
        criterion: l("Process order and purpose", "Urutan dan tujuan proses"),
        levels: [l("Steps missing or out of order.", "Langkah hilang atau tidak berurutan."), l("Correct order, purposes thin.", "Urutan benar, tujuan kurang jelas."), l("Correct order with a clear purpose for each step.", "Urutan benar dengan tujuan jelas untuk setiap langkah.")],
      },
      {
        criterion: l("Calculations", "Perhitungan"),
        levels: [l("Mostly wrong or missing.", "Sebagian besar salah atau tidak ada."), l("Thickness and clear time right; losses wrong.", "Ketebalan dan waktu clear benar; kehilangan salah."), l("All values right, with units.", "Semua nilai benar, dengan satuan.")],
      },
      {
        criterion: l("Selectivity understanding", "Pemahaman selektivitas"),
        levels: [l("Not explained.", "Tidak dijelaskan."), l("Defined but not applied.", "Didefinisikan tetapi tidak diterapkan."), l("Used to predict and explain resist failure.", "Dipakai untuk memprediksi dan menjelaskan kegagalan resist.")],
      },
      {
        criterion: l("Failure thinking", "Pemikiran tentang kegagalan"),
        levels: [l("No failure modes.", "Tidak ada mode kegagalan."), l("Some steps have failures.", "Beberapa langkah memiliki kegagalan."), l("A realistic failure for every step.", "Kegagalan yang realistis untuk setiap langkah.")],
      },
    ],
    reflection: [
      l("Why would a fab accept some substrate loss instead of etching exactly to clear?", "Mengapa fab menerima sedikit kehilangan substrat alih-alih mengetsa tepat sampai clear?"),
      l("What does the 1-D model ignore that matters on a real 300 mm wafer?", "Apa yang diabaikan model 1-D tetapi penting pada wafer 300 mm sungguhan?"),
      l("Which step of the flow would an equipment engineer support most closely, and why?", "Langkah mana yang paling dekat didukung oleh equipment engineer, dan mengapa?"),
    ],
  },
  {
    code: "P05",
    slug: "python-equipment-monitoring-dashboard",
    title: l("Python Equipment Monitoring Dashboard", "Dashboard Pemantauan Peralatan dengan Python"),
    trackSlug: "engineering-data-python",
    summary: l(
      "Write a Python script on your own computer that loads simulated sensor readings, flags warnings and alarms, summarises each parameter and draws charts with threshold lines.",
      "Tulis skrip Python di komputer Anda sendiri yang memuat pembacaan sensor simulasi, menandai peringatan dan alarm, meringkas setiap parameter, dan menggambar grafik dengan garis ambang.",
    ),
    estimatedHours: 5,
    objectives: [
      l("Read a CSV of readings with pandas and compute mean, standard deviation, minimum and maximum.", "Membaca CSV pembacaan dengan pandas dan menghitung rata-rata, simpangan baku, minimum, dan maksimum."),
      l("Classify readings as normal, warning or alarm using thresholds.", "Mengklasifikasikan pembacaan sebagai normal, peringatan, atau alarm menggunakan ambang."),
      l("Plot each parameter over time with matplotlib, one chart per parameter, with threshold lines.", "Memplot setiap parameter terhadap waktu dengan matplotlib, satu grafik per parameter, dengan garis ambang."),
      l("Detect a stuck sensor from a flat-lined signal.", "Mendeteksi sensor macet dari sinyal yang datar."),
    ],
    prerequisites: { lessons: ["python-for-equipment-data", "numpy-and-pandas"], simulations: ["sensor-monitoring"] },
    safety: null,
    instructions: [
      l("Install Python 3 with pandas and matplotlib on your laptop (pip install pandas matplotlib).", "Pasang Python 3 dengan pandas dan matplotlib di laptop Anda (pip install pandas matplotlib)."),
      l("Create readings.csv with columns time_s, temperature_c, pressure_pa, vibration_mm_s. Generate at least 600 rows with NumPy: values around 60 °C, 4 Pa and 1.2 mm/s with small random noise. Add a temperature drift after row 400 and make pressure constant (stuck) from row 450.", "Buat readings.csv dengan kolom time_s, temperature_c, pressure_pa, vibration_mm_s. Hasilkan minimal 600 baris dengan NumPy: nilai sekitar 60 °C, 4 Pa, dan 1,2 mm/s dengan noise acak kecil. Tambahkan kenaikan suhu setelah baris 400 dan buat tekanan konstan (macet) mulai baris 450."),
      l("Use the sensor simulator's default limits: temperature warning 68 / alarm 75 °C, pressure 4.4 / 4.8 Pa, vibration 2.8 / 4.5 mm/s.", "Gunakan batas bawaan simulator sensor: suhu peringatan 68 / alarm 75 °C, tekanan 4,4 / 4,8 Pa, getaran 2,8 / 4,5 mm/s."),
      l("Keep the code in functions (load, classify, summarise, plot) so each can be tested on its own. Paste the final code and output into your submission.", "Simpan kode dalam fungsi (load, classify, summarise, plot) agar masing-masing dapat diuji sendiri. Tempel kode akhir dan outputnya ke submisi."),
    ],
    tasks: [
      { id: "generate", text: l("Generate readings.csv with noise, a temperature drift and a stuck pressure sensor.", "Hasilkan readings.csv dengan noise, kenaikan suhu, dan sensor tekanan macet.") },
      { id: "summary", text: l("Print mean, standard deviation, min and max for each parameter.", "Cetak rata-rata, simpangan baku, min, dan maks untuk setiap parameter.") },
      { id: "classify", text: l("Add a level column per parameter (normal / warning / alarm) and count each level.", "Tambahkan kolom level per parameter (normal / peringatan / alarm) dan hitung setiap level.") },
      { id: "stuck", text: l("Detect the stuck pressure sensor: flag windows of 20 readings whose standard deviation is almost zero.", "Deteksi sensor tekanan macet: tandai jendela 20 pembacaan yang simpangan bakunya hampir nol.") },
      { id: "plot", text: l("Draw three stacked charts (one per parameter) with dashed warning and alarm lines, and save them as a PNG.", "Gambar tiga grafik bertumpuk (satu per parameter) dengan garis putus-putus untuk peringatan dan alarm, lalu simpan sebagai PNG.") },
      { id: "report", text: l("Print a short text report: first alarm time, number of alarms, and suspected sensor faults.", "Cetak laporan teks singkat: waktu alarm pertama, jumlah alarm, dan dugaan gangguan sensor.") },
    ],
    expectedResults: [
      l("The summary shows a higher standard deviation and maximum for temperature because of the drift.", "Ringkasan menunjukkan simpangan baku dan maksimum suhu yang lebih tinggi karena kenaikan suhu."),
      l("Temperature readings move from normal to warning to alarm after the drift starts; the first alarm time is reported.", "Pembacaan suhu bergerak dari normal ke peringatan lalu alarm setelah kenaikan dimulai; waktu alarm pertama dilaporkan."),
      l("The stuck-sensor check flags pressure from about row 470 onward (once a 20-reading window is entirely constant), even though its value stays inside the limits.", "Pemeriksaan sensor macet menandai tekanan mulai sekitar baris 470 (saat jendela 20 pembacaan sepenuhnya konstan), meskipun nilainya tetap dalam batas."),
      l("One PNG with three charts and threshold lines, readable without colour (the lines are dashed and labelled).", "Satu PNG dengan tiga grafik dan garis ambang, dapat dibaca tanpa warna (garis putus-putus dan berlabel)."),
    ],
    submissionTemplate: l(
      "## Code\n\n```python\n# load, classify, summarise, plot\n```\n\n## Summary output\n\n```text\n```\n\n## Level counts\n\n| Parameter | Normal | Warning | Alarm |\n| --- | --- | --- | --- |\n| Temperature |  |  |  |\n| Pressure |  |  |  |\n| Vibration |  |  |  |\n\n## Stuck-sensor detection\n\n## Charts\n\n(Describe or link your PNG.)\n\n## Report\n",
      "## Kode\n\n```python\n# load, classify, summarise, plot\n```\n\n## Output ringkasan\n\n```text\n```\n\n## Jumlah level\n\n| Parameter | Normal | Peringatan | Alarm |\n| --- | --- | --- | --- |\n| Suhu |  |  |  |\n| Tekanan |  |  |  |\n| Getaran |  |  |  |\n\n## Deteksi sensor macet\n\n## Grafik\n\n(Jelaskan atau tautkan PNG Anda.)\n\n## Laporan\n",
    ),
    rubric: [
      {
        criterion: l("Working code", "Kode berjalan"),
        levels: [l("Does not run.", "Tidak berjalan."), l("Runs with manual fixes.", "Berjalan dengan perbaikan manual."), l("Runs end to end and produces all outputs.", "Berjalan dari awal sampai akhir dan menghasilkan semua output.")],
      },
      {
        criterion: l("Code structure", "Struktur kode"),
        levels: [l("One long script.", "Satu skrip panjang."), l("Some functions.", "Beberapa fungsi."), l("Clear functions with names and units in variable names.", "Fungsi jelas dengan nama dan satuan dalam nama variabel.")],
      },
      {
        criterion: l("Correct analysis", "Analisis benar"),
        levels: [l("Thresholds or statistics wrong.", "Ambang atau statistik salah."), l("Levels right; stuck sensor missed.", "Level benar; sensor macet terlewat."), l("Levels and stuck sensor detected correctly.", "Level dan sensor macet terdeteksi dengan benar.")],
      },
      {
        criterion: l("Charts", "Grafik"),
        levels: [l("Missing or unreadable.", "Tidak ada atau tidak terbaca."), l("Charts present; thresholds or labels missing.", "Grafik ada; ambang atau label tidak ada."), l("One chart per parameter, labelled axes with units, dashed threshold lines.", "Satu grafik per parameter, sumbu berlabel dengan satuan, garis ambang putus-putus.")],
      },
    ],
    reflection: [
      l("Why is a sensor that reads 'normal' but never changes a problem?", "Mengapa sensor yang terbaca 'normal' tetapi tidak pernah berubah merupakan masalah?"),
      l("How would you choose warning and alarm limits for a real tool?", "Bagaimana Anda memilih batas peringatan dan alarm untuk alat sungguhan?"),
      l("What would you add to turn this script into a live monitoring tool?", "Apa yang akan Anda tambahkan agar skrip ini menjadi alat pemantauan langsung?"),
    ],
  },
  {
    code: "P06",
    slug: "equipment-troubleshooting-case-studies",
    title: l("Five Equipment Troubleshooting Case Studies", "Lima Studi Kasus Troubleshooting Peralatan"),
    trackSlug: "troubleshooting-reliability",
    summary: l(
      "Work through five training scenarios on generic equipment like a field service engineer: observe, list hypotheses, plan safe checks, find the root cause and prevent it from coming back.",
      "Kerjakan lima skenario latihan pada peralatan generik seperti field service engineer: amati, susun hipotesis, rencanakan pemeriksaan aman, temukan akar masalah, dan cegah agar tidak terulang.",
    ),
    estimatedHours: 6,
    objectives: [
      l("Separate observations (facts) from hypotheses (guesses).", "Memisahkan observasi (fakta) dari hipotesis (dugaan)."),
      l("Rank hypotheses by likelihood and by how easy they are to check.", "Mengurutkan hipotesis berdasarkan kemungkinan dan kemudahan pemeriksaan."),
      l("Use 5 Whys or a fishbone diagram to reach a root cause.", "Menggunakan 5 Whys atau diagram fishbone untuk mencapai akar masalah."),
      l("Propose a corrective action and a preventive action for each case.", "Mengusulkan tindakan korektif dan tindakan preventif untuk setiap kasus."),
    ],
    prerequisites: {
      lessons: ["root-cause-analysis", "preventive-and-corrective-maintenance", "mtbf-mttr-and-availability", "rotary-vane-and-dry-pumps", "relays-and-contactors"],
      simulations: ["vacuum-system", "plc-motor-control", "sensor-monitoring", "semiconductor-process"],
    },
    safety: l(
      "These are training scenarios on generic equipment, not procedures for real tools. On real equipment, checks are done by trained people following the manufacturer's procedures and lockout/tagout. Your plan should say which checks need a qualified technician.",
      "Ini skenario latihan pada peralatan generik, bukan prosedur untuk alat sungguhan. Pada peralatan nyata, pemeriksaan dilakukan oleh orang terlatih mengikuti prosedur pabrikan dan lockout/tagout. Rencana Anda harus menyebutkan pemeriksaan mana yang memerlukan teknisi berkualifikasi.",
    ),
    instructions: [
      l("Case 1 · Slow pump-down: a chamber that used to reach base pressure in 3 minutes now takes 9 and settles at a higher pressure. The pump sounds normal. A seal was replaced yesterday.", "Kasus 1 · Pump-down lambat: chamber yang biasanya mencapai tekanan dasar dalam 3 menit kini butuh 9 menit dan stabil di tekanan lebih tinggi. Suara pompa normal. Sebuah seal diganti kemarin."),
      l("Case 2 · Motor will not start: pressing Start on a conveyor does nothing. The fault lamp is on. The operator says nobody touched the E-stop.", "Kasus 2 · Motor tidak menyala: menekan Start pada konveyor tidak berpengaruh. Lampu gangguan menyala. Operator mengatakan tidak ada yang menyentuh E-stop."),
      l("Case 3 · Frozen reading: a chamber pressure reading has shown exactly 4.00 Pa for two hours while the process changed several times.", "Kasus 3 · Pembacaan membeku: pembacaan tekanan chamber menunjukkan tepat 4,00 Pa selama dua jam padahal proses berubah beberapa kali."),
      l("Case 4 · Rising vibration: pump vibration has crept from 1.2 to 3.1 mm/s over three weeks and is getting noisier.", "Kasus 4 · Getaran meningkat: getaran pompa perlahan naik dari 1,2 ke 3,1 mm/s selama tiga minggu dan makin bising."),
      l("Case 5 · Under-etched wafers: inspection finds film left in the openings on some wafers. Etch time has not changed; the etch rate measured on test wafers has drifted down by 15 % over a month.", "Kasus 5 · Wafer kurang teretsa: inspeksi menemukan sisa film di bukaan pada beberapa wafer. Waktu etsa tidak berubah; laju etsa yang diukur pada wafer uji turun 15 % dalam sebulan."),
      l("For each case write: observations, three or more hypotheses ranked, the checks you would do in order (and who should do them), the most likely root cause, a corrective action and a preventive action. Reproduce the symptom in a simulator where you can.", "Untuk setiap kasus tulis: observasi, tiga hipotesis atau lebih yang diurutkan, pemeriksaan yang akan dilakukan secara berurutan (dan siapa yang melakukannya), akar masalah paling mungkin, tindakan korektif, dan tindakan preventif. Reproduksi gejala di simulator jika bisa."),
    ],
    tasks: [
      { id: "case-1", text: l("Complete case 1 (slow pump-down) and reproduce it in the vacuum simulator.", "Selesaikan kasus 1 (pump-down lambat) dan reproduksi di simulator vakum.") },
      { id: "case-2", text: l("Complete case 2 (motor will not start) and reproduce it in the PLC simulator.", "Selesaikan kasus 2 (motor tidak menyala) dan reproduksi di simulator PLC.") },
      { id: "case-3", text: l("Complete case 3 (frozen reading) and reproduce it in the sensor simulator.", "Selesaikan kasus 3 (pembacaan membeku) dan reproduksi di simulator sensor.") },
      { id: "case-4", text: l("Complete case 4 (rising vibration) and reproduce it in the sensor simulator.", "Selesaikan kasus 4 (getaran meningkat) dan reproduksi di simulator sensor.") },
      { id: "case-5", text: l("Complete case 5 (under-etched wafers) and reproduce it in the process simulator.", "Selesaikan kasus 5 (wafer kurang teretsa) dan reproduksi di simulator proses.") },
      { id: "root-cause-tool", text: l("Use 5 Whys or a fishbone for at least two cases.", "Gunakan 5 Whys atau fishbone untuk minimal dua kasus.") },
      { id: "patterns", text: l("Write what the five cases have in common in how you found the cause.", "Tulis kesamaan kelima kasus dalam cara Anda menemukan penyebabnya.") },
    ],
    expectedResults: [
      l("Case 1 points first to the recently replaced seal (a leak raises base pressure and slows pump-down); a rate-of-rise test separates a leak from outgassing.", "Kasus 1 pertama-tama mengarah ke seal yang baru diganti (kebocoran menaikkan tekanan dasar dan memperlambat pump-down); uji rate-of-rise membedakan kebocoran dari outgassing."),
      l("Case 2: the fault lamp means the E-stop circuit or the guard is open; check the guard switch and the E-stop wiring (normally closed, so a loose wire looks like a pressed E-stop).", "Kasus 2: lampu gangguan berarti rangkaian E-stop atau pengaman terbuka; periksa saklar pengaman dan kabel E-stop (normally closed, jadi kabel longgar terlihat seperti E-stop ditekan)."),
      l("Case 3: a reading with no noise at all is a sensor or signal fault, not a stable process.", "Kasus 3: pembacaan tanpa noise sama sekali adalah gangguan sensor atau sinyal, bukan proses yang stabil."),
      l("Case 4: steadily rising, noisier vibration suggests bearing wear; plan maintenance before it reaches the alarm limit.", "Kasus 4: getaran yang terus naik dan makin bising menunjukkan keausan bearing; rencanakan perawatan sebelum mencapai batas alarm."),
      l("Case 5: with a fixed etch time, a 15 % slower etch rate leaves film when there is not enough over-etch margin; recalibrate the time from the measured rate and find why the rate drifted.", "Kasus 5: dengan waktu etsa tetap, laju etsa 15 % lebih lambat menyisakan film saat margin over-etch tidak cukup; kalibrasi ulang waktu dari laju terukur dan cari penyebab laju bergeser."),
    ],
    submissionTemplate: l(
      "## Case 1 · Slow pump-down\n\nObservations:\nHypotheses (ranked):\n1.\n2.\n3.\nChecks in order (and who):\nRoot cause:\nCorrective action:\nPreventive action:\nSimulator reproduction:\n\n## Case 2 · Motor will not start\n\nObservations:\nHypotheses (ranked):\nChecks in order (and who):\nRoot cause:\nCorrective action:\nPreventive action:\n\n## Case 3 · Frozen reading\n\nObservations:\nHypotheses (ranked):\nChecks in order (and who):\nRoot cause:\nCorrective action:\nPreventive action:\n\n## Case 4 · Rising vibration\n\nObservations:\nHypotheses (ranked):\nChecks in order (and who):\nRoot cause:\nCorrective action:\nPreventive action:\n\n## Case 5 · Under-etched wafers\n\nObservations:\nHypotheses (ranked):\nChecks in order (and who):\nRoot cause:\nCorrective action:\nPreventive action:\n\n## 5 Whys / fishbone\n\n## Patterns across the cases\n",
      "## Kasus 1 · Pump-down lambat\n\nObservasi:\nHipotesis (berurutan):\n1.\n2.\n3.\nPemeriksaan berurutan (dan oleh siapa):\nAkar masalah:\nTindakan korektif:\nTindakan preventif:\nReproduksi di simulator:\n\n## Kasus 2 · Motor tidak menyala\n\nObservasi:\nHipotesis (berurutan):\nPemeriksaan berurutan (dan oleh siapa):\nAkar masalah:\nTindakan korektif:\nTindakan preventif:\n\n## Kasus 3 · Pembacaan membeku\n\nObservasi:\nHipotesis (berurutan):\nPemeriksaan berurutan (dan oleh siapa):\nAkar masalah:\nTindakan korektif:\nTindakan preventif:\n\n## Kasus 4 · Getaran meningkat\n\nObservasi:\nHipotesis (berurutan):\nPemeriksaan berurutan (dan oleh siapa):\nAkar masalah:\nTindakan korektif:\nTindakan preventif:\n\n## Kasus 5 · Wafer kurang teretsa\n\nObservasi:\nHipotesis (berurutan):\nPemeriksaan berurutan (dan oleh siapa):\nAkar masalah:\nTindakan korektif:\nTindakan preventif:\n\n## 5 Whys / fishbone\n\n## Pola di semua kasus\n",
    ),
    rubric: [
      {
        criterion: l("Observation vs hypothesis", "Observasi vs hipotesis"),
        levels: [l("Facts and guesses mixed.", "Fakta dan dugaan tercampur."), l("Mostly separated.", "Sebagian besar terpisah."), l("Clearly separated in every case.", "Terpisah jelas di setiap kasus.")],
      },
      {
        criterion: l("Logical check order", "Urutan pemeriksaan logis"),
        levels: [l("Random checks.", "Pemeriksaan acak."), l("Some ordering by likelihood.", "Sebagian diurutkan berdasarkan kemungkinan."), l("Checks ordered by likelihood and effort, with safety and roles stated.", "Pemeriksaan diurutkan berdasarkan kemungkinan dan usaha, dengan keselamatan dan peran disebutkan.")],
      },
      {
        criterion: l("Root cause", "Akar masalah"),
        levels: [l("Stops at the symptom.", "Berhenti di gejala."), l("Plausible cause, weak evidence.", "Penyebab masuk akal, bukti lemah."), l("Root cause supported by evidence and a 5 Whys or fishbone.", "Akar masalah didukung bukti dan 5 Whys atau fishbone.")],
      },
      {
        criterion: l("Corrective and preventive actions", "Tindakan korektif dan preventif"),
        levels: [l("Missing.", "Tidak ada."), l("Corrective only.", "Hanya korektif."), l("Both, and the preventive action addresses the root cause.", "Keduanya, dan tindakan preventif mengatasi akar masalah.")],
      },
      {
        criterion: l("Use of simulators", "Penggunaan simulator"),
        levels: [l("None.", "Tidak ada."), l("One or two cases reproduced.", "Satu atau dua kasus direproduksi."), l("All reproducible cases reproduced and compared with the scenario.", "Semua kasus yang dapat direproduksi telah direproduksi dan dibandingkan dengan skenario.")],
      },
    ],
    reflection: [
      l("Which case was hardest, and what information would have helped most?", "Kasus mana yang paling sulit, dan informasi apa yang paling membantu?"),
      l("Where were you tempted to jump to a conclusion?", "Di mana Anda tergoda untuk langsung menyimpulkan?"),
      l("What would you write in a handover note for the next shift for case 4?", "Apa yang akan Anda tulis di catatan serah terima untuk shift berikutnya pada kasus 4?"),
    ],
  },
];

export function getProject(slug: string): ProjectDefinition | undefined {
  return projects.find((p) => p.slug === slug);
}
