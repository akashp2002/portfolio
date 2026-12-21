import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { known, readyAnswers } from "../src/content/answers.ts";
import { cases } from "../src/content/cases/index.ts";
import { careerpilot } from "../src/content/cases/careerpilot.ts";
import { cloudflare } from "../src/content/cases/cloudflare.ts";
import { codesense, renameDiff } from "../src/content/cases/codesense.ts";
import { facts } from "../src/content/facts.ts";
import { revisionFor } from "../src/content/evidence.ts";
import { agentTests, answerQuality, ranking, refusalResult, retrieval } from "../src/content/metrics.ts";
import { profile } from "../src/content/profile.ts";
import { projects } from "../src/content/projects.ts";
import { chapters, chapterSeconds, tourSeconds } from "../src/content/tour.ts";
import { problemWith } from "../src/lib/ask/check.ts";

test("README previews, source revisions and benchmark values match the portfolio", () => {
  const file = new URL("../README.md", import.meta.url);
  const readme = readFileSync(file, "utf8");
  for (const [, href] of readme.matchAll(/\]\(([^)]+)\)/g)) {
    const target = new URL(href, file);
    if (target.protocol === "file:") assert.ok(existsSync(target), href);
  }
  for (const { repo } of cases) assert.ok(readme.includes(`${repo}/blob/${revisionFor(repo)}/`));
  for (const score of [ranking.baseline.toFixed(3), ranking.final.toFixed(3), retrieval.final, retrieval.heldOut]) {
    assert.ok(readme.includes(score), score);
  }
});

test("executive summaries distinguish benchmarks from one rename example", () => {
  const figures = (study: (typeof cases)[number]) => study.executive.results.map(({ value }) => value);
  assert.deepEqual(figures(careerpilot), [careerpilot.card.figure.value, `${agentTests.final}/${agentTests.scenarios}`]);
  assert.deepEqual(figures(cloudflare), [retrieval.final, retrieval.heldOut]);
  assert.ok(cloudflare.executive.context.includes(retrieval.limitation));
  assert.equal(figures(codesense).join(", "), codesense.card.figure.value);
  assert.match(codesense.executive.context, /one example/i);
});

test("featured technologies belong to the project's documented stack", () => {
  for (const study of cases) {
    const project = Object.values(projects).find(({ slug }) => slug === study.slug);
    assert.ok(project);
    const stack = new Set<string>([...project.stack, ...project.additional]);
    for (const tech of study.card.technologies) assert.ok(stack.has(tech), `${study.slug}: ${tech}`);
  }
});

function checkClaim(id: string, ...values: (string | number)[]) {
  const fact = facts.find((item) => item.id === id);
  const answer = known.find((item) => item.id === id);
  assert.ok(fact && answer, id);
  assert.equal(answer.text, fact.text);
  for (const value of values) assert.ok(answer.text.includes(String(value)), `${id} missing ${value}`);
  assert.equal(problemWith(answer.text, [answer], "What did you measure?"), null, id);
}

test("ranking claims preserve the sample, model changes and language rule", () => {
  assert.equal(ranking.candidates * ranking.postings, ranking.matches);
  const chart = careerpilot.results.items[0];
  assert.ok(chart.kind === "bars");
  const baseline = chart.rows.find((row) => row.tone === "before")!;
  const final = chart.rows.find((row) => row.tone === "used")!;
  assert.equal(careerpilot.card.figure.value, `${baseline.value} to ${final.value}`);
  assert.ok(careerpilot.card.figure.label.includes(String(ranking.matches)));
  assert.ok(careerpilot.results.caveat?.includes(ranking.limitation));
  checkClaim("ranking", baseline.value, final.value, ranking.matches, "language rule", ranking.limitation);
  checkClaim("agent-evaluation", agentTests.baseline, agentTests.final, agentTests.scenarios, agentTests.configuration);
});

test("the full retrieval benchmark is distinguished from the live demo and held-out score", () => {
  const table = cloudflare.results.items[0];
  assert.ok(table.kind === "table");
  const final = table.rows.find((row) => row.used)?.cells[1];
  assert.equal(cloudflare.card.figure.value, final);
  assert.ok(cloudflare.card.figure.label.includes(retrieval.limitation));
  assert.ok(cloudflare.results.caveat?.includes(retrieval.heldOut));
  checkClaim("search", table.rows[0].cells[1], retrieval.final, retrieval.heldOut, retrieval.questions, retrieval.configuration, retrieval.limitation);
  const chart = cloudflare.results.items.find((item) => item.kind === "bars");
  assert.deepEqual(chart?.rows.map((row) => row.value), [answerQuality.correct, answerQuality.supported, answerQuality.refused]);
  checkClaim("evaluation", `${answerQuality.correct} of ${answerQuality.perGroup}`);
});

test("the CodeSense example counts actual edits and files", () => {
  const edits = renameDiff.reduce((total, change) => total + change.edits, 0);
  assert.equal(codesense.card.figure.value, `${edits} edits, ${new Set(renameDiff.map((row) => row.file)).size} files`);
});

test("the wrong-year fix describes refusal on the unanswerable set", () => {
  const chart = cloudflare.results.items.find((item) => item.kind === "bars");
  assert.ok(chart);
  assert.ok(chart.note?.includes(refusalResult));
  assert.ok(known.find(({ id }) => id === "hardest-problem")?.text.includes(refusalResult));
  assert.ok(readyAnswers.find(({ facts }) => facts.includes("hardest-problem"))?.text.includes(refusalResult));
  assert.equal(chart.rows.find(({ label }) => label.includes("refused"))?.value, answerQuality.refused);
  assert.equal(chart.rows.find(({ label }) => label.includes("correct"))?.value, answerQuality.correct);
});

test("published claims keep deployment and verification limits visible", () => {
  assert.match(careerpilot.deployment.intro, /manual/i);
  assert.match(careerpilot.evaluation[0].text, /tolerance/i);
  assert.match(cloudflare.workflow.intro, /none appears/);
  assert.doesNotMatch(profile.headline, /prove/i);
  for (const id of ["ranking", "search", "evaluation", "agent-evaluation", "performance"]) {
    assert.ok(known.find((item) => item.id === id)?.source.href.endsWith("#results"), id);
  }
});

test("the one-minute tour covers the three case studies with valid example steps", () => {
  assert.equal(tourSeconds, 60);
  assert.equal(chapterSeconds, 20);
  assert.equal(chapters.length, cases.length);
  for (const [index, chapter] of chapters.entries()) {
    const study = cases[index];
    assert.equal(chapter.project.slug, study.slug);
    assert.equal(chapter.shots.length, chapters[0].shots.length);
    for (const shot of chapter.shots) {
      assert.doesNotMatch(shot.caption, /\$\{/);
      if (shot.step !== null) assert.ok(study.workflow.scenarios[0].steps[shot.step]);
    }
  }
  const video = readFileSync(new URL("../public/project-tour.mp4", import.meta.url));
  assert.equal(video.subarray(4, 8).toString(), "ftyp");
});

test("assistant citations resolve and ready answers use documented numbers", () => {
  const records = new Map(known.map((fact) => [fact.id, fact.text]));
  assert.equal(records.size, known.length);
  const numbers = (text: string): string[] => text.match(/\d+(?:\.\d+)?%?/g) ?? [];
  for (const answer of readyAnswers) {
    for (const id of answer.facts) assert.ok(records.has(id), id);
    const allowed = numbers(answer.facts.map((id) => records.get(id)).join(" "));
    for (const num of numbers(answer.text)) assert.ok(allowed.includes(num), `${answer.question} lacks evidence for ${num}`);
  }
});

test("resume, project assets, public demo links and repository URLs are present", () => {
  const asset = (path: string) => readFileSync(new URL(`../public${path}`, import.meta.url));
  assert.equal(asset(profile.resumePath).subarray(0, 5).toString(), "%PDF-");
  for (const item of cases) {
    if (item.image) assert.ok(asset(item.image.src).length > 0);
    assert.equal(item.live, Boolean(item.links.demo));
    assert.equal(item.links.code, item.repo);
    for (const link of Object.values(item.links)) assert.equal(new URL(link).protocol, "https:");
  }
});
