import type { CaseStudy } from "../types.ts";

export const deployment: CaseStudy["deployment"] = {
  intro: "CodeSense isn't hosted. It runs on a developer's own machine.",
  start: "api",
  diagram: {
    summary:
      "The React app, the FastAPI server and a Celery worker run as local processes. Docker Compose runs Redis, Qdrant and Neo4j, reachable only from the same machine. Language models are called on Groq.",
    cols: { wide: 4, small: 2 },
    zones: [
      { label: "Local processes", wide: [1, 1, 2, 2], small: [1, 1, 2, 2] },
      { label: "Docker Compose", wide: [3, 1, 1, 3], small: [1, 3, 2, 2] },
    ],
    nodes: [
      { id: "web", label: "Web app", tech: "Vite", kind: "person", wide: [1, 1], small: [1, 1], role: "The React interface." },
      { id: "api", label: "API", tech: "One process", kind: "code", wide: [2, 1], small: [2, 1], role: "Runs the agents and starts the tool server when a refactor needs it.", points: ["Limits are kept in memory, which fits one process."], file: "Backend/src/codesense/ratelimit.py" },
      { id: "worker", label: "Worker", tech: "Celery", kind: "code", wide: [2, 2], small: [1, 2, 2], role: "Clones and indexes repositories.", file: "Backend/src/codesense/tasks.py" },
      { id: "redis", label: "Queue", tech: "Redis", kind: "data", wide: [3, 1], small: [1, 3], role: "Passes jobs from the API to the worker.", file: "Backend/docker-compose.yml" },
      { id: "qdrant", label: "Code index", tech: "Qdrant", kind: "data", wide: [3, 2], small: [2, 3], role: "Shared by the API and the worker.", file: "Backend/docker-compose.yml" },
      { id: "neo4j", label: "Code graph", tech: "Neo4j", kind: "data", wide: [3, 3], small: [1, 4, 2], role: "Links between symbols.", file: "Backend/docker-compose.yml" },
      { id: "groq", label: "AI models", tech: "Groq", kind: "outside", wide: [4, 2], small: [1, 5, 2], role: "A small model for routing and a larger one for code changes.", file: "Backend/src/codesense/llm_manager.py" },
    ],
    edges: [
      { from: "web", to: "api" },
      { from: "api", to: "redis" },
      { from: "redis", to: "worker" },
      { from: "worker", to: "qdrant" },
      { from: "worker", to: "neo4j" },
      { from: "api", to: "qdrant" },
      { from: "api", to: "groq" },
    ],
  },
  points: [
    { title: "Closed by default", text: "The databases accept connections only from the same machine, because they hold indexed source code.", file: "Backend/docker-compose.yml" },
    { title: "Before I'd host it", text: "It needs HTTPS in front, shared rate limits and an automated pipeline." },
  ],
};
