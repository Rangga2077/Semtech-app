import type { DiagramProps } from "./index";
import { DiagramSvg, ink } from "./svg";

const L = (locale: DiagramProps["locale"], en: string, id: string) => (locale === "id" ? id : en);

/** Wrench on a bolt: force F at distance r gives torque τ = F × r. */
export function TorqueLever({ locale, title }: DiagramProps) {
  return (
    <DiagramSvg viewBox="0 0 520 220" title={title}>
      <circle cx="90" cy="120" r="26" fill="var(--surface)" stroke={ink.fg} strokeWidth="3" />
      <polygon points="90,104 104,112 104,128 90,136 76,128 76,112" fill={ink.line} />
      <text x="90" y="178" textAnchor="middle" fontSize="12" fill={ink.muted}>{L(locale, "Axis (bolt)", "Sumbu (baut)")}</text>
      <rect x="110" y="110" width="320" height="20" rx="6" fill={ink.surface} stroke={ink.fg} strokeWidth="2.5" />
      <line x1="90" y1="160" x2="420" y2="160" stroke={ink.accent} strokeWidth="2" />
      <line x1="90" y1="152" x2="90" y2="168" stroke={ink.accent} strokeWidth="2" />
      <line x1="420" y1="152" x2="420" y2="168" stroke={ink.accent} strokeWidth="2" />
      <text x="255" y="182" textAnchor="middle" fontSize="14" fontWeight="600" fill={ink.accent} fontFamily="var(--font-mono)">r</text>
      <line x1="420" y1="30" x2="420" y2="100" stroke={ink.warning} strokeWidth="3" />
      <polygon points="412,96 420,110 428,96" fill={ink.warning} />
      <text x="432" y="58" fontSize="14" fontWeight="600" fill={ink.warning} fontFamily="var(--font-mono)">F</text>
      <path d="M 60 80 A 46 46 0 0 1 128 84" fill="none" stroke={ink.success} strokeWidth="2.5" />
      <polygon points="124,76 134,88 120,90" fill={ink.success} />
      <text x="96" y="62" textAnchor="middle" fontSize="14" fontWeight="600" fill={ink.success} fontFamily="var(--font-mono)">τ = F × r</text>
    </DiagramSvg>
  );
}

function Gear({ cx, cy, r, teeth, color }: { cx: number; cy: number; r: number; teeth: number; color: string }) {
  const points: string[] = [];
  const inner = r - 9;
  for (let i = 0; i < teeth * 2; i++) {
    const angle = (i * Math.PI) / teeth;
    const radius = i % 2 === 0 ? r : inner;
    const a1 = angle - Math.PI / teeth / 2;
    const a2 = angle + Math.PI / teeth / 2;
    points.push(`${(cx + radius * Math.cos(a1)).toFixed(1)},${(cy + radius * Math.sin(a1)).toFixed(1)}`);
    points.push(`${(cx + radius * Math.cos(a2)).toFixed(1)},${(cy + radius * Math.sin(a2)).toFixed(1)}`);
  }
  return (
    <g>
      <polygon points={points.join(" ")} fill="var(--surface)" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r="6" fill={color} />
    </g>
  );
}

/** A 12-tooth driver meshing with a 48-tooth driven gear. */
export function GearPair({ locale, title }: DiagramProps) {
  return (
    <DiagramSvg viewBox="0 0 520 250" title={title}>
      <Gear cx={130} cy={128} r={42} teeth={12} color={ink.accent} />
      <Gear cx={276} cy={128} r={110} teeth={48} color={ink.warning} />
      <text x="110" y="200" textAnchor="middle" fontSize="12" fill={ink.accent}>{L(locale, "Driver: 12 teeth", "Penggerak: 12 gigi")}</text>
      <text x="110" y="216" textAnchor="middle" fontSize="12" fill={ink.muted} fontFamily="var(--font-mono)">n = 1200 rpm</text>
      <text x="455" y="40" textAnchor="middle" fontSize="12" fill={ink.warning}>{L(locale, "Driven: 48 teeth", "Digerakkan: 48 gigi")}</text>
      <text x="455" y="56" textAnchor="middle" fontSize="12" fill={ink.muted} fontFamily="var(--font-mono)">n = 300 rpm</text>
      <text x="276" y="168" textAnchor="middle" fontSize="13" fontWeight="600" fill={ink.fg} fontFamily="var(--font-mono)">i = 48 / 12 = 4</text>
    </DiagramSvg>
  );
}

/** Double-acting pneumatic cylinder with pressure on the piston area. */
export function PneumaticCylinder({ locale, title }: DiagramProps) {
  return (
    <DiagramSvg viewBox="0 0 520 200" title={title}>
      <rect x="60" y="60" width="280" height="80" rx="6" fill="var(--surface)" stroke={ink.fg} strokeWidth="2.5" />
      <rect x="62" y="62" width="148" height="76" fill={ink.accentSoft} />
      {[90, 120, 150, 180].map((x) => (
        <g key={x}>
          <line x1={x} y1="100" x2={x + 18} y2="100" stroke={ink.accent} strokeWidth="2" />
          <polygon points={`${x + 16},95 ${x + 24},100 ${x + 16},105`} fill={ink.accent} />
        </g>
      ))}
      <rect x="210" y="62" width="16" height="76" fill={ink.line} />
      <rect x="226" y="92" width="230" height="16" fill={ink.line} />
      <line x1="456" y1="100" x2="500" y2="100" stroke={ink.warning} strokeWidth="3" />
      <polygon points="496,93 510,100 496,107" fill={ink.warning} />
      <text x="470" y="88" fontSize="13" fontWeight="600" fill={ink.warning} fontFamily="var(--font-mono)">F</text>
      <line x1="80" y1="60" x2="80" y2="30" stroke={ink.accent} strokeWidth="2" />
      <text x="88" y="34" fontSize="12" fill={ink.accent}>{L(locale, "Air in (pressure p)", "Udara masuk (tekanan p)")}</text>
      <line x1="320" y1="60" x2="320" y2="30" stroke={ink.subtle} strokeWidth="2" />
      <text x="328" y="34" fontSize="12" fill={ink.muted}>{L(locale, "Exhaust", "Buang")}</text>
      <line x1="218" y1="146" x2="218" y2="170" stroke={ink.subtle} />
      <text x="218" y="186" textAnchor="middle" fontSize="12" fill={ink.muted}>{L(locale, "Piston, area A", "Piston, luas A")}</text>
      <text x="390" y="160" textAnchor="middle" fontSize="14" fontWeight="600" fill={ink.fg} fontFamily="var(--font-mono)">F = p × A</text>
    </DiagramSvg>
  );
}
