import type { DiagramProps } from "./index";
import { DiagramSvg, ink } from "./svg";

function Wire({ y, length, thickness, label, value, color }: { y: number; length: number; thickness: number; label: string; value: string; color: string }) {
  return (
    <g>
      <rect x="40" y={y - thickness / 2} width={length} height={thickness} rx={thickness / 2} fill={color} opacity="0.9" />
      <text x="40" y={y - thickness / 2 - 8} fontSize="12" fill={ink.muted}>{label}</text>
      <text x={40 + length + 14} y={y + 5} fontSize="14" fontWeight="600" fill={ink.fg} fontFamily="var(--font-mono)">{value}</text>
    </g>
  );
}

export function WireResistance({ locale, title }: DiagramProps) {
  const L = (en: string, id: string) => (locale === "id" ? id : en);
  return (
    <DiagramSvg viewBox="0 0 520 230" title={title}>
      <Wire y={50} length={180} thickness={10} label={L("Reference: length L, area A", "Acuan: panjang L, luas A")} value="R" color={ink.accent} />
      <Wire y={120} length={360} thickness={10} label={L("Length 2L, area A", "Panjang 2L, luas A")} value="2R" color={ink.warning} />
      <Wire y={190} length={180} thickness={20} label={L("Length L, area 2A", "Panjang L, luas 2A")} value="R / 2" color={ink.success} />
    </DiagramSvg>
  );
}
