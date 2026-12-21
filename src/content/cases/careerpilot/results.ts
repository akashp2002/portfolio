import type { CaseStudy } from "../types.ts";
import { ranking, agentTests } from "../../metrics.ts";

export const results: CaseStudy["results"] = {
  intro: "Each result compares the system before and after a change. I kept what worked best, not what was most complex.",
  items: [
    {
      kind: "bars",
      title: `Ranking quality (${ranking.metric}, where 1 is a perfect order)`,
      note: "I held out one candidate at a time when fitting the weights. I designed the language rule with all profiles in view. The cross-encoder and language rule were separate experiments using the same fitted weights.",
      max: 1,
      rows: [
        { label: "First version", value: ranking.baseline, text: ranking.baseline.toFixed(3), tone: "before" },
        { label: "New signals, weights set by hand", value: ranking.manual, text: ranking.manual.toFixed(3) },
        { label: "Better embedding model, learned weights", value: ranking.fitted, text: ranking.fitted.toFixed(3) },
        { label: "Plus a cross-encoder", value: ranking.crossEncoder, text: ranking.crossEncoder.toFixed(3) },
        { label: "Learned weights plus a language rule", value: ranking.final, text: ranking.final.toFixed(3), tone: "used" },
      ],
    },
    {
      kind: "table",
      title: `The whole agent (${agentTests.scenarios} scenarios in a made-up job market)`,
      note: "The same scenarios guided the fixes and measured their effect. One backend search still failed to try the title “Python Developer”. Recorded replies limit what these tests can tell us about live requests.",
      columns: ["Measure", "Before", "After"],
      rows: [
        { cells: ["Scenarios that succeeded", `${agentTests.baseline} of ${agentTests.scenarios}`, `${agentTests.final} of ${agentTests.scenarios}`] },
        { cells: ["Jobs shown that broke none of the user's rules", "95.7%", "100%"] },
        { cells: ["Good matches that held up", "93.2%", "96.9%"] },
      ],
    },
    {
      kind: "table",
      title: "Choosing jobs and proof",
      columns: ["Measure", "Before", "After"],
      rows: [
        { cells: ["Good jobs the agent chose to read", "6 of 14", "14 of 14"] },
        { cells: ["Weak evidence wrongly shown as proof", "11 of 11", "0 of 11"] },
        { cells: ["Real proof wrongly called weak", "0 of 19", "1 of 19"] },
      ],
    },
    {
      kind: "table",
      title: "Reading job posts (8 labelled postings)",
      columns: ["Measure", "Before", "After"],
      rows: [
        { cells: ["Listed skills that were right", "85%", "94%"] },
        { cells: ["Years of experience read correctly", "88%", "100%"] },
        { cells: ["Seniority read correctly", "50%", "88%"] },
        { cells: ["Employment type read correctly", "62%", "100%"] },
      ],
    },
    { kind: "text", title: "Fewer AI calls", text: "Explanations are written only when someone opens a job card, so a search spends nothing on jobs nobody reads." },
  ],
  caveat: `The ranking test covers ${ranking.candidates} synthetic profiles and ${ranking.postings} real postings. ${ranking.limitation} The evidence test covers 30 pairs. Agent scenarios use ${agentTests.configuration} to compare versions.`,
};
