import type { ComponentType } from "react";
import type { DiagramId } from "@/features/curriculum/types";
import type { Locale } from "@/lib/i18n/config";
import { AccuracyPrecision } from "./accuracy-precision";
import { AnalogDigital, MosfetCrossSection, RelaySchematic, SiliconLattice } from "./electronics";
import { GearPair, PneumaticCylinder, TorqueLever } from "./mechanical";
import { MeterConnections } from "./meter-connections";
import { OhmsLawGraph } from "./ohms-law-graph";
import { BathtubCurve, DataframeGrid, Fishbone, SqlJoin, UptimeTimeline, VacuumSystemZh } from "./reliability-data";
import { SiPrefixScale } from "./si-prefix-scale";
import { SimpleCircuit } from "./simple-circuit";
import { GasDensity, RotaryVanePump, VacuumRanges } from "./vacuum";
import { WireResistance } from "./wire-resistance";

export interface DiagramProps {
  locale: Locale;
  /** Accessible description; the visible caption is rendered by the caller. */
  title: string;
}

export const diagrams: Record<DiagramId, ComponentType<DiagramProps>> = {
  "si-prefix-scale": SiPrefixScale,
  "accuracy-precision": AccuracyPrecision,
  "simple-circuit": SimpleCircuit,
  "meter-connections": MeterConnections,
  "ohms-law-graph": OhmsLawGraph,
  "wire-resistance": WireResistance,
  "torque-lever": TorqueLever,
  "gear-pair": GearPair,
  "pneumatic-cylinder": PneumaticCylinder,
  "gas-density": GasDensity,
  "vacuum-ranges": VacuumRanges,
  "rotary-vane-pump": RotaryVanePump,
  "silicon-lattice": SiliconLattice,
  "mosfet-cross-section": MosfetCrossSection,
  "relay-schematic": RelaySchematic,
  "analog-digital": AnalogDigital,
  "bathtub-curve": BathtubCurve,
  fishbone: Fishbone,
  "uptime-timeline": UptimeTimeline,
  "dataframe-grid": DataframeGrid,
  "sql-join": SqlJoin,
  "vacuum-system-zh": VacuumSystemZh,
};
