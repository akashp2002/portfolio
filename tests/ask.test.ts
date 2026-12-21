import assert from "node:assert/strict";
import { test } from "node:test";
import { known, readyAnswers, stacks } from "../src/content/answers.ts";
import { answerFromSearch, answerWithoutAi, checkAnswer, problemWith } from "../src/lib/ask/check.ts";
import { QUESTION_MAX } from "../src/lib/ask/limits.ts";

const ids = new Set(known.map((fact) => fact.id));
const reply = (question: string, answer: string, facts: string[], can_answer = true) =>
  checkAnswer({ can_answer, answer, facts }, question);

test("fact ids are unique, and my own answers point to real facts", () => {
  assert.equal(ids.size, known.length);
  for (const item of readyAnswers) {
    assert.ok(item.facts.length > 0 && item.facts.every((id) => ids.has(id)), item.question);
    assert.ok(item.question.length <= QUESTION_MAX);
  }
});

test("my own answers pass the same number and name checks as the AI's", () => {
  for (const item of readyAnswers) {
    const facts = known.filter((fact) => item.facts.includes(fact.id) || ["masters", "bachelors", "key-skills", "all-projects"].includes(fact.id));
    const problem = problemWith(item.text, facts, item.question);
    assert.ok(problem === null || problem === "wording", `${item.question}: ${problem}`);
  }
});

test("no phone number or salary in anything the box may say", () => {
  const all = [...known.map((fact) => fact.text), ...readyAnswers.map((item) => item.text)].join("\n");
  assert.doesNotMatch(all, /\+91|\b[6-9]\d{9}\b|\bLPA\b|₹|salary/i);
});

test("common questions are instant, however they are typed", () => {
  assert.equal(answerWithoutAi("what are your key skills")?.by, "ready");
  assert.equal(answerWithoutAi("What is your highest education ?")?.by, "ready");
  assert.equal(answerWithoutAi("How does CareerPilot rank jobs?"), null);
});

test("private questions go to email without asking the AI", () => {
  for (const question of [
    "What is your expected salary?", "expected ctc",
    "Can you share your phone number", "How old is he?", "Does he need a visa?",
  ]) {
    const answer = answerWithoutAi(question);
    assert.ok(answer?.email && answer.by === "code", question);
  }
});

test("ordinary questions aren't mistaken for private ones", () => {
  for (const question of [
    "When did you start CareerPilot?", "Can he start a project from scratch?", "Which npm package do you use most?",
    "How do you reference sources in RAG?", "What is agentic AI?", "How does the agent call tools?",
  ]) assert.equal(answerWithoutAi(question), null, question);
});

test("a supported answer is shown as written", () => {
  const answer = reply("whats his cgpa", "My CGPA is 8.84 out of 10.", ["masters"]);
  assert.deepEqual([answer.by, answer.text, answer.email], ["ai", "My CGPA is 8.84 out of 10.", false]);
  assert.equal(answer.sources[0].label, "Education");
});

test("an invented number, tool, name or boast is replaced by my own facts", () => {
  for (const [answer, problem] of [
    ["My CGPA is 9.4 out of 10.", "number"],
    ["I finished my MCA in 2026 and have five years of experience.", "number"],
    ["I use Kubernetes to run my own AI systems.", "tool"],
    ["I finished my MCA in 2026 and then worked at Google.", "name"],
    ["I am an expert at building and running AI systems.", "unsupported praise"],
    ["Visit https://example.com for my resume.", "link or markup"],
  ]) {
    const checked = reply("Tell me about his experience", answer, ["experience"]);
    assert.equal(checked.problem, problem, answer);
    assert.equal(checked.by, "facts");
    assert.ok(checked.text.startsWith("I finished my MCA in 2026"));
  }
});

test("a skill I haven't used is an honest no, with my email", () => {
  const honest = reply("Does he know Kubernetes?", "I haven't used Kubernetes yet, but I package projects with Docker Compose.", ["docker"]);
  assert.deepEqual([honest.by, honest.email], ["ai", true]);
  const plainNo = reply("Has he used Pinecone or TensorFlow?", "No, I haven't used Pinecone or TensorFlow.", ["key-skills"]);
  assert.equal(plainNo.by, "ai");
  assert.equal(reply("Can he relocate to London?", "Yes.", ["looking-for"]).by, "facts");
  const bluff = reply("Does he know Kubernetes?", "Yes, I use Kubernetes with Docker.", ["docker"]);
  assert.ok(bluff.text.startsWith("Not yet.") && !bluff.text.includes("Kubernetes"));
  const vague = reply("Does he know Kubernetes?", "Yes, I package the backend and frontend with Docker Compose.", ["docker"]);
  assert.ok(vague.text.startsWith("Not yet."));
});

test("it doesn't say yes to years of experience", () => {
  const answer = reply("Do you have 2 years of experience?", "Yes, I have experience from building my own AI systems.", ["experience"]);
  assert.equal(answer.problem, "years");
});

test("unknown questions offer my email", () => {
  const answer = reply("What's the capital of France?", "", [], false);
  assert.ok(answer.email && answer.by === "code" && answer.sources.length === 0);
  assert.equal(reply("Is he nice?", "Yes!", ["made-up-id"]).by, "code");
});

test("a question that is half private still gets the other half answered", () => {
  const answer = reply("What is your education and expected salary?", "I have an MCA from TKM College of Engineering.", ["masters"]);
  assert.ok(answer.text.startsWith("I have an MCA") && answer.text.includes("email") && answer.email);
});

test("with no AI available, word search still finds the right fact", () => {
  for (const [question, id] of [
    ["Which college did he study at?", "masters"], ["what is his cgpa", "masters"], ["any certifications?", "certificates"],
    ["Did he do any internship?", "experience"], ["tell me about codesense", "codesense"],
    ["where is he based", "looking-for"], ["how can I contact him", "contact"], 
    ["notice period?", "looking-for"], ["When can he join?", "looking-for"],
    ["how are you different", "how-i-work"], ["what programming languages do you know", "languages"],
  ]) {
    const answer = answerFromSearch(question);
    assert.ok(answer.text.includes(known.find((fact) => fact.id === id)!.text), `${question} -> ${answer.text}`);
  }
  assert.match(answerFromSearch("Does he know langchain?").text, /LangChain/);
  assert.match(answerFromSearch("has he used qdrant").text, /Qdrant/);
  assert.ok(answerFromSearch("Does he know Kubernetes?").text.startsWith("Not yet."));
  assert.equal(answerFromSearch("capital of France").by, "code");
  assert.equal(answerFromSearch("expected salary and location").by, "code");
});

test("a project can't be given another project's tools, hosting or results", () => {
  for (const [question, answer, facts] of [
    ["What is the tech stack of CareerPilot?", "I built CareerPilot AI with Python, FastAPI, Qdrant, LlamaIndex and LangGraph.", ["key-skills", "careerpilot"]],
    ["What is the tech stack of CareerPilot?", "I built it with Python, FastAPI and LlamaIndex.", ["key-skills", "careerpilot"]],
    ["Is anything in production?", "Yes. CareerPilot AI and Cloudflare Incident Assistant are live on AWS.", ["careerpilot", "cloudflare", "aws"]],
    ["Where is it hosted?", "CareerPilot AI is live on Railway.", ["careerpilot", "stack-cloudflare-assistant"]],
    ["How accurate is CareerPilot?", "CareerPilot AI reaches 96.9% top-1 retrieval accuracy.", ["search", "careerpilot"]],
  ] as [string, string, string[]][]) {
    assert.equal(reply(question, answer, facts).problem, "wrong project", answer);
  }
  for (const [question, answer, facts] of [
    ["What is the tech stack of CareerPilot?", "I built CareerPilot AI with Python, FastAPI, LangGraph and PostgreSQL. The frontend is React and TypeScript.", ["stack-careerpilot"]],
    ["Is anything live?", "Yes. CareerPilot AI is live on AWS. Cloudflare Incident Assistant is live on Railway and Vercel.", ["careerpilot", "cloudflare"]],
    ["Compare them", "CareerPilot AI uses PostgreSQL, while CodeSense uses Neo4j and Qdrant.", ["stack-careerpilot", "stack-codesense"]],
    ["How accurate is search?", known.find((item) => item.id === "search")!.text, ["search"]],
  ] as [string, string, string[]][]) {
    assert.equal(reply(question, answer, facts).by, "ai", answer);
  }
});

test("a valid number cannot be reassigned to a different test or deployment", () => {
  for (const [id, draft] of [
    ["search", "Cloudflare Incident Assistant went from 92.5% to 96.9% top-1 retrieval accuracy on 322 questions."],
    ["search", "The Cloudflare live demo has 96.9% answer accuracy."],
    ["evaluation", "The model answered 30 of 30 questions correctly."],
    ["agent-evaluation", "CareerPilot passed 47 of 48 live job searches."],
    ["ranking", "CareerPilot reached 0.94 by learning the weights alone."],
    ["performance", "The whole answer takes 3.5 seconds."],
  ]) {
    const result = reply("What did you measure?", draft, [id]);
    const source = known.find((item) => item.id === id)!;
    assert.equal(result.by, "facts", id);
    assert.equal(result.text, `${source.source.label} — ${source.text}`);
    assert.deepEqual(result.sources, [source.source]);
  }
});

test("each project's stack covers what its case study lists", async () => {
  const cases = [
    (await import("../src/content/cases/careerpilot.ts")).careerpilot,
    (await import("../src/content/cases/cloudflare.ts")).cloudflare,
    (await import("../src/content/cases/codesense.ts")).codesense,
  ];
  for (const item of cases) {
    const stack = stacks.find(({ page }) => page === `/work/${item.slug}`);
    assert.ok(stack, item.slug);
    for (const tool of item.stack) {
      if (["RAG", "Cross-encoder"].includes(tool)) continue;
      assert.ok(stack.text.includes(tool), `${item.slug}: ${tool}`);
    }
  }
});
