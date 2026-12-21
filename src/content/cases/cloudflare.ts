// Sources: the repository's code and README at commit 61622a1, plus two questions asked on the live demo on 14 December 2026.
import type { CaseStudy } from "./types.ts";
import { overview } from "./cloudflare/overview.ts";
import { architecture } from "./cloudflare/architecture.ts";
import { workflow } from "./cloudflare/workflow.ts";
import { decisions } from "./cloudflare/decisions.ts";
import { results } from "./cloudflare/results.ts";
import { evaluation } from "./cloudflare/evaluation.ts";
import { deployment } from "./cloudflare/deployment.ts";
import { lessons } from "./cloudflare/lessons.ts";

export const cloudflare: CaseStudy = {
  ...overview,
  architecture,
  workflow,
  decisions,
  results,
  evaluation,
  deployment,
  lessons,
};
