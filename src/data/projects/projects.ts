import type { LocalizedText } from "@/types/content";

/** The six guided projects. Full briefs and rubrics are authored in Phase 6. */
export interface ProjectDefinition {
  code: string;
  slug: string;
  title: LocalizedText;
  trackSlug: string;
}

export const projects: readonly ProjectDefinition[] = [
  {
    code: "P01",
    slug: "basic-electrical-circuit",
    title: { en: "Basic Electrical Circuit", id: "Rangkaian Listrik Dasar" },
    trackSlug: "engineering-fundamentals",
  },
  {
    code: "P02",
    slug: "vacuum-system-concept-diagram",
    title: { en: "Vacuum System Concept Diagram", id: "Diagram Konsep Sistem Vakum" },
    trackSlug: "vacuum-technology",
  },
  {
    code: "P03",
    slug: "plc-motor-control-simulation",
    title: { en: "PLC Motor Control Simulation", id: "Simulasi Kontrol Motor PLC" },
    trackSlug: "electrical-control-automation",
  },
  {
    code: "P04",
    slug: "semiconductor-process-flow",
    title: { en: "Semiconductor Process Flow", id: "Alur Proses Semikonduktor" },
    trackSlug: "semiconductor-manufacturing",
  },
  {
    code: "P05",
    slug: "python-equipment-monitoring-dashboard",
    title: { en: "Python Equipment Monitoring Dashboard", id: "Dashboard Pemantauan Peralatan dengan Python" },
    trackSlug: "engineering-data-python",
  },
  {
    code: "P06",
    slug: "equipment-troubleshooting-case-studies",
    title: { en: "Five Equipment Troubleshooting Case Studies", id: "Lima Studi Kasus Troubleshooting Peralatan" },
    trackSlug: "troubleshooting-reliability",
  },
];
