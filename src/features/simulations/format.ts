const PREFIXES: [number, string][] = [
  [1e9, "G"],
  [1e6, "M"],
  [1e3, "k"],
  [1, ""],
  [1e-3, "m"],
  [1e-6, "µ"],
  [1e-9, "n"],
];

/**
 * Format a value with an SI prefix and unit: 0.0123 A → "12.3 mA",
 * 4700 Ω → "4.70 kΩ". `digits` is the number of significant figures.
 */
export function formatEng(value: number, unit: string, digits = 3): string {
  if (!Number.isFinite(value)) return `— ${unit}`;
  if (value === 0) return `0 ${unit}`;
  const abs = Math.abs(value);
  const [factor, prefix] = PREFIXES.find(([f]) => abs >= f * 0.9995) ?? PREFIXES[PREFIXES.length - 1]!;
  const scaled = value / factor;
  return `${Number(scaled.toPrecision(digits))} ${prefix}${unit}`;
}

/** Scientific notation for pressures and other wide-range values: 2.4e-3 → "2.40 × 10⁻³". */
export function formatSci(value: number, digits = 3): string {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return "0";
  const exponent = Math.floor(Math.log10(Math.abs(value)));
  if (exponent >= -2 && exponent <= 4) return String(Number(value.toPrecision(digits)));
  const mantissa = value / 10 ** exponent;
  const sup = String(exponent)
    .replace("-", "⁻")
    .replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]!);
  return `${mantissa.toFixed(digits - 1)} × 10${sup}`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Small deterministic PRNG (mulberry32) so simulations are reproducible in tests. */
export function createRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
