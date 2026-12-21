// Sources: the repository's code, docs/ARCHITECTURE.md and docs/DEVELOPMENT.md at commit 7a652b4.
import type { CaseStudy } from "./types.ts";
import { overview } from "./careerpilot/overview.ts";
import { architecture } from "./careerpilot/architecture.ts";
import { workflow } from "./careerpilot/workflow.ts";
import { decisions } from "./careerpilot/decisions.ts";
import { results } from "./careerpilot/results.ts";
import { evaluation } from "./careerpilot/evaluation.ts";
import { deployment } from "./careerpilot/deployment.ts";
import { lessons } from "./careerpilot/lessons.ts";

export const careerpilot: CaseStudy = {
  ...overview,
  architecture,
  workflow,
  decisions,
  results,
  evaluation,
  deployment,
  lessons,
};
