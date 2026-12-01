/**
 * Writes supabase/seed.sql from the bundled curriculum.
 *   npm run db:seed:generate          write the file
 *   npm run db:seed:generate -- --check   fail if the file is out of date
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { generateSeedSql } from "../src/features/curriculum/seed";

const target = join(process.cwd(), "supabase", "seed.sql");
const sql = generateSeedSql();

if (process.argv.includes("--check")) {
  let current = "";
  try {
    current = readFileSync(target, "utf8");
  } catch {
    // missing file counts as out of date
  }
  if (current !== sql) {
    console.error("supabase/seed.sql is out of date. Run: npm run db:seed:generate");
    process.exit(1);
  }
  console.log("supabase/seed.sql is up to date.");
} else {
  writeFileSync(target, sql, "utf8");
  console.log(`Wrote ${target} (${sql.length.toLocaleString()} bytes).`);
}
