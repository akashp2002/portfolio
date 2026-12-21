import type { CaseStudy } from "../types.ts";
import { retrieval } from "../../metrics.ts";

export const deployment: CaseStudy["deployment"] = {
  intro: "The interface and backend are hosted separately. GitHub Actions runs three checks on pull requests.",
  start: "gate",
  diagram: {
    summary:
      "Pull requests run three checks on GitHub Actions: backend tests, the frontend build and the quality gate. The live system is a React site on Vercel that calls a Docker container on Railway, which uses Qdrant Cloud and Groq.",
    cols: { wide: 4, small: 2 },
    zones: [
      { label: "Checks on every pull request", wide: [1, 1, 3, 1], small: [1, 1, 2, 2] },
      { label: "Live system", wide: [1, 2, 4, 1], small: [1, 3, 2, 2] },
    ],
    nodes: [
      { id: "tests", label: "Backend tests", tech: "pytest, ruff", kind: "code", wide: [1, 1], small: [1, 1], role: "141 tests run on every pull request.", file: ".github/workflows/ci.yml" },
      { id: "build", label: "Frontend build", tech: "oxlint, Vite", kind: "code", wide: [2, 1], small: [2, 1], role: "Checks the code style and that the site builds.", file: ".github/workflows/ci.yml" },
      { id: "gate", label: "Quality gate", tech: `${retrieval.questions} questions`, kind: "code", wide: [3, 1], small: [1, 2, 2], role: "Runs the real search pipeline and compares the results with fixed minimums.", points: ["Pull requests reuse saved reranker scores to stay quick. A weekly run recalculates them all."], file: "backend/evaluation/quality_gate.py" },
      { id: "vercel", label: "Web app", tech: "Vercel", kind: "person", wide: [1, 2], small: [1, 3], role: "Hosts the React build." },
      { id: "railway", label: "Backend", tech: "Docker on Railway", kind: "code", wide: [2, 2], small: [2, 3], role: "One container with the API and the local models.", file: "backend/Dockerfile" },
      { id: "qdrant", label: "Vector database", tech: "Qdrant Cloud", kind: "data", wide: [3, 2], small: [1, 4], role: "Holds the passage vectors." },
      { id: "groq", label: "AI models", tech: "Groq", kind: "outside", wide: [4, 2], small: [2, 4], role: "Writes answers and rewrites follow-ups." },
    ],
    edges: [
      { from: "vercel", to: "railway" },
      { from: "railway", to: "qdrant" },
      { from: "railway", to: "groq" },
    ],
  },
  points: [
    { title: "Settings change without code", text: "The reranker is an environment variable. That's how the demo can run without it." },
    { title: "One instance, on purpose", text: "Limits are kept in memory, which is fine for one server. Running several would need a shared store such as Redis.", file: "backend/app/security.py" },
    { title: "Ready for another server", text: "A Docker Compose setup with automatic HTTPS can run the same backend on a free ARM server. GitHub Actions builds and tests it on a real ARM machine. The live demo is still on Railway.", file: "deploy/oracle/docker-compose.yml" },
  ],
};
