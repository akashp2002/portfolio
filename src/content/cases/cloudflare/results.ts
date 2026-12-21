import type { CaseStudy } from "../types.ts";
import { retrieval, reranking, answerQuality, cpuTrials, refusalResult } from "../../metrics.ts";

export const results: CaseStudy["results"] = {
  intro: `I tested retrieval on ${retrieval.questions} answerable questions. Finding the right report, finding the right passage and generating a correct answer are three separate checks. ${retrieval.limitation}`,
  items: [
    {
      kind: "table",
      title: "What fixed the search",
      note: "How often the right report comes first, after reranking.",
      columns: ["Change", "Right report first"],
      rows: [
        { cells: ["Before", retrieval.baseline] },
        { cells: ["Title and date on each passage, better tokenizer", retrieval.indexedHeaders] },
        { cells: ["Titles and dates given to the reranker too", retrieval.rerankedHeaders] },
        { cells: [`Rerank ${reranking.candidates} passages instead of ${reranking.initialCandidates}`, retrieval.final], used: true, tag: "Used" },
      ],
    },
    {
      kind: "table",
      title: "Reranking time and passage precision",
      note: `Mean reranking time on ${reranking.cpuThreads} CPU threads for ${reranking.timedQuestions} questions. Passage precision uses all ${retrieval.questions} questions.`,
      columns: ["Setup", "Time", "Right passage first"],
      rows: cpuTrials.map(({ setup, seconds, precision, tag }) => ({
        cells: [setup, `${seconds} s`, precision], tag, used: tag === "Used",
      })),
    },
    {
      kind: "bars",
      title: "Answer quality",
      note: `A separate language model judged correctness and source support on ${answerQuality.perGroup} answerable questions. The API’s refusal check scored a second set after the date fix. ${refusalResult}`,
      max: answerQuality.perGroup,
      rows: [
        { label: "Answers judged correct", value: answerQuality.correct, text: `${answerQuality.correct} of ${answerQuality.perGroup}`, tone: "used" },
        { label: "Answers backed by their sources", value: answerQuality.supported, text: `${answerQuality.supported} of ${answerQuality.perGroup}`, tone: "used" },
        { label: "Unanswerable questions refused", value: answerQuality.refused, text: `${answerQuality.refused} of ${answerQuality.perGroup}`, tone: "used" },
      ],
    },
  ],
  caveat: `I tuned the full pipeline on the retrieval benchmark. Top-1 report retrieval scored ${retrieval.final} on that set and ${retrieval.heldOut} in the held-out check. The answer tests used the full pipeline with reranking. One question changes each group’s score by about ${(100 / answerQuality.perGroup).toFixed(1)} percentage points.`,
};
