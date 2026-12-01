/**
 * DC resistor network: one source, 1–3 resistors in series or parallel.
 * Ideal components (no source or wire resistance). Educational, low voltage.
 */
export type Topology = "series" | "parallel";

export const VOLTAGE_RANGE = { min: 0, max: 24 } as const;
export const RESISTANCE_RANGE = { min: 1, max: 100_000 } as const;
/** Typical small through-hole resistor rating. */
export const RESISTOR_RATING_W = 0.25;
/** Above this a bench training circuit is drawing a lot of current. */
export const HIGH_CURRENT_A = 1;

export interface CircuitInput {
  voltage: number;
  topology: Topology;
  resistances: number[];
}

export interface ResistorResult {
  resistance: number;
  voltage: number;
  current: number;
  power: number;
  overRating: boolean;
}

export type CircuitWarning = "high-current" | "resistor-over-rating";

export interface CircuitResult {
  equivalentResistance: number;
  totalCurrent: number;
  totalPower: number;
  resistors: ResistorResult[];
  warnings: CircuitWarning[];
}

export type CircuitValidationError = "voltage-out-of-range" | "resistance-out-of-range" | "resistor-count";

export function validateCircuit(input: CircuitInput): CircuitValidationError | null {
  if (!Number.isFinite(input.voltage) || input.voltage < VOLTAGE_RANGE.min || input.voltage > VOLTAGE_RANGE.max) {
    return "voltage-out-of-range";
  }
  if (input.resistances.length < 1 || input.resistances.length > 3) return "resistor-count";
  if (input.resistances.some((r) => !Number.isFinite(r) || r < RESISTANCE_RANGE.min || r > RESISTANCE_RANGE.max)) {
    return "resistance-out-of-range";
  }
  return null;
}

/** Series: R = R1 + R2 + …   Parallel: 1/R = 1/R1 + 1/R2 + … */
export function equivalentResistance(topology: Topology, resistances: readonly number[]): number {
  if (topology === "series") return resistances.reduce((sum, r) => sum + r, 0);
  return 1 / resistances.reduce((sum, r) => sum + 1 / r, 0);
}

export function solveCircuit(input: CircuitInput): CircuitResult {
  const error = validateCircuit(input);
  if (error) throw new Error(`Invalid circuit: ${error}`);

  const { voltage, topology, resistances } = input;
  const equivalent = equivalentResistance(topology, resistances);
  const totalCurrent = voltage / equivalent;

  const resistors = resistances.map((resistance) => {
    // Series: same current everywhere. Parallel: same voltage across every branch.
    const current = topology === "series" ? totalCurrent : voltage / resistance;
    const v = topology === "series" ? totalCurrent * resistance : voltage;
    const power = v * current;
    return { resistance, voltage: v, current, power, overRating: power > RESISTOR_RATING_W };
  });

  const warnings: CircuitWarning[] = [];
  if (totalCurrent > HIGH_CURRENT_A) warnings.push("high-current");
  if (resistors.some((r) => r.overRating)) warnings.push("resistor-over-rating");

  return { equivalentResistance: equivalent, totalCurrent, totalPower: voltage * totalCurrent, resistors, warnings };
}
