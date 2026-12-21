import { agentTests, localModel, retrieval } from "./metrics.ts";
import { projects, projectSource } from "./projects.ts";
import { renameDiff, renameEdits } from "./cases/codesense/rename.ts";

export const engineeringHighlights = [
  {
    project: projects.careerpilot,
    value: `${agentTests.final}/${agentTests.scenarios}`,
    detail: "Simulated job search tests passed with recorded replies.",
  },
  {
    project: projects.cloudflare,
    value: retrieval.final,
    detail: `Right report first across ${retrieval.questions} questions with reranking. Live demo skips it.`,
  },
  {
    project: projects.codesense,
    value: `${renameEdits} edits`,
    detail: `One rename across ${renameDiff.length} files, including imports and tests.`,
  },
].map(({ project, ...highlight }) => ({
  ...highlight,
  color: project.color,
  ...projectSource(project, "#results"),
}));

type Color = "coral" | "jade" | "gold";

/** What I work on, each with one thing that shows it. */
export const capabilities: { name: string; text: string; link: { label: string; href: string }; color: Color }[] = [
  { name: "Agentic AI", text: "LangGraph agents that plan, work out why results are weak, and stop for a person.", link: { label: "See an agent run", href: "/work/careerpilot#workflow" }, color: "coral" },
  { name: "RAG systems", text: "Keyword and vector search, rank fusion and optional reranking for answers with citations.", link: { label: "See the results", href: "/work/cloudflare-assistant#results" }, color: "jade" },
  { name: "LLM engineering", text: "Source checks, guardrails and separate tests for answer correctness and refusal.", link: { label: "See the evaluation", href: "/work/cloudflare-assistant#evaluation" }, color: "jade" },
  { name: "Backend systems", text: "FastAPI, Celery background jobs, Redis queues, SQLite and an MCP tool server.", link: { label: "See the architecture", href: "/work/codesense#architecture" }, color: "gold" },
  { name: "Cloud deployment", text: "Automatic AWS deployments depend on passing tests and meeting ranking and agent evaluation thresholds.", link: { label: "See the pipeline", href: "/work/careerpilot#deployment" }, color: "coral" },
];

/** How I work. Each one is something a project already does. */
export const principles: { title: string; text: string; link: { label: string; href: string }; color: Color }[] = [
  { title: "AI suggests, code decides", text: "In CareerPilot, a model extracts requirements. The ranker computes scores from checked inputs and learned weights.", link: { label: "CareerPilot decisions", href: "/work/careerpilot#decisions" }, color: "coral" },
  { title: "“I don't know” is a good answer", text: "In the Cloudflare example, none of the selected passages mention the requested year. A rule skips answer generation.", link: { label: "Watch it decline", href: "/work/cloudflare-assistant#workflow" }, color: "jade" },
  { title: "A person gets the last word", text: "CodeSense can edit code, but only on a copy. Before publication it compares the diff fingerprint with the one you approved.", link: { label: "CodeSense decisions", href: "/work/codesense#decisions" }, color: "gold" },
];

type Small = { title: string; text: string; code: string; demo?: string; note?: string };

/** Smaller projects. */
export const smallerWork: Small[] = [
  { title: "GapFinder AI", text: "A study assistant that quizzes students on their own notes and finds their weak topics. Built with Next.js.", code: "https://github.com/akashp2002/gapfinder-ai", demo: "https://gapfinder-ai-blush.vercel.app/", note: "Demo login: student@demo.com, gapfinder2026" },
  { title: "Claim decision engine", text: "A take-home project. Five agents read an insurance policy and a claim, then explain the decision with citations.", code: "https://github.com/akashp2002/policy-aware-multi-agent-rag-claim-decision-engine" },
  { title: "Recon", text: "An MCP server that checks an AI assistant's advice against company policy before anyone acts on it. TypeScript.", code: "https://github.com/akashp2002/recon-ai-agent-governance-platform" },
  { title: "Local LLM and RAG pipeline", text: `An open model running fully on a ${localModel.memoryGB} GB graphics card, at about ${localModel.tokensPerSecond} tokens a second, with its own RAG pipeline.`, code: "https://github.com/akashp2002/local-llm-rag-pipeline" },
];
