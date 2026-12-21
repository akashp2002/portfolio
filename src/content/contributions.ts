export const contributions = [
  {
    id: "sentence-transformers",
    project: "Hugging Face · Sentence Transformers",
    status: "Merged",
    terms: ["open source", "open-source", "sentence transformers", "hugging face"],
    source: { label: "Sentence Transformers #4652", href: "https://github.com/huggingface/sentence-transformers/pull/4652" },
    summary: "I removed repeated NDCG calculations from the retrieval evaluator. Scoring pre-ranked results across five cutoffs was 3.8× faster, with identical metrics.",
    detail: "Median CPU time fell from 195.41 ms to 50.77 ms over 10 runs on 1,000 synthetic queries. This measures scoring only.",
  },
  {
    id: "flagembedding",
    project: "FlagEmbedding",
    status: "Proposed",
    terms: ["open source", "open-source", "flagembedding"],
    source: { label: "FlagEmbedding #1670", href: "https://github.com/FlagOpen/FlagEmbedding/pull/1670" },
    summary: "I proposed reusing the embeddings computed while checking which batch size fits in memory. This avoids running the model twice on the first batch.",
    detail: "",
  },
];

export const mergedContribution = contributions.find(({ status }) => status === "Merged")!;
