import type { ModuleDefinition } from "@/features/curriculum/types";
import { physicalQuantitiesAndUnits } from "./lessons/t01-physical-quantities-and-units";
import { resistanceAndOhmsLaw } from "./lessons/t01-resistance-and-ohms-law";
import { voltageAndCurrent } from "./lessons/t01-voltage-and-current";
import { bearingsAndGears } from "./lessons/t02-bearings-and-gears";
import { mechanicalComponentsAndActuators } from "./lessons/t02-mechanical-components-and-actuators";
import { sealsAndPneumatics } from "./lessons/t02-seals-and-pneumatics";
import { atmosphericPressureAndVacuum } from "./lessons/t03-atmospheric-pressure-and-vacuum";
import { rotaryVaneAndDryPumps } from "./lessons/t03-rotary-vane-and-dry-pumps";
import { vacuumUnitsAndGauges } from "./lessons/t03-vacuum-units-and-gauges";
import { semiconductorsAndSilicon } from "./lessons/t04-semiconductors-and-silicon";
import { transistorsTheMosfet } from "./lessons/t04-transistors-the-mosfet";
import { waferFabricationOverview } from "./lessons/t04-wafer-fabrication-overview";
import { analogAndDigitalSignals } from "./lessons/t05-analog-and-digital-signals";
import { relaysAndContactors } from "./lessons/t05-relays-and-contactors";
import { sensorsAndActuators } from "./lessons/t05-sensors-and-actuators";
import { mtbfMttrAndAvailability } from "./lessons/t06-mtbf-mttr-and-availability";
import { preventiveAndCorrectiveMaintenance } from "./lessons/t06-preventive-and-corrective-maintenance";
import { rootCauseAnalysis } from "./lessons/t06-root-cause-analysis";
import { numpyAndPandas } from "./lessons/t07-numpy-and-pandas";
import { pythonForEquipmentData } from "./lessons/t07-python-for-equipment-data";
import { sqlForEquipmentLogs } from "./lessons/t07-sql-for-equipment-logs";
import { fieldServiceEngineerResponsibilities } from "./lessons/t08-field-service-engineer-responsibilities";
import { semiconductorEngineeringRoles } from "./lessons/t08-semiconductor-engineering-roles";
import { technicalChineseVocabulary } from "./lessons/t08-technical-chinese-vocabulary";
import { t } from "./localized";

/**
 * Authored modules per track, in study order. Syllabus topics not covered
 * by any lesson are shown on the track page as "upcoming"; lessons are
 * only listed once written.
 */
export const modulesByTrack: Readonly<Record<string, readonly ModuleDefinition[]>> = {
  "engineering-fundamentals": [
    {
      slug: "electrical-basics",
      title: t("Electrical basics", "Dasar-dasar kelistrikan"),
      lessons: [physicalQuantitiesAndUnits, voltageAndCurrent, resistanceAndOhmsLaw],
    },
  ],
  "mechanical-engineering": [
    {
      slug: "machine-elements",
      title: t("Machine elements", "Elemen mesin"),
      lessons: [mechanicalComponentsAndActuators, bearingsAndGears, sealsAndPneumatics],
    },
  ],
  "vacuum-technology": [
    {
      slug: "vacuum-fundamentals",
      title: t("Vacuum fundamentals", "Dasar-dasar vakum"),
      lessons: [atmosphericPressureAndVacuum, vacuumUnitsAndGauges, rotaryVaneAndDryPumps],
    },
  ],
  "semiconductor-manufacturing": [
    {
      slug: "from-silicon-to-transistors",
      title: t("From silicon to transistors", "Dari silikon ke transistor"),
      lessons: [semiconductorsAndSilicon, waferFabricationOverview, transistorsTheMosfet],
    },
  ],
  "electrical-control-automation": [
    {
      slug: "sensing-and-switching",
      title: t("Sensing and switching", "Penginderaan dan pensaklaran"),
      lessons: [sensorsAndActuators, relaysAndContactors, analogAndDigitalSignals],
    },
  ],
  "troubleshooting-reliability": [
    {
      slug: "maintenance-and-root-cause",
      title: t("Maintenance and root cause", "Perawatan dan akar penyebab"),
      lessons: [preventiveAndCorrectiveMaintenance, rootCauseAnalysis, mtbfMttrAndAvailability],
    },
  ],
  "engineering-data-python": [
    {
      slug: "python-for-equipment-data",
      title: t("Python and SQL for equipment data", "Python dan SQL untuk data peralatan"),
      lessons: [pythonForEquipmentData, numpyAndPandas, sqlForEquipmentLogs],
    },
  ],
  "career-preparation": [
    {
      slug: "the-equipment-engineering-profession",
      title: t("The equipment engineering profession", "Profesi equipment engineering"),
      lessons: [semiconductorEngineeringRoles, fieldServiceEngineerResponsibilities, technicalChineseVocabulary],
    },
  ],
};
