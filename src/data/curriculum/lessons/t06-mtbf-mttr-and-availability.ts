import type { Lesson } from "@/features/curriculum/types";
import { t } from "../localized";

const VERIFIED = "2026-11-29";

export const mtbfMttrAndAvailability: Lesson = {
  slug: "mtbf-mttr-and-availability",
  title: t("Reliability Metrics: MTBF, MTTR and Availability", "Metrik Keandalan: MTBF, MTTR, dan Ketersediaan"),
  difficulty: "beginner",
  estimatedMinutes: 40,
  topics: ["MTBF", "MTTR", "Equipment reliability"],

  introduction: [
    t(
      "\"How reliable is this tool?\" needs a number, not an opinion. Equipment engineers and their customers track a few standard metrics: how long a tool runs between failures, how long it takes to fix, and what share of time it is available. These numbers drive maintenance decisions and service contracts.",
      "\"Seberapa andal peralatan ini?\" membutuhkan angka, bukan opini. Equipment engineer dan pelanggannya memantau beberapa metrik standar: berapa lama peralatan beroperasi di antara kerusakan, berapa lama perbaikannya, dan berapa porsi waktu peralatan tersedia. Angka-angka ini mendorong keputusan perawatan dan kontrak servis.",
    ),
  ],

  objectives: [
    t("Calculate MTBF and MTTR from operating and repair records.", "Menghitung MTBF dan MTTR dari catatan operasi dan perbaikan."),
    t("Calculate inherent availability from MTBF and MTTR.", "Menghitung ketersediaan inheren dari MTBF dan MTTR."),
    t("Relate MTBF to failure rate in the constant-rate period.", "Menghubungkan MTBF dengan laju kerusakan pada periode laju konstan."),
    t("Estimate reliability over a time interval.", "Memperkirakan keandalan dalam suatu interval waktu."),
    t("Avoid common misinterpretations of MTBF.", "Menghindari salah tafsir umum tentang MTBF."),
  ],

  explanation: [
    { type: "heading", text: t("Mean time between failures", "Mean time between failures") },
    {
      type: "paragraph",
      text: t(
        "MTBF is the average operating time between failures of a repairable system: total operating time divided by the number of failures in that time. If a tool ran 2000 hours and failed 4 times, its MTBF is 500 hours. Higher is better. The definition of \"failure\" must be agreed first (for example, any unscheduled down event), or numbers from different sites cannot be compared.",
        "MTBF adalah rata-rata waktu operasi di antara kerusakan pada sistem yang dapat diperbaiki: total waktu operasi dibagi jumlah kerusakan dalam waktu tersebut. Jika peralatan beroperasi 2000 jam dan rusak 4 kali, MTBF-nya 500 jam. Semakin tinggi semakin baik. Definisi \"kerusakan\" harus disepakati terlebih dahulu (misalnya setiap kejadian henti tak terjadwal), jika tidak angka dari lokasi berbeda tidak dapat dibandingkan.",
      ),
    },
    { type: "heading", text: t("Mean time to repair", "Mean time to repair") },
    {
      type: "paragraph",
      text: t(
        "MTTR is the average time to restore the tool after a failure: total repair time divided by the number of repairs. It includes diagnosis, waiting for parts, the repair itself and requalification. Lower is better. Good troubleshooting skills, spare parts on hand and clear documentation shorten MTTR more than working faster.",
        "MTTR adalah rata-rata waktu untuk memulihkan peralatan setelah kerusakan: total waktu perbaikan dibagi jumlah perbaikan. Termasuk diagnosis, menunggu suku cadang, perbaikan itu sendiri, dan kualifikasi ulang. Semakin rendah semakin baik. Kemampuan troubleshooting yang baik, suku cadang yang tersedia, dan dokumentasi yang jelas memperpendek MTTR lebih banyak daripada bekerja lebih cepat.",
      ),
    },
    {
      type: "diagram",
      diagram: "uptime-timeline",
      caption: t(
        "Up periods (between failures) and down periods (repairs) on a timeline.",
        "Periode menyala (di antara kerusakan) dan periode mati (perbaikan) pada garis waktu.",
      ),
    },
    { type: "heading", text: t("Availability", "Ketersediaan") },
    {
      type: "paragraph",
      text: t(
        "Combining the two gives inherent availability: A = MTBF / (MTBF + MTTR), the fraction of time the tool would be up if only failures and repairs counted. With MTBF = 500 h and MTTR = 5 h, A = 500 / 505 ≈ 99.0 %. Raising MTBF and lowering MTTR both improve it; often MTTR is the easier lever.",
        "Menggabungkan keduanya menghasilkan ketersediaan inheren: A = MTBF / (MTBF + MTTR), fraksi waktu peralatan menyala jika hanya kerusakan dan perbaikan yang dihitung. Dengan MTBF = 500 jam dan MTTR = 5 jam, A = 500 / 505 ≈ 99,0 %. Menaikkan MTBF dan menurunkan MTTR sama-sama memperbaikinya; sering kali MTTR adalah tuas yang lebih mudah.",
      ),
    },
    { type: "heading", text: t("Failure rate and reliability", "Laju kerusakan dan keandalan") },
    {
      type: "paragraph",
      text: t(
        "During the flat useful-life part of the bathtub curve, failures occur randomly at a roughly constant rate λ = 1 / MTBF. The probability of running a time t without failure is then R(t) = e^(−t / MTBF). This leads to a surprising fact: the chance of reaching the MTBF without a failure is only e⁻¹ ≈ 37 %. MTBF is an average, not a guaranteed life.",
        "Selama bagian masa pakai yang datar pada kurva bathtub, kerusakan terjadi secara acak dengan laju kira-kira konstan λ = 1 / MTBF. Peluang beroperasi selama waktu t tanpa kerusakan adalah R(t) = e^(−t / MTBF). Hal ini menghasilkan fakta yang mengejutkan: peluang mencapai MTBF tanpa kerusakan hanya e⁻¹ ≈ 37 %. MTBF adalah rata-rata, bukan umur yang dijamin.",
      ),
    },
    {
      type: "callout",
      tone: "note",
      text: t(
        "These formulas assume a constant failure rate. They do not describe wear-out; parts that wear out need age- or condition-based maintenance instead.",
        "Rumus-rumus ini mengasumsikan laju kerusakan konstan. Rumus ini tidak menggambarkan wear-out; komponen yang aus membutuhkan perawatan berbasis umur atau kondisi.",
      ),
    },
  ],

  terminology: [
    { term: t("MTBF", "MTBF"), definition: t("Mean time between failures: operating time ÷ failures.", "Mean time between failures: waktu operasi ÷ jumlah kerusakan.") },
    { term: t("MTTR", "MTTR"), definition: t("Mean time to repair: repair time ÷ repairs.", "Mean time to repair: waktu perbaikan ÷ jumlah perbaikan.") },
    { term: t("Inherent availability", "Ketersediaan inheren"), definition: t("MTBF ÷ (MTBF + MTTR).", "MTBF ÷ (MTBF + MTTR).") },
    { term: t("Failure rate (λ)", "Laju kerusakan (λ)"), definition: t("Failures per unit time; 1/MTBF if constant.", "Kerusakan per satuan waktu; 1/MTBF jika konstan.") },
    { term: t("Reliability R(t)", "Keandalan R(t)"), definition: t("Probability of operating for time t without failure.", "Peluang beroperasi selama waktu t tanpa kerusakan.") },
    { term: t("Repairable system", "Sistem yang dapat diperbaiki"), definition: t("A system restored to service after failures.", "Sistem yang dipulihkan untuk beroperasi kembali setelah kerusakan.") },
    { term: t("Unscheduled downtime", "Downtime tak terjadwal"), definition: t("Down time caused by failures, not plans.", "Waktu henti yang disebabkan kerusakan, bukan rencana.") },
  ],

  equations: [
    {
      expression: "MTBF = total operating time / number of failures",
      meaning: t("Average run time between failures.", "Rata-rata waktu operasi di antara kerusakan."),
      variables: [{ symbol: "MTBF", name: t("Mean time between failures", "Mean time between failures"), unit: "h" }],
    },
    {
      expression: "MTTR = total repair time / number of repairs",
      meaning: t("Average time to restore service.", "Rata-rata waktu untuk memulihkan operasi."),
      variables: [{ symbol: "MTTR", name: t("Mean time to repair", "Mean time to repair"), unit: "h" }],
    },
    {
      expression: "A = MTBF / (MTBF + MTTR)",
      meaning: t("Inherent availability.", "Ketersediaan inheren."),
      variables: [{ symbol: "A", name: t("Availability", "Ketersediaan"), unit: "0–1" }],
    },
    {
      expression: "λ = 1 / MTBF,   R(t) = e^(−t / MTBF)",
      meaning: t("Constant-rate failure model.", "Model kerusakan dengan laju konstan."),
      variables: [
        { symbol: "λ", name: t("Failure rate", "Laju kerusakan"), unit: "1/h" },
        { symbol: "R(t)", name: t("Reliability over time t", "Keandalan selama waktu t"), unit: "0–1" },
        { symbol: "t", name: t("Mission time", "Waktu operasi"), unit: "h" },
      ],
    },
  ],

  workedExamples: [
    {
      title: t("Monthly metrics", "Metrik bulanan"),
      problem: t(
        "A tool ran 2000 h with 4 failures; repairs took 3, 6, 5 and 6 h. Find MTBF, MTTR and availability.",
        "Sebuah peralatan beroperasi 2000 jam dengan 4 kerusakan; perbaikan memakan 3, 6, 5, dan 6 jam. Hitung MTBF, MTTR, dan ketersediaan.",
      ),
      steps: [
        t("MTBF = 2000 / 4 = 500 h", "MTBF = 2000 / 4 = 500 jam"),
        t("MTTR = (3 + 6 + 5 + 6) / 4 = 5 h", "MTTR = (3 + 6 + 5 + 6) / 4 = 5 jam"),
        t("A = 500 / 505", "A = 500 / 505"),
      ],
      answer: t("MTBF 500 h, MTTR 5 h, A ≈ 99.0 %", "MTBF 500 jam, MTTR 5 jam, A ≈ 99,0 %"),
    },
    {
      title: t("Reliability over a shift", "Keandalan selama satu shift"),
      problem: t("With MTBF = 500 h, what is the probability of a 12-hour shift with no failure?", "Dengan MTBF = 500 jam, berapa peluang satu shift 12 jam tanpa kerusakan?"),
      steps: [t("R = e^(−12 / 500) = e^(−0.024)", "R = e^(−12 / 500) = e^(−0,024)")],
      answer: t("≈ 0.976 (97.6 %)", "≈ 0,976 (97,6 %)"),
    },
  ],

  applications: [
    t(
      "Equipment suppliers and fabs often agree reliability targets (for example MTBF, availability) in purchase and service contracts.",
      "Pemasok peralatan dan fab sering menyepakati target keandalan (misalnya MTBF, ketersediaan) dalam kontrak pembelian dan servis.",
    ),
    t(
      "Tracking MTBF per failure type shows which modules (robot, RF generator, pump) deserve improvement work first.",
      "Memantau MTBF per jenis kerusakan menunjukkan modul mana (robot, generator RF, pompa) yang paling perlu diperbaiki terlebih dahulu.",
    ),
    t(
      "Reducing MTTR through spare-part kits and troubleshooting guides is a classic field-service improvement.",
      "Menurunkan MTTR melalui paket suku cadang dan panduan troubleshooting adalah perbaikan klasik di field service.",
    ),
  ],

  commonMistakes: [
    {
      mistake: t("Reading MTBF = 500 h as \"it will run 500 h before failing\".", "Mengartikan MTBF = 500 jam sebagai \"akan beroperasi 500 jam sebelum rusak\"."),
      correction: t("It is an average; with random failures only about 37 % survive to the MTBF.", "Itu rata-rata; dengan kerusakan acak, hanya sekitar 37 % yang bertahan hingga MTBF."),
    },
    {
      mistake: t("Using calendar time instead of operating time.", "Memakai waktu kalender alih-alih waktu operasi."),
      correction: t("Exclude idle and down time from the operating time.", "Keluarkan waktu idle dan waktu henti dari waktu operasi."),
    },
    {
      mistake: t("Leaving waiting-for-parts time out of MTTR.", "Tidak memasukkan waktu menunggu suku cadang ke dalam MTTR."),
      correction: t("MTTR covers the whole outage, from failure to release.", "MTTR mencakup seluruh gangguan, dari kerusakan hingga diserahkan kembali."),
    },
  ],

  exercises: [
    {
      prompt: t("MTBF is 300 h and MTTR is 6 h. What is the availability?", "MTBF 300 jam dan MTTR 6 jam. Berapa ketersediaannya?"),
      solution: t("300 / 306 ≈ 98.0 %.", "300 / 306 ≈ 98,0 %."),
    },
    {
      prompt: t(
        "Which improves availability more for the tool above: raising MTBF to 400 h, or cutting MTTR to 3 h?",
        "Mana yang lebih meningkatkan ketersediaan peralatan di atas: menaikkan MTBF menjadi 400 jam, atau memangkas MTTR menjadi 3 jam?",
      ),
      solution: t(
        "MTBF 400: 400/406 ≈ 98.52 %. MTTR 3: 300/303 ≈ 99.01 %. Cutting MTTR helps more here.",
        "MTBF 400: 400/406 ≈ 98,52 %. MTTR 3: 300/303 ≈ 99,01 %. Memangkas MTTR lebih membantu di sini.",
      ),
    },
  ],

  knowledgeCheck: [
    {
      question: t("A tool ran 900 h with 3 failures. Its MTBF is…", "Peralatan beroperasi 900 jam dengan 3 kerusakan. MTBF-nya…"),
      options: [t("100 h", "100 jam"), t("300 h", "300 jam"), t("900 h", "900 jam"), t("2700 h", "2700 jam")],
      correctIndex: 1,
      explanation: t("900 / 3 = 300 h.", "900 / 3 = 300 jam."),
    },
    {
      question: t("Lower MTTR means…", "MTTR yang lebih rendah berarti…"),
      options: [t("more failures", "lebih banyak kerusakan"), t("faster repairs and higher availability", "perbaikan lebih cepat dan ketersediaan lebih tinggi"), t("lower MTBF", "MTBF lebih rendah"), t("nothing", "tidak berarti apa-apa")],
      correctIndex: 1,
      explanation: t("Less time down per failure raises availability.", "Waktu henti yang lebih singkat per kerusakan menaikkan ketersediaan."),
    },
    {
      question: t("With a constant failure rate, the probability of reaching the MTBF without failure is about…", "Dengan laju kerusakan konstan, peluang mencapai MTBF tanpa kerusakan sekitar…"),
      options: [t("100 %", "100 %"), t("50 %", "50 %"), t("37 %", "37 %"), t("0 %", "0 %")],
      correctIndex: 2,
      explanation: t("R(MTBF) = e⁻¹ ≈ 0.37.", "R(MTBF) = e⁻¹ ≈ 0,37."),
    },
  ],

  summary: [
    t("MTBF = operating time ÷ failures; MTTR = repair time ÷ repairs.", "MTBF = waktu operasi ÷ kerusakan; MTTR = waktu perbaikan ÷ perbaikan."),
    t("Availability A = MTBF / (MTBF + MTTR).", "Ketersediaan A = MTBF / (MTBF + MTTR)."),
    t("Constant-rate model: λ = 1/MTBF, R(t) = e^(−t/MTBF).", "Model laju konstan: λ = 1/MTBF, R(t) = e^(−t/MTBF)."),
    t("MTBF is an average, not a guaranteed life.", "MTBF adalah rata-rata, bukan umur yang dijamin."),
  ],

  references: [
    { title: "Chapter 8: Assessing Product Reliability (NIST/SEMATECH e-Handbook)", publisher: "NIST", url: "https://www.itl.nist.gov/div898/handbook/apr/apr.htm", verifiedOn: VERIFIED },
    { title: "8.1.2.4 \"Bathtub\" curve", publisher: "NIST", url: "https://www.itl.nist.gov/div898/handbook/apr/section1/apr124.htm", verifiedOn: VERIFIED },
  ],
};
