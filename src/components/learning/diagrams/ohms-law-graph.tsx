import type { DiagramProps } from "./index";
import { DiagramSvg, ink } from "./svg";

/** V–I lines for 100 Ω and 200 Ω, 0–10 V. Plot area: x 70→470 (0–10 V), y 210→30 (0–100 mA). */
export function OhmsLawGraph({ locale, title }: DiagramProps) {
  const x = (volts: number) => 70 + volts * 40;
  const y = (milliamps: number) => 210 - milliamps * 1.8;
  const L = (en: string, id: string) => (locale === "id" ? id : en);
  return (
    <DiagramSvg viewBox="0 0 520 270" title={title}>
      {/* Grid */}
      {[0, 2, 4, 6, 8, 10].map((v) => (
        <g key={`v${v}`}>
          <line x1={x(v)} y1={y(0)} x2={x(v)} y2={y(100)} stroke="var(--line)" strokeWidth="1" />
          <text x={x(v)} y={y(0) + 18} textAnchor="middle" fontSize="12" fill={ink.muted} fontFamily="var(--font-mono)">{v}</text>
        </g>
      ))}
      {[0, 20, 40, 60, 80, 100].map((ma) => (
        <g key={`i${ma}`}>
          <line x1={x(0)} y1={y(ma)} x2={x(10)} y2={y(ma)} stroke="var(--line)" strokeWidth="1" />
          <text x={x(0) - 8} y={y(ma) + 4} textAnchor="end" fontSize="12" fill={ink.muted} fontFamily="var(--font-mono)">{ma}</text>
        </g>
      ))}
      {/* Axes */}
      <line x1={x(0)} y1={y(0)} x2={x(10)} y2={y(0)} stroke={ink.line} strokeWidth="2" />
      <line x1={x(0)} y1={y(0)} x2={x(0)} y2={y(100)} stroke={ink.line} strokeWidth="2" />
      <text x={x(5)} y={262} textAnchor="middle" fontSize="13" fill={ink.fg}>{L("Voltage V (V)", "Tegangan V (V)")}</text>
      <text x={18} y={y(50)} textAnchor="middle" fontSize="13" fill={ink.fg} transform={`rotate(-90 18 ${y(50)})`}>
        {L("Current I (mA)", "Arus I (mA)")}
      </text>
      {/* 100 Ω: 10 V → 100 mA */}
      <line x1={x(0)} y1={y(0)} x2={x(10)} y2={y(100)} stroke={ink.accent} strokeWidth="3" />
      <text x={x(1)} y={y(45)} fontSize="13" fontWeight="600" fill={ink.accent} fontFamily="var(--font-mono)">R = 100 Ω</text>
      {/* 200 Ω: 10 V → 50 mA */}
      <line x1={x(0)} y1={y(0)} x2={x(10)} y2={y(50)} stroke={ink.warning} strokeWidth="3" />
      <text x={x(8.2)} y={y(30)} fontSize="13" fontWeight="600" fill={ink.warning} fontFamily="var(--font-mono)">R = 200 Ω</text>
      {/* Marked point: 6 V on 100 Ω → 60 mA */}
      <line x1={x(6)} y1={y(0)} x2={x(6)} y2={y(60)} stroke={ink.subtle} strokeDasharray="4 4" />
      <line x1={x(0)} y1={y(60)} x2={x(6)} y2={y(60)} stroke={ink.subtle} strokeDasharray="4 4" />
      <circle cx={x(6)} cy={y(60)} r="5" fill={ink.accent} />
      <text x={x(5.75)} y={y(64)} textAnchor="end" fontSize="12" fill={ink.fg} fontFamily="var(--font-mono)">6 V / 100 Ω = 60 mA</text>
    </DiagramSvg>
  );
}
