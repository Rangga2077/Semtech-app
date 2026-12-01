import type { LocalizedText } from "@/types/content";
import { t } from "../curriculum/localized";

export type SimulationSlug = "electrical-circuit" | "vacuum-system" | "plc-motor-control" | "sensor-monitoring" | "semiconductor-process";

export interface SimulationDefinition {
  slug: SimulationSlug;
  code: string;
  title: LocalizedText;
  summary: LocalizedText;
  /** Lessons that explain the physics behind the simulator. */
  relatedLessons: string[];
}

export const simulations: readonly SimulationDefinition[] = [
  {
    slug: "electrical-circuit",
    code: "SIM-A",
    title: t("Electrical Circuit", "Rangkaian Listrik"),
    summary: t(
      "Set a low voltage and up to three resistors in series or parallel; see currents, voltage drops and power.",
      "Atur tegangan rendah dan hingga tiga resistor secara seri atau paralel; lihat arus, penurunan tegangan, dan daya.",
    ),
    relatedLessons: ["voltage-and-current", "resistance-and-ohms-law"],
  },
  {
    slug: "vacuum-system",
    code: "SIM-B",
    title: t("Vacuum System", "Sistem Vakum"),
    summary: t(
      "Pump a chamber down, open and close the valve, add a leak and watch pressure over time.",
      "Pompa chamber, buka-tutup valve, tambahkan kebocoran, dan amati tekanan dari waktu ke waktu.",
    ),
    relatedLessons: ["atmospheric-pressure-and-vacuum", "vacuum-units-and-gauges", "rotary-vane-and-dry-pumps"],
  },
  {
    slug: "plc-motor-control",
    code: "SIM-C",
    title: t("PLC Motor Control", "Kontrol Motor PLC"),
    summary: t(
      "Start, stop and emergency-stop a motor through ladder logic with a seal-in contact and safety interlocks.",
      "Nyalakan, matikan, dan hentikan darurat sebuah motor melalui ladder logic dengan kontak seal-in dan interlock keselamatan.",
    ),
    relatedLessons: ["sensors-and-actuators", "relays-and-contactors"],
  },
  {
    slug: "sensor-monitoring",
    code: "SIM-D",
    title: t("Sensor Monitoring", "Pemantauan Sensor"),
    summary: t(
      "Watch live temperature, pressure and vibration, set thresholds, inject faults and interpret alarms.",
      "Amati suhu, tekanan, dan getaran secara langsung, atur ambang batas, sisipkan gangguan, dan tafsirkan alarm.",
    ),
    relatedLessons: ["analog-and-digital-signals", "numpy-and-pandas", "preventive-and-corrective-maintenance"],
  },
  {
    slug: "semiconductor-process",
    code: "SIM-E",
    title: t("Semiconductor Process", "Proses Semikonduktor"),
    summary: t(
      "Deposit a film, pattern it and etch it; compare the wafer cross-section before and after.",
      "Deposisikan film, bentuk polanya, lalu etsa; bandingkan penampang wafer sebelum dan sesudah.",
    ),
    relatedLessons: ["wafer-fabrication-overview", "transistors-the-mosfet"],
  },
];

export function getSimulation(slug: string): SimulationDefinition | undefined {
  return simulations.find((s) => s.slug === slug);
}
