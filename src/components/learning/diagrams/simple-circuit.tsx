import type { DiagramProps } from "./index";
import { DiagramSvg, ink } from "./svg";

function Arrow({ x, y, rotate }: { x: number; y: number; rotate: number }) {
  return <polygon points="-7,-6 7,0 -7,6" fill={ink.accent} transform={`translate(${x} ${y}) rotate(${rotate})`} />;
}

export function SimpleCircuit({ locale, title }: DiagramProps) {
  const L = (en: string, id: string) => (locale === "id" ? id : en);
  return (
    <DiagramSvg viewBox="0 0 520 260" title={title}>
      {/* Loop wires */}
      <path d="M80 60 H440 V200 H80 Z" fill="none" stroke={ink.line} strokeWidth="3" />

      {/* Battery on the left side (gap in wire) */}
      <rect x="66" y="105" width="28" height="50" fill="var(--surface)" />
      <line x1="62" y1="118" x2="98" y2="118" stroke={ink.fg} strokeWidth="3" />
      <line x1="70" y1="132" x2="90" y2="132" stroke={ink.fg} strokeWidth="5" />
      <text x="104" y="115" fontSize="16" fill={ink.fg} fontFamily="var(--font-mono)">+</text>
      <text x="104" y="142" fontSize="16" fill={ink.fg} fontFamily="var(--font-mono)">−</text>
      <text x="20" y="136" fontSize="13" fill={ink.muted} textAnchor="middle">9 V</text>
      <text x="40" y="180" fontSize="12" fill={ink.muted} textAnchor="middle">{L("Source", "Sumber")}</text>

      {/* Switch on top wire */}
      <rect x="215" y="52" width="70" height="16" fill="var(--surface)" />
      <circle cx="220" cy="60" r="4" fill={ink.fg} />
      <circle cx="280" cy="60" r="4" fill={ink.fg} />
      <line x1="220" y1="60" x2="280" y2="60" stroke={ink.fg} strokeWidth="3" />
      <text x="250" y="40" fontSize="12" fill={ink.muted} textAnchor="middle">{L("Switch (closed)", "Sakelar (tertutup)")}</text>

      {/* Lamp on right side */}
      <rect x="424" y="105" width="32" height="50" fill="var(--surface)" />
      <circle cx="440" cy="130" r="18" fill="none" stroke={ink.warning} strokeWidth="3" />
      <line x1="428" y1="118" x2="452" y2="142" stroke={ink.warning} strokeWidth="2.5" />
      <line x1="452" y1="118" x2="428" y2="142" stroke={ink.warning} strokeWidth="2.5" />
      <text x="470" y="134" fontSize="12" fill={ink.muted}>{L("Load", "Beban")}</text>

      {/* Conventional current arrows: clockwise from + terminal */}
      <Arrow x={150} y={60} rotate={0} />
      <Arrow x={360} y={60} rotate={0} />
      <Arrow x={440} y={180} rotate={90} />
      <Arrow x={260} y={200} rotate={180} />
      <Arrow x={80} y={180} rotate={-90} />
      <text x="260" y="228" fontSize="13" fill={ink.accent} textAnchor="middle">
        {L("Current I (conventional, + to −)", "Arus I (konvensional, + ke −)")}
      </text>
    </DiagramSvg>
  );
}
