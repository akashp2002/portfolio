import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { facts, notShown } from "../src/content/facts.ts";
import { mentions } from "../src/lib/fit/check.ts";

type Raw = { kind: string; id?: string; label?: string; fact?: string; near?: string[]; at: number[] };
const points: Raw[] = JSON.parse(readFileSync(new URL("../src/content/map.json", import.meta.url), "utf8"));
const ids = new Set(facts.map((fact) => fact.id));

test("every skill on the map points to a real fact", () => {
  for (const point of points) {
    for (const id of [point.id, point.fact, ...(point.near ?? [])]) assert.ok(id === undefined || ids.has(id), id);
    assert.ok(point.at.length === 3 && point.at.every(Number.isFinite));
  }
});

test("the map never claims a skill the job check says I don't have", () => {
  for (const point of points.filter((item) => item.kind === "skill")) {
    assert.ok(!notShown.some((term) => mentions(point.label!, term)), point.label);
  }
});
