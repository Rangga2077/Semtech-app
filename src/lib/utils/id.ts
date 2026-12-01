/**
 * Random UUID v4 that also works on insecure origins. crypto.randomUUID()
 * is only available in secure contexts (https or localhost), but the phone
 * opens the academy over plain http on the LAN or tailnet, where
 * crypto.getRandomValues() is still available.
 */
export function randomId(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
