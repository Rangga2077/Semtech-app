import type { DiagramProps } from "./index";
import { DiagramSvg, ink } from "./svg";

function Meter({ x, y, letter, color }: { x: number; y: number; letter: string; color: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r="18" fill="var(--surface)" stroke={color} strokeWidth="2.5" />
      <text x={x} y={y + 6} textAnchor="middle" fontSize="17" fontWeight="600" fill={color} fontFamily="var(--font-mono)">
        {letter}
      </text>
    </g>
  );
}

export function MeterConnections({ locale, title }: DiagramProps) {
  const L = (en: string, id: string) => (locale === "id" ? id : en);
  return (
    <DiagramSvg viewBox="0 0 520 250" title={title}>
      {/* Main loop */}
      <path d="M70 50 H330 V200 H70 Z" fill="none" stroke={ink.line} strokeWidth="3" />
      {/* Source */}
      <rect x="56" y="100" width="28" height="44" fill="var(--surface)" />
      <line x1="52" y1="112" x2="88" y2="112" stroke={ink.fg} strokeWidth="3" />
      <line x1="60" y1="126" x2="80" y2="126" stroke={ink.fg} strokeWidth="5" />
      {/* Ammeter in series on top wire */}
      <Meter x={190} y={50} letter="A" color={ink.accent} />
      <text x="190" y="22" textAnchor="middle" fontSize="12" fill={ink.accent}>{L("Ammeter: in series", "Amperemeter: seri")}</text>
      {/* Resistor load on right */}
      <rect x="318" y="95" width="24" height="60" rx="3" fill="var(--surface)" stroke={ink.fg} strokeWidth="2.5" />
      <text x="300" y="130" textAnchor="end" fontSize="13" fill={ink.muted} fontFamily="var(--font-mono)">R</text>
      {/* Voltmeter across the resistor */}
      <path d="M330 80 H440 V108" fill="none" stroke={ink.success} strokeWidth="2" strokeDasharray="5 4" />
      <path d="M330 170 H440 V144" fill="none" stroke={ink.success} strokeWidth="2" strokeDasharray="5 4" />
      <Meter x={440} y={126} letter="V" color={ink.success} />
      <circle cx="330" cy="80" r="3.5" fill={ink.success} />
      <circle cx="330" cy="170" r="3.5" fill={ink.success} />
      <text x="440" y="228" textAnchor="middle" fontSize="12" fill={ink.success}>{L("Voltmeter: in parallel", "Voltmeter: paralel")}</text>
    </DiagramSvg>
  );
}
