import type { DiagramProps } from "./index";
import { DiagramSvg, ink } from "./svg";

const L = (locale: DiagramProps["locale"], en: string, id: string) => (locale === "id" ? id : en);

/** Deterministic pseudo-random dots so the diagram renders the same on server and client. */
function dots(count: number, x0: number, y0: number, w: number, h: number, seed: number): [number, number][] {
  const out: [number, number][] = [];
  let s = seed;
  for (let i = 0; i < count; i++) {
    s = (s * 9301 + 49297) % 233280;
    const x = x0 + 8 + (s / 233280) * (w - 16);
    s = (s * 9301 + 49297) % 233280;
    const y = y0 + 8 + (s / 233280) * (h - 16);
    out.push([x, y]);
  }
  return out;
}

export function GasDensity({ locale, title }: DiagramProps) {
  const boxes = [
    { x: 30, label: L(locale, "Atmosphere ~101 kPa", "Atmosfer ~101 kPa"), n: 90 },
    { x: 200, label: L(locale, "Rough vacuum", "Vakum rendah"), n: 22 },
    { x: 370, label: L(locale, "High vacuum", "Vakum tinggi"), n: 4 },
  ];
  return (
    <DiagramSvg viewBox="0 0 520 210" title={title}>
      {boxes.map((box, index) => (
        <g key={box.x}>
          <rect x={box.x} y="20" width="120" height="140" rx="6" fill="var(--surface)" stroke={ink.fg} strokeWidth="2" />
          {dots(box.n, box.x, 20, 120, 140, 17 + index * 31).map(([x, y]) => (
            <circle key={`${x.toFixed(1)}-${y.toFixed(1)}`} cx={x} cy={y} r="3" fill={ink.accent} />
          ))}
          <text x={box.x + 60} y="184" textAnchor="middle" fontSize="12" fill={ink.fg}>{box.label}</text>
        </g>
      ))}
      <text x="260" y="204" textAnchor="middle" fontSize="11" fill={ink.subtle}>
        {L(locale, "(schematic: real numbers of molecules are astronomically larger)", "(skematik: jumlah molekul sebenarnya jauh lebih besar)")}
      </text>
    </DiagramSvg>
  );
}

/** ISO 3529-1 ranges on a log scale from 10⁵ Pa down to 10⁻⁸ Pa, with gauge coverage bars. */
export function VacuumRanges({ locale, title }: DiagramProps) {
  // x position for log10(p): 5 → 40, −8 → 500
  const x = (exp: number) => 40 + ((5 - exp) / 13) * 460;
  const ranges = [
    { from: 5, to: 2, label: L(locale, "Low", "Rendah"), color: ink.success },
    { from: 2, to: -1, label: L(locale, "Medium", "Menengah"), color: ink.accent },
    { from: -1, to: -6, label: L(locale, "High", "Tinggi"), color: ink.warning },
    { from: -6, to: -8, label: "UHV", color: ink.danger },
  ];
  const gauges = [
    { from: 5, to: -1, label: "Pirani", y: 130 },
    { from: 4, to: -2.5, label: L(locale, "Capacitance (several heads)", "Kapasitansi (beberapa unit)"), y: 152 },
    { from: -1, to: -8, label: L(locale, "Ionization", "Ionisasi"), y: 174 },
  ];
  return (
    <DiagramSvg viewBox="0 0 540 200" title={title}>
      {ranges.map((r) => (
        <g key={r.label}>
          <rect x={x(r.from)} y="30" width={x(r.to) - x(r.from)} height="34" fill={r.color} opacity="0.22" />
          <rect x={x(r.from)} y="30" width={x(r.to) - x(r.from)} height="4" fill={r.color} />
          <text x={(x(r.from) + x(r.to)) / 2} y="54" textAnchor="middle" fontSize="12" fontWeight="600" fill={ink.fg}>{r.label}</text>
        </g>
      ))}
      <line x1={x(5)} y1="70" x2={x(-8)} y2="70" stroke={ink.line} strokeWidth="2" />
      {[5, 2, -1, -3, -6, -8].map((e) => (
        <g key={e}>
          <line x1={x(e)} y1="66" x2={x(e)} y2="74" stroke={ink.line} strokeWidth="2" />
          <text x={x(e)} y="90" textAnchor="middle" fontSize="11" fill={ink.muted} fontFamily="var(--font-mono)">{`10${e < 0 ? "⁻" : ""}${String(Math.abs(e)).split("").map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]).join("")}`}</text>
        </g>
      ))}
      <text x={x(-8)} y="106" textAnchor="end" fontSize="11" fill={ink.subtle}>Pa</text>
      <text x="40" y="20" fontSize="11" fill={ink.subtle}>{L(locale, "← higher pressure", "← tekanan lebih tinggi")}</text>
      <text x="500" y="20" textAnchor="end" fontSize="11" fill={ink.subtle}>{L(locale, "lower pressure →", "tekanan lebih rendah →")}</text>
      {gauges.map((g) => (
        <g key={g.label}>
          <rect x={x(g.from)} y={g.y - 9} width={x(g.to) - x(g.from)} height="12" rx="6" fill={ink.surface} stroke={ink.line} />
          <text x={x(g.from) + 6} y={g.y + 1} fontSize="10.5" fill={ink.fg}>{g.label}</text>
        </g>
      ))}
    </DiagramSvg>
  );
}

/** Rotary vane pump: eccentric rotor, two vanes, inlet and exhaust. */
export function RotaryVanePump({ locale, title }: DiagramProps) {
  return (
    <DiagramSvg viewBox="0 0 520 240" title={title}>
      <circle cx="260" cy="125" r="90" fill="var(--surface)" stroke={ink.fg} strokeWidth="3" />
      <circle cx="260" cy="150" r="60" fill={ink.surface} stroke={ink.line} strokeWidth="2.5" />
      <circle cx="260" cy="150" r="6" fill={ink.fg} />
      {/* vanes */}
      <line x1="260" y1="150" x2="190" y2="96" stroke={ink.accent} strokeWidth="7" strokeLinecap="round" />
      <line x1="260" y1="150" x2="330" y2="96" stroke={ink.accent} strokeWidth="7" strokeLinecap="round" />
      {/* trapped gas pocket */}
      <path d="M 196 100 Q 260 30 324 100 Q 260 88 196 100 Z" fill={ink.accentSoft} />
      {/* inlet & exhaust */}
      <rect x="120" y="60" width="60" height="22" fill="var(--surface)" stroke={ink.fg} strokeWidth="2" />
      <text x="150" y="50" textAnchor="middle" fontSize="12" fill={ink.fg}>{L(locale, "Inlet", "Inlet")}</text>
      <rect x="340" y="60" width="60" height="22" fill="var(--surface)" stroke={ink.fg} strokeWidth="2" />
      <text x="370" y="50" textAnchor="middle" fontSize="12" fill={ink.fg}>{L(locale, "Exhaust", "Exhaust")}</text>
      <path d="M 300 205 A 70 70 0 0 1 210 205" fill="none" stroke={ink.success} strokeWidth="2.5" />
      <polygon points="214,197 204,208 218,212" fill={ink.success} />
      <text x="255" y="232" textAnchor="middle" fontSize="12" fill={ink.success}>{L(locale, "Rotation", "Putaran")}</text>
      <text x="260" y="76" textAnchor="middle" fontSize="11" fill={ink.accent}>{L(locale, "trapped gas", "gas terjebak")}</text>
      <text x="420" y="150" fontSize="11" fill={ink.muted}>{L(locale, "Oil seals the gaps", "Oli menyegel celah")}</text>
      <text x="40" y="150" fontSize="11" fill={ink.muted}>{L(locale, "Off-centre rotor", "Rotor eksentrik")}</text>
    </DiagramSvg>
  );
}
