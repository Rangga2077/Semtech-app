# Simulation lab

Five client-side simulators at `/simulations`. Each is an **educational approximation** chosen to show
a principle clearly; none reproduces real industrial equipment or any manufacturer's system, and none
is a procedure for working on real machines. The pages say so.

## Structure

| Part | Location |
| --- | --- |
| Catalogue (titles, summaries, related lessons) | `src/data/simulations/catalog.ts` |
| Models: pure, framework-free, unit-tested | `src/features/simulations/<name>/model.ts` |
| Shared helpers (`formatEng`, `formatSci`, seeded PRNG) | `src/features/simulations/format.ts` |
| Interfaces (client components) | `src/components/simulations/*-simulator.tsx` |
| Shared controls (slider, segmented, toggle, readout) | `src/components/simulations/controls.tsx` |
| Tests | `tests/unit/simulations.test.ts` |

Rule: all physics and logic live in the model; components only hold state, call the model and render.

## A · Electrical circuit (`circuit/model.ts`)

- 0–24 V DC source, 1–3 resistors (1 Ω – 100 kΩ, log slider), series or parallel; ideal components.
- Series `R = ΣRᵢ`, same current everywhere; parallel `1/R = Σ1/Rᵢ`, full voltage on each branch;
  `V = I × R`, `P = V × I` per resistor.
- Warnings: total current > 1 A; any resistor > 0.25 W (typical small resistor rating).
- Inputs are validated (voltage range, resistor range and count); tests check Kirchhoff's voltage and
  current laws.

## B · Vacuum system (`vacuum/model.ts`)

Lumped model `V·dp/dt = Q − S_eff·(p − p_ult)` with V = 50 L, S = 10 L/s, p_ult = 0.5 Pa,
outgassing 10⁻⁵ Pa·m³/s. Steps use the exact exponential solution, so results do not depend on the
time step (tested). Isolated chambers rise at `Q/V` (the rate-of-rise leak test) up to atmosphere.

- Controls: pump on/off, isolation valve, leak (0 or 10⁻⁶–10⁻¹ Pa·m³/s), pump efficiency, speed 1×/5×/20×.
- Status: at atmosphere · pumping down · at base pressure · isolated and rising.
- Faults: leak suspected (leak's pressure contribution exceeds the pump's ultimate pressure), pump
  degraded (efficiency < 60 %), valve closed while pumping.
- Pressure chart uses a logarithmic axis.

Not modelled: conductance of lines, pressure-dependent pumping speed, gas species, high-vacuum pumps.

## C · PLC motor control (`plc/model.ts`)

A scan cycle (read inputs → solve rungs → write outputs) every 100 ms:

```
Rung 1: ( I0.0 Start OR Q0.0 seal-in ) AND I0.1 Stop AND I0.2 E-stop AND I0.3 Guard AND NOT I0.4 End  →  Q0.0 Motor
Rung 2: Q0.0                                                                                       →  Q0.1 Running lamp
Rung 3: NOT I0.2 OR NOT I0.3                                                                       →  Q0.2 Fault lamp
```

Stop and E-stop are wired normally closed (input = 1 when released), so a broken wire stops the motor.
Start and Stop are momentary (pointer, Space or Enter); E-stop and guard latch. The ladder diagram
highlights contacts and coils that pass power. The page states that real machines use certified safety
components for E-stops and guards.

## D · Sensor monitoring (`sensors/model.ts`)

Temperature (60 °C), chamber pressure (4 Pa) and pump vibration (1.2 mm/s) with noise from a seeded
PRNG (reproducible in tests). Adjustable warning/alarm thresholds (kept ordered). Injectable faults:

- heater runaway: temperature drifts up
- bearing wear: vibration grows and gets noisier
- gauge stuck: pressure freezes; detected as a flat-lined signal ("sensor suspect"), because a real
  sensor always shows some noise

Charts are stacked small multiples (one per parameter, never a dual axis) with threshold lines; an
event log records level changes. Values and limits are illustrative, not limits of a real tool.

## E · Semiconductor process (`process/model.ts`)

Deposit → pattern → etch as a 1-D thickness budget: film = rate × time; time to clear = film / etch
rate; over-etch % = (etch time − clear time) / clear time; substrate loss = over-etch time × rate /
film-to-substrate selectivity; resist loss = etch time × rate / film-to-resist selectivity; once the
resist is gone the protected film etches too.

- Outcomes: no film · under-etched · cleared · excess over-etch (> 50 %) · resist failure.
- Before/after cross-sections for any stage, a wafer top view, and a "20 % over-etch" helper.

Not modelled: non-uniformity across the wafer, loading, sloped sidewalls, time-varying rates.

## Not yet built

- Simulator F, the troubleshooting lab (scenario-based fault diagnosis), from the spec's simulation list.
- Saving results to `simulation_attempts` (the table and RLS exist).
