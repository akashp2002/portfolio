import type { CaseStudy } from "../types.ts";

export const decisions: CaseStudy["decisions"] = [
  { question: "Why a supervisor and specialists?", answer: "The four kinds of request need different tools and different levels of trust. Only one of them can edit code. Keeping it separate means a question about code doesn't turn into a change.", file: "Backend/src/codesense/agents/supervisor.py" },
  { question: "Why put the tools behind MCP?", answer: "The tools run in their own process, which doesn't get the AI keys. Each phase has a list of allowed tools, and the server enforces it. A prompt can't talk its way past that.", file: "Backend/src/codesense/mcp/server.py" },
  { question: "Why Tree-sitter for renames?", answer: "It reads code as a tree, so it can tell a function's name from the same word in a comment.", tradeoff: "Methods need type information to rename safely, so they aren't supported yet. Renames work for Python only.", file: "Backend/src/codesense/mcp/server.py" },
  { question: "Why split code by function?", answer: "Cutting a file every few hundred words breaks functions in half. Splitting along functions and classes keeps each search result whole.", file: "Backend/src/codesense/ingestion/chunker.py" },
  { question: "Why tie approval to a fingerprint?", answer: "Between reading a diff and clicking approve, the code could change. The button sends a hash of the diff you read. If it doesn't match, nothing is published.", file: "Backend/src/codesense/api.py" },
  { question: "Why Celery for indexing?", answer: "Cloning and indexing can take a while. The API answers right away with a job to follow, and the work happens in the background.", tradeoff: "It adds Redis and a worker to run.", file: "Backend/src/codesense/jobs.py" },
];
