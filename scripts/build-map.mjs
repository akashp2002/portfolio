// Places my facts and skills in 3D by meaning, and saves the result for the page to draw.
// Run it after changing facts.ts: node --env-file=.env.local --experimental-strip-types scripts/build-map.mjs
import { writeFileSync } from "node:fs";
import { facts } from "../src/content/facts.ts";

const MODEL = "gemini-embedding-001";

// Skills shown by each fact.
const shown = {
  agents: ["AI agents", "LangGraph", "Tool calling", "Agent orchestration", "Planning"],
  mcp: ["MCP", "Tool integration"],
  "multi-agent": ["Multi-agent systems", "Supervisor agents"],
  "safe-tools": ["Human in the loop", "AI code editing"],
  rag: ["RAG", "LlamaIndex", "Question answering", "Cited answers", "Knowledge base", "Chatbots", "Generative AI"],
  search: ["Hybrid search", "BM25", "Reranking", "Semantic search", "Information retrieval"],
  "vector-database": ["Vector database", "Qdrant", "Embeddings"],
  evaluation: ["LLM evaluation", "LLM-as-judge", "Benchmarks", "Hallucination checks", "Answer quality"],
  ranking: ["Ranking", "NDCG", "Job matching", "Relevance"],
  guardrails: ["Guardrails", "Prompt injection defence", "AI safety", "Claim checking"],
  prompting: ["Prompt engineering", "Structured output"],
  "llm-apis": ["LLM APIs", "Groq", "Gemini", "Model fallback"],
  "python-backend": ["Python", "FastAPI", "REST APIs", "Async programming", "Streaming", "Rate limiting", "Backend engineering"],
  databases: ["PostgreSQL", "SQL", "Redis", "Caching", "Relational databases"],
  "background-jobs": ["Celery", "Job queues"],
  "code-graph": ["Neo4j", "Graph databases"],
  frontend: ["React", "TypeScript", "JavaScript", "Frontend development", "Full-stack development"],
  nextjs: ["Next.js"],
  aws: ["AWS", "EC2", "RDS", "Nginx", "Cloud deployment"],
  "ci-cd": ["CI/CD", "GitHub Actions", "Automated testing", "pytest", "Git"],
  docker: ["Docker", "Containers"],
  observability: ["LangSmith", "LLM tracing"],
  performance: ["Hugging Face Transformers", "Latency optimisation", "Cross-encoders"],
  shipping: ["Production AI", "End-to-end ownership", "Prototyping"],
  "local-llm": ["Ollama", "Local LLMs", "Open-source models", "GPU inference"],
  "second-rag": ["LangChain", "ChromaDB", "Document processing"],
  algorithms: ["Data structures", "Algorithms", "Problem solving"],
};
// Often asked for, but not in my work. The page draws these as empty rings.
const missing = ["Kubernetes", "PyTorch", "TensorFlow", "Fine-tuning", "Azure", "Google Cloud", "Terraform", "Kafka", "Spark", "Airflow", "Computer vision", "Reinforcement learning", "C++", "Go", "Rust", "Pinecone", "Snowflake"];

const points = [
  ...facts.filter((fact) => shown[fact.id]).map((fact) => ({ kind: "fact", id: fact.id, label: fact.text })),
  ...Object.entries(shown).flatMap(([fact, labels]) => labels.map((label) => ({ kind: "skill", label, fact }))),
  ...missing.map((label) => ({ kind: "missing", label })),
];

const vectors = [];
const BATCH = 40;
for (let at = 0, tries = 0; at < points.length; ) {
  const batch = points.slice(at, at + BATCH);
  const reply = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:batchEmbedContents`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      requests: batch.map((point) => ({
        model: `models/${MODEL}`,
        content: { parts: [{ text: point.kind === "fact" ? point.label : `Software skill: ${point.label}` }] },
        taskType: "SEMANTIC_SIMILARITY",
        outputDimensionality: 768,
      })),
    }),
  });
  // The free tier allows a limited number of texts each minute.
  if (reply.status === 429 && tries < 6) {
    tries += 1;
    console.log(`Waiting for the free limit (${at} of ${points.length} done)`);
    await new Promise((resolve) => setTimeout(resolve, 65_000));
    continue;
  }
  if (!reply.ok) throw new Error(`Embedding failed with status ${reply.status}: ${(await reply.text()).slice(0, 300)}`);
  const { embeddings } = await reply.json();
  for (const { values } of embeddings) {
    const length = Math.hypot(...values);
    vectors.push(values.map((value) => value / length));
  }
  at += BATCH;
}

const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);
const alike = vectors.map((a) => vectors.map((b) => dot(a, b)));

/** A small 3D t-SNE: keeps points with similar meaning close together. */
function layout(similarity, perplexity = 12, rounds = 900) {
  const n = similarity.length;
  const distance = similarity.map((row) => row.map((value) => 2 - 2 * value));
  const P = distance.map((row, i) => {
    let [low, high, beta] = [0, Infinity, 1];
    let chances = [];
    for (let attempt = 0; attempt < 60; attempt += 1) {
      const raw = row.map((value, j) => (i === j ? 0 : Math.exp(-value * beta)));
      const sum = raw.reduce((a, b) => a + b, 0) || 1e-12;
      chances = raw.map((value) => value / sum);
      const entropy = -chances.reduce((a, p) => a + (p > 1e-12 ? p * Math.log2(p) : 0), 0);
      if (Math.abs(2 ** entropy - perplexity) < 0.01) break;
      if (2 ** entropy > perplexity) [low, beta] = [beta, high === Infinity ? beta * 2 : (beta + high) / 2];
      else [high, beta] = [beta, (low + beta) / 2];
    }
    return chances;
  });
  const joint = P.map((row, i) => row.map((value, j) => Math.max((value + P[j][i]) / (2 * n), 1e-12)));
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 1e-2;
  const Y = joint.map(() => [random(), random(), random()]);
  const speed = Y.map(() => [0, 0, 0]);
  for (let round = 0; round < rounds; round += 1) {
    const push = round < 150 ? 8 : 1;
    const near = Y.map((a) => Y.map((b) => 1 / (1 + (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2)));
    let total = 0;
    near.forEach((row, i) => row.forEach((value, j) => i !== j && (total += value)));
    for (let i = 0; i < n; i += 1) {
      const pull = [0, 0, 0];
      for (let j = 0; j < n; j += 1) {
        if (i === j) continue;
        const force = 4 * (push * joint[i][j] - near[i][j] / total) * near[i][j];
        for (let axis = 0; axis < 3; axis += 1) pull[axis] += force * (Y[i][axis] - Y[j][axis]);
      }
      for (let axis = 0; axis < 3; axis += 1) speed[i][axis] = (round < 250 ? 0.5 : 0.8) * speed[i][axis] - 20 * pull[axis];
    }
    Y.forEach((point, i) => point.forEach((_, axis) => (point[axis] += speed[i][axis])));
  }
  const centre = [0, 1, 2].map((axis) => Y.reduce((sum, point) => sum + point[axis], 0) / n);
  const radii = Y.map((point) => Math.hypot(...point.map((value, axis) => value - centre[axis]))).sort((a, b) => a - b);
  const size = radii[Math.floor(n * 0.95)];
  return Y.map((point) => point.map((value, axis) => Number(((value - centre[axis]) / size).toFixed(3))));
}

// Only the skills are laid out by meaning. Each fact then sits in the middle of the skills it shows.
const placed = points.flatMap((point, index) => (point.kind === "fact" ? [] : [index]));
const spots = layout(placed.map((i) => placed.map((j) => alike[i][j])));
const places = points.map((point, index) => {
  if (point.kind !== "fact") return spots[placed.indexOf(index)];
  const own = placed.flatMap((i, spot) => (points[i].fact === point.id ? [spots[spot]] : []));
  return [0, 1, 2].map((axis) => Number((own.reduce((sum, spot) => sum + spot[axis], 0) / own.length).toFixed(3)));
});
const factIndexes = points.flatMap((point, index) => (point.kind === "fact" ? [index] : []));
const result = points.map((point, index) => ({
  ...(point.kind === "fact" ? { kind: point.kind, id: point.id } : point),
  at: places[index],
  // The closest facts by meaning, measured in the full 768 dimensions.
  ...(point.kind !== "fact" && {
    near: factIndexes.toSorted((a, b) => alike[index][b] - alike[index][a]).slice(0, 3).map((i) => points[i].id),
  }),
}));
writeFileSync("src/content/map.json", `${JSON.stringify(result)}\n`);

const own = result.filter((point) => point.kind === "skill");
const agree = own.filter((point) => point.near.includes(point.fact)).length;
console.log(`${result.length} points. The fact I chose is among the closest three for ${agree} of ${own.length} skills.`);
for (const label of ["RAG", "AI agents", "LLM evaluation", "AWS", "Docker", "Kubernetes", "PyTorch", "Pinecone", "Fine-tuning", "React"])
  console.log(label, "->", result.find((point) => point.label === label).near.join(", "));
