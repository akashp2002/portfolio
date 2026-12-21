import type { CaseStudy } from "../types.ts";
import { retrieval, answerQuality } from "../../metrics.ts";

export const evaluation: CaseStudy["evaluation"] = [
  { title: "A sample checked by hand", text: `${retrieval.questions} questions, some written by me and the rest by AI. I checked 40 generated questions by hand and found all 40 valid.`, file: retrieval.dataset },
  { title: "Retrieval thresholds in CI", text: "The retrieval check fails if any of eight metrics falls below its configured minimum.", file: "backend/evaluation/quality_thresholds.json" },
  { title: "I tested my own test", text: "Settings tuned on some questions were scored on others, to see how much tuning flattered the results.", file: retrieval.heldOutCheck },
  { title: "Two separate answer tests", text: `A different model grades answers to ${answerQuality.perGroup} questions against references and cited sources. The API checks refusals on ${answerQuality.perGroup} unanswerable questions.`, file: answerQuality.source },
  { title: "Answers can be traced", text: "LangSmith records each step. Visitors get a similar view next to every answer.", file: "frontend/src/components/RetrievalTrace.jsx" },
];
