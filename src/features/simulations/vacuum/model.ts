/**
 * Lumped single-chamber vacuum model (educational approximation):
 *
 *   V · dp/dt = Q − S_eff · (p − p_ult)
 *
 * V chamber volume, Q total gas load (leak + outgassing), S_eff effective
 * pumping speed (zero when the pump is off or the valve is closed), p_ult the
 * pump's ultimate pressure. With constant inputs this has the exact solution
 *
 *   p(t + Δt) = p_eq + (p − p_eq) · e^(−S_eff Δt / V),   p_eq = p_ult + Q / S_eff
 *
 * which is used for every step, so the model is stable at any time step.
 * Real systems add conductance limits, pressure-dependent pumping speed,
 * gas-specific behaviour and wall desorption that varies with time.
 */
export const ATMOSPHERE_PA = 101_325;

export interface VacuumParams {
  volume: number; // m³
  pumpSpeed: number; // m³/s at full efficiency
  ultimatePressure: number; // Pa
  outgassing: number; // Pa·m³/s
}

export const DEFAULT_PARAMS: VacuumParams = {
  volume: 0.05, // 50 L chamber
  pumpSpeed: 0.01, // 10 L/s (36 m³/h) roughing pump
  ultimatePressure: 0.5,
  outgassing: 1e-5,
};

export interface VacuumControls {
  pumpOn: boolean;
  valveOpen: boolean;
  leak: number; // Pa·m³/s
  efficiency: number; // 0.1–1
}

export function gasLoad(params: VacuumParams, controls: VacuumControls): number {
  return Math.max(0, controls.leak) + params.outgassing;
}

export function effectiveSpeed(params: VacuumParams, controls: VacuumControls): number {
  if (!controls.pumpOn || !controls.valveOpen) return 0;
  return params.pumpSpeed * Math.min(1, Math.max(0, controls.efficiency));
}

/** Pressure the chamber settles at with these settings (atmosphere if not pumped). */
export function equilibriumPressure(params: VacuumParams, controls: VacuumControls): number {
  const speed = effectiveSpeed(params, controls);
  if (speed === 0) return ATMOSPHERE_PA;
  return Math.min(ATMOSPHERE_PA, params.ultimatePressure + gasLoad(params, controls) / speed);
}

/** Base pressure a healthy, leak-free system would reach at full efficiency. */
export function healthyBasePressure(params: VacuumParams): number {
  return params.ultimatePressure + params.outgassing / params.pumpSpeed;
}

export function stepPressure(pressure: number, dt: number, params: VacuumParams, controls: VacuumControls): number {
  const speed = effectiveSpeed(params, controls);
  const load = gasLoad(params, controls);
  if (speed === 0) {
    // Isolated: gas load accumulates linearly (rate of rise = Q / V) until atmosphere.
    return Math.min(ATMOSPHERE_PA, pressure + (load * dt) / params.volume);
  }
  const eq = equilibriumPressure(params, controls);
  return eq + (pressure - eq) * Math.exp((-speed * dt) / params.volume);
}

/** Pressure rise per second when the chamber is isolated (the rate-of-rise leak test). */
export function rateOfRise(params: VacuumParams, controls: VacuumControls): number {
  return gasLoad(params, controls) / params.volume;
}

/** Ideal time to pump from p0 to p1 with these settings (∞ if p1 is unreachable). */
export function pumpDownTime(p0: number, p1: number, params: VacuumParams, controls: VacuumControls): number {
  const speed = effectiveSpeed(params, controls);
  const eq = equilibriumPressure(params, controls);
  if (p0 <= p1) return 0;
  if (speed === 0 || p1 <= eq) return Infinity;
  return (params.volume / speed) * Math.log((p0 - eq) / (p1 - eq));
}

export type VacuumStatus = "vented" | "pumping-down" | "at-base" | "isolated-rising";
export type VacuumFault = "leak-suspected" | "pump-degraded" | "valve-closed-while-pumping";

export function classify(pressure: number, params: VacuumParams, controls: VacuumControls): { status: VacuumStatus; faults: VacuumFault[] } {
  const speed = effectiveSpeed(params, controls);
  const eq = equilibriumPressure(params, controls);
  let status: VacuumStatus;
  if (speed === 0) status = pressure >= ATMOSPHERE_PA * 0.9 ? "vented" : "isolated-rising";
  else status = pressure > eq * 1.5 ? "pumping-down" : "at-base";

  const faults: VacuumFault[] = [];
  // The leak adds more pressure than the pump's own ultimate pressure, i.e. base pressure
  // roughly doubles compared with a leak-tight system at the same pumping speed.
  if (speed > 0 && controls.leak / speed > params.ultimatePressure) faults.push("leak-suspected");
  if (controls.pumpOn && controls.efficiency < 0.6) faults.push("pump-degraded");
  if (controls.pumpOn && !controls.valveOpen) faults.push("valve-closed-while-pumping");
  return { status, faults };
}

export const PA_PER_TORR = ATMOSPHERE_PA / 760;
