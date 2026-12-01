import type { DiagramProps } from "./index";
import { DiagramSvg, ink } from "./svg";

const prefixes = [
  { symbol: "n", name: { en: "nano", id: "nano" }, power: "10⁻⁹" },
  { symbol: "µ", name: { en: "micro", id: "mikro" }, power: "10⁻⁶" },
  { symbol: "m", name: { en: "milli", id: "mili" }, power: "10⁻³" },
  { symbol: "—", name: { en: "base unit", id: "satuan dasar" }, power: "10⁰" },
  { symbol: "k", name: { en: "kilo", id: "kilo" }, power: "10³" },
  { symbol: "M", name: { en: "mega", id: "mega" }, power: "10⁶" },
  { symbol: "G", name: { en: "giga", id: "giga" }, power: "10⁹" },
];

export function SiPrefixScale({ locale, title }: DiagramProps) {
  const step = 84;
  return (
    <DiagramSvg viewBox="0 0 600 150" title={title}>
      <line x1="30" y1="70" x2="570" y2="70" stroke={ink.line} strokeWidth="2" />
      <polygon points="570,64 582,70 570,76" fill={ink.line} />
      {prefixes.map((prefix, index) => {
        const x = 46 + index * step;
        const isBase = prefix.symbol === "—";
        return (
          <g key={prefix.power}>
            <circle cx={x} cy={70} r={isBase ? 9 : 7} fill={isBase ? ink.accent : ink.surface} stroke={isBase ? ink.accent : ink.line} strokeWidth="2" />
            <text x={x} y={42} textAnchor="middle" fontSize="20" fontWeight="600" fill={isBase ? ink.accent : ink.fg} fontFamily="var(--font-mono)">
              {prefix.symbol}
            </text>
            <text x={x} y={100} textAnchor="middle" fontSize="13" fill={ink.fg} fontFamily="var(--font-mono)">
              {prefix.power}
            </text>
            <text x={x} y={120} textAnchor="middle" fontSize="12" fill={ink.muted}>
              {prefix.name[locale]}
            </text>
          </g>
        );
      })}
      <text x="300" y="144" textAnchor="middle" fontSize="12" fill={ink.subtle}>
        {locale === "id" ? "× 1000 setiap langkah" : "× 1000 per step"}
      </text>
    </DiagramSvg>
  );
}
