// Sources: the repository's code at commit 0f6830c. The rename output was made by running its own tool on a copy of CareerPilot.
import type { CaseStudy } from "./types";

export const codesense: CaseStudy = {
  slug: "codesense",
  title: "CodeSense",
  color: "gold",
  line: "Ask questions about a codebase in plain words, and let an agent change it while you keep the final say.",
  card: {
    problem: "In an unfamiliar codebase, a small change can break files you've never opened.",
    built: "A supervisor that sends each request to one of four specialists: search, dependencies, explanation or refactoring.",
    hard: "Letting an AI agent edit real code while a person still approves the exact change.",
    figure: { value: "10 edits, 3 files", label: "from one rename, checked as a diff before anything is published" },
  },
  users: "Developers working in a codebase they don't know",
  role: "Built alone: agents, tools, API and interface",
  status: "Runs locally, not hosted",
  live: false,
  stack: ["LangGraph", "MCP", "Tree-sitter", "Qdrant", "Neo4j", "Celery", "Redis", "FastAPI", "React"],
  repo: "https://github.com/akashp2002/CodeSense",
  links: { code: "https://github.com/akashp2002/CodeSense" },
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
  architecture: {
    intro: "Choose any part to see its job. The refactoring agent can only act through the tool server, and only on a copy.",
    start: "refactor",
    diagram: {
      summary:
        "A React app talks to a FastAPI backend. A LangGraph supervisor routes each question to a search, dependency, explanation or refactoring specialist. The refactoring agent works through a separate MCP tool server on a copy of the repository. Cloning and indexing run in a Celery worker that fills Qdrant and Neo4j.",
      cols: { wide: 5, small: 3 },
      nodes: [
        { id: "web", label: "Web app", tech: "React, TypeScript", kind: "person", wide: [1, 2], small: [2, 1], role: "Chat, repository picker and the diff you approve.", points: ["Shows which agent is working, live over a WebSocket."], file: "Frontend/src/App.tsx" },
        { id: "queue", label: "Job queue", tech: "Redis", kind: "data", wide: [2, 1], small: [1, 2], role: "Holds cloning and indexing jobs, so the page never waits on them.", file: "Backend/src/codesense/celery_app.py" },
        { id: "api", label: "API", tech: "FastAPI", kind: "code", wide: [2, 2], small: [2, 2], role: "Signs users in, keeps each person's repositories apart and publishes approved changes.", points: ["Every repository path is checked against its owner.", "Only accounts on an allowed list can open a pull request."], file: "Backend/src/codesense/api.py" },
        { id: "users", label: "Accounts and jobs", tech: "SQLite", kind: "data", wide: [2, 3], small: [3, 2], role: "Stores users and the status of each job.", file: "Backend/src/codesense/database.py" },
        { id: "github", label: "GitHub", tech: "Pull request", kind: "outside", wide: [1, 3], small: [3, 1], role: "Receives the diff you approved, as a pull request.", points: ["Opened by plain code after your approval. No AI is involved in this step."], file: "Backend/src/codesense/ingestion/github_loader.py" },
        { id: "worker", label: "Index worker", tech: "Celery", kind: "code", wide: [3, 1], small: [1, 3], role: "Clones a repository and indexes it in the background.", points: ["Splits code by function and class with Tree-sitter, in 6 languages."], file: "Backend/src/codesense/tasks.py" },
        { id: "supervisor", label: "Supervisor", tech: "LangGraph", kind: "ai", wide: [3, 2], small: [2, 3], role: "Works out what kind of request it is and sends it to the right specialist.", points: ["The model must answer with one of four labels.", "If the model fails, keyword rules make the choice."], file: "Backend/src/codesense/agents/supervisor.py" },
        { id: "search", label: "Code search", tech: "Keyword and vector", kind: "model", wide: [4, 2], small: [2, 4], role: "Finds the code a question is about.", points: ["Combines meaning and exact words, merged inside Qdrant.", "“Where is X defined?” skips the AI model."], file: "Backend/src/codesense/agents/semantic_search.py" },
        { id: "deps", label: "Impact finder", tech: "Tree-sitter", kind: "code", wide: [4, 3], small: [3, 3], role: "Lists what a change would affect.", points: ["In chat it reads the source itself, so the answer matches the code as it is now.", "Separate API endpoints answer from the Neo4j graph, up to 5 links away."], file: "Backend/src/codesense/agents/dependency_graph.py" },
        { id: "explain", label: "Explainer", tech: "Language model", kind: "ai", wide: [3, 3], small: [1, 4], role: "Answers “how does this work?” from the code that was found.", file: "Backend/src/codesense/agents/explainer.py" },
        { id: "refactor", label: "Refactor agent", tech: "gpt-oss-120b", kind: "ai", wide: [3, 4], small: [2, 5], role: "Makes the change on a copy of the repository.", points: ["A plain rename goes straight to the right tool, with no AI guessing.", "It has two minutes before it's stopped."], file: "Backend/src/codesense/agents/refactor.py" },
        { id: "qdrant", label: "Code index", tech: "Qdrant", kind: "data", wide: [5, 2], small: [1, 5], role: "Holds each function and class, with a separate collection per user and repository.", file: "Backend/src/codesense/vector_store.py" },
        { id: "neo4j", label: "Code graph", tech: "Neo4j", kind: "data", wide: [5, 3], small: [3, 4], role: "Stores which symbols call, import and inherit from each other.", file: "Backend/src/codesense/graph_store.py" },
        { id: "mcp", label: "Tool server", tech: "MCP, own process", kind: "code", wide: [4, 4], small: [2, 6], role: "Gives the agent its tools, and refuses any it shouldn't use.", points: ["Runs as a separate process and never receives the AI keys.", "Only editing tools are allowed while the agent works.", "At most six tool calls per request."], file: "Backend/src/codesense/mcp/server.py" },
        { id: "sandbox", label: "Copy of the code", tech: "Separate folder", kind: "data", wide: [5, 4], small: [3, 6], role: "Where edits happen. The working clone isn't changed until you approve.", file: "Backend/src/codesense/agents/supervisor.py" },
      ],
      edges: [
        { from: "web", to: "api" },
        { from: "api", to: "queue" },
        { from: "queue", to: "worker" },
        { from: "worker", to: "qdrant" },
        { from: "worker", to: "neo4j" },
        { from: "api", to: "users" },
        { from: "api", to: "github" },
        { from: "api", to: "supervisor" },
        { from: "supervisor", to: "search" },
        { from: "supervisor", to: "deps" },
        { from: "supervisor", to: "explain" },
        { from: "supervisor", to: "refactor" },
        { from: "search", to: "qdrant" },
        { from: "deps", to: "neo4j", dashed: true },
        { from: "refactor", to: "mcp" },
        { from: "mcp", to: "sandbox" },
      ],
    },
  },
  workflow: {
    intro: "Four kinds of request take four paths through the same graph.",
    diagram: {
      summary:
        "Each question passes an input check, then the supervisor picks a path. Search, explanation and refactoring start with code search, and impact questions go to the dependency specialist. Every answer passes an output check. A refactor then waits for a person to approve the diff before a pull request is opened.",
      cols: { wide: 5, small: 3 },
      nodes: [
        { id: "input", label: "Check input", tech: "Code", kind: "code", wide: [1, 1], small: [1, 1] },
        { id: "supervisor", label: "Supervisor", tech: "Picks a path", kind: "ai", wide: [1, 2], small: [2, 1] },
        { id: "search", label: "Search code", tech: "Qdrant", kind: "model", wide: [2, 2], small: [2, 2] },
        { id: "deps", label: "Find links", tech: "Tree-sitter", kind: "code", wide: [2, 3], small: [3, 2] },
        { id: "explain", label: "Explain", tech: "Language model", kind: "ai", wide: [3, 1], small: [1, 3] },
        { id: "refactor", label: "Refactor", tech: "MCP tools", kind: "ai", wide: [3, 3], small: [2, 3] },
        { id: "output", label: "Check output", tech: "Code", kind: "code", wide: [4, 2], small: [2, 4] },
        { id: "approve", label: "You approve", tech: "Read the diff", kind: "person", wide: [5, 2], small: [2, 5] },
        { id: "pr", label: "Pull request", tech: "GitHub", kind: "outside", wide: [5, 3], small: [3, 5] },
      ],
      edges: [
        { from: "input", to: "supervisor" },
        { from: "supervisor", to: "search" },
        { from: "supervisor", to: "deps" },
        { from: "search", to: "explain" },
        { from: "search", to: "refactor" },
        { from: "search", to: "output" },
        { from: "explain", to: "output" },
        { from: "refactor", to: "output" },
        { from: "deps", to: "output" },
        { from: "output", to: "approve" },
        { from: "approve", to: "pr" },
      ],
    },
    scenarios: [
      {
        label: "Rename a function",
        steps: [
          { node: "input", title: "“Rename client_ip to visitor_ip”", text: "Length limits and attempts to override instructions are checked first.", writes: "the question" },
          { node: "supervisor", title: "The supervisor picks a path", text: "It labels the request as a refactor.", writes: "intent = refactor" },
          { node: "search", title: "The code is found", text: "Related code is passed on, so the agent starts in the right place.", writes: "search results" },
          { node: "refactor", title: "The copy is edited", text: "The repository is copied, and the rename tool follows the symbol through its imports. Comments and strings are left alone.", writes: "a diff and its fingerprint" },
          { node: "output", title: "The diff is checked", text: "A diff that's too large, or that contains something like a password, can't be approved.", writes: "approval needed" },
          { node: "approve", title: "You read the diff", text: "Nothing has left the copy yet. Your approval is tied to this exact diff by a fingerprint.", writes: "approval" },
          { node: "pr", title: "A pull request is opened", text: "If the copy changed after you looked, the fingerprint won't match and it stops. Plain code does this part, with no AI.", writes: "a pull request" },
        ],
      },
      {
        label: "What would break?",
        steps: [
          { node: "input", title: "“What depends on client_ip?”", text: "The question is checked.", writes: "the question" },
          { node: "supervisor", title: "The supervisor picks a path", text: "This is about impact, so it goes to the dependency specialist.", writes: "intent = impact" },
          { node: "deps", title: "References are collected", text: "The source is parsed and every place that uses the symbol is listed.", writes: "impact results" },
          { node: "output", title: "The answer is sent", text: "This answer comes from the code itself. No model wrote it.", writes: "the answer" },
        ],
      },
      {
        label: "How does it work?",
        steps: [
          { node: "input", title: "“How does sign-in work?”", text: "The question is checked.", writes: "the question" },
          { node: "supervisor", title: "The supervisor picks a path", text: "It's a request for an explanation, so the code has to be found first.", writes: "intent = explain" },
          { node: "search", title: "The code is found", text: "Keyword and vector search run together on whole functions and classes.", writes: "search results" },
          { node: "explain", title: "The model explains", text: "It works from the code that was found.", writes: "the explanation" },
          { node: "output", title: "The answer is checked", text: "Anything that looks like a key or password is hidden.", writes: "the answer" },
        ],
      },
      {
        label: "Where is it defined?",
        steps: [
          { node: "input", title: "“Where is client_ip defined?”", text: "The question is checked.", writes: "the question" },
          { node: "supervisor", title: "A shortcut is found", text: "The question names one exact symbol, so no model is needed.", writes: "exact lookup" },
          { node: "search", title: "The definition is looked up", text: "The real definition is found by name, not by similarity.", writes: "file and lines" },
          { node: "output", title: "The answer is sent", text: "Exact, quick and free.", writes: "the answer" },
        ],
      },
    ],
  },
  decisions: [
    { question: "Why a supervisor and specialists?", answer: "The four kinds of request need different tools and different levels of trust. Only one of them can edit code. Keeping it separate means a question about code doesn't turn into a change.", file: "Backend/src/codesense/agents/supervisor.py" },
    { question: "Why put the tools behind MCP?", answer: "The tools run in their own process, which doesn't get the AI keys. Each phase has a list of allowed tools, and the server enforces it. A prompt can't talk its way past that.", file: "Backend/src/codesense/mcp/server.py" },
    { question: "Why Tree-sitter for renames?", answer: "It reads code as a tree, so it can tell a function's name from the same word in a comment.", tradeoff: "Methods need type information to rename safely, so they aren't supported yet. Renames work for Python only.", file: "Backend/src/codesense/mcp/server.py" },
    { question: "Why split code by function?", answer: "Cutting a file every few hundred words breaks functions in half. Splitting along functions and classes keeps each search result whole.", file: "Backend/src/codesense/ingestion/chunker.py" },
    { question: "Why tie approval to a fingerprint?", answer: "Between reading a diff and clicking approve, the code could change. The button sends a hash of the diff you read. If it doesn't match, nothing is published.", file: "Backend/src/codesense/api.py" },
    { question: "Why Celery for indexing?", answer: "Cloning and indexing can take a while. The API answers right away with a job to follow, and the work happens in the background.", tradeoff: "It adds Redis and a worker to run.", file: "Backend/src/codesense/jobs.py" },
  ],
  results: {
    intro: "I haven't run a formal benchmark on CodeSense, so this shows what the engineering changed, not a score.",
    items: [
      { kind: "text", title: "Renames that follow the code", text: "I ran its rename tool on a copy of CareerPilot. It changed 10 places in 3 files, including the imports and the tests." },
      { kind: "text", title: "Fewer AI calls", text: "Plain renames and “where is it defined?” questions skip the agent loop. They're exact, and they save the free AI quota." },
      { kind: "text", title: "Faster updates", text: "After an approved change, only the changed files are indexed again, not the whole project." },
    ],
  },
  evaluation: [
    { title: "84 automated tests", text: "They cover renames, guardrails, sign-in security, background jobs and code parsing.", file: "Backend/tests" },
    { title: "Blocked actions are logged", text: "When I asked for a Git branch during the editing phase, the server refused. Refusals go to an audit log.", file: "Backend/src/codesense/guardrails.py" },
    { title: "A health check for the parts", text: "One endpoint checks both databases, the worker and that an AI key is set.", file: "Backend/src/codesense/api.py" },
    { title: "What's missing", text: "There's no search accuracy test and no automated pipeline on GitHub yet. My other two projects have both, and they come next here." },
  ],
  deployment: {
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
  },
  lessons: {
    learned: [
      { title: "Rules first, AI second", text: "If a rename can be read straight from the request, an agent only adds ways to fail." },
      { title: "Limits belong in the tools", text: "A prompt can ask an agent to behave. A server that refuses the call makes sure of it." },
      { title: "A second copy of the truth gets old", text: "A graph is only as fresh as its last index, so chat answers about impact read the source directly." },
    ],
    next: [
      "Run the repository's own tests before offering a diff for approval.",
      "Measure search accuracy with a test set, as I did for the Cloudflare assistant.",
      "Support more than renames and exact edits, such as moving or extracting functions.",
    ],
  },
};

/** Real output from CodeSense's rename tool, shortened to one change from each file. */
export const renameDiff = [
  { file: "backend/app/core/rate_limit.py", edits: 3, removed: "def client_ip(request: Request) -> str:", added: "def visitor_ip(request: Request) -> str:" },
  { file: "backend/app/demo/guests.py", edits: 3, removed: "from app.core.rate_limit import client_ip", added: "from app.core.rate_limit import visitor_ip" },
  { file: "backend/tests/test_usage_and_health.py", edits: 4, removed: "from app.core.rate_limit import client_ip, login_key", added: "from app.core.rate_limit import visitor_ip, login_key" },
];
