import { createHash } from "node:crypto";

/**
 * Fixed UUID namespace for SEMTECH ACADEMY content. Never change it: every
 * seeded row id, and every progress row that points at one, derives from it.
 */
export const CONTENT_NAMESPACE = "4f0b6c2e-8d1a-5b3e-9c47-2a6e1d9f0b31";

function uuidToBytes(uuid: string): Buffer {
  return Buffer.from(uuid.replace(/-/g, ""), "hex");
}

/** RFC 9562 UUID version 5 (SHA-1, name-based). */
export function uuidV5(name: string, namespace: string = CONTENT_NAMESPACE): string {
  const hash = createHash("sha1").update(uuidToBytes(namespace)).update(name, "utf8").digest();
  const bytes = Buffer.from(hash.subarray(0, 16));
  bytes[6] = (bytes[6]! & 0x0f) | 0x50; // version 5
  bytes[8] = (bytes[8]! & 0x3f) | 0x80; // RFC variant
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * Stable database ids for curriculum rows, derived from slugs. The app
 * renders content from the bundled source and uses these ids to link
 * progress rows to the seeded lessons table.
 */
export const contentId = {
  track: (slug: string) => uuidV5(`track:${slug}`),
  module: (slug: string) => uuidV5(`module:${slug}`),
  lesson: (slug: string) => uuidV5(`lesson:${slug}`),
  quiz: (lessonSlug: string) => uuidV5(`quiz:${lessonSlug}`),
  question: (lessonSlug: string, index: number) => uuidV5(`question:${lessonSlug}:${index}`),
  resource: (url: string) => uuidV5(`resource:${url}`),
  project: (slug: string) => uuidV5(`project:${slug}`),
};
