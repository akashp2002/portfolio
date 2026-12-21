// Keep independent experiments separate even when their rounded scores coincide.
export const ranking = {
  metric: "NDCG@10",
  baseline: 0.68,
  manual: 0.883,
  fitted: 0.914,
  crossEncoder: 0.893,
  final: 0.94,
  candidates: 6,
  postings: 55,
  matches: 330,
  configuration: "BGE embeddings, learned weights and a programming-language rule",
  limitation: "I designed the language rule after seeing all the profiles, so the gain may be smaller for new candidates.",
  source: "docs/DEVELOPMENT.md",
  evaluator: "backend/evals/run_ranking_eval.py",
} as const;

export const agentTests = {
  baseline: 42,
  final: 47,
  scenarios: 48,
  configuration: "simulated jobs and recorded model replies",
  evaluator: "backend/evals/run_agent_eval.py",
  backendTests: "750+",
} as const;

export const retrieval = {
  metric: "Top-1 report retrieval",
  initialReports: 19,
  reports: 99,
  questions: 322,
  baseline: "92.5%",
  indexedHeaders: "94.1%",
  rerankedHeaders: "96.6%",
  final: "96.9%",
  heldOut: "96.6%",
  configuration: "full pipeline with reranking",
  limitation: "The live demo skips reranking.",
  source: "README.md",
  dataset: "backend/data/eval/eval_dataset.json",
  heldOutCheck: "backend/evaluation/heldout_retrieval.py",
} as const;

export const reranking = {
  timedQuestions: 24,
  cpuThreads: 4,
  baselineSeconds: 13.8,
  directSeconds: 7,
  finalSeconds: 3.5,
  initialCandidates: 15,
  candidates: 8,
  passageBefore: "65.8%",
  passageAfter: "79.5%",
  source: "README.md",
} as const;

export const answerQuality = {
  perGroup: 30,
  correct: 29,
  supported: 30,
  refusedBefore: 29,
  refused: 30,
  source: "backend/evaluation/evaluate_answers.py",
} as const;

export const refusalResult = `On the same ${answerQuality.perGroup} unanswerable questions, refusals rose from ${answerQuality.refusedBefore} to ${answerQuality.refused}.`;

// Passage precision uses all retrieval questions. Timing uses the same subset for every trial.
// Zero seconds means the reranking stage was skipped, not zero request latency.
export const cpuTrials = [
  { name: "Full model", setup: `${reranking.candidates} passages, model called directly`, seconds: reranking.finalSeconds, precision: reranking.passageAfter, tag: "Used" },
  { name: "384 tokens", setup: "Input cut to 384 tokens", seconds: 2.5, precision: "76.1%", tag: "Rejected" },
  { name: "INT8", setup: "Compressed model (int8)", seconds: 2.2, precision: "72.0%", tag: "Rejected" },
  { name: "256 tokens", setup: "Input cut to 256 tokens", seconds: 1.7, precision: "67.7%", tag: "Rejected" },
  { name: "Live demo", setup: "No reranker", seconds: 0, precision: reranking.passageBefore, tag: "Live demo" },
] as const;

export const localModel = { memoryGB: 4, tokensPerSecond: 54 } as const;

export const rankingFigure = {
  value: `${ranking.baseline} to ${ranking.final}`,
  label: `${ranking.metric} on ${ranking.matches} graded pairs of ${ranking.candidates} synthetic profiles and ${ranking.postings} real job postings`,
};

export const retrievalFigure = {
  value: retrieval.final,
  label: `${retrieval.metric} on ${retrieval.questions} questions using the ${retrieval.configuration}. ${retrieval.limitation}`,
};
