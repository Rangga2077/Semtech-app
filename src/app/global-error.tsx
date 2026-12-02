"use client";

/**
 * Last-resort error page, used when the root layout itself fails. It
 * replaces the whole document, so it cannot use the app's styles,
 * translations or theme: plain inline styles, both languages.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#0d1012", color: "#e4e8eb", fontFamily: "system-ui, sans-serif" }}>
        <title>SEMTECH ACADEMY</title>
        <main style={{ maxWidth: 480, padding: 24 }}>
          <h1 style={{ fontSize: 20, margin: "0 0 8px" }}>Something went wrong</h1>
          <p style={{ color: "#a1abb3", lineHeight: 1.5, margin: "0 0 4px" }}>The page could not be loaded. Your saved data is not affected.</p>
          <p lang="id" style={{ color: "#a1abb3", lineHeight: 1.5, margin: "0 0 16px" }}>Terjadi kesalahan. Halaman tidak dapat dimuat. Data yang tersimpan tidak terpengaruh.</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ background: "#4fc1dc", color: "#04212a", border: 0, borderRadius: 6, padding: "8px 14px", fontWeight: 600, cursor: "pointer" }}
          >
            Try again / Coba lagi
          </button>
        </main>
      </body>
    </html>
  );
}
