"use client";

import type { SimulationSlug } from "@/data/simulations/catalog";
import { CircuitSimulator } from "./circuit-simulator";
import { PlcSimulator } from "./plc-simulator";
import { ProcessSimulator } from "./process-simulator";
import { SensorSimulator } from "./sensor-simulator";
import { VacuumSimulator } from "./vacuum-simulator";

/** Client-side switch: each simulator is interactive and runs entirely in the browser. */
export function SimulationView({ slug }: { slug: SimulationSlug }) {
  switch (slug) {
    case "electrical-circuit":
      return <CircuitSimulator />;
    case "vacuum-system":
      return <VacuumSimulator />;
    case "plc-motor-control":
      return <PlcSimulator />;
    case "sensor-monitoring":
      return <SensorSimulator />;
    case "semiconductor-process":
      return <ProcessSimulator />;
  }
}
