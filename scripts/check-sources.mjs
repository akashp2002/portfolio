// Checks that every source file named in a case study exists in that project's repository.
// Usage: node --experimental-strip-types scripts/check-sources.mjs <folder with the cloned repositories>
import { existsSync } from "node:fs";
import { join } from "node:path";
import { careerpilot } from "../src/content/cases/careerpilot.ts";
import { cloudflare } from "../src/content/cases/cloudflare.ts";
import { codesense } from "../src/content/cases/codesense.ts";

const folder = process.argv[2];
let missing = 0;

function* files(value) {
  if (Array.isArray(value)) for (const item of value) yield* files(item);
  else if (value && typeof value === "object") {
    if (typeof value.file === "string") yield value.file;
    for (const item of Object.values(value)) yield* files(item);
  }
}

for (const study of [careerpilot, cloudflare, codesense]) {
  const repo = join(folder, study.repo.split("/").pop());
  const paths = [...new Set(files(study))];
  for (const path of paths) {
    if (existsSync(join(repo, path))) continue;
    missing += 1;
    console.log(`Missing in ${study.slug}: ${path}`);
  }
  console.log(`${study.slug}: ${paths.length} source files checked`);
}
process.exit(missing ? 1 : 0);
