import assert from "node:assert/strict";
import { test } from "node:test";
import { careerpilot } from "../src/content/cases/careerpilot.ts";
import { cloudflare } from "../src/content/cases/cloudflare.ts";
import { codesense } from "../src/content/cases/codesense.ts";
import type { DiagramData, DiagramNode } from "../src/content/cases/types.ts";
import { routeLinks, type Box, type Point } from "../src/lib/route.ts";

const studies = [careerpilot, cloudflare, codesense];
const diagrams = studies.flatMap((study) =>
  (["architecture", "workflow", "deployment"] as const).map((name) => ({ name: `${study.slug} ${name}`, data: study[name].diagram })),
);

/** The same geometry the page uses, at one wide and one phone width. */
const layouts = [
  { view: "wide" as const, width: 820, box: 62, gapX: 40, gapY: 42, pad: 18 },
  { view: "small" as const, width: 350, box: 52, gapX: 22, gapY: 32, pad: 8 },
];

function boxesFor(data: DiagramData, layout: (typeof layouts)[number]): Box[] {
  const columns = data.cols[layout.view];
  const cell = (layout.width - layout.pad * 2 - layout.gapX * (columns - 1)) / columns;
  return data.nodes.map((node: DiagramNode) => {
    const [column, row, span = 1] = node[layout.view];
    return {
      id: node.id,
      x: layout.pad + (column - 1) * (cell + layout.gapX),
      y: layout.pad + (row - 1) * (layout.box + layout.gapY),
      w: cell * span + layout.gapX * (span - 1),
      h: layout.box,
    };
  });
}

const cutsThrough = ([a, b]: [Point, Point], box: Box) =>
  Math.max(a[0], b[0]) > box.x && Math.min(a[0], b[0]) < box.x + box.w && Math.max(a[1], b[1]) > box.y && Math.min(a[1], b[1]) < box.y + box.h;

for (const { name, data } of diagrams) {
  for (const layout of layouts) {
    test(`${name} (${layout.view}): boxes don't overlap and no line crosses a box`, () => {
      const places = data.nodes.flatMap((node) => {
        const [column, row, span = 1] = node[layout.view];
        return Array.from({ length: span }, (_, step) => `${column + step},${row}`);
      });
      assert.equal(new Set(places).size, places.length, "two boxes share a place");
      assert.ok(data.nodes.every((node) => node[layout.view][0] + (node[layout.view][2] ?? 1) - 1 <= data.cols[layout.view]));

      const boxes = boxesFor(data, layout);
      const height = Math.max(...boxes.map((box) => box.y + box.h)) + layout.pad;
      const routes = routeLinks(boxes, data.edges, { ...layout, height });
      data.edges.forEach((edge, index) => {
        const points = routes[index];
        assert.ok(points.length >= 2, `${edge.from} to ${edge.to} has no route`);
        for (let i = 1; i < points.length; i += 1) {
          for (const box of boxes) {
            if (box.id === edge.from || box.id === edge.to) continue;
            assert.ok(!cutsThrough([points[i - 1], points[i]], box), `${edge.from} to ${edge.to} crosses ${box.id}`);
          }
        }
      });
    });
  }
}

test("every connection and every step uses boxes that exist", () => {
  for (const { name, data } of diagrams) {
    const ids = new Set(data.nodes.map((node) => node.id));
    for (const edge of data.edges) assert.ok(ids.has(edge.from) && ids.has(edge.to), `${name}: ${edge.from} to ${edge.to}`);
  }
  for (const study of studies) assert.ok(study.architecture.diagram.nodes.some((node) => node.id === study.architecture.start));
});

test("each step of a run follows a connection that is drawn", () => {
  for (const { slug, workflow } of studies) {
    for (const scenario of workflow.scenarios) {
      scenario.steps.forEach((step, index) => {
        if (index === 0) return;
        const before = [scenario.steps[index - 1].node].flat();
        for (const node of [step.node].flat()) {
          assert.ok(
            workflow.diagram.edges.some((edge) => edge.to === node && before.includes(edge.from)),
            `${slug}, ${scenario.label}: nothing leads to ${node}`,
          );
        }
      });
    }
  }
});

test("every box that can be opened explains itself", () => {
  for (const { architecture, deployment } of studies) {
    for (const node of [...architecture.diagram.nodes, ...deployment.diagram.nodes]) assert.ok(node.role, node.id);
  }
});

test("routing rules cover every displayed alternative at a decision", () => {
  for (const { slug, workflow } of studies) {
    for (const node of workflow.diagram.nodes) {
      const outgoing = workflow.diagram.edges.filter((edge) => edge.from === node.id);
      if (outgoing.some((edge) => edge.condition)) {
        assert.ok(outgoing.every((edge) => edge.condition?.trim()), `${slug}: missing rule at ${node.id}`);
      }
      if (node.review) assert.equal(node.kind, "person");
    }
  }
});
