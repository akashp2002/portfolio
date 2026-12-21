import type { CaseStudy } from "../types.ts";
import { renameDiff, renameEdits } from "./rename.ts";

export const results: CaseStudy["results"] = {
  intro: "I haven't run a formal benchmark on CodeSense, so this shows what the engineering changed, not a score.",
  items: [
    { kind: "text", title: "Renames that follow the code", text: `I ran its rename tool on a copy of CareerPilot. It changed ${renameEdits} places in ${renameDiff.length} files, including the imports and the tests.` },
    { kind: "text", title: "Fewer AI calls", text: "Plain renames and “where is it defined?” questions skip the agent loop. They're exact, and they save the free AI quota." },
    { kind: "text", title: "Faster updates", text: "After an approved change, only the changed files are indexed again, not the whole project." },
  ],
};
