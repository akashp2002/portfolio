import type { CaseOverview } from "../types.ts";
import { renameDiff, renameEdits } from "./rename.ts";
import { projects } from "../../projects.ts";

const project = projects.codesense;

export const overview = {
  slug: project.slug,
  title: project.title,
  color: project.color,
  line: "Ask questions about a codebase in plain words, and let an agent change it while you keep the final say.",
  card: {
    summary: "Explains unfamiliar code and proposes edits on a copy. You approve the exact diff before publication.",
    technologies: ["LangGraph", "MCP", "Tree-sitter", "Neo4j", "Celery"],
    figure: { value: `${renameEdits} edits, ${renameDiff.length} files`, label: "from one rename, checked as a diff before anything is published" },
  },
  executive: {
    decision: "The agent edits a copy. Before publishing, CodeSense checks that the diff still matches the one you approved.",
    results: [
      { value: `${renameEdits} edits`, label: "One Python rename, including imports and tests" },
      { value: `${renameDiff.length} files`, label: "Changed together in a copy of CareerPilot" },
    ],
    context: "This is one example. I haven’t measured rename accuracy across repositories. The tool supports Python and excludes method renames.",
  },
  users: "Developers working in a codebase they don't know",
  role: "I built the agents, tools, API and interface independently.",
  status: "Runs locally, not hosted",
  live: false,
  stack: [...project.stack],
  repo: project.repo,
  links: { code: project.repo },
  problem: {
    text: [
      "Joining a new codebase means three slow jobs: finding where something lives, working out what depends on it, and changing it without breaking the rest.",
      "I wanted one place to do all three, with an agent that could make the change but never publish it alone.",
    ],
    before:
      "Text search finds words, not meaning. Find and replace also changes comments, strings and unrelated names. And an AI assistant with full access to your repository can push a mistake.",
    challenges: [
      { title: "A name isn't a symbol", text: "The same word can be a function, a variable, a comment or a string. A safe rename has to know which is which, in every file." },
      { title: "An agent with tools can do damage", text: "It reads code written by strangers, and that code could contain instructions meant for it." },
      { title: "Cloning and indexing are slow", text: "Reading a whole repository takes too long for one web request." },
    ],
  },
} satisfies CaseOverview;
