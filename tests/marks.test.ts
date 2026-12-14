import assert from "node:assert/strict";
import { test } from "node:test";
import { sampleDraft, sampleJob } from "../src/content/sample-job.ts";
import { checkDraft } from "../src/lib/fit/check.ts";
import { markPhrases } from "../src/lib/fit/marks.ts";

test("marking a job description never changes its text", () => {
  const text = "Strong Python skills.\n- You’ll own end‑to‑end\n  delivery (C++)";
  const pieces = markPhrases(text, ["end-to-end delivery", "python skills", "Python", "not there", "(C++)"]);
  assert.equal(pieces.map((piece) => piece.text).join(""), text);
  assert.deepEqual(pieces.filter((piece) => piece.mark !== null).map((piece) => piece.mark), [1, 0, 4]);
});

test("every result in the sample can be marked in the sample job", () => {
  const { requirements, removed } = checkDraft(sampleDraft, sampleJob);
  const marked = markPhrases(sampleJob, requirements.map((item) => item.phrase)).filter((piece) => piece.mark !== null);
  assert.equal(removed, 0);
  assert.equal(marked.length, requirements.length);
});
