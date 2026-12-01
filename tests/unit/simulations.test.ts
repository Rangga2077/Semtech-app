import { describe, expect, it } from "vitest";
import { equivalentResistance, solveCircuit, validateCircuit } from "@/features/simulations/circuit/model";
import { createRandom, formatEng, formatSci } from "@/features/simulations/format";
import { ALL_OFF, advanceCarriage, scan, type FieldDevices, type PlcOutputs } from "@/features/simulations/plc/model";
import { DEFAULT_PROCESS, recommendedEtchTime, simulateProcess } from "@/features/simulations/process/model";
import { DEFAULT_THRESHOLDS, evaluate, initialState, isFlatlined, nextSample, validThresholds, type Fault } from "@/features/simulations/sensors/model";
import {
  ATMOSPHERE_PA,
  DEFAULT_PARAMS,
  classify,
  equilibriumPressure,
  healthyBasePressure,
  pumpDownTime,
  rateOfRise,
  stepPressure,
  type VacuumControls,
} from "@/features/simulations/vacuum/model";
import { getLessonContext } from "@/features/curriculum/catalog";
import { simulations } from "@/data/simulations/catalog";

describe("formatting", () => {
  it("uses SI prefixes", () => {
    expect(formatEng(0.0123, "A")).toBe("12.3 mA");
    expect(formatEng(4700, "Ω")).toBe("4.7 kΩ");
    expect(formatEng(0, "V")).toBe("0 V");
    expect(formatEng(2.5e-6, "A")).toBe("2.5 µA");
  });
  it("writes scientific notation for wide ranges", () => {
    expect(formatSci(101325)).toBe("1.01 × 10⁵");
    expect(formatSci(0.00024)).toBe("2.40 × 10⁻⁴");
    expect(formatSci(4.5)).toBe("4.5");
  });
  it("PRNG is deterministic", () => {
    const a = createRandom(1);
    const b = createRandom(1);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe("electrical circuit", () => {
  it("combines resistors", () => {
    expect(equivalentResistance("series", [100, 200, 300])).toBe(600);
    expect(equivalentResistance("parallel", [100, 100])).toBeCloseTo(50);
    expect(equivalentResistance("parallel", [100, 200, 300])).toBeCloseTo(54.545, 2);
  });

  it("solves a series circuit with Ohm's law", () => {
    const r = solveCircuit({ voltage: 12, topology: "series", resistances: [220, 470] });
    expect(r.totalCurrent).toBeCloseTo(12 / 690, 6);
    const drops = r.resistors.reduce((s, x) => s + x.voltage, 0);
    expect(drops).toBeCloseTo(12, 9); // Kirchhoff's voltage law
    expect(r.totalPower).toBeCloseTo(r.resistors.reduce((s, x) => s + x.power, 0), 9);
  });

  it("solves a parallel circuit: full voltage on each branch, currents add", () => {
    const r = solveCircuit({ voltage: 10, topology: "parallel", resistances: [100, 200] });
    expect(r.resistors.map((x) => x.voltage)).toEqual([10, 10]);
    expect(r.totalCurrent).toBeCloseTo(0.1 + 0.05, 9); // Kirchhoff's current law
  });

  it("warns about excessive current and resistor power", () => {
    const r = solveCircuit({ voltage: 24, topology: "parallel", resistances: [10, 10] });
    expect(r.warnings).toEqual(["high-current", "resistor-over-rating"]);
    expect(solveCircuit({ voltage: 5, topology: "series", resistances: [1000] }).warnings).toEqual([]);
  });

  it("rejects unsafe or invalid inputs", () => {
    expect(validateCircuit({ voltage: 230, topology: "series", resistances: [100] })).toBe("voltage-out-of-range");
    expect(validateCircuit({ voltage: 5, topology: "series", resistances: [0] })).toBe("resistance-out-of-range");
    expect(validateCircuit({ voltage: 5, topology: "series", resistances: [] })).toBe("resistor-count");
    expect(() => solveCircuit({ voltage: -1, topology: "series", resistances: [100] })).toThrow();
  });
});

describe("vacuum system", () => {
  const pumping: VacuumControls = { pumpOn: true, valveOpen: true, leak: 0, efficiency: 1 };

  it("pumps down toward the healthy base pressure", () => {
    let p = ATMOSPHERE_PA;
    for (let i = 0; i < 600; i++) p = stepPressure(p, 1, DEFAULT_PARAMS, pumping);
    expect(p).toBeCloseTo(healthyBasePressure(DEFAULT_PARAMS), 3);
    expect(classify(p, DEFAULT_PARAMS, pumping).status).toBe("at-base");
  });

  it("matches the analytic pump-down time", () => {
    const t = pumpDownTime(ATMOSPHERE_PA, 10, DEFAULT_PARAMS, pumping);
    let p = ATMOSPHERE_PA;
    p = stepPressure(p, t, DEFAULT_PARAMS, pumping);
    expect(p).toBeCloseTo(10, 6);
    // Step size must not matter: the update is exact.
    let q = ATMOSPHERE_PA;
    for (let i = 0; i < 100; i++) q = stepPressure(q, t / 100, DEFAULT_PARAMS, pumping);
    expect(q).toBeCloseTo(10, 6);
  });

  it("a leak raises base pressure and is flagged", () => {
    const leaking = { ...pumping, leak: 1e-2 };
    expect(equilibriumPressure(DEFAULT_PARAMS, leaking)).toBeCloseTo(0.5 + (1e-2 + 1e-5) / 0.01, 6);
    expect(classify(1.5, DEFAULT_PARAMS, leaking).faults).toContain("leak-suspected");
    expect(classify(0.5, DEFAULT_PARAMS, pumping).faults).toEqual([]);
    // A small leak that barely moves base pressure is not flagged.
    expect(classify(0.6, DEFAULT_PARAMS, { ...pumping, leak: 1e-3 }).faults).toEqual([]);
  });

  it("isolated chambers rise at Q/V and never exceed atmosphere", () => {
    const isolated = { ...pumping, valveOpen: false, leak: 1e-3 };
    expect(rateOfRise(DEFAULT_PARAMS, isolated)).toBeCloseTo((1e-3 + 1e-5) / 0.05, 9);
    expect(stepPressure(10, 2, DEFAULT_PARAMS, isolated)).toBeCloseTo(10 + 2 * ((1e-3 + 1e-5) / 0.05), 9);
    expect(stepPressure(ATMOSPHERE_PA - 1, 1e6, DEFAULT_PARAMS, isolated)).toBe(ATMOSPHERE_PA);
    expect(classify(10, DEFAULT_PARAMS, isolated)).toMatchObject({ status: "isolated-rising", faults: ["valve-closed-while-pumping"] });
  });

  it("lower efficiency slows pumping and is reported", () => {
    const worn = { ...pumping, efficiency: 0.4 };
    expect(pumpDownTime(ATMOSPHERE_PA, 10, DEFAULT_PARAMS, worn)).toBeGreaterThan(pumpDownTime(ATMOSPHERE_PA, 10, DEFAULT_PARAMS, pumping));
    expect(classify(100, DEFAULT_PARAMS, worn).faults).toContain("pump-degraded");
    expect(pumpDownTime(ATMOSPHERE_PA, 0.1, DEFAULT_PARAMS, pumping)).toBe(Infinity); // below base pressure
  });
});

describe("PLC motor control", () => {
  const idle: FieldDevices = { startPressed: false, stopPressed: false, estopPressed: false, guardClosed: true, endOfTravel: false };
  const run = (steps: Partial<FieldDevices>[], start: PlcOutputs = ALL_OFF) =>
    steps.reduce((out, step) => scan({ ...idle, ...step }, out).outputs, start);

  it("Start latches the motor through the seal-in contact", () => {
    expect(run([{ startPressed: true }]).Q0_0).toBe(true);
    expect(run([{ startPressed: true }, {}]).Q0_0).toBe(true); // released, still running
  });

  it("Stop, E-stop, an open guard and end of travel each break the rung", () => {
    const running = run([{ startPressed: true }, {}]);
    expect(run([{ stopPressed: true }], running).Q0_0).toBe(false);
    expect(run([{ estopPressed: true }], running).Q0_0).toBe(false);
    expect(run([{ guardClosed: false }], running).Q0_0).toBe(false);
    expect(run([{ endOfTravel: true }], running).Q0_0).toBe(false);
  });

  it("does not restart by itself after a stop is released", () => {
    const running = run([{ startPressed: true }, {}]);
    expect(run([{ estopPressed: true }, {}], running).Q0_0).toBe(false);
  });

  it("Start cannot override Stop or the interlocks", () => {
    expect(run([{ startPressed: true, stopPressed: true }]).Q0_0).toBe(false);
    expect(run([{ startPressed: true, guardClosed: false }]).Q0_0).toBe(false);
  });

  it("NC wiring: inputs are 1 when stop buttons are released", () => {
    const r = scan(idle, ALL_OFF);
    expect(r.inputs.I0_1).toBe(true);
    expect(r.inputs.I0_2).toBe(true);
    expect(scan({ ...idle, estopPressed: true }, ALL_OFF).outputs.Q0_2).toBe(true); // fault lamp
  });

  it("carriage moves only while the motor runs and stops at 100 %", () => {
    expect(advanceCarriage(10, false, 1)).toBe(10);
    expect(advanceCarriage(10, true, 1)).toBe(22);
    expect(advanceCarriage(95, true, 1)).toBe(100);
  });
});

describe("sensor monitoring", () => {
  it("classifies levels against thresholds", () => {
    expect(evaluate(60, DEFAULT_THRESHOLDS.temperature)).toBe("normal");
    expect(evaluate(70, DEFAULT_THRESHOLDS.temperature)).toBe("warning");
    expect(evaluate(75, DEFAULT_THRESHOLDS.temperature)).toBe("alarm");
    expect(validThresholds({ warning: 5, alarm: 4 })).toBe(false);
  });

  it("stays near nominal without faults", () => {
    const random = createRandom(42);
    let s = initialState();
    for (let i = 0; i < 200; i++) s = nextSample(s, new Set(), 0.5, random);
    expect(evaluate(s.values.temperature, DEFAULT_THRESHOLDS.temperature)).toBe("normal");
    expect(evaluate(s.values.vibration, DEFAULT_THRESHOLDS.vibration)).toBe("normal");
  });

  it("heater runaway and bearing wear eventually reach alarm", () => {
    const random = createRandom(3);
    const faults = new Set<Fault>(["heater-runaway", "bearing-wear"]);
    let s = initialState();
    for (let i = 0; i < 200; i++) s = nextSample(s, faults, 0.5, random);
    expect(evaluate(s.values.temperature, DEFAULT_THRESHOLDS.temperature)).toBe("alarm");
    expect(evaluate(s.values.vibration, DEFAULT_THRESHOLDS.vibration)).toBe("alarm");
  });

  it("a stuck gauge flatlines and is detected", () => {
    const random = createRandom(9);
    let s = initialState();
    const values: number[] = [];
    for (let i = 0; i < 20; i++) {
      s = nextSample(s, new Set<Fault>(["gauge-stuck"]), 0.5, random);
      values.push(s.values.pressure);
    }
    expect(isFlatlined(values)).toBe(true);
    expect(isFlatlined([4, 4.01, 3.99, 4.02, 4, 4.01, 3.98, 4, 4.03, 4, 3.99, 4.01])).toBe(false);
  });
});

describe("semiconductor process", () => {
  it("computes film thickness, clear time and over-etch", () => {
    const r = simulateProcess(DEFAULT_PROCESS); // 500 nm film, 100 nm/min, 6 min
    expect(r.filmThickness).toBe(500);
    expect(r.timeToClear).toBe(5);
    expect(r.overEtchPercent).toBeCloseTo(20);
    expect(r.substrateLoss).toBeCloseTo(10); // 1 min × 100 nm/min ÷ 10
    expect(r.resistRemaining).toBeCloseTo(600); // 800 − 6 × 100 / 3
    expect(r.outcome).toBe("cleared");
  });

  it("detects under-etch, excess over-etch and resist failure", () => {
    expect(simulateProcess({ ...DEFAULT_PROCESS, etchTime: 4 })).toMatchObject({ outcome: "under-etch", remainingInOpening: 100 });
    expect(simulateProcess({ ...DEFAULT_PROCESS, etchTime: 9 }).outcome).toBe("excess-over-etch");
    const fail = simulateProcess({ ...DEFAULT_PROCESS, resistThickness: 200, etchTime: 6 });
    expect(fail.outcome).toBe("resist-failure");
    // 200 nm of resist at 3:1 selectivity lasts 200 × 3 / 100 = 6 min; a 7 min etch then removes 100 nm of protected film.
    const longer = simulateProcess({ ...DEFAULT_PROCESS, resistThickness: 200, etchTime: 7 });
    expect(longer.protectedFilmLoss).toBeCloseTo(100);
    expect(fail.protectedFilmLoss).toBeCloseTo(0);
    expect(simulateProcess({ ...DEFAULT_PROCESS, depositionTime: 0 }).outcome).toBe("no-film");
  });

  it("the recommended etch time gives the requested over-etch", () => {
    const etchTime = recommendedEtchTime(DEFAULT_PROCESS, 20);
    expect(simulateProcess({ ...DEFAULT_PROCESS, etchTime }).overEtchPercent).toBeCloseTo(20);
  });
});

describe("simulation catalogue", () => {
  it("links only to existing lessons", () => {
    expect(simulations).toHaveLength(5);
    for (const sim of simulations) for (const slug of sim.relatedLessons) expect(getLessonContext(slug)).not.toBeNull();
  });
});
