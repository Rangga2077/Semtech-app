/**
 * A tiny PLC: one motor with start/stop seal-in logic, an emergency stop,
 * a guard interlock and an end-of-travel position sensor. Educational only;
 * real machine safety uses certified safety relays/PLCs, not standard logic.
 *
 * Wiring (as in practice, fail-safe): Stop and E-stop are normally closed
 * buttons, so their PLC inputs are TRUE when NOT pressed. A broken wire then
 * reads as "stop", which is the safe failure.
 */
export interface FieldDevices {
  startPressed: boolean; // momentary, NO
  stopPressed: boolean; // momentary, NC
  estopPressed: boolean; // latching mushroom, NC
  guardClosed: boolean; // interlock switch, NO, closed when guard shut
  endOfTravel: boolean; // position sensor, NO, ON at the end position
}

export interface PlcInputs {
  I0_0: boolean; // Start
  I0_1: boolean; // Stop (NC → TRUE when released)
  I0_2: boolean; // E-stop (NC → TRUE when released)
  I0_3: boolean; // Guard closed
  I0_4: boolean; // End of travel
}

export interface PlcOutputs {
  Q0_0: boolean; // Motor contactor
  Q0_1: boolean; // Running lamp
  Q0_2: boolean; // Fault lamp
}

export type ContactKind = "XIC" | "XIO"; // examine if closed (–| |–) / examine if open (–|/|–)

export interface ContactState {
  address: keyof PlcInputs | keyof PlcOutputs;
  kind: ContactKind;
  /** True when this contact passes power. */
  passes: boolean;
}

export interface ScanResult {
  inputs: PlcInputs;
  outputs: PlcOutputs;
  /** Per-rung contact states, for the ladder display. */
  rungs: {
    motor: { start: ContactState; seal: ContactState; series: ContactState[]; energized: boolean };
    runLamp: { contact: ContactState; energized: boolean };
    faultLamp: { estop: ContactState; guard: ContactState; energized: boolean };
  };
}

export function readInputs(field: FieldDevices): PlcInputs {
  return {
    I0_0: field.startPressed,
    I0_1: !field.stopPressed,
    I0_2: !field.estopPressed,
    I0_3: field.guardClosed,
    I0_4: field.endOfTravel,
  };
}

function contact(address: ContactState["address"], kind: ContactKind, bit: boolean): ContactState {
  return { address, kind, passes: kind === "XIC" ? bit : !bit };
}

/**
 * One PLC scan: read inputs, solve rungs top to bottom using the outputs of
 * the previous scan for the seal-in contact, write outputs.
 *
 *   Rung 1: ( I0.0 OR Q0.0 ) AND I0.1 AND I0.2 AND I0.3 AND NOT I0.4  →  Q0.0
 *   Rung 2: Q0.0                                                       →  Q0.1
 *   Rung 3: NOT I0.2 OR NOT I0.3                                       →  Q0.2
 */
export function scan(field: FieldDevices, previous: PlcOutputs): ScanResult {
  const inputs = readInputs(field);
  const start = contact("I0_0", "XIC", inputs.I0_0);
  const seal = contact("Q0_0", "XIC", previous.Q0_0);
  const series = [
    contact("I0_1", "XIC", inputs.I0_1),
    contact("I0_2", "XIC", inputs.I0_2),
    contact("I0_3", "XIC", inputs.I0_3),
    contact("I0_4", "XIO", inputs.I0_4),
  ];
  const motor = (start.passes || seal.passes) && series.every((c) => c.passes);

  const runContact = contact("Q0_0", "XIC", motor);
  const estopFault = contact("I0_2", "XIO", inputs.I0_2);
  const guardFault = contact("I0_3", "XIO", inputs.I0_3);
  const fault = estopFault.passes || guardFault.passes;

  return {
    inputs,
    outputs: { Q0_0: motor, Q0_1: runContact.passes, Q0_2: fault },
    rungs: {
      motor: { start, seal, series, energized: motor },
      runLamp: { contact: runContact, energized: runContact.passes },
      faultLamp: { estop: estopFault, guard: guardFault, energized: fault },
    },
  };
}

export const ALL_OFF: PlcOutputs = { Q0_0: false, Q0_1: false, Q0_2: false };

/** Carriage travel: percent of stroke per second while the motor runs. */
export const TRAVEL_RATE = 12;

export function advanceCarriage(position: number, motorOn: boolean, dtSeconds: number): number {
  if (!motorOn) return position;
  return Math.min(100, position + TRAVEL_RATE * dtSeconds);
}
