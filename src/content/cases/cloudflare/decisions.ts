import type { CaseStudy } from "../types.ts";
import { reranking } from "../../metrics.ts";

export const decisions: CaseStudy["decisions"] = [
  { question: "Why two kinds of search?", answer: "People ask about names, dates and figures. Keyword search is strong there, and vector search catches questions worded differently from the report.", tradeoff: "On this benchmark, keyword search ranked the right report first more often than hybrid search before reranking (95.7% versus 91.3%). Reranking only keyword results is my next experiment.", file: "backend/rag/retrieval.py" },
  { question: "Why Reciprocal Rank Fusion?", answer: "The two searches score on different scales. Adding those raw scores directly would favor the larger scale. Rank fusion ignores the scores and uses each passage's position in the list.", file: "backend/rag/retrieval.py" },
  { question: "Why a cross-encoder?", answer: `Vector search compares the question and passage embeddings. A cross-encoder reads the question and the passage together, which costs extra time. I limited it to the top ${reranking.candidates}. It puts the right passage first in ${reranking.passageAfter} of questions, up from ${reranking.passageBefore}.`, file: "backend/rag/reranking.py" },
  { question: "Why add the date to every passage?", answer: "A passage about a bad rule doesn't say which outage it belongs to. With the report's title and date on each one, “July 2, 2019” finds the right report.", file: "backend/rag/text.py" },
  { question: "Why check the year in code?", answer: "When the question names one or more years, code checks the selected passages and their metadata. If none of those years appear, it skips the answer-generation model.", tradeoff: "One matching year is enough to pass. The check cannot confirm the exact day or incident.", file: "backend/rag/generation.py" },
  { question: "How does it handle attacks?", answer: "Hidden characters are removed, known tricks are blocked and answers are watched for leaks.", tradeoff: "Pattern checks can be worded around, so they're one layer of several.", file: "backend/rag/guardrails.py" },
];
