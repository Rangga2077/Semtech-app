import { describe, expect, it } from "vitest";
import { DEFAULT_OLLAMA_URL, getOllamaConfig, parseOllamaBaseUrl } from "@/lib/ai/ollama-config";

describe("parseOllamaBaseUrl", () => {
  it("defaults to the loopback address", () => {
    expect(parseOllamaBaseUrl(undefined)).toBe(DEFAULT_OLLAMA_URL);
    expect(parseOllamaBaseUrl("  ")).toBe(DEFAULT_OLLAMA_URL);
  });

  it("accepts loopback hosts and strips paths", () => {
    expect(parseOllamaBaseUrl("http://localhost:11434/")).toBe("http://localhost:11434");
    expect(parseOllamaBaseUrl("http://127.0.0.1:11434/api")).toBe("http://127.0.0.1:11434");
    expect(parseOllamaBaseUrl("http://[::1]:11434")).toBe("http://[::1]:11434");
  });

  it.each([
    "http://0.0.0.0:11434",
    "http://192.168.1.20:11434",
    "http://100.101.102.103:11434",
    "http://laptop.tailnet.ts.net:11434",
    "http://127.0.0.1.evil.example:11434",
  ])("rejects non-loopback host %s", (url) => {
    expect(() => parseOllamaBaseUrl(url)).toThrow(/this machine/);
  });

  it("rejects other protocols and garbage", () => {
    expect(() => parseOllamaBaseUrl("ftp://127.0.0.1")).toThrow(/http/);
    expect(() => parseOllamaBaseUrl("not a url")).toThrow(/valid URL/);
  });
});

describe("getOllamaConfig", () => {
  it("uses safe defaults: concurrency of one", () => {
    const config = getOllamaConfig({} as NodeJS.ProcessEnv);
    expect(config.maxConcurrency).toBe(1);
    expect(config.contextLength).toBe(4096);
    expect(config.preferredModel).toBeNull();
  });

  it("clamps out-of-range values", () => {
    const config = getOllamaConfig({
      OLLAMA_MAX_CONCURRENCY: "50",
      OLLAMA_CONTEXT_LENGTH: "-3",
      OLLAMA_TIMEOUT_MS: "abc",
    } as unknown as NodeJS.ProcessEnv);
    expect(config.maxConcurrency).toBe(4);
    expect(config.contextLength).toBe(4096);
    expect(config.requestTimeoutMs).toBe(120_000);
  });
});
