import { projects } from "./projects.ts";
import { ranking, retrieval } from "./metrics.ts";
import { renameDiff, renameEdits } from "./cases/codesense/rename.ts";

export const shotSeconds = 4;

// A null step shows the actual project screenshot or rename diff.
export const chapters = [
  {
    project: projects.careerpilot,
    shots: [
      { step: null, caption: "CareerPilot quotes the resume and flags weak evidence for a job match." },
      { step: 0, caption: "The planner tests search terms on job boards before choosing a search plan." },
      { step: 2, caption: "Code checks every extracted skill against the original job posting." },
      { step: 3, caption: `I tested the job ranker on ${ranking.matches} graded matches.` },
      { step: 5, caption: "Here, the jobs require too much experience. The agent broadens its search and skips senior titles." },
    ],
  },
  {
    project: projects.cloudflare,
    shots: [
      { step: null, caption: `The assistant searches ${retrieval.reports} incident reports and cites its sources.` },
      { step: 0, caption: "Example question — “What happened in the March 3, 2026 outage?”" },
      { step: 1, caption: "The top keyword hit describes March 3, 2013. The day matches, but the year is wrong." },
      { step: 4, caption: "The system checks the three selected passages. None mention the requested year." },
      { step: 5, caption: "The assistant declines the question before calling the answer-generation model." },
    ],
  },
  {
    project: projects.codesense,
    shots: [
      { step: 1, caption: "CodeSense receives a request to rename client_ip to visitor_ip." },
      { step: 3, caption: "The rename tool works on a separate copy and follows the symbol through imports." },
      { step: null, caption: `The rename made ${renameEdits} edits across ${renameDiff.length} files. One change per file is shown.` },
      { step: 4, caption: "Output checks block oversized diffs and potential secrets before review." },
      { step: 5, caption: "Approval is tied to a fingerprint of the diff. If the changes differ, publication stops." },
    ],
  },
] as const;

export const chapterSeconds = chapters[0].shots.length * shotSeconds;
export const tourSeconds = chapters.length * chapterSeconds;
