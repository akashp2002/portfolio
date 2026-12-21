import type { CaseStudy } from "../types.ts";

export const workflow: CaseStudy["workflow"] = {
  intro: "The first two are real questions I asked the live system on 14 December 2026. The demo uses the merged ranking directly. The full pipeline reranks passages before selection. If a question names years and none appears in the selected passages or their metadata, the system skips answer generation.",
  diagram: {
    summary:
      "A question is checked, and rewritten if it's a follow-up. Keyword and vector search run on it, their rankings are merged, and the best passages are selected with optional reranking. When a question specifies years, at least one must appear in the selected passages or their metadata for answer generation to proceed. Otherwise the model writes an answer, which is sent with its sources.",
    cols: { wide: 5, small: 3 },
    nodes: [
      { id: "check", label: "Input checks", tech: "Guardrails", kind: "code", wide: [1, 1], small: [1, 1] },
      { id: "rewrite", label: "Rewrite", tech: "Follow-ups only", kind: "ai", wide: [1, 2], small: [1, 2] },
      { id: "bm25", label: "Keywords", tech: "BM25", kind: "code", wide: [2, 1], small: [2, 1] },
      { id: "vector", label: "Vector search", tech: "bge-small", kind: "model", wide: [2, 2], small: [2, 2] },
      { id: "fuse", label: "Rank fusion", tech: "Hybrid search", kind: "code", wide: [3, 1], small: [3, 1] },
      { id: "rerank", label: "Select top 3", tech: "Optional rerank", kind: "code", wide: [4, 1], small: [3, 2] },
      { id: "year", label: "Check the year", tech: "Code", kind: "code", wide: [4, 2], small: [3, 3] },
      { id: "refuse", label: "Decline", tech: "Skip generation", kind: "code", wide: [3, 2], small: [2, 3] },
      { id: "answer", label: "Answer", tech: "gpt-oss-120b", kind: "ai", wide: [5, 2], small: [3, 4] },
      { id: "send", label: "Send", tech: "With sources", kind: "person", wide: [5, 1], small: [2, 4] },
    ],
    edges: [
      { from: "check", to: "rewrite", dashed: true, condition: "Follow-up question" },
      { from: "check", to: "bm25", condition: "No conversation history" },
      { from: "check", to: "vector", condition: "No conversation history" },
      { from: "rewrite", to: "bm25", dashed: true },
      { from: "rewrite", to: "vector", dashed: true },
      { from: "bm25", to: "fuse" },
      { from: "vector", to: "fuse" },
      { from: "fuse", to: "rerank" },
      { from: "rerank", to: "year" },
      { from: "year", to: "refuse", dashed: true, condition: "Years requested but none found" },
      { from: "year", to: "answer", condition: "No year requested or at least one found" },
      { from: "answer", to: "send" },
    ],
  },
  scenarios: [
    {
      label: "A made-up outage",
      steps: [
        { node: "check", title: "“What happened in the March 3, 2026 outage?”", text: "The question passes the input checks. The system still needs evidence from the reports.", writes: "the question to search" },
        { node: ["bm25", "vector"], title: "Both searches run", text: "Keyword search puts a report from March 3, 2013 first: the same day, the wrong year.", writes: "top keyword score 15.06" },
        { node: "fuse", title: "The rankings are merged", text: "Every passage here is about a different outage. Nothing in the scores says so.", writes: "one merged list" },
        { node: "rerank", title: "The top passages are kept", text: "The best three go forward. On the live demo the reranker is off, so the merged order is used as it is.", writes: "3 passages" },
        { node: "year", title: "Code checks the year", text: "The question says 2026. None of the three passages are about 2026.", writes: "missing year: 2026" },
        { node: "refuse", title: "It declines", text: "“I couldn't find this in the Cloudflare incident reports I have.” The answer-generation model was never called.", writes: "no sources" },
      ],
    },
    {
      label: "A real outage",
      steps: [
        { node: "check", title: "“How long did the January 22, 2026 route leak last?”", text: "The question passes the safety checks.", writes: "the question to search" },
        { node: ["bm25", "vector"], title: "Both searches run", text: "All the top hits from both searches are from the right report.", writes: "two ranked lists" },
        { node: "fuse", title: "The rankings are merged", text: "A passage that ranks well in both lists rises to the top.", writes: "top merged score 0.041" },
        { node: "rerank", title: "The top passages are kept", text: "The top three passages go to the year check.", writes: "3 passages" },
        { node: "year", title: "Code checks the year", text: "The passages are about 2026, so it can go on.", writes: "the years match" },
        { node: "answer", title: "The model answers", text: "It sees the passages and the question, and is told to use nothing else.", writes: "the answer, word by word" },
        { node: "send", title: "The answer goes out", text: "25 minutes, with a link to Cloudflare's own report.", writes: "1 source" },
      ],
    },
    {
      label: "A follow-up",
      steps: [
        { node: "check", title: "“What caused it?”", text: "The earlier messages come from the visitor's browser, so they're checked too.", writes: "the question and recent messages" },
        { node: "rewrite", title: "The question is rewritten", text: "A small model replaces “it” with the outage you were asking about. The result is checked again.", writes: "a full question" },
        { node: ["bm25", "vector"], title: "Both searches run", text: "They search for the full question. From here it's the same path as any other question.", writes: "two ranked lists" },
      ],
    },
  ],
};
