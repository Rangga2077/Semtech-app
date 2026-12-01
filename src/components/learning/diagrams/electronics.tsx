import type { DiagramProps } from "./index";
import { DiagramSvg, ink } from "./svg";

const L = (locale: DiagramProps["locale"], en: string, id: string) => (locale === "id" ? id : en);

/** Flattened 2-D silicon lattice with one phosphorus (extra electron) and one boron (hole). */
export function SiliconLattice({ locale, title }: DiagramProps) {
  const cols = 5;
  const rows = 3;
  const gap = 80;
  const x0 = 70;
  const y0 = 50;
  const special: Record<string, { label: string; color: string }> = {
    "1,1": { label: "P", color: ink.accent },
    "3,1": { label: "B", color: ink.warning },
  };
  return (
    <DiagramSvg viewBox="0 0 520 250" title={title}>
      {Array.from({ length: rows }).flatMap((_, r) =>
        Array.from({ length: cols }).map((__, c) => {
          const cx = x0 + c * gap;
          const cy = y0 + r * gap;
          return (
            <g key={`b${r}-${c}`}>
              {c < cols - 1 ? <line x1={cx + 18} y1={cy} x2={cx + gap - 18} y2={cy} stroke={ink.line} strokeWidth="2" strokeDasharray={r === 1 && c === 2 ? "4 4" : undefined} /> : null}
              {r < rows - 1 ? <line x1={cx} y1={cy + 18} x2={cx} y2={cy + gap - 18} stroke={ink.line} strokeWidth="2" /> : null}
            </g>
          );
        }),
      )}
      {Array.from({ length: rows }).flatMap((_, r) =>
        Array.from({ length: cols }).map((__, c) => {
          const cx = x0 + c * gap;
          const cy = y0 + r * gap;
          const s = special[`${c},${r}`];
          return (
            <g key={`a${r}-${c}`}>
              <circle cx={cx} cy={cy} r="17" fill="var(--surface)" stroke={s ? s.color : ink.fg} strokeWidth={s ? 3 : 2} />
              <text x={cx} y={cy + 5} textAnchor="middle" fontSize="13" fontWeight="600" fill={s ? s.color : ink.fg}>{s ? s.label : "Si"}</text>
            </g>
          );
        }),
      )}
      {/* free electron near P */}
      <circle cx={x0 + gap + 30} cy={y0 + gap - 28} r="6" fill={ink.accent} />
      <text x={x0 + gap + 30} y={y0 + gap - 24} textAnchor="middle" fontSize="10" fill="var(--on-accent)">−</text>
      <text x={x0 + gap - 6} y={y0 + gap - 40} fontSize="11" fill={ink.accent}>{L(locale, "free electron", "elektron bebas")}</text>
      {/* hole near B */}
      <circle cx={x0 + 3 * gap - 40} cy={y0 + gap} r="7" fill="var(--surface)" stroke={ink.warning} strokeWidth="2" strokeDasharray="3 2" />
      <text x={x0 + 3 * gap - 40} y={y0 + gap + 30} textAnchor="middle" fontSize="11" fill={ink.warning}>{L(locale, "hole", "hole")}</text>
      <text x={x0 + gap} y="236" textAnchor="middle" fontSize="12" fill={ink.accent}>{L(locale, "P (5 e⁻) → n-type", "P (5 e⁻) → tipe-n")}</text>
      <text x={x0 + 3 * gap} y="236" textAnchor="middle" fontSize="12" fill={ink.warning}>{L(locale, "B (3 e⁻) → p-type", "B (3 e⁻) → tipe-p")}</text>
    </DiagramSvg>
  );
}

/** n-channel MOSFET cross-section with inversion channel. */
export function MosfetCrossSection({ locale, title }: DiagramProps) {
  return (
    <DiagramSvg viewBox="0 0 520 250" title={title}>
      <rect x="40" y="110" width="440" height="120" fill="var(--warning-soft)" stroke={ink.line} strokeWidth="2" />
      <text x="260" y="215" textAnchor="middle" fontSize="13" fill={ink.fg}>{L(locale, "p-type silicon substrate", "substrat silikon tipe-p")}</text>
      <path d="M 70 110 L 70 150 Q 70 165 90 165 L 170 165 Q 190 165 190 150 L 190 110 Z" fill="var(--accent-soft)" stroke={ink.accent} strokeWidth="2" />
      <path d="M 330 110 L 330 150 Q 330 165 350 165 L 430 165 Q 450 165 450 150 L 450 110 Z" fill="var(--accent-soft)" stroke={ink.accent} strokeWidth="2" />
      <text x="130" y="145" textAnchor="middle" fontSize="13" fontWeight="600" fill={ink.accent}>n⁺</text>
      <text x="390" y="145" textAnchor="middle" fontSize="13" fontWeight="600" fill={ink.accent}>n⁺</text>
      {/* channel */}
      <rect x="190" y="110" width="140" height="7" fill={ink.accent} />
      <text x="260" y="134" textAnchor="middle" fontSize="11" fill={ink.accent}>{L(locale, "n-channel (when on)", "kanal-n (saat menyala)")}</text>
      {/* gate stack */}
      <rect x="180" y="100" width="160" height="10" fill={ink.surface} stroke={ink.success} strokeWidth="1.5" />
      <rect x="185" y="60" width="150" height="40" rx="3" fill="var(--surface)" stroke={ink.fg} strokeWidth="2.5" />
      <text x="260" y="85" textAnchor="middle" fontSize="13" fontWeight="600" fill={ink.fg}>{L(locale, "Gate", "Gate")}</text>
      <text x="350" y="108" fontSize="10.5" fill={ink.success}>{L(locale, "gate dielectric", "dielektrik gate")}</text>
      {/* terminals */}
      {[
        { x: 130, label: L(locale, "Source", "Source") },
        { x: 260, label: "V_G > Vth" },
        { x: 390, label: L(locale, "Drain", "Drain") },
      ].map((tm) => (
        <g key={tm.label}>
          <line x1={tm.x} y1={tm.x === 260 ? 60 : 110} x2={tm.x} y2="28" stroke={ink.fg} strokeWidth="2" />
          <circle cx={tm.x} cy="24" r="4" fill={ink.fg} />
          <text x={tm.x} y="14" textAnchor="middle" fontSize="12" fill={ink.fg} fontFamily={tm.x === 260 ? "var(--font-mono)" : undefined}>{tm.label}</text>
        </g>
      ))}
    </DiagramSvg>
  );
}

/** Relay: coil circuit on the left, isolated changeover contacts on the right. */
export function RelaySchematic({ locale, title }: DiagramProps) {
  return (
    <DiagramSvg viewBox="0 0 520 230" title={title}>
      <rect x="250" y="20" width="2" height="190" fill={ink.line} strokeDasharray="4 4" />
      <text x="140" y="20" textAnchor="middle" fontSize="12" fill={ink.muted}>{L(locale, "Control circuit (24 V DC)", "Rangkaian kontrol (24 V DC)")}</text>
      <text x="390" y="20" textAnchor="middle" fontSize="12" fill={ink.muted}>{L(locale, "Load circuit (isolated)", "Rangkaian beban (terisolasi)")}</text>
      {/* coil */}
      <path d="M 60 60 V 80" stroke={ink.fg} strokeWidth="2" fill="none" />
      <path d="M 60 80 q 14 8 0 16 q 14 8 0 16 q 14 8 0 16 q 14 8 0 16" stroke={ink.accent} strokeWidth="2.5" fill="none" />
      <path d="M 60 144 V 180" stroke={ink.fg} strokeWidth="2" fill="none" />
      <text x="40" y="58" fontSize="12" fill={ink.fg} fontFamily="var(--font-mono)">+24 V</text>
      <text x="44" y="196" fontSize="12" fill={ink.fg} fontFamily="var(--font-mono)">0 V</text>
      <text x="84" y="116" fontSize="12" fill={ink.accent}>{L(locale, "Coil", "Koil")}</text>
      {/* flyback diode */}
      <path d="M 130 80 V 144" stroke={ink.line} strokeWidth="1.5" fill="none" />
      <polygon points="122,120 138,120 130,106" fill={ink.success} />
      <line x1="122" y1="104" x2="138" y2="104" stroke={ink.success} strokeWidth="2" />
      <path d="M 60 80 H 130 M 60 144 H 130" stroke={ink.line} strokeWidth="1.5" />
      <text x="142" y="98" fontSize="11" fill={ink.success}>{L(locale, "flyback diode", "dioda flyback")}</text>
      {/* magnetic link */}
      <path d="M 150 128 H 300" stroke={ink.accent} strokeWidth="1.5" strokeDasharray="6 4" />
      <text x="225" y="144" textAnchor="middle" fontSize="10.5" fill={ink.accent}>{L(locale, "magnetic link", "hubungan magnetis")}</text>
      {/* contacts */}
      <circle cx="320" cy="112" r="4" fill={ink.fg} />
      <text x="300" y="134" fontSize="11" fill={ink.fg} fontFamily="var(--font-mono)">COM</text>
      <circle cx="420" cy="72" r="4" fill={ink.fg} />
      <text x="430" y="76" fontSize="11" fill={ink.fg} fontFamily="var(--font-mono)">NO</text>
      <circle cx="420" cy="152" r="4" fill={ink.fg} />
      <text x="430" y="156" fontSize="11" fill={ink.fg} fontFamily="var(--font-mono)">NC</text>
      <line x1="320" y1="112" x2="416" y2="150" stroke={ink.warning} strokeWidth="3" />
      <path d="M 320 112 L 416 74" stroke={ink.warning} strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
      <text x="390" y="206" textAnchor="middle" fontSize="11" fill={ink.muted}>{L(locale, "Solid: coil off. Dashed: coil on.", "Garis penuh: koil mati. Putus-putus: koil menyala.")}</text>
    </DiagramSvg>
  );
}

/** Smooth analog curve with sampled, quantized staircase. */
export function AnalogDigital({ locale, title }: DiagramProps) {
  const x0 = 50;
  const width = 440;
  const y0 = 190;
  const amp = 70;
  const f = (x: number) => y0 - 80 - amp * Math.sin((x / width) * Math.PI * 2);
  const curve = Array.from({ length: 89 }, (_, i) => {
    const x = (i / 88) * width;
    return `${i === 0 ? "M" : "L"} ${(x0 + x).toFixed(1)} ${f(x).toFixed(1)}`;
  }).join(" ");
  const step = 20; // y quantization step
  const samples = Array.from({ length: 12 }, (_, i) => {
    const x = (i / 11) * width;
    const q = Math.round(f(x) / step) * step;
    return { x: x0 + x, y: q };
  });
  const stairs = samples
    .map((s, i) => {
      const next = samples[i + 1];
      return `${i === 0 ? "M" : "L"} ${s.x.toFixed(1)} ${s.y} H ${(next ? next.x : s.x + width / 11).toFixed(1)}`;
    })
    .join(" ");
  return (
    <DiagramSvg viewBox="0 0 520 230" title={title}>
      {[40, 60, 80, 100, 120, 140, 160, 180].map((y) => (
        <line key={y} x1={x0} y1={y} x2={x0 + width} y2={y} stroke="var(--line)" strokeWidth="1" />
      ))}
      <line x1={x0} y1={y0 + 10} x2={x0 + width} y2={y0 + 10} stroke={ink.line} strokeWidth="2" />
      <path d={stairs} fill="none" stroke={ink.warning} strokeWidth="2.5" />
      <path d={curve} fill="none" stroke={ink.accent} strokeWidth="2.5" />
      {samples.map((s) => (
        <circle key={s.x} cx={s.x} cy={s.y} r="3.5" fill={ink.warning} />
      ))}
      <text x={x0} y="222" fontSize="12" fill={ink.accent}>{L(locale, "— analog signal", "— sinyal analog")}</text>
      <text x={x0 + 170} y="222" fontSize="12" fill={ink.warning}>{L(locale, "— sampled & quantized", "— dicuplik & dikuantisasi")}</text>
      <text x={x0 + width} y="222" textAnchor="end" fontSize="11" fill={ink.subtle}>{L(locale, "time →", "waktu →")}</text>
    </DiagramSvg>
  );
}
