// Sources: the repository's code at commit 0f6830c. The rename output was made by running its own tool on a copy of CareerPilot.
import type { CaseStudy } from "./types.ts";
import { overview } from "./codesense/overview.ts";
import { architecture } from "./codesense/architecture.ts";
import { workflow } from "./codesense/workflow.ts";
import { decisions } from "./codesense/decisions.ts";
import { results } from "./codesense/results.ts";
import { evaluation } from "./codesense/evaluation.ts";
import { deployment } from "./codesense/deployment.ts";
import { lessons } from "./codesense/lessons.ts";
export { renameDiff } from "./codesense/rename.ts";

export const codesense: CaseStudy = {
  ...overview,
  architecture,
  workflow,
  decisions,
  results,
  evaluation,
  deployment,
  lessons,
};
