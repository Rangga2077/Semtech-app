import type { DiagramProps } from "./index";
import { DiagramSvg, ink } from "./svg";

type Shot = [number, number];

const panels: { label: { en: string; id: string }; shots: Shot[] }[] = [
  { label: { en: "Accurate + precise", id: "Akurat + presisi" }, shots: [[2, -3], [-3, 2], [3, 3], [-2, -2], [0, 1]] },
  { label: { en: "Precise, not accurate", id: "Presisi, tidak akurat" }, shots: [[22, -20], [26, -17], [20, -15], [25, -22], [23, -18]] },
  { label: { en: "Neither", id: "Tidak keduanya" }, shots: [[-28, 14], [20, 26], [8, -30], [-18, -22], [30, 4]] },
];

export function AccuracyPrecision({ locale, title }: DiagramProps) {
  return (
    <DiagramSvg viewBox="0 0 600 200" title={title}>
      {panels.map((panel, index) => {
        const cx = 100 + index * 200;
        const cy = 90;
        return (
          <g key={panel.label.en}>
            {[56, 38, 20].map((r) => (
              <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke={ink.line} strokeWidth="1.5" />
            ))}
            <circle cx={cx} cy={cy} r="4" fill={ink.accent} />
            {panel.shots.map(([dx, dy]) => (
              <circle key={`${dx},${dy}`} cx={cx + dx} cy={cy + dy} r="5" fill={ink.warning} stroke="var(--canvas)" strokeWidth="1.5" />
            ))}
            <text x={cx} y={176} textAnchor="middle" fontSize="13" fill={ink.fg}>
              {panel.label[locale]}
            </text>
          </g>
        );
      })}
    </DiagramSvg>
  );
}
