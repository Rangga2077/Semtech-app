import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const analogAndDigitalSignals: Lesson = {
  slug: "analog-and-digital-signals",
  title: t("Analog and Digital Signals", "Sinyal Analog dan Digital"),
  difficulty: "beginner",
  estimatedMinutes: 40,
  topics: ["Analog signals", "Digital signals"],

  introduction: [
    t(
      "The pressure in a chamber changes smoothly, but the controller that reads it works in numbers. Somewhere a continuous analog signal is turned into digital values, and how well that is done decides how fine and how fast the controller can see.",
      "Tekanan di dalam chamber berubah secara halus, tetapi controller yang membacanya bekerja dengan angka. Di suatu titik, sinyal analog yang kontinu diubah menjadi nilai digital, dan seberapa baik hal itu dilakukan menentukan seberapa halus dan seberapa cepat controller dapat 'melihat'.",
    ),
    t(
      "This lesson compares analog and digital signals, shows how a PLC decides whether a 24 V input is ON or OFF, and explains resolution and sampling of analog-to-digital conversion.",
      "Pelajaran ini membandingkan sinyal analog dan digital, menunjukkan bagaimana PLC memutuskan apakah input 24 V bernilai ON atau OFF, dan menjelaskan resolusi serta pencuplikan (sampling) pada konversi analog ke digital.",
    ),
  ],

  objectives: [
    t("Define analog and digital signals.", "Mendefinisikan sinyal analog dan digital."),
    t("Explain the ON/OFF thresholds of 24 V digital inputs.", "Menjelaskan ambang ON/OFF pada input digital 24 V."),
    t("Calculate the resolution of an analog-to-digital converter.", "Menghitung resolusi analog-to-digital converter."),
    t("Explain sampling rate and the Nyquist criterion.", "Menjelaskan laju pencuplikan dan kriteria Nyquist."),
    t("Describe common causes of signal noise and how to reduce them.", "Menjelaskan penyebab umum derau (noise) sinyal dan cara menguranginya."),
  ],

  explanation: [
    { type: "heading", text: t("Two ways to represent information", "Dua cara merepresentasikan informasi") },
    {
      type: "paragraph",
      text: t(
        "An analog signal can take any value within its range: 0 to 10 V, or 4 to 20 mA, smoothly. A digital signal has a limited set of allowed states. The simplest is binary: ON or OFF, 1 or 0. Groups of bits represent numbers: 8 bits make a byte with 256 possible values, 12 bits give 4096, 16 bits give 65 536.",
        "Sinyal analog dapat bernilai berapa pun dalam rentangnya: 0 hingga 10 V, atau 4 hingga 20 mA, secara halus. Sinyal digital memiliki sekumpulan keadaan terbatas yang diizinkan. Yang paling sederhana adalah biner: ON atau OFF, 1 atau 0. Kelompok bit merepresentasikan angka: 8 bit membentuk satu byte dengan 256 kemungkinan nilai, 12 bit memberi 4096, 16 bit memberi 65 536.",
      ),
    },
    { type: "heading", text: t("Digital inputs on a PLC", "Input digital pada PLC") },
    {
      type: "paragraph",
      text: t(
        "A 24 V digital input does not need exactly 24 V to read ON. Standard industrial inputs (IEC 61131-2, type 1) treat roughly 15–30 V as ON and below about 5 V as OFF; values in between are undefined. A sensor supply that has sagged to 17 V still reads ON, but a corroded connection that drops the signal to 10 V can flicker unpredictably.",
        "Input digital 24 V tidak membutuhkan tepat 24 V untuk terbaca ON. Input industri standar (IEC 61131-2, tipe 1) menganggap kira-kira 15–30 V sebagai ON dan di bawah sekitar 5 V sebagai OFF; nilai di antaranya tidak terdefinisi. Catu sensor yang turun ke 17 V masih terbaca ON, tetapi sambungan berkarat yang menurunkan sinyal ke 10 V dapat berkedip secara tidak terduga.",
      ),
    },
    { type: "heading", text: t("Analog to digital", "Analog ke digital") },
    {
      type: "paragraph",
      text: t(
        "An analog input module contains an analog-to-digital converter (ADC). At regular intervals it samples the signal and converts it to the nearest of 2ⁿ levels, where n is the number of bits. The smallest step it can distinguish, the resolution, is about range ÷ 2ⁿ. A 12-bit ADC on a 0–10 V input resolves steps of about 2.4 mV; a 16-bit ADC about 0.15 mV.",
        "Modul input analog berisi analog-to-digital converter (ADC). Pada interval teratur, ADC mencuplik sinyal dan mengubahnya ke tingkat terdekat dari 2ⁿ tingkat, dengan n adalah jumlah bit. Langkah terkecil yang dapat dibedakan, yaitu resolusi, kira-kira rentang ÷ 2ⁿ. ADC 12-bit pada input 0–10 V membedakan langkah sekitar 2,4 mV; ADC 16-bit sekitar 0,15 mV.",
      ),
    },
    {
      type: "diagram",
      diagram: "analog-digital",
      caption: t(
        "A smooth analog signal (line) and its sampled, quantized digital version (steps).",
        "Sinyal analog yang halus (garis) dan versi digitalnya yang dicuplik dan dikuantisasi (tangga).",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "Sampling rate matters too. To capture a signal that changes up to a frequency f_max, you must sample faster than 2 × f_max (the Nyquist criterion); in practice much faster. Sampling a vibrating pump at too low a rate does not just miss detail, it can show a false slow oscillation called aliasing.",
        "Laju pencuplikan juga penting. Untuk menangkap sinyal yang berubah hingga frekuensi f_max, Anda harus mencuplik lebih cepat dari 2 × f_max (kriteria Nyquist); dalam praktik jauh lebih cepat. Mencuplik pompa yang bergetar dengan laju terlalu rendah bukan hanya kehilangan detail, tetapi dapat menampilkan osilasi lambat palsu yang disebut aliasing.",
      ),
    },
    { type: "heading", text: t("Noise", "Derau (noise)") },
    {
      type: "paragraph",
      text: t(
        "Unwanted electrical interference (noise) adds to analog signals: motors, switching power supplies and RF generators couple into nearby cables. Shielded twisted-pair cable, a single-point shield ground, separating signal cables from power cables, and current loops (4–20 mA) all reduce it. Digital signals tolerate noise better because only the threshold crossing matters.",
        "Gangguan listrik yang tidak diinginkan (derau) menumpang pada sinyal analog: motor, catu daya switching, dan generator RF terkopel ke kabel di dekatnya. Kabel twisted-pair berpelindung (shielded), pembumian pelindung di satu titik, pemisahan kabel sinyal dari kabel daya, dan loop arus (4–20 mA) semuanya menguranginya. Sinyal digital lebih tahan derau karena yang penting hanya pelintasan ambang.",
      ),
    },
    {
      type: "callout",
      tone: "note",
      text: t(
        "Controllers also go the other way: a digital-to-analog converter (DAC) produces an analog setpoint, for example the 0–5 V command telling a mass flow controller how much gas to flow.",
        "Controller juga bekerja ke arah sebaliknya: digital-to-analog converter (DAC) menghasilkan setpoint analog, misalnya perintah 0–5 V yang memberi tahu mass flow controller seberapa banyak gas yang harus dialirkan.",
      ),
    },
  ],

  terminology: [
    { term: t("Analog signal", "Sinyal analog"), definition: t("Continuously variable within a range.", "Berubah secara kontinu dalam suatu rentang.") },
    { term: t("Digital signal", "Sinyal digital"), definition: t("Takes only discrete states, e.g. 0 and 1.", "Hanya memiliki keadaan diskrit, mis. 0 dan 1.") },
    { term: t("Bit / byte", "Bit / byte"), definition: t("One binary digit / eight bits.", "Satu digit biner / delapan bit.") },
    { term: t("ADC / DAC", "ADC / DAC"), definition: t("Analog-to-digital / digital-to-analog converter.", "Konverter analog-ke-digital / digital-ke-analog.") },
    { term: t("Resolution", "Resolusi"), definition: t("Smallest change a converter can distinguish.", "Perubahan terkecil yang dapat dibedakan konverter.") },
    { term: t("Sampling rate", "Laju pencuplikan"), definition: t("How many samples are taken per second (Hz).", "Berapa banyak cuplikan diambil per detik (Hz).") },
    { term: t("Nyquist criterion", "Kriteria Nyquist"), definition: t("Sample faster than twice the highest signal frequency.", "Cuplik lebih cepat dari dua kali frekuensi sinyal tertinggi.") },
    { term: t("Aliasing", "Aliasing"), definition: t("False low-frequency pattern from sampling too slowly.", "Pola frekuensi rendah palsu akibat pencuplikan terlalu lambat.") },
    { term: t("Noise", "Derau (noise)"), definition: t("Unwanted interference added to a signal.", "Gangguan tidak diinginkan yang menumpang pada sinyal.") },
  ],

  equations: [
    {
      expression: "resolution ≈ range / 2ⁿ",
      meaning: t("Smallest distinguishable step of an n-bit converter.", "Langkah terkecil yang dapat dibedakan konverter n-bit."),
      variables: [
        { symbol: "range", name: t("Input span", "Span input"), unit: "V or mA" },
        { symbol: "n", name: t("Number of bits", "Jumlah bit"), unit: "—" },
      ],
    },
    {
      expression: "f_s > 2 × f_max",
      meaning: t("Nyquist criterion for sampling without aliasing.", "Kriteria Nyquist untuk pencuplikan tanpa aliasing."),
      variables: [
        { symbol: "f_s", name: t("Sampling frequency", "Frekuensi pencuplikan"), unit: "Hz" },
        { symbol: "f_max", name: t("Highest signal frequency", "Frekuensi sinyal tertinggi"), unit: "Hz" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Pressure resolution", "Resolusi tekanan"),
      problem: t(
        "A 0–10 V gauge output represents 0–100 Pa and is read by a 12-bit ADC. What is the smallest pressure step the controller can see?",
        "Keluaran gauge 0–10 V mewakili 0–100 Pa dan dibaca oleh ADC 12-bit. Berapa langkah tekanan terkecil yang dapat dilihat controller?",
      ),
      steps: [
        t("Voltage step ≈ 10 V / 4096 = 2.44 mV", "Langkah tegangan ≈ 10 V / 4096 = 2,44 mV"),
        t("Pressure step ≈ 100 Pa / 4096", "Langkah tekanan ≈ 100 Pa / 4096"),
      ],
      answer: t("≈ 0.024 Pa", "≈ 0,024 Pa"),
    },
    {
      title: t("Minimum sampling rate", "Laju pencuplikan minimum"),
      problem: t("Vibration up to 200 Hz must be captured. What is the theoretical minimum sampling rate?", "Getaran hingga 200 Hz harus ditangkap. Berapa laju pencuplikan minimum secara teoretis?"),
      steps: [t("f_s > 2 × 200 Hz", "f_s > 2 × 200 Hz")],
      answer: t("More than 400 Hz; in practice choose several times higher.", "Lebih dari 400 Hz; dalam praktik pilih beberapa kali lebih tinggi."),
    },
  ],

  applications: [
    t(
      "Chamber pressure, temperatures and gas flows reach the controller as analog signals; their ADC resolution limits how tightly a recipe can be controlled.",
      "Tekanan chamber, suhu, dan aliran gas mencapai controller sebagai sinyal analog; resolusi ADC-nya membatasi seberapa ketat recipe dapat dikendalikan.",
    ),
    t(
      "Door switches, wafer sensors and interlock chains are digital inputs; intermittent faults often come from marginal voltage at a connector.",
      "Sakelar pintu, sensor wafer, dan rantai interlock adalah input digital; gangguan yang hilang-timbul sering berasal dari tegangan yang marginal di konektor.",
    ),
    t(
      "Noise from RF generators on plasma tools is a classic cause of jumpy analog readings; cable routing and shielding matter.",
      "Derau dari generator RF pada peralatan plasma adalah penyebab klasik pembacaan analog yang melompat-lompat; jalur kabel dan pelindung sangat berpengaruh.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Assuming more bits always means a more accurate reading.", "Menganggap lebih banyak bit selalu berarti pembacaan lebih akurat."),
      correction: t("Resolution is not accuracy; sensor error and noise can be much larger than one step.", "Resolusi bukan akurasi; kesalahan sensor dan derau bisa jauh lebih besar dari satu langkah."),
    },
    {
      mistake: t("Logging a fast signal once per second and trusting the trend.", "Mencatat sinyal cepat sekali per detik dan memercayai trennya."),
      correction: t("Too-slow sampling misses events or creates aliasing.", "Pencuplikan yang terlalu lambat melewatkan kejadian atau menimbulkan aliasing."),
    },
    {
      mistake: t("Running signal cables alongside motor power cables.", "Menjalankan kabel sinyal berdampingan dengan kabel daya motor."),
      correction: t("Separate them and use shielded twisted pair grounded at one end.", "Pisahkan dan gunakan twisted pair berpelindung yang dibumikan di satu ujung."),
    },
  ],

  exercises: [
    {
      prompt: t("What is the resolution of a 16-bit ADC on a 4–20 mA input?", "Berapa resolusi ADC 16-bit pada input 4–20 mA?"),
      hint: t("The range is 16 mA.", "Rentangnya 16 mA."),
      solution: t("16 mA / 65 536 ≈ 0.24 µA.", "16 mA / 65 536 ≈ 0,24 µA."),
    },
    {
      prompt: t("A PLC input measures 9 V from a sensor. Is it ON, OFF or undefined for a type 1 input?", "Input PLC mengukur 9 V dari sensor. Apakah ON, OFF, atau tidak terdefinisi untuk input tipe 1?"),
      solution: t("Undefined (between about 5 V and 15 V); investigate the wiring or the sensor supply.", "Tidak terdefinisi (antara sekitar 5 V dan 15 V); periksa kabel atau catu sensor."),
    },
  ],

  knowledgeCheck: [
    {
      question: t("How many levels can a 12-bit ADC represent?", "Berapa tingkat yang dapat direpresentasikan ADC 12-bit?"),
      options: [t("12", "12"), t("1024", "1024"), t("4096", "4096"), t("65 536", "65 536")],
      correctIndex: 2,
      explanation: t("2¹² = 4096.", "2¹² = 4096."),
    },
    {
      question: t("To capture a 50 Hz signal without aliasing you must sample…", "Untuk menangkap sinyal 50 Hz tanpa aliasing, Anda harus mencuplik…"),
      options: [t("at 25 Hz", "pada 25 Hz"), t("at exactly 50 Hz", "tepat pada 50 Hz"), t("faster than 100 Hz", "lebih cepat dari 100 Hz"), t("once per second", "sekali per detik")],
      correctIndex: 2,
      explanation: t("Nyquist: f_s > 2 × f_max = 100 Hz.", "Nyquist: f_s > 2 × f_max = 100 Hz."),
    },
    {
      question: t("Why are digital signals more noise-tolerant than analog ones?", "Mengapa sinyal digital lebih tahan derau dibanding sinyal analog?"),
      options: [
        t("They carry more power", "Membawa daya lebih besar"),
        t("Only the threshold crossing matters, not the exact value", "Yang penting hanya pelintasan ambang, bukan nilai pastinya"),
        t("They use thicker wires", "Memakai kabel lebih tebal"),
        t("They are never sampled", "Tidak pernah dicuplik"),
      ],
      correctIndex: 1,
      explanation: t("Small disturbances do not change which side of the threshold the signal is on.", "Gangguan kecil tidak mengubah sisi ambang tempat sinyal berada."),
    },
  ],

  summary: [
    t("Analog signals vary continuously; digital signals take discrete states.", "Sinyal analog berubah kontinu; sinyal digital memiliki keadaan diskrit."),
    t("24 V PLC inputs: about ≥ 15 V is ON, ≤ 5 V is OFF (IEC 61131-2 type 1).", "Input PLC 24 V: sekitar ≥ 15 V adalah ON, ≤ 5 V adalah OFF (IEC 61131-2 tipe 1)."),
    t("ADC resolution ≈ range / 2ⁿ; resolution is not accuracy.", "Resolusi ADC ≈ rentang / 2ⁿ; resolusi bukan akurasi."),
    t("Sample faster than 2 × f_max to avoid aliasing.", "Cuplik lebih cepat dari 2 × f_max untuk menghindari aliasing."),
    t("Reduce noise with shielding, separation and current loops.", "Kurangi derau dengan pelindung, pemisahan kabel, dan loop arus."),
  ],

  references: [
    { title: "Analog and Digital Signals (Electrical Instrumentation Signals)", publisher: "All About Circuits", url: "https://www.allaboutcircuits.com/textbook/direct-current/chpt-9/analog-and-digital-signals/", verifiedOn: VERIFIED },
    { title: "Introduction to Digital-Analog Conversion", publisher: "All About Circuits", url: "https://www.allaboutcircuits.com/textbook/digital/chpt-13/digital-analog-conversion/", verifiedOn: VERIFIED },
  ],
};
