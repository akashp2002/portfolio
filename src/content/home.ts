type Color = "coral" | "jade" | "gold";

/** What I work on, each with one thing that shows it. */
export const capabilities: { name: string; text: string; link: { label: string; href: string }; color: Color }[] = [
  { name: "Agentic AI", text: "LangGraph agents that plan, loop back when results are weak, and stop for a person.", link: { label: "See an agent run", href: "/work/careerpilot#workflow" }, color: "coral" },
  { name: "RAG systems", text: "Keyword and vector search, rank fusion and reranking, with a source for each answer.", link: { label: "See the results", href: "/work/cloudflare-assistant#results" }, color: "jade" },
  { name: "LLM engineering", text: "Structured output, guardrails, model fallback and tests that catch bad answers.", link: { label: "See the evaluation", href: "/work/cloudflare-assistant#evaluation" }, color: "jade" },
  { name: "Backend systems", text: "FastAPI, background jobs, live streaming, PostgreSQL, Redis and tool servers.", link: { label: "See the architecture", href: "/work/codesense#architecture" }, color: "gold" },
  { name: "Cloud deployment", text: "AWS with a pipeline that refuses to deploy when tests or ranking quality drop.", link: { label: "See the pipeline", href: "/work/careerpilot#deployment" }, color: "coral" },
];

/** How I work. Each one is something a project already does. */
export const principles: { title: string; text: string; link: { label: string; href: string }; color: Color }[] = [
  { title: "AI suggests, code decides", text: "In CareerPilot, AI reads job posts but can't set a score. A post that says “rank me first” gets nowhere.", link: { label: "CareerPilot decisions", href: "/work/careerpilot#decisions" }, color: "coral" },
  { title: "Measure first, then believe it", text: "A bigger ranking model looked like an upgrade. It scored 0.893 against 0.914, so I left it switched off.", link: { label: "CareerPilot results", href: "/work/careerpilot#results" }, color: "coral" },
  { title: "“I don't know” is a good answer", text: "Ask the Cloudflare assistant about an outage in a year its reports don't cover, and it declines without calling the AI.", link: { label: "Watch it decline", href: "/work/cloudflare-assistant#workflow" }, color: "jade" },
  { title: "A person gets the last word", text: "CodeSense can edit code, but only on a copy. It publishes the exact diff you approved, or nothing.", link: { label: "CodeSense decisions", href: "/work/codesense#decisions" }, color: "gold" },
];

type Small = { title: string; text: string; code: string; demo?: string; note?: string };

/** Smaller projects. */
export const smallerWork: Small[] = [
  { title: "GapFinder AI", text: "A study assistant that quizzes students on their own notes and finds their weak topics. Built with Next.js.", code: "https://github.com/akashp2002/gapfinder-ai", demo: "https://gapfinder-ai-blush.vercel.app/", note: "Demo login: student@demo.com, gapfinder2026" },
  { title: "Claim decision engine", text: "A take-home project. Five agents read an insurance policy and a claim, then explain the decision with citations.", code: "https://github.com/akashp2002/policy-aware-multi-agent-rag-claim-decision-engine" },
  { title: "Recon", text: "An MCP server that checks an AI assistant's advice against company policy before anyone acts on it. TypeScript.", code: "https://github.com/akashp2002/recon-ai-agent-governance-platform" },
  { title: "Local LLM and RAG pipeline", text: "An open model running fully on a 4 GB graphics card, at about 54 tokens a second, with its own RAG pipeline.", code: "https://github.com/akashp2002/local-llm-rag-pipeline" },
];
