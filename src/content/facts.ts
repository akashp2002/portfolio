import { ranking, agentTests, retrieval, reranking, answerQuality, localModel } from "./metrics.ts";
import { profile } from "./profile.ts";
import { contributions } from "./contributions.ts";
import { projects, projectSource } from "./projects.ts";

// Everything the fit check is allowed to say about me.
// The AI can only point at these by id. It never writes a claim itself.

export type Fact = {
  id: string;
  text: string;
  source: { label: string; href: string };
  /** "partial" marks things I have studied or tried, but not shipped in a project. */
  best: "strong" | "partial";
  /**
   * Words that must appear in a requirement before this fact can count as a strong match.
   * A trailing * matches any ending, so "deploy*" covers "deployment".
   */
  terms: string[];
};

const careerpilot = projectSource(projects.careerpilot);
const cloudflare = projectSource(projects.cloudflare);
const codesense = projectSource(projects.codesense);
const localLlm = {
  label: "Local LLM and RAG pipeline",
  href: "https://github.com/akashp2002/local-llm-rag-pipeline",
};
const education = { label: "Education", href: "/about#journey" };

export const facts: Fact[] = [
  ...contributions.map(({ id, project, status, summary, detail, source, terms }): Fact => ({
    id,
    text: `Open source contribution to ${project} (${status}). ${summary} ${detail}`.trim(),
    source,
    best: status === "Merged" ? "strong" : "partial",
    terms,
  })),
  {
    id: "agents",
    text: "Built an AI agent with LangGraph that plans its own job searches, diagnoses weak results and can expand the search.",
    source: careerpilot,
    best: "strong",
    terms: ["agent*", "langgraph", "langchain", "orchestrat*", "tool calling", "tool use", "function calling"],
  },
  {
    id: "mcp",
    text: "Connected the agent to its job boards through Model Context Protocol (MCP) tools.",
    source: careerpilot,
    best: "strong",
    terms: ["mcp", "model context protocol", "tool integration*"],
  },
  {
    id: "multi-agent",
    text: "Built a LangGraph supervisor that sends each request to one of four specialist agents.",
    source: codesense,
    best: "strong",
    terms: ["multi-agent*", "multi agent*", "multiagent*", "supervisor*", "agent*", "langgraph", "orchestrat*"],
  },
  {
    id: "safe-tools",
    text: "Lets an agent edit code only through an MCP server with a list of allowed tools, and only publishes after a person approves the diff.",
    source: codesense,
    best: "strong",
    terms: ["human-in-the-loop", "human in the loop", "mcp", "model context protocol", "tool calling", "tool use", "guardrail*", "agent*"],
  },
  {
    id: "rag",
    text: `Built and deployed a RAG assistant with LlamaIndex that answers from ${retrieval.reports} incident reports and cites its sources.`,
    source: cloudflare,
    best: "strong",
    terms: ["rag", "retrieval*", "llamaindex", "knowledge base*", "question answering", "chatbot*", "ai assistant*", "llm*", "large language model*", "generative ai", "genai", "gen ai"],
  },
  {
    id: "search",
    text: `${retrieval.metric} rose from ${retrieval.baseline} to ${retrieval.final} on ${retrieval.questions} questions using the ${retrieval.configuration}. Held-out accuracy was ${retrieval.heldOut}. ${retrieval.limitation}`,
    source: projectSource(projects.cloudflare, "#results"),
    best: "strong",
    terms: ["search*", "retrieval*", "rerank*", "bm25", "semantic", "information retrieval", "relevance"],
  },
  {
    id: "vector-database",
    text: "Stores and searches embeddings in Qdrant, a vector database.",
    source: cloudflare,
    best: "strong",
    terms: ["vector*", "embedding*", "qdrant"],
  },
  {
    id: "evaluation",
    text: `With reranking enabled, a separate language model judged ${answerQuality.correct} of ${answerQuality.perGroup} sampled answers correct. The API’s refusal check counted ${answerQuality.refused} refusals on a separate set of ${answerQuality.perGroup} unanswerable questions.`,
    source: projectSource(projects.cloudflare, "#results"),
    best: "strong",
    terms: ["evaluat*", "eval*", "benchmark*", "answer quality", "model quality", "hallucinat*", "llm-as-judge"],
  },
  {
    id: "agent-evaluation",
    text: `CareerPilot passed ${agentTests.final} of ${agentTests.scenarios} scenarios, up from ${agentTests.baseline}, using ${agentTests.configuration}. The suite runs before automatic deployment.`,
    source: projectSource(projects.careerpilot, "#results"),
    best: "strong",
    terms: ["evaluat*", "eval*", "benchmark*", "agent*", "regression test*", "model quality"],
  },
  {
    id: "ranking",
    text: `Raised ranking quality (${ranking.metric}) from ${ranking.baseline} to ${ranking.final} on ${ranking.matches} graded matches across ${ranking.candidates} synthetic profiles using ${ranking.configuration}. ${ranking.limitation}`,
    source: projectSource(projects.careerpilot, "#results"),
    best: "strong",
    terms: ["ranking", "recommend*", "recommender*", "matching", "relevance"],
  },
  {
    id: "guardrails",
    text: "Checks extracted skills against job postings and verifies that quoted evidence appears in the resume.",
    source: careerpilot,
    best: "strong",
    terms: ["guardrail*", "safety", "hallucinat*", "prompt injection", "responsible ai"],
  },
  {
    id: "prompting",
    text: "Writes prompts that return structured output, then checks the result in code before anyone sees it.",
    source: careerpilot,
    best: "strong",
    terms: ["prompt*", "structured output*", "llm*", "large language model*"],
  },
  {
    id: "llm-apis",
    text: "Uses the Groq and Gemini APIs, with Gemini as a fallback for structured planning requests.",
    source: careerpilot,
    best: "strong",
    terms: ["llm*", "large language model*", "gemini", "groq", "model api*", "generative ai", "genai", "gen ai", "foundation model*"],
  },
  {
    id: "python-backend",
    text: "Built an async Python backend with FastAPI, live progress streaming, JWT sign-in and rate limits.",
    source: careerpilot,
    best: "strong",
    terms: ["python", "fastapi", "backend*", "back-end", "api*", "rest", "restful", "microservice*", "async*", "software engineer*", "software develop*"],
  },
  {
    id: "databases",
    text: "Stores users and agent state in PostgreSQL, with Redis for caching.",
    source: careerpilot,
    best: "strong",
    terms: ["postgres*", "sql", "redis", "database*", "relational", "caching"],
  },
  {
    id: "background-jobs",
    text: "Runs long indexing jobs in Celery workers, with Redis as the queue.",
    source: codesense,
    best: "strong",
    terms: ["celery", "redis", "background job*", "background task*", "task queue*", "job queue*", "message queue*"],
  },
  {
    id: "code-graph",
    text: "Stores which parts of a codebase call and import each other in Neo4j, a graph database.",
    source: codesense,
    best: "strong",
    terms: ["neo4j", "graph database*"],
  },
  {
    id: "frontend",
    text: "Built the frontend in React and TypeScript.",
    source: careerpilot,
    best: "strong",
    terms: ["react*", "typescript", "javascript", "frontend*", "front-end", "full stack", "full-stack", "fullstack", "ui"],
  },
  {
    id: "nextjs",
    text: "Built a study assistant with Next.js that quizzes students on their own notes.",
    source: { label: "GapFinder AI", href: "/#more" },
    best: "strong",
    terms: ["next.js", "nextjs"],
  },
  {
    id: "aws",
    text: "Runs a public demo on AWS, using EC2 and RDS behind Nginx.",
    source: careerpilot,
    best: "strong",
    terms: ["aws", "amazon web services", "ec2", "rds", "cloud", "deploy*", "nginx", "linux"],
  },
  {
    id: "ci-cd",
    text: `GitHub Actions automatically deploys CareerPilot AI after ${agentTests.backendTests} tests, a ranking check and an agent evaluation pass.`,
    source: careerpilot,
    best: "strong",
    terms: ["ci/cd", "ci cd", "cicd", "continuous integration", "continuous deployment", "github actions", "devops", "mlops", "llmops", "testing", "pytest", "unit test*", "automated test*", "deploy*", "git", "github", "version control"],
  },
  {
    id: "docker",
    text: "Packages the backend, frontend and vector database with Docker Compose.",
    source: cloudflare,
    best: "strong",
    terms: ["docker*", "container*"],
  },
  {
    id: "observability",
    text: "Traces requests with LangSmith to see how each answer was produced.",
    source: cloudflare,
    best: "strong",
    terms: ["langsmith", "llm observab*", "ai observab*", "agent observab*", "llm tracing"],
  },
  {
    id: "performance",
    text: `Cut CPU reranking time from ${reranking.baselineSeconds} s to ${reranking.finalSeconds} s using Hugging Face Transformers directly and reranking ${reranking.candidates} candidates instead of ${reranking.initialCandidates}.`,
    source: projectSource(projects.cloudflare, "#results"),
    best: "strong",
    terms: ["hugging face", "huggingface", "transformers", "cross-encoder*"],
  },
  {
    id: "shipping",
    text: "Independently built and deployed two public AI demos that visitors can try without signing up.",
    source: { label: "Projects", href: "/#work" },
    best: "strong",
    terms: ["production*", "end-to-end", "end to end", "shipped", "shipping", "deploy*", "prototype*", "ai application*", "ai solution*", "ai-powered", "ai system*", "ai product*"],
  },
  {
    id: "local-llm",
    text: `Ran an open model locally with Ollama, fully on a ${localModel.memoryGB} GB GPU, at about ${localModel.tokensPerSecond} tokens per second.`,
    source: localLlm,
    best: "strong",
    terms: ["ollama", "open source model*", "open-source model*", "open source llm*", "open-source llm*", "local model*", "local llm*", "self-host*", "gpu*"],
  },
  {
    id: "second-rag",
    text: "Built a second RAG pipeline with LangChain and ChromaDB for policy documents.",
    source: localLlm,
    best: "strong",
    terms: ["langchain", "chroma*", "rag", "document processing"],
  },
  {
    id: "algorithms",
    text: "Solved 160+ LeetCode problems, 60+ of them medium, in Java and SQL.",
    source: { label: "LeetCode", href: "https://leetcode.com/u/akashp_2002/" },
    best: "strong",
    terms: ["data structure*", "problem solving", "problem-solving", "dsa", "sql"],
  },
  {
    id: "java",
    text: "Uses Java to solve LeetCode problems, but not in these projects.",
    source: { label: "LeetCode", href: "https://leetcode.com/u/akashp_2002/" },
    best: "partial",
    terms: ["java"],
  },
  {
    id: "node-mongodb",
    text: "Trained in MongoDB, Express.js, React and Node.js on a full-stack course.",
    source: education,
    best: "partial",
    terms: ["node*", "express*", "mongodb", "nosql", "mern", "javascript"],
  },
  {
    id: "deep-learning",
    text: "Completed the Deep Learning certificate from DeepLearning.AI.",
    source: education,
    best: "partial",
    terms: ["deep learning", "neural network*", "machine learning", "ml", "nlp", "natural language processing"],
  },
  {
    id: "llama-cpp",
    text: "Practised quantization, GGUF conversion and CUDA inference with llama.cpp.",
    source: { label: "llama.cpp practice", href: "https://github.com/akashp2002/llama.cpp" },
    best: "partial",
    terms: ["llama.cpp", "quanti*", "cuda", "gguf", "inference"],
  },
  {
    id: "degree",
    text: `Master of Computer Applications (2026) from TKM College of Engineering, with a CGPA of ${profile.cgpa}/10.`,
    source: education,
    best: "strong",
    terms: ["degree*", "bachelor*", "master*", "mca", "bca", "b.tech", "btech", "b.e", "m.tech", "computer science", "computer applications", "graduate*", "fresher*", "entry level", "entry-level", "cgpa"],
  },
  {
    id: "location",
    text: `Open to remote work and to relocating. Based in ${profile.location}.`,
    source: { label: "Contact", href: "/about#contact" },
    best: "strong",
    terms: ["remote*", "relocat*", "hybrid", "onsite", "on-site", "in office", "in-office", "based in", "india", "bengaluru", "bangalore", "kochi", "cochin", "trivandrum", "thiruvananthapuram", "chennai", "hyderabad", "pune", "mumbai", "delhi", "gurgaon", "gurugram", "noida", "kerala"],
  },
];

/** Named tools I have really used. These decide "one of" lists, where a general word isn't enough. */
export const toolsUsed = [
  "python", "sql", "typescript", "javascript", "fastapi", "react*", "next.js", "nextjs",
  "langgraph", "langchain", "llamaindex", "mcp", "ollama", "hugging face", "transformers", "groq", "gemini",
  "qdrant", "chroma*", "postgres*", "redis", "bm25", "langsmith", "celery", "neo4j",
  "aws", "ec2", "rds", "docker*", "github actions", "nginx",
];

/** Whole fields I have no work in. Knowing a tool on the same line doesn't make up for one. */
export const fieldsNotShown = [
  "recommendation system*", "recommender*", "cloud security", "network security", "application security",
  "machine learning deployment*", "ml deployment*", "red-team*", "red team*", "adversarial",
  "high qps", "safety-critical", "large-scale", "high-scale", "high scale", "legal", "compliance",
];

/** Employers treat these as interchangeable, so AWS answers "AWS, GCP, Azure". */
export const otherClouds = ["azure", "gcp", "google cloud"];

/** Places and permissions a job may ask for that I can't claim. */
export const placesNotShown = [
  "united states", "usa", "u.s.", "us citizen*", "san francisco", "new york", "london", "work authori*", "security clearance",
];

/** Common asks that I have no project or course to show for. Code never lets these count as a match. */
export const notShown = [
  "linux admin*", "linux systems admin*", "linux system admin*", "kubernetes", "k8s", "helm", "terraform", "ansible", "jenkins", "argocd",
  "azure", "gcp", "google cloud", "vertex ai", "bedrock", "sagemaker", "lambda",
  "pytorch", "tensorflow", "keras", "jax", "scikit-learn", "sklearn", "xgboost", "opencv",
  "distributed system*", "distributed-system*", "system design", "statistic*", "computer vision", "reinforcement learning", "rlhf", "fine-tun*", "finetun*", "fine tun*", "lora", "qlora", "peft",
  "data warehous*", "data lake*", "etl", "spark", "pyspark", "hadoop", "kafka", "airflow", "dbt", "snowflake", "databricks", "bigquery", "redshift",
  "mlflow", "kubeflow", "wandb", "weights & biases", "langfuse", "prometheus", "grafana", "datadog",
  "pinecone", "weaviate", "milvus", "faiss", "pgvector", "elasticsearch", "opensearch", "clickhouse", "knowledge graph*", "graphrag",
  "vllm", "tgi", "triton", "tensorrt", "onnx",
  "crewai", "autogen", "semantic kernel", "haystack", "dspy", "pydantic ai",
  "c++", "c#", ".net", "golang", "rust", "scala", "kotlin", "swift", "ruby", "php",
  "django", "flask", "spring", "spring boot", "angular", "vue", "vue.js", "svelte",
  "grpc", "graphql", "rabbitmq", "dynamodb", "cassandra", "oracle",
  "phd", "ph.d", "doctorate",
  ...placesNotShown,
];
