// Taken from the resume and the project repositories. Keep them in step.

/** Short names for the three main projects. */
export type Project = "careerpilot" | "cloudflare-assistant" | "codesense";
type Skill = { name: string; in: Project[] };

const c: Project = "careerpilot";
const f: Project = "cloudflare-assistant";
const s: Project = "codesense";

/** Each skill lists the projects that use it. An empty list means it's in a smaller project. */
export const skills: { area: string; items: Skill[] }[] = [
  {
    area: "Agents",
    items: [
      { name: "LangGraph", in: [c, s] }, { name: "MCP", in: [c, s] }, { name: "Tool calling", in: [c, s] },
      { name: "Supervisor routing", in: [s] }, { name: "Human approval", in: [c, s] }, { name: "LangChain", in: [s] },
    ],
  },
  {
    area: "RAG and search",
    items: [
      { name: "Hybrid search", in: [f, s] }, { name: "BM25", in: [f, s] }, { name: "Rank fusion", in: [f, s] }, { name: "Reranking", in: [f] },
      { name: "Embeddings", in: [c, f, s] }, { name: "LlamaIndex", in: [f] }, { name: "Qdrant", in: [f, s] }, { name: "ChromaDB", in: [] },
    ],
  },
  {
    area: "LLM quality",
    items: [
      { name: "LLM-as-judge", in: [f] }, { name: "Retrieval tests", in: [f] }, { name: "Ranking tests (NDCG)", in: [c] }, { name: "LangSmith", in: [f] },
      { name: "Guardrails", in: [c, f, s] }, { name: "Structured output", in: [c, s] }, { name: "Model fallback", in: [c, s] }, { name: "Ollama", in: [] },
    ],
  },
  {
    area: "Backend and data",
    items: [
      { name: "Python", in: [c, f, s] }, { name: "FastAPI", in: [c, f, s] }, { name: "PostgreSQL", in: [c] }, { name: "Redis", in: [c, s] },
      { name: "Celery", in: [s] }, { name: "Neo4j", in: [s] }, { name: "Streaming", in: [c, f, s] }, { name: "pytest", in: [c, f, s] },
    ],
  },
  {
    area: "Cloud and delivery",
    items: [
      { name: "AWS EC2 and RDS", in: [c] }, { name: "GitHub Actions", in: [c, f] }, { name: "Docker", in: [f, s] }, { name: "Nginx", in: [c] },
    ],
  },
  {
    area: "Frontend",
    items: [
      { name: "React", in: [c, f, s] }, { name: "TypeScript", in: [c, s] }, { name: "Next.js", in: [] }, { name: "Playwright", in: [c] },
    ],
  },
];

/** Learned or practised, but not the main tools in these projects. */
export const alsoKnow = "Java, Node.js, Express.js, MongoDB, MySQL and llama.cpp";

type Step = { when: string; title: string; text: string; link?: { label: string; href: string }; now?: boolean };

/** In order, newest first. Project dates are from each repository's first commit. */
export const journey: Step[] = [
  { when: "Sep 2026", title: "CodeSense", text: "An agent that can change code. I learned to put limits in the tools, not in the prompt.", link: { label: "Case study", href: "/work/codesense" } },
  { when: "Aug 2026", title: "CareerPilot AI", text: "My first agent in production on AWS, with tests that decide whether it may deploy.", link: { label: "Case study", href: "/work/careerpilot" } },
  { when: "Jul 2026", title: "Cloudflare Incident Assistant", text: "My first full RAG system. Growing it from 19 to 99 reports taught me to measure everything.", link: { label: "Case study", href: "/work/cloudflare-assistant" } },
  { when: "2026", title: "Deep Learning certificate", text: "DeepLearning.AI, on Coursera.", link: { label: "Certificate", href: "https://drive.google.com/file/d/1RnvHH2LSI3zbsbfn6bsydcqW0SveHr_v/view?usp=sharing" } },
  { when: "2025", title: "Data Structures and Algorithms Design", text: "NPTEL course from IIT Kanpur.", link: { label: "Certificate", href: "https://archive.nptel.ac.in/content/noc/NOC25/SEM2/Ecertificates/106/noc25-cs81/Course/NPTEL25CS81S36090001710346636.pdf" } },
  { when: "2024 to 2026", title: "Master of Computer Applications", text: "TKM College of Engineering. CGPA 8.84 out of 10." },
  { when: "2022 to 2023", title: "Full-stack development course", text: "MongoDB, Express.js, React and Node.js.", link: { label: "Certificate", href: "https://drive.google.com/file/d/160H9MN9rDfxMuiTQJ2P1WsOyoZ3HR4xA/view?usp=sharing" } },
  { when: "2019 to 2022", title: "Bachelor of Computer Applications", text: "Morazha Co-Operative Arts and Science College." },
];
