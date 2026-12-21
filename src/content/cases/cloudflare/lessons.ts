import type { CaseStudy } from "../types.ts";
import { retrieval, reranking, answerQuality } from "../../metrics.ts";

export const lessons: CaseStudy["lessons"] = {
  learned: [
    { title: "Small tests hide problems", text: `Search looked nearly solved with ${retrieval.initialReports} reports. The real weakness appeared at ${retrieval.reports}.` },
    { title: "Metadata helped retrieval", text: `Top-1 report retrieval rose from ${retrieval.baseline} to ${retrieval.final} after adding metadata, changing tokenization and reducing the reranking pool.` },
    { title: "Measure the wrapper too", text: `About half of the reranking time was the library around the model. Calling the model directly took it from ${reranking.baselineSeconds} to ${reranking.directSeconds.toFixed(1)} seconds.` },
  ],
  next: [
    "Rerank keyword results alone, to find out whether vector search earns its place here.",
    "Check full dates, not only years.",
    `Grow the answer test beyond ${answerQuality.perGroup * 2} questions.`,
  ],
};
