import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const numpyAndPandas: Lesson = {
  slug: "numpy-and-pandas",
  title: t("NumPy and Pandas for Sensor Data", "NumPy dan Pandas untuk Data Sensor"),
  difficulty: "beginner",
  estimatedMinutes: 50,
  topics: ["NumPy", "Pandas", "Data visualization"],

  introduction: [
    t(
      "Loops over lists work for a few hundred readings. Equipment logs hold millions. NumPy and pandas, the standard Python libraries for numerical and tabular data, handle them in a few lines and much faster, and they are what you will meet in almost any equipment data team.",
      "Loop atas list cukup untuk beberapa ratus pembacaan. Log peralatan berisi jutaan. NumPy dan pandas, pustaka Python standar untuk data numerik dan tabular, menanganinya dalam beberapa baris dan jauh lebih cepat, dan keduanya akan Anda temui di hampir semua tim data peralatan.",
    ),
  ],

  objectives: [
    t("Create NumPy arrays and use vectorized operations.", "Membuat array NumPy dan menggunakan operasi tervektorisasi."),
    t("Compute sample standard deviation and z-scores.", "Menghitung simpangan baku sampel dan z-score."),
    t("Load a CSV into a pandas DataFrame with a time index.", "Memuat CSV ke DataFrame pandas dengan indeks waktu."),
    t("Filter rows, smooth with a rolling mean and resample by time.", "Memfilter baris, menghaluskan dengan rata-rata bergulir, dan resample berdasarkan waktu."),
  ],

  explanation: [
    { type: "heading", text: t("NumPy arrays", "Array NumPy") },
    {
      type: "paragraph",
      text: t(
        "A NumPy array is a block of numbers of one type stored together in memory. Operations apply to the whole array at once (vectorization): p * 133.32 converts every value from Torr to Pa without a loop. Methods such as mean(), std() and max() summarise it.",
        "Array NumPy adalah kumpulan angka bertipe sama yang disimpan berdampingan di memori. Operasi diterapkan ke seluruh array sekaligus (vektorisasi): p * 133.32 mengonversi setiap nilai dari Torr ke Pa tanpa loop. Metode seperti mean(), std(), dan max() meringkasnya.",
      ),
    },
    {
      type: "code",
      language: "python",
      code: 'import numpy as np\n\np = np.array([4.02, 4.05, 3.98, 4.10, 4.01])  # Pa\nprint(p.mean())          # 4.032\nprint(p.std(ddof=1))     # 0.0455  (sample standard deviation)\n\nz = (p - p.mean()) / p.std(ddof=1)\nprint(np.round(z, 2))    # [-0.26  0.4  -1.14  1.49 -0.48]',
      caption: t(
        "Vectorized statistics. ddof=1 gives the sample standard deviation (divide by n − 1).",
        "Statistik tervektorisasi. ddof=1 memberikan simpangan baku sampel (dibagi n − 1).",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "A z-score says how many standard deviations a reading lies from the mean. Values beyond about ±3 are rare if the process is stable and normally distributed, so large z-scores are a simple first screen for anomalies.",
        "Z-score menyatakan berapa simpangan baku suatu pembacaan berada dari rata-rata. Nilai di luar sekitar ±3 jarang terjadi jika proses stabil dan berdistribusi normal, sehingga z-score yang besar adalah penyaring awal sederhana untuk anomali.",
      ),
    },
    { type: "heading", text: t("Pandas DataFrames", "DataFrame pandas") },
    {
      type: "paragraph",
      text: t(
        "A pandas DataFrame is a table: named columns (each a typed array) and an index that labels the rows. For sensor data the natural index is the timestamp, which unlocks time-based operations.",
        "DataFrame pandas adalah tabel: kolom bernama (masing-masing berupa array bertipe) dan indeks yang melabeli baris. Untuk data sensor, indeks yang alami adalah cap waktu, yang membuka operasi berbasis waktu.",
      ),
    },
    {
      type: "diagram",
      diagram: "dataframe-grid",
      caption: t(
        "A DataFrame: a timestamp index labels rows; each column holds one sensor.",
        "Sebuah DataFrame: indeks cap waktu melabeli baris; setiap kolom berisi satu sensor.",
      ),
    },
    {
      type: "code",
      language: "python",
      code: 'import pandas as pd\n\ndf = pd.read_csv("chamber_log.csv", parse_dates=["timestamp"], index_col="timestamp")\n\nprint(df.describe())                      # count, mean, std, min, quartiles, max\nhot = df[df["temp_c"] > 60.25]            # filter rows by a condition\ndf["pressure_smooth"] = df["pressure_pa"].rolling(window=3).mean()\nper_minute = df["pressure_pa"].resample("1min").mean()',
      caption: t(
        "Load with a time index, summarise, filter, smooth and resample.",
        "Muat dengan indeks waktu, ringkas, filter, haluskan, dan resample.",
      ),
    },
    {
      type: "paragraph",
      text: t(
        "describe() gives a statistical summary of every numeric column. A boolean condition inside df[...] keeps only matching rows. rolling(window=3).mean() averages each value with the previous two, smoothing noise (the first two results are empty, NaN, because there is not enough history). resample(\"1min\").mean() groups samples into one-minute bins.",
        "describe() memberikan ringkasan statistik setiap kolom numerik. Kondisi boolean di dalam df[...] hanya menyimpan baris yang cocok. rolling(window=3).mean() merata-ratakan setiap nilai dengan dua nilai sebelumnya, menghaluskan derau (dua hasil pertama kosong, NaN, karena riwayatnya belum cukup). resample(\"1min\").mean() mengelompokkan cuplikan ke dalam interval satu menit.",
      ),
    },
    {
      type: "callout",
      tone: "note",
      text: t(
        "Smoothing hides short spikes. Use the raw signal to look for brief events, and the smoothed one to see trends; never replace the raw data.",
        "Penghalusan menyembunyikan lonjakan singkat. Gunakan sinyal mentah untuk mencari kejadian singkat, dan sinyal yang dihaluskan untuk melihat tren; jangan pernah mengganti data mentah.",
      ),
    },
  ],

  terminology: [
    { term: t("Array", "Array"), definition: t("Fixed-type block of numbers (NumPy ndarray).", "Kumpulan angka bertipe tetap (ndarray NumPy).") },
    { term: t("Vectorization", "Vektorisasi"), definition: t("Applying an operation to a whole array without a Python loop.", "Menerapkan operasi ke seluruh array tanpa loop Python.") },
    { term: t("Sample standard deviation", "Simpangan baku sampel"), definition: t("Spread estimate dividing by n − 1 (ddof=1).", "Perkiraan sebaran dengan pembagi n − 1 (ddof=1).") },
    { term: t("Z-score", "Z-score"), definition: t("(value − mean) / standard deviation.", "(nilai − rata-rata) / simpangan baku.") },
    { term: t("DataFrame", "DataFrame"), definition: t("Pandas table of named columns with a row index.", "Tabel pandas berisi kolom bernama dengan indeks baris.") },
    { term: t("Index", "Indeks"), definition: t("Row labels of a DataFrame, often timestamps.", "Label baris DataFrame, sering berupa cap waktu.") },
    { term: t("Rolling mean", "Rata-rata bergulir"), definition: t("Average over a moving window of samples.", "Rata-rata atas jendela cuplikan yang bergerak.") },
    { term: t("Resample", "Resample"), definition: t("Regroup time series into regular time bins.", "Mengelompokkan ulang deret waktu ke interval waktu yang teratur.") },
    { term: t("NaN", "NaN"), definition: t("\"Not a number\": a missing value.", "\"Not a number\": nilai yang hilang.") },
  ],

  equations: [
    {
      expression: "s = √( Σ(xᵢ − x̄)² / (n − 1) )",
      meaning: t("Sample standard deviation.", "Simpangan baku sampel."),
      variables: [
        { symbol: "s", name: t("Sample standard deviation", "Simpangan baku sampel"), unit: "Pa, °C, …" },
        { symbol: "x̄", name: t("Mean", "Rata-rata"), unit: "Pa, °C, …" },
        { symbol: "n", name: t("Number of samples", "Jumlah cuplikan"), unit: "—" },
      ],
    },
    {
      expression: "z = (x − x̄) / s",
      meaning: t("How many standard deviations a value is from the mean.", "Berapa simpangan baku suatu nilai dari rata-rata."),
      variables: [{ symbol: "z", name: t("Z-score", "Z-score"), unit: "—" }],
    },
  ],

  workedExamples: [
    {
      title: t("Standard deviation by hand", "Simpangan baku secara manual"),
      problem: t("Compute s for 4.02, 4.05, 3.98, 4.10, 4.01 Pa (mean 4.032).", "Hitung s untuk 4,02; 4,05; 3,98; 4,10; 4,01 Pa (rata-rata 4,032)."),
      steps: [
        t("Deviations: −0.012, 0.018, −0.052, 0.068, −0.022", "Deviasi: −0,012; 0,018; −0,052; 0,068; −0,022"),
        t("Squares sum: 0.00828", "Jumlah kuadrat: 0,00828"),
        t("0.00828 / 4 = 0.00207; √0.00207", "0,00828 / 4 = 0,00207; √0,00207"),
      ],
      answer: t("s ≈ 0.0455 Pa", "s ≈ 0,0455 Pa"),
    },
    {
      title: t("Z-score of the highest reading", "Z-score pembacaan tertinggi"),
      problem: t("What is the z-score of 4.10 Pa?", "Berapa z-score dari 4,10 Pa?"),
      steps: [t("(4.10 − 4.032) / 0.0455", "(4,10 − 4,032) / 0,0455")],
      answer: t("≈ 1.49: unusual but not extreme", "≈ 1,49: tidak biasa tetapi tidak ekstrem"),
    },
  ],

  applications: [
    t(
      "Resampling high-rate sensor data to one-minute averages makes week-long trends of a chamber easy to plot and compare.",
      "Me-resample data sensor berlaju tinggi menjadi rata-rata satu menit membuat tren chamber selama seminggu mudah diplot dan dibandingkan.",
    ),
    t(
      "Rolling statistics and z-scores are the simplest anomaly detectors, a stepping stone to the anomaly-detection and predictive-maintenance lessons later in this track.",
      "Statistik bergulir dan z-score adalah pendeteksi anomali paling sederhana, batu loncatan menuju pelajaran deteksi anomali dan perawatan prediktif di jalur ini.",
    ),
    t(
      "describe() run per chamber is a quick way to spot one chamber whose spread is larger than its siblings'.",
      "Menjalankan describe() per chamber adalah cara cepat menemukan chamber yang sebarannya lebih besar dari chamber sejenisnya.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Using np.std() without ddof=1 for a sample.", "Memakai np.std() tanpa ddof=1 untuk sampel."),
      correction: t("NumPy's default divides by n; pandas' .std() already divides by n − 1.", "Default NumPy membagi dengan n; .std() pandas sudah membagi dengan n − 1."),
    },
    {
      mistake: t("Forgetting parse_dates, so timestamps stay as text.", "Lupa parse_dates, sehingga cap waktu tetap berupa teks."),
      correction: t("Parse them, or resample and time filters will fail.", "Parse cap waktu, jika tidak resample dan filter waktu akan gagal."),
    },
    {
      mistake: t("Overwriting raw data with smoothed values.", "Menimpa data mentah dengan nilai yang dihaluskan."),
      correction: t("Store smoothed values in a new column.", "Simpan nilai yang dihaluskan di kolom baru."),
    },
  ],

  exercises: [
    {
      prompt: t("Convert an array of pressures in Torr to Pa in one line.", "Konversikan array tekanan dalam Torr ke Pa dalam satu baris."),
      solution: t("pa = torr * 133.32", "pa = torr * 133.32"),
    },
    {
      prompt: t("Select the rows where pressure_pa is outside 3.92–4.08 Pa.", "Pilih baris dengan pressure_pa di luar 3,92–4,08 Pa."),
      hint: t("Combine conditions with | and wrap each in parentheses.", "Gabungkan kondisi dengan | dan bungkus masing-masing dengan tanda kurung."),
      solution: t(
        "df[(df[\"pressure_pa\"] < 3.92) | (df[\"pressure_pa\"] > 4.08)]",
        "df[(df[\"pressure_pa\"] < 3.92) | (df[\"pressure_pa\"] > 4.08)]",
      ),
    },
  ],

  knowledgeCheck: [
    {
      question: t("Vectorization means…", "Vektorisasi berarti…"),
      options: [t("drawing arrows", "menggambar panah"), t("applying an operation to a whole array at once", "menerapkan operasi ke seluruh array sekaligus"), t("using more memory", "memakai lebih banyak memori"), t("converting to text", "mengonversi ke teks")],
      correctIndex: 1,
      explanation: t("NumPy runs the loop internally in compiled code.", "NumPy menjalankan loop secara internal dalam kode terkompilasi."),
    },
    {
      question: t("A reading has z = −3.5. This suggests…", "Sebuah pembacaan memiliki z = −3,5. Ini menunjukkan…"),
      options: [t("a typical value", "nilai yang khas"), t("a possible anomaly well below the mean", "kemungkinan anomali jauh di bawah rata-rata"), t("a negative pressure", "tekanan negatif"), t("a calculation error", "kesalahan perhitungan")],
      correctIndex: 1,
      explanation: t("3.5 standard deviations below the mean is rare for a stable process.", "3,5 simpangan baku di bawah rata-rata jarang terjadi pada proses yang stabil."),
    },
    {
      question: t("Why are the first results of rolling(window=3).mean() NaN?", "Mengapa hasil awal rolling(window=3).mean() bernilai NaN?"),
      options: [t("Data error", "Kesalahan data"), t("Not enough earlier samples to fill the window", "Belum cukup cuplikan sebelumnya untuk mengisi jendela"), t("Pandas bug", "Bug pandas"), t("Timestamps missing", "Cap waktu hilang")],
      correctIndex: 1,
      explanation: t("A 3-sample window needs two earlier values.", "Jendela 3 cuplikan membutuhkan dua nilai sebelumnya."),
    },
  ],

  summary: [
    t("NumPy arrays enable fast, vectorized maths on sensor data.", "Array NumPy memungkinkan perhitungan cepat dan tervektorisasi pada data sensor."),
    t("Sample std divides by n − 1; z-scores flag unusual values.", "Simpangan baku sampel membagi dengan n − 1; z-score menandai nilai yang tidak biasa."),
    t("Pandas DataFrames with a time index support filtering, rolling and resampling.", "DataFrame pandas dengan indeks waktu mendukung filter, rolling, dan resample."),
    t("Keep raw data; add derived columns alongside.", "Simpan data mentah; tambahkan kolom turunan di sampingnya."),
  ],

  references: [
    { title: "NumPy: the absolute basics for beginners", publisher: "NumPy", url: "https://numpy.org/doc/stable/user/absolute_beginners.html", verifiedOn: VERIFIED },
    { title: "Getting started tutorials", publisher: "pandas", url: "https://pandas.pydata.org/docs/getting_started/intro_tutorials/index.html", verifiedOn: VERIFIED },
    { title: "1.3.5.6 Measures of Scale (NIST/SEMATECH e-Handbook)", publisher: "NIST", url: "https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm", verifiedOn: VERIFIED },
  ],
};
