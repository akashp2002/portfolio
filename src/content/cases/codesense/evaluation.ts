import type { CaseStudy } from "../types.ts";

export const evaluation: CaseStudy["evaluation"] = [
  { title: "84 automated tests", text: "They cover renames, guardrails, sign-in security, background jobs and code parsing.", file: "Backend/tests/" },
  { title: "Blocked actions are logged", text: "When I asked for a Git branch during the editing phase, the server refused. Refusals go to an audit log.", file: "Backend/src/codesense/guardrails.py" },
  { title: "A health check for the parts", text: "One endpoint checks both databases, the worker and that an AI key is set.", file: "Backend/src/codesense/api.py" },
  { title: "What's missing", text: "There's no search accuracy test and no automated pipeline on GitHub yet. My other two projects have both, and they come next here." },
];
