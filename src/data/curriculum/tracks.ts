import type { LocalizedText } from "@/types/content";

/**
 * The eight-track outline of the academy. Topics are the syllabus each
 * track will cover; full lessons (with objectives, worked examples,
 * exercises and references) are authored per topic and seeded into the
 * database. Standard engineering terms stay in English inside the
 * Indonesian text where that is how practitioners say them.
 */
export interface TrackDefinition {
  code: string;
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  topics: LocalizedText[];
}

const t = (en: string, id: string): LocalizedText => ({ en, id });

export const tracks: readonly TrackDefinition[] = [
  {
    code: "T01",
    slug: "engineering-fundamentals",
    title: t("Engineering Fundamentals", "Dasar-Dasar Teknik"),
    description: t(
      "The physics and electrical basics every equipment engineer relies on, built up from first principles.",
      "Dasar fisika dan kelistrikan yang diandalkan setiap equipment engineer, dibangun dari prinsip pertama.",
    ),
    topics: [
      t("Physics fundamentals", "Dasar-dasar fisika"),
      t("Voltage", "Tegangan (voltage)"),
      t("Current", "Arus listrik (current)"),
      t("Resistance", "Hambatan (resistance)"),
      t("Ohm's Law", "Hukum Ohm"),
      t("Electrical power", "Daya listrik"),
      t("AC and DC", "AC dan DC"),
      t("Resistors", "Resistor"),
      t("Capacitors", "Kapasitor"),
      t("Diodes", "Dioda"),
      t("Motors", "Motor"),
      t("Force", "Gaya"),
      t("Pressure", "Tekanan"),
      t("Torque", "Torsi"),
      t("Friction", "Gesekan"),
      t("Temperature", "Suhu"),
      t("Measurement", "Pengukuran"),
    ],
  },
  {
    code: "T02",
    slug: "mechanical-engineering",
    title: t("Mechanical Engineering", "Teknik Mesin"),
    description: t(
      "How the moving parts of equipment are built, joined, sealed and kept precise.",
      "Bagaimana komponen bergerak pada peralatan dibuat, dirakit, disegel, dan dijaga presisinya.",
    ),
    topics: [
      t("Mechanical components", "Komponen mekanis"),
      t("Motors and actuators", "Motor dan aktuator"),
      t("Bearings", "Bantalan (bearing)"),
      t("Gears", "Roda gigi (gear)"),
      t("Seals", "Seal"),
      t("Pneumatics", "Pneumatik"),
      t("Hydraulic fundamentals", "Dasar-dasar hidrolik"),
      t("Mechanical assembly", "Perakitan mekanis"),
      t("Precision", "Presisi"),
      t("Tolerances", "Toleransi"),
    ],
  },
  {
    code: "T03",
    slug: "vacuum-technology",
    title: t("Vacuum Technology", "Teknologi Vakum"),
    description: t(
      "Why semiconductor processes need vacuum, and how pumps, chambers, valves and gauges create and measure it.",
      "Mengapa proses semikonduktor membutuhkan vakum, dan bagaimana pompa, chamber, valve, dan gauge menciptakan serta mengukurnya.",
    ),
    topics: [
      t("Atmospheric pressure", "Tekanan atmosfer"),
      t("Vacuum fundamentals", "Dasar-dasar vakum"),
      t("Vacuum units", "Satuan vakum"),
      t("Rotary vane pumps", "Pompa rotary vane"),
      t("Dry pumps", "Pompa kering (dry pump)"),
      t("Turbomolecular pumps", "Pompa turbomolekuler"),
      t("Vacuum chambers", "Chamber vakum"),
      t("Valves", "Valve (katup)"),
      t("Seals", "Seal vakum"),
      t("Leak detection", "Deteksi kebocoran"),
      t("Pressure measurement", "Pengukuran tekanan"),
    ],
  },
  {
    code: "T04",
    slug: "semiconductor-manufacturing",
    title: t("Semiconductor Manufacturing", "Manufaktur Semikonduktor"),
    description: t(
      "From silicon to patterned wafers: the process steps the equipment you will service actually performs.",
      "Dari silikon hingga wafer berpola: langkah-langkah proses yang benar-benar dilakukan oleh peralatan yang akan Anda tangani.",
    ),
    topics: [
      t("Semiconductor fundamentals", "Dasar-dasar semikonduktor"),
      t("Silicon", "Silikon"),
      t("Wafer fabrication", "Fabrikasi wafer"),
      t("Transistors", "Transistor"),
      t("Lithography", "Litografi"),
      t("Etching", "Etsa (etching)"),
      t("Plasma physics", "Fisika plasma"),
      t("Reactive ion etching", "Reactive ion etching (RIE)"),
      t("Chemical vapor deposition", "Chemical vapor deposition (CVD)"),
      t("Atomic layer deposition", "Atomic layer deposition (ALD)"),
      t("Wafer cleaning", "Pembersihan wafer"),
      t("Contamination control", "Pengendalian kontaminasi"),
    ],
  },
  {
    code: "T05",
    slug: "electrical-control-automation",
    title: t("Electrical Control and Automation", "Kontrol Listrik dan Otomasi"),
    description: t(
      "Sensors, actuators, PLCs and interlocks: how equipment senses its state and acts safely on it.",
      "Sensor, aktuator, PLC, dan interlock: bagaimana peralatan membaca kondisinya dan bertindak dengan aman.",
    ),
    topics: [
      t("Sensors", "Sensor"),
      t("Actuators", "Aktuator"),
      t("Relays", "Relay"),
      t("Contactors", "Kontaktor"),
      t("Analog signals", "Sinyal analog"),
      t("Digital signals", "Sinyal digital"),
      t("PLC", "PLC"),
      t("Ladder logic", "Ladder logic"),
      t("HMI", "HMI"),
      t("Interlocks", "Interlock"),
      t("Industrial control systems", "Sistem kontrol industri"),
    ],
  },
  {
    code: "T06",
    slug: "troubleshooting-reliability",
    title: t("Troubleshooting and Reliability", "Troubleshooting dan Keandalan"),
    description: t(
      "Structured methods for finding root causes and keeping equipment running.",
      "Metode terstruktur untuk menemukan akar masalah dan menjaga peralatan tetap beroperasi.",
    ),
    topics: [
      t("Preventive maintenance", "Perawatan preventif"),
      t("Corrective maintenance", "Perawatan korektif"),
      t("Root Cause Analysis", "Root Cause Analysis (RCA)"),
      t("5 Whys", "Metode 5 Whys"),
      t("Fishbone diagrams", "Diagram fishbone"),
      t("FMEA", "FMEA"),
      t("MTBF", "MTBF"),
      t("MTTR", "MTTR"),
      t("Fault diagnosis", "Diagnosis gangguan"),
      t("Equipment reliability", "Keandalan peralatan"),
    ],
  },
  {
    code: "T07",
    slug: "engineering-data-python",
    title: t("Engineering Data and Python", "Data Teknik dan Python"),
    description: t(
      "Turning equipment sensor data into insight, building on the Python you already know.",
      "Mengolah data sensor peralatan menjadi wawasan, melanjutkan kemampuan Python yang sudah Anda miliki.",
    ),
    topics: [
      t("Python", "Python"),
      t("NumPy", "NumPy"),
      t("Pandas", "Pandas"),
      t("SQL", "SQL"),
      t("Data acquisition", "Akuisisi data"),
      t("Sensor analysis", "Analisis data sensor"),
      t("Data visualization", "Visualisasi data"),
      t("Equipment monitoring", "Pemantauan peralatan"),
      t("Anomaly detection", "Deteksi anomali"),
      t("Predictive maintenance", "Perawatan prediktif"),
    ],
  },
  {
    code: "T08",
    slug: "career-preparation",
    title: t("Career Preparation", "Persiapan Karier"),
    description: t(
      "Roles, language and documentation skills for semiconductor equipment and field service careers.",
      "Peran, bahasa, dan keterampilan dokumentasi untuk karier di bidang peralatan semikonduktor dan field service.",
    ),
    topics: [
      t("Semiconductor engineering roles", "Peran-peran teknik semikonduktor"),
      t("Field Service Engineer responsibilities", "Tanggung jawab Field Service Engineer"),
      t("Technical English", "Bahasa Inggris teknik"),
      t("Traditional Chinese engineering vocabulary with Pinyin", "Kosakata teknik Mandarin Tradisional dengan Pinyin"),
      t("Technical documentation", "Dokumentasi teknis"),
      t("Interview preparation", "Persiapan wawancara"),
      t("Engineering portfolio", "Portofolio teknik"),
    ],
  },
];

export function getTrackBySlug(slug: string): TrackDefinition | undefined {
  return tracks.find((track) => track.slug === slug);
}

export const totalTopicCount = tracks.reduce((sum, track) => sum + track.topics.length, 0);
