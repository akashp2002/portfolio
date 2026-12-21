import type { CaseStudy } from "../types.ts";
import { ranking, agentTests } from "../../metrics.ts";

export const deployment: CaseStudy["deployment"] = {
  intro: "Automatic deployment follows a successful test workflow on main. The deployment workflow also supports a separate manual start.",
  start: "cd",
  diagram: {
    summary:
      "For automatic releases, GitHub Actions runs backend tests, two evaluations and browser tests. If the workflow passes, a second job builds the web app and deploys to one AWS EC2 server, where Nginx serves the site and passes API calls to FastAPI. The database is on AWS RDS and the cache on Upstash.",
    cols: { wide: 4, small: 2 },
    zones: [{ label: "AWS EC2", wide: [3, 1, 1, 3], small: [1, 4, 2, 2] }],
    nodes: [
      { id: "push", label: "Push to main", tech: "GitHub", kind: "person", wide: [1, 2], small: [1, 1, 2], role: "A push to main can start the automatic release workflow.", points: ["The workflow also runs on qualifying pull requests."] },
      { id: "ci", label: "Tests", tech: "GitHub Actions", kind: "code", wide: [1, 1], small: [1, 2], role: "Checks that the code works.", points: [`${agentTests.backendTests} backend tests, with all outside calls faked.`, "Database migrations run on a real PostgreSQL.", "Playwright tests in Chromium, Firefox and WebKit."], file: ".github/workflows/e2e.yml" },
      { id: "evals", label: "AI evaluations", tech: "Ranking and agent", kind: "code", wide: [1, 3], small: [2, 2], role: "Compares ranking and agent metrics with saved baselines.", points: [`Scores the ranker on ${ranking.matches} graded matches.`, `Runs the whole agent through ${agentTests.scenarios} scenarios, with recorded AI replies, so it needs no API keys.`, "A drop beyond a metric’s allowed tolerance fails the check and blocks automatic deployment."], file: agentTests.evaluator },
      { id: "cd", label: "Deploy", tech: "GitHub Actions", kind: "code", wide: [2, 2], small: [1, 3, 2], role: "Runs after the test workflow succeeds on main or when started manually.", points: ["Builds the web app on GitHub, because the server is too small to build and serve at once.", "An automatic release uses the commit that passed the checks.", "Checks the settings first, then waits for the health check."], file: ".github/workflows/cd.yml" },
      { id: "nginx", label: "Web server", tech: "Nginx", kind: "code", wide: [3, 1], small: [1, 4], role: "Serves the React build and passes API calls to the backend.", points: ["Old page files stay for 30 days, for tabs opened before a deploy."] },
      { id: "app", label: "Backend", tech: "FastAPI, systemd", kind: "code", wide: [3, 2], small: [2, 4], role: "Runs the API and the agent in one process.", points: ["At most two searches run at once by default. Others wait in line.", "The health check queries the database, so a broken connection counts as down."], file: "backend/app/core/health.py" },
      { id: "model", label: "Ranking model", tech: "bge-small on CPU", kind: "model", wide: [3, 3], small: [1, 5, 2], role: "Runs on the server itself, so ranking costs nothing per search.", file: "backend/app/data/ranking_weights.json" },
      { id: "rds", label: "Database", tech: "AWS RDS PostgreSQL", kind: "data", wide: [4, 1], small: [1, 6], role: "Managed PostgreSQL, separate from the app server.", points: ["Migrations run while the old version still serves."] },
      { id: "redis", label: "Cache", tech: "Upstash Redis", kind: "data", wide: [4, 2], small: [2, 6], role: "Hosted Redis, reached over HTTPS." },
      { id: "llm", label: "AI models", tech: "Groq, Gemini", kind: "outside", wide: [4, 3], small: [1, 7, 2], role: "Hosted models. Keys live only on the server." },
    ],
    edges: [
      { from: "push", to: "ci" },
      { from: "push", to: "evals" },
      { from: "ci", to: "cd", label: "pass" },
      { from: "evals", to: "cd", label: "pass" },
      { from: "cd", to: "app" },
      { from: "cd", to: "nginx" },
      { from: "nginx", to: "app" },
      { from: "app", to: "model" },
      { from: "app", to: "rds" },
      { from: "app", to: "redis" },
      { from: "app", to: "llm" },
    ],
  },
  points: [
    { title: "Health check before frontend publication", text: "The workflow restarts the backend and checks its health before publishing the new frontend. A failed check stops publication. It does not automatically roll back the backend.", file: ".github/workflows/cd.yml" },
    { title: "Daily usage limits", text: "Daily limits apply to each account and to the whole site." },
  ],
};
