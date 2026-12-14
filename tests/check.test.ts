import assert from "node:assert/strict";
import { test } from "node:test";
import { facts } from "../src/content/facts.ts";
import { checkDraft, findYearsLine, mentions, quoteFrom, yearsAsked, type Level } from "../src/lib/fit/check.ts";
import { parseDraft } from "../src/lib/fit/model.ts";

/** Runs one requirement through the check, as if the model had proposed it. */
function check(phrase: string, level: Level, cited: string[], job = `We need ${phrase} for this role.`) {
  return checkDraft(
    { is_job_description: true, requirements: [{ phrase, level, facts: cited }] },
    job,
  );
}

test("a real match keeps its level and shows the fact", () => {
  const { requirements, lowered } = check("experience with LangGraph", "strong", ["agents"]);
  assert.equal(requirements[0].level, "strong");
  assert.match(requirements[0].evidence[0].text, /LangGraph/);
  assert.equal(lowered, 0);
});

test("a requirement that isn't in the job description is removed", () => {
  const result = check("10 years of COBOL", "missing", [], "We need a Python developer.");
  assert.equal(result.requirements.length, 0);
  assert.equal(result.removed, 1);
});

test("claiming a skill I don't have is lowered to missing", () => {
  for (const skill of ["Kubernetes", "PyTorch", "Azure", "Kafka", "fine-tuning LLaMA", "C++", "PhD"]) {
    const { requirements, lowered } = check(skill, "strong", ["docker"]);
    assert.equal(requirements[0].level, "missing", skill);
    assert.equal(lowered, 1, skill);
  }
});

test("one tool from a choice is enough, but a list needs all of them", () => {
  assert.equal(check("AWS, GCP or Azure", "strong", ["aws"]).requirements[0].level, "strong");
  assert.equal(check("AWS and Kubernetes", "strong", ["aws"]).requirements[0].level, "partial");
  assert.equal(check("cloud platforms (AWS, GCP, Azure)", "strong", ["aws"]).requirements[0].level, "strong");
  assert.equal(check("Prometheus, Grafana, or equivalent monitoring", "strong", ["observability"]).requirements[0].level, "missing");
  assert.equal(check("CI/CD with Jenkins", "strong", ["ci-cd"]).requirements[0].level, "partial");
});

test("a strong match needs a fact that names what was asked for", () => {
  assert.equal(check("payroll systems", "strong", ["rag"]).requirements[0].level, "partial");
});

test("things I have only studied never count as strong", () => {
  assert.equal(check("Java", "strong", ["java"]).requirements[0].level, "partial");
  assert.equal(check("deep learning", "strong", ["deep-learning"]).requirements[0].level, "partial");
});

test("years of experience are answered honestly", () => {
  const { requirements } = check("3+ years of Python", "strong", ["python-backend"]);
  assert.equal(requirements[0].level, "missing");
  assert.match(requirements[0].note ?? "", /graduated in 2026/);
  const fresher = check("0-2 years of experience", "partial", []).requirements[0];
  assert.equal(fresher.level, "strong");
  assert.match(fresher.evidence[0].text, /2026/);
  assert.equal(yearsAsked("0-2 years of experience"), 0);
  assert.equal(yearsAsked("2 to 4 yrs"), 2);
  assert.equal(yearsAsked("Python 3"), null);
});

test("unknown fact ids are ignored", () => {
  const { requirements } = check("Python", "strong", ["made-up-fact"]);
  assert.equal(requirements[0].level, "missing");
  assert.equal(requirements[0].evidence.length, 0);
});

test("curly quotes, dashes and line breaks don't break the phrase check", () => {
  const job = "You’ll own end‑to‑end\n   delivery of features.";
  assert.equal(check("end-to-end delivery", "strong", ["shipping"], job).requirements.length, 1);
});

test("repeats are dropped and the list is capped", () => {
  const job = Array.from({ length: 20 }, (_, i) => `skill number${i}`).join(", ");
  const requirements = Array.from({ length: 20 }, (_, i) => ({
    phrase: `skill number${i}`, level: "missing" as const, facts: [],
  }));
  const draft = { is_job_description: true, requirements: [requirements[0], ...requirements] };
  assert.equal(checkDraft(draft, job).requirements.length, 12);
});

test("whole words only, so Java isn't JavaScript", () => {
  assert.ok(!mentions("JavaScript", "java"));
  assert.ok(!mentions("C++", "c"));
  assert.ok(mentions("REST APIs", "api*"));
  assert.ok(mentions("Vector DBs", "vector*"));
});

test("broken model replies are rejected", () => {
  for (const reply of ["", "not json", "null", "{}", '{"is_job_description":true}']) {
    assert.throws(() => parseDraft(reply), reply);
  }
  assert.equal(parseDraft('{"is_job_description":true,"requirements":[{"phrase":1}]}').requirements.length, 0);
});

test("the fact list has unique ids and no phone number", () => {
  assert.equal(new Set(facts.map((fact) => fact.id)).size, facts.length);
  assert.ok(!/\d{8,}/.test(JSON.stringify(facts)));
});

test("a shortened quote is replaced by the job description's full wording", () => {
  const job = "Nice to have:\n- Deploy and monitor services on AWS, GCP\n- Python";
  assert.equal(quoteFrom(job, "Deploy services on AWS"), "Deploy and monitor services on AWS, GCP");
  assert.equal(quoteFrom(job, "Deploy Python"), null);
  assert.equal(quoteFrom(job, "Deploy services on Azure"), null);
});

test("years of experience are added when the model leaves them out", () => {
  const job = "Senior AI Engineer\n- 5+ years of experience building software\n- Python";
  const draft = { is_job_description: true, requirements: [{ phrase: "Python", level: "strong" as const, facts: ["python-backend"] }] };
  const { requirements } = checkDraft(draft, job);
  assert.equal(requirements[0].phrase, "5+ years of experience building software");
  assert.equal(requirements[0].level, "missing");
  assert.equal(findYearsLine("We have been around for 10 years.\nPython needed."), null);
  assert.equal(findYearsLine("Over the past 10 years of growth, we hired widely."), null);
  assert.equal(findYearsLine("\u2022 3\u20136 years in backend engineering"), "3\u20136 years in backend engineering");
});

test("everyday words don't count as proof", () => {
  assert.equal(check("optimize query performance", "strong", ["performance"]).requirements[0].level, "partial");
  assert.equal(check("Microsoft Office", "strong", ["location"]).requirements[0].level, "partial");
  assert.equal(check("network security", "strong", ["guardrails"]).requirements[0].level, "missing");
  assert.notEqual(check("Cloud Security (AWS/GCP)", "strong", ["aws"]).requirements[0].level, "strong");
});

test("a reworded requirement is shown in the employer's own words", () => {
  const job = "- Database experience: PostgreSQL, Redis, and vector databases (Qdrant, Chroma, or equivalent)\n- Python";
  assert.equal(quoteFrom(job, "Vector database (Qdrant, Chroma)"), "PostgreSQL, Redis, and vector databases (Qdrant, Chroma, or equivalent)");
  assert.equal(quoteFrom(job, "Kafka and Spark pipelines"), null);
});

test("a computing degree counts, other degrees don't", () => {
  for (const ask of ["BS (or higher) in Computer Science", "B Tech in Computer Science or equivalent", "B.S., M.S., or Ph.D. in Computer Science"]) {
    assert.equal(check(ask, "missing", []).requirements[0].level, "strong", ask);
  }
  for (const ask of [
    "Ph.D. in Computer Science", "PhD degree in Computer Science", "Bachelor's degree in Design", "Qualified LLB",
    "Bachelor's in Mechanical Engineering", "MS Office and technical writing", "Master's in Computer Science and Kubernetes",
  ]) {
    assert.notEqual(check(ask, "strong", ["degree"]).requirements[0].level, "strong", ask);
  }
});

test("machine learning isn't proved by LeetCode", () => {
  const { requirements } = check("machine learning algorithms", "strong", ["deep-learning", "algorithms"]);
  assert.equal(requirements[0].level, "partial");
});

// Everything below was rated too generously in a run on 20 job descriptions the rules had never seen.
test("mistakes found on unseen job descriptions stay fixed", () => {
  const cases: [string, string[]][] = [
    ["encode brand, legal, and compliance constraints as enforceable guardrails", ["guardrails"]],
    ["operating at production scale, including debugging models that handle high QPS in safety-critical request paths", ["shipping", "aws"]],
    ["AI safety and red-teaming, including adversarial ML, prompt injection defense", ["guardrails"]],
    ["Pursuing a bachelor's or master's degree in computer science, must graduate before Summer 2028", ["degree"]],
    ["Currently pursuing a Master's or MBA", ["degree"]],
  ];
  for (const [phrase, cited] of cases) {
    assert.notEqual(check(phrase, "strong", cited).requirements[0].level, "strong", phrase);
  }
});

test("the years line is added when the model's own version isn't a real quote", () => {
  const job = "5+ years of experience in Solutions Engineering or technical sales\nPython";
  const draft = { is_job_description: true, requirements: [{ phrase: "5+ years closing enterprise software deals", level: "missing" as const, facts: [] }] };
  assert.match(checkDraft(draft, job).requirements[0].phrase, /^5\+ years of experience in Solutions/);
});

test("CodeSense proves multi-agent work, Celery and Neo4j, but not knowledge graphs", () => {
  assert.equal(check("multi-agent systems", "strong", ["multi-agent"]).requirements[0].level, "strong");
  assert.equal(check("Celery and Redis", "strong", ["background-jobs"]).requirements[0].level, "strong");
  assert.equal(check("Neo4j", "strong", ["code-graph"]).requirements[0].level, "strong");
  assert.notEqual(check("knowledge graphs", "strong", ["code-graph"]).requirements[0].level, "strong");
});

test("a tool I've used is strong even when the model hesitates, but expert level isn't", () => {
  for (const [phrase, fact] of [["Strong Python skills", "python-backend"], ["Docker", "docker"], ["experience with LangGraph", "agents"]]) {
    assert.equal(check(phrase, "partial", [fact]).requirements[0].level, "strong", phrase);
  }
  assert.equal(check("Expert-level Python", "strong", ["python-backend"]).requirements[0].level, "partial");
  assert.equal(check("Java", "partial", ["java"]).requirements[0].level, "partial");
  assert.equal(check("AWS and Kubernetes", "partial", ["aws"]).requirements[0].level, "partial");
});

test("having one skill only counts for the choice it belongs to", () => {
  const level = (phrase: string, fact: string) => check(phrase, "strong", [fact]).requirements[0].level;
  assert.notEqual(level("Write SQL fluently, are at home living in a warehouse like Snowflake", "databases"), "strong");
  assert.notEqual(level("Linux, Kubernetes, and at least one major cloud provider (AWS, GCP, or Azure)", "aws"), "strong");
  assert.equal(level("vector databases such as Pinecone or Qdrant", "vector-database"), "strong");
  assert.equal(level("Strong coding skills in Go, Python, C++, or Rust", "python-backend"), "strong");
});
