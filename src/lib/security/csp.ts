/**
 * Content-Security-Policy for every page. Scripts need the per-request
 * nonce (Next adds it to its own script tags), so injected markup cannot
 * run script. Styles allow inline attributes because React style props,
 * KaTeX and Recharts use them. There is deliberately no
 * `upgrade-insecure-requests`: on the LAN the academy is plain http.
 */
export function buildCsp({ nonce, dev, supabaseUrl }: { nonce: string; dev: boolean; supabaseUrl?: string | null }): string {
  const connect = ["'self'"];
  if (supabaseUrl) {
    try {
      const origin = new URL(supabaseUrl);
      connect.push(origin.origin, `${origin.protocol === "https:" ? "wss" : "ws"}://${origin.host}`);
    } catch {
      // Malformed URL: the app runs in demo mode anyway.
    }
  }
  if (dev) connect.push("ws:", "wss:"); // hot reload

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", ...(dev ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:"],
    "font-src": ["'self'", "data:"],
    "connect-src": connect,
    "worker-src": ["'self'"],
    "manifest-src": ["'self'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(" ")}`)
    .join("; ");
}

/** 128 random bits, base64. Works in the Edge and Node runtimes. */
export function createNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}
