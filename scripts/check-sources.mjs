// Checks that every source file named in a case study exists in that project's repository.
// Usage: node --experimental-strip-types scripts/check-sources.mjs <folder with the cloned repositories>
import { execFileSync } from "node:child_process";
import { revisionFor, sourcesFor } from "../src/content/evidence.ts";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { cases } from "../src/content/cases/index.ts";
import { ranking, agentTests, retrieval, answerQuality, reranking } from "../src/content/metrics.ts";
import { renameDiff } from "../src/content/cases/codesense/rename.ts";

const folder = process.argv[2] ?? "..";
const evidence = {
  careerpilot: [ranking.source, ranking.evaluator, agentTests.evaluator, ...renameDiff.map(({ file }) => file)],
  "cloudflare-assistant": [retrieval.source, retrieval.dataset, retrieval.heldOutCheck, answerQuality.source, reranking.source],
};
let missing = 0;

function* files(value) {
  if (Array.isArray(value)) for (const item of value) yield* files(item);
  else if (value && typeof value === "object") {
    if (typeof value.file === "string") yield value.file;
    for (const item of Object.values(value)) yield* files(item);
  }
}

for (const study of cases) {
  let repo = join(folder, study.repo.split("/").pop());
  if (study.slug === "cloudflare-assistant" && !existsSync(repo)) repo = join(folder, "Rag_Cloudflare");
  const revision = revisionFor(study.repo);
  const tracked = execFileSync("git", ["-C", repo, "ls-tree", "-r", "--name-only", revision], { encoding: "utf8" }).split("\n");
  const linked = sourcesFor(study.repo).map(({ file }) => file.split("#")[0]);
  const paths = [...new Set([...files(study), ...linked, ...(evidence[study.slug] ?? [])])];
  for (const path of paths) {
    if (path.endsWith("/") ? tracked.some((file) => file.startsWith(path)) : tracked.includes(path)) continue;
    missing += 1;
    console.log(`Missing in ${study.slug}: ${path}`);
  }
  console.log(`${study.slug}: ${paths.length} source files checked`);
}
process.exit(missing ? 1 : 0);
