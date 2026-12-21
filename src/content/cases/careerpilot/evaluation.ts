import type { CaseStudy } from "../types.ts";
import { ranking, agentTests } from "../../metrics.ts";

export const evaluation: CaseStudy["evaluation"] = [
  { title: "Ranking checks for automatic releases", text: `The ranker is scored on ${ranking.matches} graded matches. The check fails if a metric drops beyond its tolerance or more unsuitable jobs are recommended.`, file: ranking.evaluator },
  { title: "Agent regression tests", text: `${agentTests.scenarios} scenarios use simulated jobs and recorded replies, including cases with failing job boards. Rules grade the results.`, file: agentTests.evaluator },
  { title: "Bad AI replies are part of the tests", text: "Tests feed each step empty, broken and invented replies, and job posts that try to give the AI orders.", file: "backend/tests/test_ai_misbehaving.py" },
  { title: "Model call metadata", text: "Step, model, time, tokens and result are kept for 30 days. A report shows which step is slow or failing.", file: "backend/app/core/ai_log.py" },
  { title: "The agent shows its work", text: "Users see a timeline of what it tried, what it found and why it searched again.", file: "backend/app/agents/history.py" },
];
