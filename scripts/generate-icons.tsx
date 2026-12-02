/**
 * Renders the app icons (PWA manifest, Apple touch icon) into public/icons:
 *   npx tsx scripts/generate-icons.tsx
 * The mark is the same "ST" monogram as the sidebar wordmark. Run again
 * only if the design changes; the PNGs are committed.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

const CANVAS = "#0d1012";
const ACCENT = "#4fc1dc";
const out = join(process.cwd(), "public", "icons");

/** `safe` shrinks the mark into the centre 80 % so maskable crops never cut it. */
function Mark({ size, safe }: { size: number; safe: boolean }) {
  const box = Math.round(size * (safe ? 0.56 : 0.78));
  return (
    <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", background: CANVAS }}>
      <div
        style={{
          width: box,
          height: box,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: `${Math.max(2, Math.round(box * 0.045))}px solid ${ACCENT}`,
          borderRadius: Math.round(box * 0.12),
          background: "rgba(79, 193, 220, 0.12)",
          color: ACCENT,
          fontSize: Math.round(box * 0.44),
          fontWeight: 700,
          letterSpacing: Math.round(box * 0.02),
        }}
      >
        ST
      </div>
    </div>
  );
}

async function render(file: string, size: number, safe: boolean) {
  const image = new ImageResponse(<Mark size={size} safe={safe} />, { width: size, height: size });
  writeFileSync(join(out, file), Buffer.from(await image.arrayBuffer()));
  console.log(`wrote public/icons/${file}`);
}

async function main() {
  mkdirSync(out, { recursive: true });
  await render("icon-192.png", 192, false);
  await render("icon-512.png", 512, false);
  await render("maskable-512.png", 512, true);
  await render("apple-touch-icon.png", 180, true);
}

void main();
