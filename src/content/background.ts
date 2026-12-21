import { retrieval } from "./metrics.ts";
import { profile } from "./profile.ts";
import { projects, type Project } from "./projects.ts";
export type { Project } from "./projects.ts";

// Taken from the resume and the project repositories. Keep them in step.

type Skill = { name: string; in: Project[] };

const c = projects.careerpilot.slug;
const f = projects.cloudflare.slug;
const s = projects.codesense.slug;

// Derive tool usage from the same stack as the project cards and assistant.
type Tool = (typeof projects)[keyof typeof projects]["stack" | "additional"][number];
function tool(name: Tool): Skill {
  const usedBy = Object.values(projects).filter((project) => {
    const tools: readonly string[] = [...project.stack, ...project.additional];
    return tools.some((item) => item === name || (name === "Docker" && item === "Docker Compose"));
  });
  return { name, in: usedBy.map(({ slug }) => slug) };
}

/** Each skill lists the projects that use it. An empty list means it's in a smaller project. */
export const skills: { area: string; items: Skill[] }[] = [
  {
    area: "Agents",
    items: [
      tool("LangGraph"), tool("MCP"), { name: "Tool calling", in: [c, s] },
      { name: "Supervisor routing", in: [s] }, { name: "Human approval", in: [c, s] }, tool("LangChain"),
    ],
  },
  {
    area: "RAG and search",
    items: [
      { name: "Hybrid search", in: [f, s] }, tool("BM25"), { name: "Rank fusion", in: [f, s] }, { name: "Reranking", in: [f] },
      { name: "Embeddings", in: [c, f, s] }, tool("LlamaIndex"), tool("Qdrant"), { name: "ChromaDB", in: [] },
    ],
  },
  {
    area: "LLM quality",
    items: [
      { name: "LLM-as-judge", in: [f] }, { name: "Retrieval tests", in: [f] }, { name: "Ranking tests (NDCG)", in: [c] }, tool("LangSmith"),
      { name: "Guardrails", in: [c, f, s] }, { name: "Structured output", in: [c, s] }, { name: "Model fallback", in: [c, s] }, { name: "Ollama", in: [] },
    ],
  },
  {
    area: "Backend and data",
    items: [
      tool("Python"), tool("FastAPI"), tool("PostgreSQL"), tool("Redis"),
      tool("Celery"), tool("Neo4j"), { name: "Streaming", in: [c, f, s] }, { name: "pytest", in: [c, f, s] },
    ],
  },
  {
    area: "Cloud and delivery",
    items: [
      { name: "AWS EC2 and RDS", in: [c] }, tool("GitHub Actions"), tool("Docker"), tool("Nginx"),
    ],
  },
  {
    area: "Frontend",
    items: [
      tool("React"), tool("TypeScript"), { name: "Next.js", in: [] }, { name: "Playwright", in: [c] },
    ],
  },
];

/** Learned or practised, but not the main tools in these projects. */
export const alsoKnow = "Java, Node.js, Express.js, MongoDB, MySQL and llama.cpp";

type Step = { when: string; title: string; text: string; link?: { label: string; href: string }; now?: boolean };

/** In order, newest first. Project dates are from each repository's first commit. */
export const journey: Step[] = [
  { when: "Sep 2026", title: "CodeSense", text: "I separated code edits from search and explanation. The tool server controls which actions each agent can take.", link: { label: "Case study", href: "/work/codesense" } },
  { when: "Aug 2026", title: "CareerPilot AI", text: "I deployed my first public agent on AWS and added ranking and agent evaluations to the release workflow.", link: { label: "Case study", href: "/work/careerpilot" } },
  { when: "Jul 2026", title: "Cloudflare Incident Assistant", text: `When I expanded my first RAG system from ${retrieval.initialReports} to ${retrieval.reports} reports, search quality dropped. I started testing which report and passage came first.`, link: { label: "Case study", href: "/work/cloudflare-assistant" } },
  { when: "2026", title: "Deep Learning certificate", text: "DeepLearning.AI, on Coursera.", link: { label: "Certificate", href: "https://drive.google.com/file/d/1RnvHH2LSI3zbsbfn6bsydcqW0SveHr_v/view?usp=sharing" } },
  { when: "2025", title: "Data Structures and Algorithms Design", text: "NPTEL course from IIT Kanpur.", link: { label: "Certificate", href: "https://archive.nptel.ac.in/content/noc/NOC25/SEM2/Ecertificates/106/noc25-cs81/Course/NPTEL25CS81S36090001710346636.pdf" } },
  { when: "2024 to 2026", title: "Master of Computer Applications", text: `TKM College of Engineering. CGPA ${profile.cgpa} out of 10.` },
  { when: "2022 to 2023", title: "Full-stack development course", text: "MongoDB, Express.js, React and Node.js.", link: { label: "Certificate", href: "https://drive.google.com/file/d/160H9MN9rDfxMuiTQJ2P1WsOyoZ3HR4xA/view?usp=sharing" } },
  { when: "2019 to 2022", title: "Bachelor of Computer Applications", text: "Morazha Co-Operative Arts and Science College." },
];
