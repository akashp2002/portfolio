import type { CaseStudy } from "../types.ts";

export const workflow: CaseStudy["workflow"] = {
  intro: "Follow four example requests. The graph ends after output checks. For refactors, the interface then asks for approval before publishing a pull request.",
  diagram: {
    summary:
      "Each question passes an input check, then the supervisor picks a path. Search, explanation and refactoring start with code search, and impact questions go to the dependency specialist. Dependency analysis can go directly to output checks or through the explainer. A refactor then waits for a person to approve the diff before a pull request is opened.",
    cols: { wide: 5, small: 3 },
    nodes: [
      { id: "input", label: "Input checks", tech: "Code", kind: "code", wide: [1, 1], small: [1, 1] },
      { id: "supervisor", label: "Supervisor", tech: "Intent routing", kind: "ai", wide: [1, 2], small: [2, 1] },
      { id: "search", label: "Search code", tech: "Qdrant", kind: "model", wide: [2, 2], small: [2, 2] },
      { id: "deps", label: "Trace usage", tech: "Tree-sitter", kind: "code", wide: [2, 3], small: [3, 2] },
      { id: "explain", label: "Explain", tech: "Language model", kind: "ai", wide: [3, 1], small: [1, 3] },
      { id: "refactor", label: "Refactor", tech: "MCP tools", kind: "ai", wide: [3, 3], small: [2, 3] },
      { id: "output", label: "Output checks", tech: "Code", kind: "code", wide: [4, 2], small: [2, 4] },
      { id: "approve", label: "Diff approval", tech: "Human review", review: true, kind: "person", wide: [5, 2], small: [2, 5] },
      { id: "pr", label: "Pull request", tech: "GitHub", kind: "outside", wide: [5, 3], small: [3, 5] },
    ],
    edges: [
      { from: "input", to: "supervisor" },
      { from: "supervisor", to: "search", condition: "Search, explanation or refactor" },
      { from: "supervisor", to: "deps", dashed: true, condition: "Dependency request" },
      { from: "search", to: "explain", dashed: true, condition: "Explain the retrieved code" },
      { from: "search", to: "refactor", dashed: true, condition: "Refactor request" },
      { from: "search", to: "output", condition: "Exact symbol lookup" },
      { from: "explain", to: "output" },
      { from: "refactor", to: "output" },
      { from: "deps", to: "explain", dashed: true, condition: "Dependency results need explanation" },
      { from: "deps", to: "output", condition: "Source analysis or error" },
      { from: "output", to: "approve", dashed: true, condition: "Proposed diff passes checks" },
      { from: "approve", to: "pr", dashed: true, condition: "User approves publication" },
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
        { node: "deps", title: "References are collected", text: "The source parser lists the references it can resolve.", writes: "impact results" },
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
};
