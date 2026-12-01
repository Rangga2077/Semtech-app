/**
 * Re-checks every link in the resource library (curated resources and
 * lesson references):
 *   npx tsx scripts/verify-resources.ts
 * Prints HTTP status, final URL and page title for each, and exits with 1
 * if any link failed. It only reports: update `verifiedOn` in
 * src/data/resources/catalog.ts (or the lesson file) after checking a page
 * by hand. Some sites (e.g. Khan Academy) answer scripts with a bot check;
 * those still need a look in a browser.
 */
import { library } from "../src/features/resources/library";

const USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) SemtechAcademyLinkCheck/1.0";

async function check(url: string): Promise<{ status: number | string; finalUrl: string; title: string }> {
  try {
    const response = await fetch(url, { redirect: "follow", headers: { "user-agent": USER_AGENT }, signal: AbortSignal.timeout(25_000) });
    const html = await response.text();
    const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1]?.replace(/\s+/g, " ").trim().slice(0, 80) ?? "-";
    return { status: response.status, finalUrl: response.url, title };
  } catch (error) {
    return { status: error instanceof Error ? error.name : "error", finalUrl: url, title: "-" };
  }
}

/** Pages that answer scripts with a bot check instead of the content (not a dead link). */
const BOT_CHECK = /attention required|just a moment|client challenge|access denied/i;

async function main() {
  let failed = 0;
  let manual = 0;
  // A few at a time, to be polite to the publishers.
  const queue = [...library];
  const workers = Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const resource = queue.shift()!;
      const result = await check(resource.url);
      const botCheck = BOT_CHECK.test(result.title);
      const ok = typeof result.status === "number" && result.status < 400 && !botCheck;
      if (botCheck) manual++;
      else if (!ok) failed++;
      const moved = result.finalUrl !== resource.url ? ` → ${result.finalUrl}` : "";
      const label = ok ? "ok   " : botCheck ? "CHECK" : "FAIL ";
      console.log(`${label} ${result.status} ${resource.url}${moved} | ${result.title}`);
    }
  });
  await Promise.all(workers);
  console.log(`\n${library.length - failed - manual} ok, ${manual} behind a bot check (open them in a browser), ${failed} failed.`);
  process.exit(failed ? 1 : 0);
}

void main();
