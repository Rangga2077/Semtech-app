import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const sqlForEquipmentLogs: Lesson = {
  slug: "sql-for-equipment-logs",
  title: t("SQL for Equipment Logs", "SQL untuk Log Peralatan"),
  difficulty: "beginner",
  estimatedMinutes: 45,
  topics: ["SQL", "Equipment monitoring"],

  introduction: [
    t(
      "Fab data rarely lives in single CSV files. Alarms, lot histories, PM records and sensor summaries sit in relational databases, and SQL is the language for asking them questions. Your Information Management background is an advantage here: equipment teams value engineers who can query their own data.",
      "Data fab jarang tersimpan dalam satu file CSV. Alarm, riwayat lot, catatan PM, dan ringkasan sensor berada di database relasional, dan SQL adalah bahasa untuk mengajukan pertanyaan kepadanya. Latar belakang Manajemen Informasi Anda menjadi keunggulan di sini: tim peralatan menghargai engineer yang dapat melakukan query pada datanya sendiri.",
    ),
  ],

  objectives: [
    t("Describe tables, rows, columns, primary and foreign keys.", "Menjelaskan tabel, baris, kolom, primary key, dan foreign key."),
    t("Write SELECT queries with WHERE, ORDER BY and LIMIT.", "Menulis query SELECT dengan WHERE, ORDER BY, dan LIMIT."),
    t("Count and group alarms with GROUP BY.", "Menghitung dan mengelompokkan alarm dengan GROUP BY."),
    t("Combine tables with JOIN.", "Menggabungkan tabel dengan JOIN."),
    t("Run parameterized queries from Python with sqlite3.", "Menjalankan query berparameter dari Python dengan sqlite3."),
  ],

  explanation: [
    { type: "heading", text: t("Relational tables", "Tabel relasional") },
    {
      type: "paragraph",
      text: t(
        "A relational database stores data in tables. Each row is one record (one alarm event); each column is one attribute (time, code). A primary key uniquely identifies each row. A foreign key in one table points to the primary key of another, which is how an alarm row knows which tool raised it.",
        "Database relasional menyimpan data dalam tabel. Setiap baris adalah satu rekaman (satu kejadian alarm); setiap kolom adalah satu atribut (waktu, kode). Primary key mengidentifikasi setiap baris secara unik. Foreign key pada satu tabel menunjuk ke primary key tabel lain, begitulah baris alarm mengetahui peralatan mana yang memunculkannya.",
      ),
    },
    {
      type: "diagram",
      diagram: "sql-join",
      caption: t(
        "Two tables linked by a key: alarms.tool_id refers to tools.id.",
        "Dua tabel yang dihubungkan oleh key: alarms.tool_id merujuk ke tools.id.",
      ),
    },
    {
      type: "code",
      language: "sql",
      code: "CREATE TABLE tools (\n  id           TEXT PRIMARY KEY,   -- e.g. 'ETCH-03'\n  chamber_type TEXT NOT NULL\n);\n\nCREATE TABLE alarms (\n  id        INTEGER PRIMARY KEY,\n  tool_id   TEXT NOT NULL REFERENCES tools(id),\n  code      TEXT NOT NULL,       -- e.g. 'PRESSURE_HIGH'\n  raised_at TEXT NOT NULL        -- ISO 8601 timestamp\n);",
      caption: t("An educational schema for tools and their alarms.", "Skema edukatif untuk peralatan dan alarmnya."),
    },
    { type: "heading", text: t("Asking questions with SELECT", "Bertanya dengan SELECT") },
    {
      type: "paragraph",
      text: t(
        "SELECT chooses columns, FROM names the table, WHERE filters rows, ORDER BY sorts and LIMIT keeps the first few. Aggregate functions such as COUNT, AVG, MIN and MAX summarise many rows; GROUP BY computes them per group. The query below answers a classic troubleshooting question: which alarms did this tool raise most often this month?",
        "SELECT memilih kolom, FROM menyebut tabel, WHERE memfilter baris, ORDER BY mengurutkan, dan LIMIT mengambil beberapa baris pertama. Fungsi agregat seperti COUNT, AVG, MIN, dan MAX meringkas banyak baris; GROUP BY menghitungnya per kelompok. Query di bawah menjawab pertanyaan troubleshooting klasik: alarm apa yang paling sering dimunculkan peralatan ini bulan ini?",
      ),
    },
    {
      type: "code",
      language: "sql",
      code: "SELECT code, COUNT(*) AS occurrences\nFROM alarms\nWHERE tool_id = 'ETCH-03'\n  AND raised_at >= '2026-11-01'\nGROUP BY code\nORDER BY occurrences DESC\nLIMIT 5;",
      caption: t(
        "Top five alarm codes for one tool since 1 November. ISO 8601 text sorts chronologically, so the date comparison works.",
        "Lima kode alarm teratas untuk satu peralatan sejak 1 November. Teks ISO 8601 terurut secara kronologis, sehingga perbandingan tanggal berfungsi.",
      ),
    },
    { type: "heading", text: t("Combining tables with JOIN", "Menggabungkan tabel dengan JOIN") },
    {
      type: "paragraph",
      text: t(
        "A JOIN matches rows from two tables using their keys. An INNER JOIN keeps only matches; a LEFT JOIN keeps every row of the left table, filling in NULL where there is no match. A LEFT JOIN from tools to alarms therefore also lists tools with zero alarms, which is often exactly the comparison you want.",
        "JOIN mencocokkan baris dari dua tabel menggunakan key-nya. INNER JOIN hanya menyimpan yang cocok; LEFT JOIN menyimpan setiap baris tabel kiri, mengisi NULL jika tidak ada yang cocok. Karena itu LEFT JOIN dari tools ke alarms juga mencantumkan peralatan tanpa alarm, yang sering kali justru perbandingan yang Anda inginkan.",
      ),
    },
    {
      type: "code",
      language: "sql",
      code: "SELECT t.id, t.chamber_type, COUNT(a.id) AS alarm_count\nFROM tools AS t\nLEFT JOIN alarms AS a ON a.tool_id = t.id\nGROUP BY t.id, t.chamber_type\nORDER BY alarm_count DESC;",
      caption: t("Alarm count per tool, including tools with none.", "Jumlah alarm per peralatan, termasuk peralatan tanpa alarm."),
    },
    { type: "heading", text: t("SQL from Python", "SQL dari Python") },
    {
      type: "code",
      language: "python",
      code: 'import sqlite3\n\ncon = sqlite3.connect("equipment.db")\nrows = con.execute(\n    "SELECT code, COUNT(*) FROM alarms WHERE tool_id = ? GROUP BY code",\n    ("ETCH-03",),\n).fetchall()\nfor code, count in rows:\n    print(code, count)\ncon.close()',
      caption: t(
        "The ? placeholder passes values safely; never build SQL by pasting strings together.",
        "Placeholder ? meneruskan nilai dengan aman; jangan pernah menyusun SQL dengan menyambung string.",
      ),
    },
    {
      type: "callout",
      tone: "note",
      text: t(
        "Production databases are usually read-only for engineers, and for good reason. Query copies or reporting replicas, and never run UPDATE or DELETE on shared data without approval.",
        "Database produksi biasanya hanya-baca bagi engineer, dan ada alasan kuat untuk itu. Lakukan query pada salinan atau replika pelaporan, dan jangan pernah menjalankan UPDATE atau DELETE pada data bersama tanpa persetujuan.",
      ),
    },
  ],

  terminology: [
    { term: t("Table / row / column", "Tabel / baris / kolom"), definition: t("A set of records / one record / one attribute.", "Kumpulan rekaman / satu rekaman / satu atribut.") },
    { term: t("Primary key", "Primary key"), definition: t("Column whose value uniquely identifies a row.", "Kolom yang nilainya mengidentifikasi baris secara unik.") },
    { term: t("Foreign key", "Foreign key"), definition: t("Column referring to another table's primary key.", "Kolom yang merujuk ke primary key tabel lain.") },
    { term: t("SELECT … WHERE", "SELECT … WHERE"), definition: t("Choose columns and filter rows.", "Memilih kolom dan memfilter baris.") },
    { term: t("Aggregate function", "Fungsi agregat"), definition: t("COUNT, AVG, MIN, MAX, SUM over many rows.", "COUNT, AVG, MIN, MAX, SUM atas banyak baris.") },
    { term: t("GROUP BY", "GROUP BY"), definition: t("Compute aggregates per group of rows.", "Menghitung agregat per kelompok baris.") },
    { term: t("JOIN", "JOIN"), definition: t("Combine rows from tables by matching keys.", "Menggabungkan baris dari beberapa tabel dengan mencocokkan key.") },
    { term: t("NULL", "NULL"), definition: t("Missing / unknown value.", "Nilai yang hilang / tidak diketahui.") },
    { term: t("Parameterized query", "Query berparameter"), definition: t("Query with placeholders filled safely by the driver.", "Query dengan placeholder yang diisi secara aman oleh driver.") },
  ],

  equations: [],

  workedExamples: [
    {
      title: t("Average alarms per day", "Rata-rata alarm per hari"),
      problem: t(
        "A tool raised 42 alarms in November (30 days). Write a query to count them and compute the daily average.",
        "Sebuah peralatan memunculkan 42 alarm pada bulan November (30 hari). Tulis query untuk menghitungnya dan menghitung rata-rata hariannya.",
      ),
      steps: [
        t(
          "SELECT COUNT(*) AS n, COUNT(*) / 30.0 AS per_day FROM alarms WHERE tool_id = 'ETCH-03' AND raised_at >= '2026-11-01' AND raised_at < '2026-12-01';",
          "SELECT COUNT(*) AS n, COUNT(*) / 30.0 AS per_day FROM alarms WHERE tool_id = 'ETCH-03' AND raised_at >= '2026-11-01' AND raised_at < '2026-12-01';",
        ),
        t("Dividing by 30.0 (not 30) avoids integer division.", "Membagi dengan 30.0 (bukan 30) menghindari pembagian bilangan bulat."),
      ],
      answer: t("n = 42, per_day = 1.4", "n = 42, per_day = 1,4"),
    },
    {
      title: t("Spotting the worst chamber type", "Menemukan jenis chamber terburuk"),
      problem: t("Which chamber type has the most alarms in total?", "Jenis chamber mana yang memiliki alarm terbanyak secara total?"),
      steps: [
        t(
          "SELECT t.chamber_type, COUNT(a.id) AS n FROM tools t JOIN alarms a ON a.tool_id = t.id GROUP BY t.chamber_type ORDER BY n DESC LIMIT 1;",
          "SELECT t.chamber_type, COUNT(a.id) AS n FROM tools t JOIN alarms a ON a.tool_id = t.id GROUP BY t.chamber_type ORDER BY n DESC LIMIT 1;",
        ),
      ],
      answer: t("One row: the chamber type and its alarm count.", "Satu baris: jenis chamber dan jumlah alarmnya."),
    },
  ],

  applications: [
    t(
      "Pareto charts of alarm codes (counts sorted high to low) tell an equipment team where to focus improvement work.",
      "Diagram Pareto kode alarm (jumlah diurutkan dari tinggi ke rendah) memberi tahu tim peralatan di mana harus memfokuskan pekerjaan perbaikan.",
    ),
    t(
      "Joining PM records with alarms shows whether failures cluster just after maintenance (infant mortality) or just before it (wear-out).",
      "Menggabungkan catatan PM dengan alarm menunjukkan apakah kerusakan mengumpul tepat setelah perawatan (infant mortality) atau tepat sebelumnya (wear-out).",
    ),
    t(
      "Monitoring dashboards (Project P05) are SQL queries refreshed on a schedule.",
      "Dashboard pemantauan (Proyek P05) adalah query SQL yang diperbarui secara terjadwal.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Building queries with string formatting (f\"... '{tool}'\").", "Menyusun query dengan format string (f\"... '{tool}'\")."),
      correction: t("Use placeholders: it prevents SQL injection and quoting bugs.", "Gunakan placeholder: mencegah SQL injection dan bug tanda kutip."),
    },
    {
      mistake: t("Using INNER JOIN when you need rows with no match.", "Memakai INNER JOIN padahal Anda membutuhkan baris tanpa pasangan."),
      correction: t("LEFT JOIN keeps all rows from the left table.", "LEFT JOIN menyimpan semua baris dari tabel kiri."),
    },
    {
      mistake: t("Selecting non-grouped columns in a GROUP BY query.", "Memilih kolom yang tidak dikelompokkan dalam query GROUP BY."),
      correction: t("Every selected column must be grouped or aggregated.", "Setiap kolom yang dipilih harus dikelompokkan atau diagregasi."),
    },
  ],

  exercises: [
    {
      prompt: t("Write a query listing the 10 most recent alarms for tool 'CVD-01'.", "Tulis query yang mencantumkan 10 alarm terbaru untuk peralatan 'CVD-01'."),
      solution: t(
        "SELECT * FROM alarms WHERE tool_id = 'CVD-01' ORDER BY raised_at DESC LIMIT 10;",
        "SELECT * FROM alarms WHERE tool_id = 'CVD-01' ORDER BY raised_at DESC LIMIT 10;",
      ),
    },
    {
      prompt: t("Count alarms per tool, but only show tools with more than 20.", "Hitung alarm per peralatan, tetapi hanya tampilkan peralatan dengan lebih dari 20 alarm."),
      hint: t("Filter groups with HAVING, not WHERE.", "Filter kelompok dengan HAVING, bukan WHERE."),
      solution: t(
        "SELECT tool_id, COUNT(*) AS n FROM alarms GROUP BY tool_id HAVING COUNT(*) > 20;",
        "SELECT tool_id, COUNT(*) AS n FROM alarms GROUP BY tool_id HAVING COUNT(*) > 20;",
      ),
    },
  ],

  knowledgeCheck: [
    {
      question: t("Which clause filters rows before grouping?", "Klausa mana yang memfilter baris sebelum pengelompokan?"),
      options: [t("ORDER BY", "ORDER BY"), t("WHERE", "WHERE"), t("HAVING", "HAVING"), t("LIMIT", "LIMIT")],
      correctIndex: 1,
      explanation: t("WHERE filters rows; HAVING filters groups afterwards.", "WHERE memfilter baris; HAVING memfilter kelompok setelahnya."),
    },
    {
      question: t("A LEFT JOIN from tools to alarms returns…", "LEFT JOIN dari tools ke alarms menghasilkan…"),
      options: [
        t("only tools with alarms", "hanya peralatan yang memiliki alarm"),
        t("every tool, with NULL alarm columns where none exist", "setiap peralatan, dengan kolom alarm NULL jika tidak ada"),
        t("only alarms without tools", "hanya alarm tanpa peralatan"),
        t("an error", "galat"),
      ],
      correctIndex: 1,
      explanation: t("All left-table rows are kept.", "Semua baris tabel kiri disimpan."),
    },
    {
      question: t("Why use ? placeholders in Python queries?", "Mengapa memakai placeholder ? dalam query Python?"),
      options: [t("Faster typing", "Mengetik lebih cepat"), t("Safe value passing; prevents SQL injection", "Meneruskan nilai dengan aman; mencegah SQL injection"), t("Required by SQLite syntax", "Diwajibkan sintaks SQLite"), t("To hide column names", "Untuk menyembunyikan nama kolom")],
      correctIndex: 1,
      explanation: t("The driver handles quoting, so input cannot change the query's meaning.", "Driver menangani tanda kutip, sehingga masukan tidak dapat mengubah makna query."),
    },
  ],

  summary: [
    t("Relational tables are linked by primary and foreign keys.", "Tabel relasional dihubungkan oleh primary key dan foreign key."),
    t("SELECT … FROM … WHERE … ORDER BY … LIMIT answers most questions.", "SELECT … FROM … WHERE … ORDER BY … LIMIT menjawab sebagian besar pertanyaan."),
    t("GROUP BY with COUNT/AVG summarises; HAVING filters groups.", "GROUP BY dengan COUNT/AVG meringkas; HAVING memfilter kelompok."),
    t("JOIN combines tables; LEFT JOIN keeps unmatched left rows.", "JOIN menggabungkan tabel; LEFT JOIN menyimpan baris kiri tanpa pasangan."),
    t("From Python, always use parameterized queries.", "Dari Python, selalu gunakan query berparameter."),
  ],

  references: [
    { title: "SELECT", publisher: "SQLite", url: "https://www.sqlite.org/lang_select.html", verifiedOn: VERIFIED },
    { title: "sqlite3: DB-API 2.0 interface for SQLite databases", publisher: "Python Software Foundation", url: "https://docs.python.org/3/library/sqlite3.html", verifiedOn: VERIFIED },
  ],
};
