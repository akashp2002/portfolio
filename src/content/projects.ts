// Imported by the question and fit checks without loading the diagrams.
export const projects = {
  careerpilot: {
    slug: "careerpilot",
    title: "CareerPilot AI",
    color: "coral",
    repo: "https://github.com/akashp2002/careerpilot_ai",
    stack: ["LangGraph", "MCP", "FastAPI", "PostgreSQL", "Redis", "React", "TypeScript", "AWS"],
    additional: ["Python", "Groq", "Gemini", "EC2", "RDS", "Nginx", "GitHub Actions"],
    hosting: "It runs on EC2 and RDS behind Nginx. Groq is the primary model provider and Gemini is the fallback.",
    name: /career ?pilot/i,
  },
  cloudflare: {
    slug: "cloudflare-assistant",
    title: "Cloudflare Incident Assistant",
    color: "jade",
    repo: "https://github.com/akashp2002/CLOUDFLARE_ASSISTANT",
    stack: ["RAG", "LlamaIndex", "Qdrant", "BM25", "Cross-encoder", "FastAPI", "React", "Docker", "LangSmith"],
    additional: ["Python", "Hugging Face Transformers", "Groq", "GitHub Actions"],
    hosting: "Its backend runs on Railway and its frontend on Vercel. The live demo skips reranking.",
    name: /cloudflare/i,
  },
  codesense: {
    slug: "codesense",
    title: "CodeSense",
    color: "gold",
    repo: "https://github.com/akashp2002/CodeSense",
    stack: ["LangGraph", "MCP", "Tree-sitter", "Qdrant", "Neo4j", "Celery", "Redis", "FastAPI", "React"],
    additional: ["Python", "LangChain", "BM25", "Docker Compose", "TypeScript", "Groq"],
    hosting: "It runs locally.",
    name: /code ?sense/i,
  },
} as const;

export type Project = (typeof projects)[keyof typeof projects]["slug"];

export function projectSource(project: (typeof projects)[keyof typeof projects], section = "") {
  return { label: project.title, href: `/work/${project.slug}${section}` };
}
