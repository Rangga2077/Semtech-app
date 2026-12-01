/**
 * Simulated equipment sensors with noise and injectable faults. Values and
 * thresholds are illustrative for teaching, not limits of any real tool.
 */
export const PARAMETERS = ["temperature", "pressure", "vibration"] as const;
export type Parameter = (typeof PARAMETERS)[number];

export interface ParameterSpec {
  unit: string;
  nominal: number;
  noise: number; // standard-ish amplitude of random variation
  min: number; // display / slider range
  max: number;
  step: number;
}

export const SPECS: Record<Parameter, ParameterSpec> = {
  temperature: { unit: "°C", nominal: 60, noise: 0.3, min: 40, max: 110, step: 0.5 },
  pressure: { unit: "Pa", nominal: 4, noise: 0.05, min: 3, max: 6, step: 0.05 },
  vibration: { unit: "mm/s", nominal: 1.2, noise: 0.08, min: 0, max: 8, step: 0.1 },
};

export interface Thresholds {
  warning: number;
  alarm: number;
}

export const DEFAULT_THRESHOLDS: Record<Parameter, Thresholds> = {
  temperature: { warning: 68, alarm: 75 },
  pressure: { warning: 4.4, alarm: 4.8 },
  vibration: { warning: 2.8, alarm: 4.5 },
};

export type Fault = "heater-runaway" | "bearing-wear" | "gauge-stuck";
export type Level = "normal" | "warning" | "alarm";

export interface SensorState {
  values: Record<Parameter, number>;
  /** Accumulated fault effect per parameter (drift added to nominal). */
  drift: Record<Parameter, number>;
}

export function initialState(): SensorState {
  return {
    values: { temperature: SPECS.temperature.nominal, pressure: SPECS.pressure.nominal, vibration: SPECS.vibration.nominal },
    drift: { temperature: 0, pressure: 0, vibration: 0 },
  };
}

/** Advance one sample. `random` returns values in [0, 1). */
export function nextSample(state: SensorState, faults: ReadonlySet<Fault>, dt: number, random: () => number): SensorState {
  const drift = { ...state.drift };
  // Heater runaway: temperature climbs steadily. Bearing wear: vibration grows.
  drift.temperature = faults.has("heater-runaway") ? drift.temperature + 0.6 * dt : Math.max(0, drift.temperature - 1.5 * dt);
  drift.vibration = faults.has("bearing-wear") ? drift.vibration + 0.08 * dt : Math.max(0, drift.vibration - 0.3 * dt);

  const noisy = (p: Parameter, extraNoise = 1) => SPECS[p].nominal + drift[p] + (random() * 2 - 1) * SPECS[p].noise * extraNoise;

  return {
    drift,
    values: {
      temperature: noisy("temperature"),
      // A stuck gauge keeps reporting its last value: the real pressure is unknown.
      pressure: faults.has("gauge-stuck") ? state.values.pressure : noisy("pressure"),
      // Worn bearings are also noisier.
      vibration: Math.max(0, noisy("vibration", faults.has("bearing-wear") ? 1 + drift.vibration : 1)),
    },
  };
}

export function evaluate(value: number, thresholds: Thresholds): Level {
  if (value >= thresholds.alarm) return "alarm";
  if (value >= thresholds.warning) return "warning";
  return "normal";
}

/** Thresholds must be ordered warning < alarm to make sense. */
export function validThresholds(t: Thresholds): boolean {
  return Number.isFinite(t.warning) && Number.isFinite(t.alarm) && t.warning < t.alarm;
}

/**
 * A real sensor always shows some noise. A signal that does not change at
 * all over many samples suggests a stuck or disconnected sensor.
 */
export function isFlatlined(values: readonly number[], window = 12, epsilon = 1e-9): boolean {
  if (values.length < window) return false;
  const recent = values.slice(-window);
  return Math.max(...recent) - Math.min(...recent) < epsilon;
}
