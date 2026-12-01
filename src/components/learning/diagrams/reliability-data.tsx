import type { DiagramProps } from "./index";
import { DiagramSvg, ink } from "./svg";

const L = (locale: DiagramProps["locale"], en: string, id: string) => (locale === "id" ? id : en);

export function BathtubCurve({ locale, title }: DiagramProps) {
  return (
    <DiagramSvg viewBox="0 0 520 230" title={title}>
      <line x1="50" y1="190" x2="490" y2="190" stroke={ink.line} strokeWidth="2" />
      <line x1="50" y1="190" x2="50" y2="20" stroke={ink.line} strokeWidth="2" />
      <text x="270" y="220" textAnchor="middle" fontSize="12" fill={ink.fg}>{L(locale, "Age / operating time", "Umur / waktu operasi")}</text>
      <text x="20" y="105" textAnchor="middle" fontSize="12" fill={ink.fg} transform="rotate(-90 20 105)">{L(locale, "Failure rate", "Laju kerusakan")}</text>
      <path d="M 60 40 C 90 140, 120 150, 170 150 L 360 150 C 410 150, 440 120, 480 40" fill="none" stroke={ink.accent} strokeWidth="3" />
      <line x1="170" y1="30" x2="170" y2="190" stroke="var(--line)" strokeDasharray="4 4" />
      <line x1="360" y1="30" x2="360" y2="190" stroke="var(--line)" strokeDasharray="4 4" />
      <text x="112" y="176" textAnchor="middle" fontSize="11.5" fill={ink.warning}>{L(locale, "Infant mortality", "Infant mortality")}</text>
      <text x="265" y="176" textAnchor="middle" fontSize="11.5" fill={ink.success}>{L(locale, "Useful life (random)", "Masa pakai (acak)")}</text>
      <text x="420" y="176" textAnchor="middle" fontSize="11.5" fill={ink.danger}>{L(locale, "Wear-out", "Wear-out")}</text>
    </DiagramSvg>
  );
}

export function Fishbone({ locale, title }: DiagramProps) {
  const top = [
    { x: 110, label: L(locale, "Machine", "Machine (mesin)"), cause: L(locale, "throttle valve", "throttle valve") },
    { x: 245, label: L(locale, "Method", "Method (metode)"), cause: L(locale, "recipe change", "perubahan recipe") },
    { x: 380, label: L(locale, "Material", "Material (bahan)"), cause: L(locale, "wrong O-ring", "O-ring salah") },
  ];
  const bottom = [
    { x: 110, label: L(locale, "Man / People", "Man (manusia)"), cause: L(locale, "training gap", "kurang pelatihan") },
    { x: 245, label: L(locale, "Measurement", "Measurement (pengukuran)"), cause: L(locale, "gauge drift", "gauge bergeser") },
    { x: 380, label: L(locale, "Environment", "Mother Nature (lingkungan)"), cause: L(locale, "exhaust fluctuates", "exhaust berfluktuasi") },
  ];
  return (
    <DiagramSvg viewBox="0 0 540 240" title={title}>
      <line x1="40" y1="120" x2="430" y2="120" stroke={ink.fg} strokeWidth="3" />
      <polygon points="430,104 470,120 430,136" fill={ink.fg} />
      <rect x="440" y="96" width="96" height="48" rx="6" fill={ink.dangerSoft} stroke={ink.danger} strokeWidth="2" />
      <text x="488" y="116" textAnchor="middle" fontSize="11" fontWeight="600" fill={ink.fg}>{L(locale, "Pressure", "Tekanan")}</text>
      <text x="488" y="131" textAnchor="middle" fontSize="11" fontWeight="600" fill={ink.fg}>{L(locale, "unstable", "tidak stabil")}</text>
      {top.map((b) => (
        <g key={b.label}>
          <line x1={b.x - 50} y1="40" x2={b.x + 20} y2="120" stroke={ink.accent} strokeWidth="2.5" />
          <text x={b.x - 52} y="32" fontSize="12" fontWeight="600" fill={ink.accent}>{b.label}</text>
          <line x1={b.x - 26} y1="70" x2={b.x + 30} y2="70" stroke={ink.line} strokeWidth="1.5" />
          <text x={b.x + 34} y="74" fontSize="10" fill={ink.muted}>{b.cause}</text>
        </g>
      ))}
      {bottom.map((b) => (
        <g key={b.label}>
          <line x1={b.x - 50} y1="200" x2={b.x + 20} y2="120" stroke={ink.warning} strokeWidth="2.5" />
          <text x={b.x - 52} y="216" fontSize="12" fontWeight="600" fill={ink.warning}>{b.label}</text>
          <line x1={b.x - 26} y1="170" x2={b.x + 30} y2="170" stroke={ink.line} strokeWidth="1.5" />
          <text x={b.x + 34} y="174" fontSize="10" fill={ink.muted}>{b.cause}</text>
        </g>
      ))}
    </DiagramSvg>
  );
}

export function UptimeTimeline({ locale, title }: DiagramProps) {
  // segments in hours: up, down, up, down … (scaled)
  const segments = [
    { up: true, w: 120 },
    { up: false, w: 14 },
    { up: true, w: 90 },
    { up: false, w: 22 },
    { up: true, w: 140 },
    { up: false, w: 10 },
    { up: true, w: 44 },
  ];
  let x = 30;
  const rects = segments.map((s) => {
    const r = { ...s, x };
    x += s.w;
    return r;
  });
  return (
    <DiagramSvg viewBox="0 0 520 170" title={title}>
      {rects.map((r) => (
        <rect key={r.x} x={r.x} y="50" width={r.w} height="40" fill={r.up ? ink.success : ink.danger} opacity={r.up ? 0.85 : 0.9} />
      ))}
      {rects
        .filter((r) => !r.up)
        .map((r) => (
          <g key={`f${r.x}`}>
            <polygon points={`${r.x - 6},40 ${r.x + 6},40 ${r.x},50`} fill={ink.danger} />
            <text x={r.x} y="34" textAnchor="middle" fontSize="11" fill={ink.danger}>{L(locale, "failure", "kerusakan")}</text>
          </g>
        ))}
      <line x1="30" y1="110" x2="150" y2="110" stroke={ink.success} strokeWidth="2" />
      <text x="90" y="128" textAnchor="middle" fontSize="12" fill={ink.success} fontFamily="var(--font-mono)">{L(locale, "time between failures", "waktu antar-kerusakan")}</text>
      <line x1="244" y1="110" x2="266" y2="110" stroke={ink.danger} strokeWidth="2" />
      <text x="255" y="146" textAnchor="middle" fontSize="12" fill={ink.danger} fontFamily="var(--font-mono)">{L(locale, "repair time", "waktu perbaikan")}</text>
      <line x1="255" y1="114" x2="255" y2="132" stroke={ink.danger} strokeWidth="1" />
      <text x="490" y="164" textAnchor="end" fontSize="11" fill={ink.subtle}>{L(locale, "MTBF = mean of green; MTTR = mean of red", "MTBF = rata-rata hijau; MTTR = rata-rata merah")}</text>
    </DiagramSvg>
  );
}

export function DataframeGrid({ locale, title }: DiagramProps) {
  const headers = ["timestamp (index)", "pressure_pa", "temp_c"];
  const rows = [
    ["08:00:00", "4.02", "60.1"],
    ["08:00:10", "4.05", "60.2"],
    ["08:00:20", "3.98", "60.1"],
    ["08:00:30", "4.10", "60.4"],
  ];
  const widths = [170, 130, 110];
  const x0 = 60;
  return (
    <DiagramSvg viewBox="0 0 520 220" title={title}>
      {headers.map((h, c) => {
        const x = x0 + widths.slice(0, c).reduce((a, b) => a + b, 0);
        return (
          <g key={h}>
            <rect x={x} y="30" width={widths[c]} height="30" fill={c === 0 ? ink.accentSoft : ink.surface} stroke={ink.line} />
            <text x={x + 10} y="50" fontSize="12" fontWeight="600" fill={c === 0 ? ink.accent : ink.fg} fontFamily="var(--font-mono)">{h}</text>
          </g>
        );
      })}
      {rows.map((row, r) =>
        row.map((cell, c) => {
          const x = x0 + widths.slice(0, c).reduce((a, b) => a + b, 0);
          const y = 60 + r * 28;
          return (
            <g key={`${r}-${c}`}>
              <rect x={x} y={y} width={widths[c]} height="28" fill={c === 0 ? ink.accentSoft : "var(--surface)"} stroke={ink.line} />
              <text x={x + 10} y={y + 19} fontSize="12" fill={c === 0 ? ink.accent : ink.fg} fontFamily="var(--font-mono)">{cell}</text>
            </g>
          );
        }),
      )}
      <text x={x0} y="196" fontSize="11.5" fill={ink.accent}>{L(locale, "Index: row labels (time)", "Indeks: label baris (waktu)")}</text>
      <text x={x0 + 230} y="196" fontSize="11.5" fill={ink.muted}>{L(locale, "Columns: one series per sensor", "Kolom: satu deret per sensor")}</text>
      <text x={x0 + 300} y="20" fontSize="11" fill={ink.subtle}>{'df["pressure_pa"]'}</text>
    </DiagramSvg>
  );
}

export function SqlJoin({ locale, title }: DiagramProps) {
  return (
    <DiagramSvg viewBox="0 0 540 220" title={title}>
      <g>
        <rect x="20" y="40" width="170" height="30" fill={ink.accentSoft} stroke={ink.line} />
        <text x="30" y="60" fontSize="13" fontWeight="600" fill={ink.accent} fontFamily="var(--font-mono)">tools</text>
        {["id  (PK)", "chamber_type"].map((f, i) => (
          <g key={f}>
            <rect x="20" y={70 + i * 28} width="170" height="28" fill="var(--surface)" stroke={ink.line} />
            <text x="30" y={89 + i * 28} fontSize="12" fill={i === 0 ? ink.fg : ink.muted} fontWeight={i === 0 ? 600 : 400} fontFamily="var(--font-mono)">{f}</text>
          </g>
        ))}
      </g>
      <g>
        <rect x="330" y="40" width="190" height="30" fill={ink.accentSoft} stroke={ink.line} />
        <text x="340" y="60" fontSize="13" fontWeight="600" fill={ink.accent} fontFamily="var(--font-mono)">alarms</text>
        {["id  (PK)", "tool_id  (FK)", "code", "raised_at"].map((f, i) => (
          <g key={f}>
            <rect x="330" y={70 + i * 28} width="190" height="28" fill="var(--surface)" stroke={ink.line} />
            <text x="340" y={89 + i * 28} fontSize="12" fill={i === 1 ? ink.warning : ink.muted} fontWeight={i === 1 ? 600 : 400} fontFamily="var(--font-mono)">{f}</text>
          </g>
        ))}
      </g>
      <path d="M 190 84 C 260 84, 260 112, 330 112" fill="none" stroke={ink.warning} strokeWidth="2.5" />
      <polygon points="190,84 200,78 200,90" fill={ink.warning} />
      <text x="260" y="76" textAnchor="middle" fontSize="11" fill={ink.warning}>{L(locale, "one tool : many alarms", "satu tool : banyak alarm")}</text>
      <text x="270" y="206" textAnchor="middle" fontSize="12" fill={ink.fg} fontFamily="var(--font-mono)">ON alarms.tool_id = tools.id</text>
    </DiagramSvg>
  );
}

/** Vacuum system labelled in Traditional Chinese + Pinyin (the same picture in every locale). */
export function VacuumSystemZh({ title }: DiagramProps) {
  const label = (x: number, y: number, hanzi: string, pinyin: string, anchor: "start" | "middle" | "end" = "middle") => (
    <g>
      <text x={x} y={y} textAnchor={anchor} fontSize="15" fontWeight="600" fill={ink.fg} lang="zh-Hant">{hanzi}</text>
      <text x={x} y={y + 16} textAnchor={anchor} fontSize="11" fill={ink.accent} fontFamily="var(--font-mono)">{pinyin}</text>
    </g>
  );
  return (
    <DiagramSvg viewBox="0 0 540 240" title={title}>
      <rect x="40" y="60" width="150" height="128" rx="8" fill="var(--surface)" stroke={ink.fg} strokeWidth="2.5" />
      <rect x="80" y="135" width="70" height="8" rx="2" fill={ink.accent} />
      {label(115, 100, "腔體", "qiāngtǐ")}
      {label(115, 160, "晶圓", "jīngyuán")}
      <line x1="190" y1="115" x2="290" y2="115" stroke={ink.fg} strokeWidth="6" />
      <polygon points="230,100 230,130 250,115" fill="var(--surface)" stroke={ink.warning} strokeWidth="2.5" />
      <polygon points="270,100 270,130 250,115" fill="var(--surface)" stroke={ink.warning} strokeWidth="2.5" />
      {label(250, 160, "閥門", "fámén")}
      <rect x="290" y="80" width="90" height="70" rx="35" fill="var(--surface)" stroke={ink.fg} strokeWidth="2.5" />
      <circle cx="335" cy="115" r="18" fill="none" stroke={ink.success} strokeWidth="2.5" />
      {label(335, 178, "幫浦", "bāngpǔ")}
      <line x1="150" y1="60" x2="150" y2="34" stroke={ink.fg} strokeWidth="3" />
      <circle cx="150" cy="24" r="12" fill="var(--surface)" stroke={ink.accent} strokeWidth="2.5" />
      {label(170, 18, "真空計", "zhēnkōngjì", "start")}
      <line x1="380" y1="115" x2="470" y2="115" stroke={ink.line} strokeWidth="4" strokeDasharray="6 4" />
      {label(470, 145, "排氣", "páiqì", "end")}
      <text x="270" y="232" textAnchor="middle" fontSize="11" fill={ink.subtle}>真空 zhēnkōng · 壓力 yālì</text>
    </DiagramSvg>
  );
}
