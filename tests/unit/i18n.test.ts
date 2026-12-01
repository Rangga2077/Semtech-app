import { describe, expect, it } from "vitest";
import en from "@/lib/i18n/messages/en.json";
import id from "@/lib/i18n/messages/id.json";
import { isLocale, negotiateLocale } from "@/lib/i18n/config";

function keyPaths(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object") return [prefix];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    keyPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}

function leaves(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (value === null || typeof value !== "object") return [];
  return Object.values(value as Record<string, unknown>).flatMap(leaves);
}

describe("message catalogues", () => {
  it("English and Indonesian define exactly the same keys", () => {
    expect(keyPaths(id).sort()).toEqual(keyPaths(en).sort());
  });

  it("has no empty translations", () => {
    for (const text of [...leaves(en), ...leaves(id)]) {
      expect(text.trim()).not.toBe("");
    }
  });
});

describe("negotiateLocale", () => {
  it("falls back to English with no header", () => {
    expect(negotiateLocale(null)).toBe("en");
    expect(negotiateLocale("")).toBe("en");
  });

  it("prefers Indonesian when ranked first", () => {
    expect(negotiateLocale("id-ID,id;q=0.9,en;q=0.8")).toBe("id");
  });

  it("maps the legacy 'in' code to Indonesian", () => {
    expect(negotiateLocale("in-ID")).toBe("id");
  });

  it("honours q-values rather than order", () => {
    expect(negotiateLocale("en;q=0.4,id;q=0.9")).toBe("id");
  });

  it("skips unsupported languages", () => {
    expect(negotiateLocale("zh-TW,zh;q=0.9,id;q=0.5")).toBe("id");
    expect(negotiateLocale("fr-FR")).toBe("en");
  });

  it("validates locale values", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("id")).toBe(true);
    expect(isLocale("ID")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});
