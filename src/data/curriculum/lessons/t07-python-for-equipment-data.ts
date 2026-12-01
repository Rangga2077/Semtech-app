import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const pythonForEquipmentData: Lesson = {
  slug: "python-for-equipment-data",
  title: t("Python for Equipment Data: Reading and Summarising Logs", "Python untuk Data Peralatan: Membaca dan Meringkas Log"),
  difficulty: "beginner",
  estimatedMinutes: 45,
  topics: ["Python", "Data acquisition", "Sensor analysis"],

  introduction: [
    t(
      "Every tool writes data: sensor readings, alarms, recipe steps, wafer counts. Engineers who can turn those logs into answers quickly (\"did pressure drift before the alarm?\") troubleshoot faster. You already know basic Python; this lesson applies it to equipment data with only the standard library.",
      "Setiap peralatan menulis data: pembacaan sensor, alarm, langkah recipe, jumlah wafer. Engineer yang dapat dengan cepat mengubah log tersebut menjadi jawaban (\"apakah tekanan bergeser sebelum alarm?\") melakukan troubleshooting lebih cepat. Anda sudah mengenal Python dasar; pelajaran ini menerapkannya pada data peralatan hanya dengan pustaka standar.",
    ),
  ],

  objectives: [
    t("Describe the path from sensor to analysis.", "Menjelaskan jalur dari sensor hingga analisis."),
    t("Read a CSV sensor log with the csv module.", "Membaca log sensor CSV dengan modul csv."),
    t("Compute minimum, maximum, mean and standard deviation.", "Menghitung nilai minimum, maksimum, rata-rata, dan simpangan baku."),
    t("Write a function that flags out-of-limit readings.", "Menulis fungsi yang menandai pembacaan di luar batas."),
    t("Keep units and timestamps explicit in data.", "Menjaga satuan dan cap waktu tetap eksplisit dalam data."),
  ],

  explanation: [
    { type: "heading", text: t("From sensor to insight", "Dari sensor ke wawasan") },
    {
      type: "flow",
      steps: [
        t("Sensor signal", "Sinyal sensor"),
        t("Controller samples (ADC)", "Controller mencuplik (ADC)"),
        t("Tool log / database", "Log peralatan / database"),
        t("Export (CSV)", "Ekspor (CSV)"),
        t("Clean & check", "Bersihkan & periksa"),
        t("Analyse & visualise", "Analisis & visualisasi"),
        t("Decision / action", "Keputusan / tindakan"),
      ],
      caption: t("The data acquisition and analysis chain.", "Rantai akuisisi dan analisis data."),
    },
    {
      type: "paragraph",
      text: t(
        "Data acquisition is the first half of this chain: sampling sensors at a chosen rate and storing values with timestamps. Analysis is the second half. Errors in the first half cannot be fixed in the second: a sampling interval that is too long, or a missing unit, limits what any code can tell you.",
        "Akuisisi data adalah paruh pertama rantai ini: mencuplik sensor pada laju tertentu dan menyimpan nilainya beserta cap waktu. Analisis adalah paruh kedua. Kesalahan di paruh pertama tidak dapat diperbaiki di paruh kedua: interval pencuplikan yang terlalu panjang, atau satuan yang hilang, membatasi apa yang dapat diungkap kode apa pun.",
      ),
    },
    { type: "heading", text: t("A typical log file", "Contoh file log") },
    {
      type: "paragraph",
      text: t(
        "Many tools can export logs as CSV (comma-separated values): one header row naming the columns, then one row per sample. Good column names carry the unit, for example pressure_pa rather than pressure. Timestamps should be in a standard format such as ISO 8601.",
        "Banyak peralatan dapat mengekspor log sebagai CSV (comma-separated values): satu baris header yang menamai kolom, lalu satu baris per cuplikan. Nama kolom yang baik memuat satuan, misalnya pressure_pa, bukan pressure. Cap waktu sebaiknya dalam format standar seperti ISO 8601.",
      ),
    },
    {
      type: "code",
      language: "text",
      code: "timestamp,pressure_pa,temp_c\n2026-11-29T08:00:00,4.02,60.1\n2026-11-29T08:00:10,4.05,60.2\n2026-11-29T08:00:20,3.98,60.1\n2026-11-29T08:00:30,4.10,60.4\n2026-11-29T08:00:40,4.01,60.3",
      caption: t("chamber_log.csv: a small example log (educational data).", "chamber_log.csv: contoh log kecil (data edukatif)."),
    },
    { type: "heading", text: t("Reading and summarising", "Membaca dan meringkas") },
    {
      type: "paragraph",
      text: t(
        "The csv module reads each row as a dictionary keyed by the header names. Values arrive as text, so convert them to numbers with float(). The statistics module then gives the mean and standard deviation; min() and max() give the range.",
        "Modul csv membaca setiap baris sebagai dictionary dengan kunci nama-nama header. Nilai datang sebagai teks, jadi konversikan ke angka dengan float(). Modul statistics kemudian memberikan rata-rata dan simpangan baku; min() dan max() memberikan rentangnya.",
      ),
    },
    {
      type: "code",
      language: "python",
      code: 'import csv\nfrom statistics import mean, stdev\n\npressures = []\nwith open("chamber_log.csv", newline="") as f:\n    for row in csv.DictReader(f):\n        pressures.append(float(row["pressure_pa"]))\n\nprint(f"samples: {len(pressures)}")\nprint(f"min {min(pressures):.3f} Pa, max {max(pressures):.3f} Pa")\nprint(f"mean {mean(pressures):.3f} Pa, std {stdev(pressures):.3f} Pa")',
      caption: t(
        "Summarise the pressure column. For the example log this prints mean 4.032 Pa and std 0.045 Pa.",
        "Meringkas kolom tekanan. Untuk contoh log di atas, keluarannya rata-rata 4.032 Pa dan simpangan baku 0.045 Pa.",
      ),
    },
    { type: "heading", text: t("Flagging readings outside limits", "Menandai pembacaan di luar batas") },
    {
      type: "paragraph",
      text: t(
        "A small, testable function keeps the logic clear and reusable. It takes the values and the limits and returns which samples are outside, with their positions, so you can look them up in the log.",
        "Fungsi kecil yang dapat diuji menjaga logika tetap jelas dan dapat dipakai ulang. Fungsi ini menerima nilai dan batasnya, lalu mengembalikan cuplikan mana yang berada di luar batas beserta posisinya, sehingga Anda dapat mencarinya di log.",
      ),
    },
    {
      type: "code",
      language: "python",
      code: 'def out_of_limits(values, low, high):\n    """Return (index, value) pairs that fall outside [low, high]."""\n    return [(i, v) for i, v in enumerate(values) if v < low or v > high]\n\n\nprint(out_of_limits(pressures, low=3.95, high=4.08))\n# [(3, 4.1)]',
      caption: t("Sample 3 (4.10 Pa) is above the upper limit.", "Cuplikan 3 (4,10 Pa) berada di atas batas atas."),
    },
    {
      type: "callout",
      tone: "note",
      text: t(
        "Treat tool data as confidential. Logs from a customer's equipment belong to the customer; analyse copies only where you are permitted, and never post them online.",
        "Perlakukan data peralatan sebagai rahasia. Log dari peralatan pelanggan adalah milik pelanggan; analisis salinannya hanya jika Anda diizinkan, dan jangan pernah mengunggahnya ke internet.",
      ),
    },
  ],

  terminology: [
    { term: t("Data acquisition", "Akuisisi data"), definition: t("Sampling and recording sensor values over time.", "Mencuplik dan merekam nilai sensor dari waktu ke waktu.") },
    { term: t("CSV", "CSV"), definition: t("Plain-text table: values separated by commas, one row per record.", "Tabel teks biasa: nilai dipisahkan koma, satu baris per rekaman.") },
    { term: t("Timestamp", "Cap waktu (timestamp)"), definition: t("Date and time attached to each sample.", "Tanggal dan waktu yang melekat pada setiap cuplikan.") },
    { term: t("ISO 8601", "ISO 8601"), definition: t("Standard date-time format, e.g. 2026-11-29T08:00:00.", "Format tanggal-waktu standar, mis. 2026-11-29T08:00:00.") },
    { term: t("Mean", "Rata-rata (mean)"), definition: t("Sum of values divided by their count.", "Jumlah nilai dibagi banyaknya nilai.") },
    { term: t("Standard deviation", "Simpangan baku"), definition: t("Typical spread of values around the mean.", "Sebaran khas nilai di sekitar rata-rata.") },
    { term: t("Limit (spec limit)", "Batas (spec limit)"), definition: t("Allowed lower/upper value for a parameter.", "Nilai bawah/atas yang diizinkan untuk suatu parameter.") },
    { term: t("Function", "Fungsi"), definition: t("Named, reusable block of code with inputs and an output.", "Blok kode bernama yang dapat dipakai ulang, dengan masukan dan keluaran.") },
  ],

  equations: [
    {
      expression: "x̄ = (x₁ + x₂ + … + xₙ) / n",
      meaning: t("Arithmetic mean of n readings.", "Rata-rata aritmetika dari n pembacaan."),
      variables: [
        { symbol: "x̄", name: t("Mean", "Rata-rata"), unit: "Pa, °C, …" },
        { symbol: "n", name: t("Number of readings", "Jumlah pembacaan"), unit: "—" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Mean by hand", "Rata-rata secara manual"),
      problem: t("Find the mean of 4.02, 4.05, 3.98, 4.10 and 4.01 Pa.", "Hitung rata-rata dari 4,02; 4,05; 3,98; 4,10; dan 4,01 Pa."),
      steps: [t("Sum = 20.16", "Jumlah = 20,16"), t("20.16 / 5", "20,16 / 5")],
      answer: t("4.032 Pa", "4,032 Pa"),
    },
    {
      title: t("Choosing limits", "Memilih batas"),
      problem: t(
        "The recipe target is 4.00 Pa ± 2 %. What limits should out_of_limits use?",
        "Target recipe adalah 4,00 Pa ± 2 %. Batas apa yang harus dipakai out_of_limits?",
      ),
      steps: [t("2 % of 4.00 = 0.08", "2 % dari 4,00 = 0,08"), t("low = 3.92, high = 4.08", "low = 3,92, high = 4,08")],
      answer: t("out_of_limits(pressures, 3.92, 4.08) → [(3, 4.1)]", "out_of_limits(pressures, 3.92, 4.08) → [(3, 4.1)]"),
    },
  ],

  applications: [
    t(
      "Summarising the minutes before an alarm (mean, min, max of pressure, temperature, RF power) is often the fastest first step in troubleshooting.",
      "Meringkas menit-menit sebelum alarm (rata-rata, min, maks tekanan, suhu, daya RF) sering menjadi langkah pertama tercepat dalam troubleshooting.",
    ),
    t(
      "Comparing statistics of the same sensor across chambers reveals one chamber drifting away from its siblings.",
      "Membandingkan statistik sensor yang sama di beberapa chamber mengungkap satu chamber yang bergeser dari chamber sejenisnya.",
    ),
    t(
      "Small scripts that flag out-of-limit values become the seed of automated monitoring (Project P05).",
      "Skrip kecil yang menandai nilai di luar batas menjadi cikal bakal pemantauan otomatis (Proyek P05).",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Forgetting that CSV values are strings.", "Lupa bahwa nilai CSV berupa string."),
      correction: t("Convert with float() or int() before doing arithmetic.", "Konversikan dengan float() atau int() sebelum melakukan aritmetika."),
    },
    {
      mistake: t("Column names without units.", "Nama kolom tanpa satuan."),
      correction: t("Name columns like pressure_pa, temp_c so nobody has to guess.", "Namai kolom seperti pressure_pa, temp_c agar tidak ada yang perlu menebak."),
    },
    {
      mistake: t("Opening CSV files without newline=\"\".", "Membuka file CSV tanpa newline=\"\"."),
      correction: t("The csv module documentation recommends newline=\"\" to handle line endings correctly.", "Dokumentasi modul csv menyarankan newline=\"\" agar akhir baris ditangani dengan benar."),
    },
  ],

  exercises: [
    {
      prompt: t("Modify the summary code to also report the temperature column.", "Ubah kode ringkasan agar juga melaporkan kolom suhu."),
      solution: t(
        "Collect float(row[\"temp_c\"]) into a second list inside the same loop, then print its min, max, mean and stdev.",
        "Kumpulkan float(row[\"temp_c\"]) ke dalam list kedua di dalam loop yang sama, lalu cetak min, maks, mean, dan stdev-nya.",
      ),
    },
    {
      prompt: t("Write a function that returns the percentage of readings inside the limits.", "Tulis fungsi yang mengembalikan persentase pembacaan di dalam batas."),
      hint: t("Count values with low <= v <= high.", "Hitung nilai dengan low <= v <= high."),
      solution: t(
        "def pct_in_limits(values, low, high): return 100 * sum(low <= v <= high for v in values) / len(values)",
        "def pct_in_limits(values, low, high): return 100 * sum(low <= v <= high for v in values) / len(values)",
      ),
    },
  ],

  knowledgeCheck: [
    {
      question: t("csv.DictReader returns each row as…", "csv.DictReader mengembalikan setiap baris sebagai…"),
      options: [t("a list of floats", "list berisi float"), t("a dictionary of strings keyed by header", "dictionary berisi string dengan kunci header"), t("a NumPy array", "array NumPy"), t("one long string", "satu string panjang")],
      correctIndex: 1,
      explanation: t("Keys are column names; values are text until converted.", "Kunci adalah nama kolom; nilai berupa teks sampai dikonversi."),
    },
    {
      question: t("Which column name is best?", "Nama kolom mana yang terbaik?"),
      options: [t("p", "p"), t("pressure", "pressure"), t("pressure_pa", "pressure_pa"), t("value1", "value1")],
      correctIndex: 2,
      explanation: t("It names the quantity and the unit.", "Menyebut besaran dan satuannya."),
    },
    {
      question: t("Why put limit-checking logic in a function?", "Mengapa logika pemeriksaan batas dimasukkan ke dalam fungsi?"),
      options: [t("It runs faster", "Berjalan lebih cepat"), t("It is reusable and easy to test", "Dapat dipakai ulang dan mudah diuji"), t("Python requires it", "Python mewajibkannya"), t("It hides the data", "Menyembunyikan data")],
      correctIndex: 1,
      explanation: t("Small pure functions can be tested with known inputs and reused for any sensor.", "Fungsi kecil yang murni dapat diuji dengan masukan yang diketahui dan dipakai ulang untuk sensor apa pun."),
    },
  ],

  summary: [
    t("Data flows sensor → controller → log → analysis → decision.", "Data mengalir sensor → controller → log → analisis → keputusan."),
    t("csv.DictReader reads rows; convert text to numbers with float().", "csv.DictReader membaca baris; konversikan teks ke angka dengan float()."),
    t("min, max, mean and stdev summarise a signal quickly.", "min, maks, mean, dan stdev meringkas sinyal dengan cepat."),
    t("Small, tested functions turn checks into reusable tools.", "Fungsi kecil yang teruji mengubah pemeriksaan menjadi alat yang dapat dipakai ulang."),
    t("Keep units and timestamps explicit; treat tool data as confidential.", "Jaga satuan dan cap waktu tetap eksplisit; perlakukan data peralatan sebagai rahasia."),
  ],

  references: [
    { title: "The Python Tutorial", publisher: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/", verifiedOn: VERIFIED },
    { title: "csv: CSV File Reading and Writing", publisher: "Python Software Foundation", url: "https://docs.python.org/3/library/csv.html", verifiedOn: VERIFIED },
    { title: "statistics: Mathematical statistics functions", publisher: "Python Software Foundation", url: "https://docs.python.org/3/library/statistics.html", verifiedOn: VERIFIED },
  ],
};
