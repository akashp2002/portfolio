import { agentTests, ranking, retrieval } from "./metrics.ts";
import { projects } from "./projects.ts";

const revisions = new Map<string, string>([
  [projects.careerpilot.repo, "7a652b46638b23e5db8dae848db9a8b42a20d5f8"],
  [projects.cloudflare.repo, "61622a1a7006310a03689f9ab0757e01e6a69abf"],
  [projects.codesense.repo, "0f6830cf6839a11babb51c317c3ee07e59621796"],
]);

export function revisionFor(repo: string) {
  const revision = revisions.get(repo);
  if (!revision) throw new Error(`Missing evidence revision for ${repo}`);
  return revision;
}

export function sourceUrl(repo: string, file: string) {
  return `${repo}/${file.endsWith("/") ? "tree" : "blob"}/${revisionFor(repo)}/${file}`;
}

export const evidence = {
  [projects.careerpilot.repo]: [
    { label: "Ranking results", file: ranking.source + "#L148-L159" },
    { label: "Ranking evaluator", file: ranking.evaluator },
    { label: "Agent scenarios", file: agentTests.evaluator },
    { label: "AWS deployment", file: ".github/workflows/cd.yml" },
  ],
  [projects.cloudflare.repo]: [
    { label: "Retrieval benchmark", file: retrieval.source + "#retrieval-benchmark" },
    { label: "Test questions", file: retrieval.dataset },
    { label: "Held-out evaluation", file: retrieval.heldOutCheck },
    { label: "CPU timings", file: retrieval.source + "#reranker-latency-on-cpu" },
  ],
  [projects.codesense.repo]: [
    { label: "Rename tests", file: "Backend/tests/test_refactor.py" },
    { label: "Diff approval check", file: "Backend/src/codesense/api.py#L665-L680" },
    { label: "Tool permissions", file: "Backend/src/codesense/mcp/server.py" },
  ],
} satisfies Record<string, { label: string; file: string }[]>;

export function sourcesFor(repo: string) {
  return evidence[repo as keyof typeof evidence];
}
