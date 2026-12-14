"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { DiagramData, NodeKind } from "@/content/cases/types";
import { labelSpot, routeLinks, toPath, type Point } from "@/lib/route";

const kinds: Record<NodeKind, string> = {
  ai: "language model",
  model: "small local model",
  code: "code",
  data: "storage",
  outside: "outside service",
  person: "where a person comes in",
};

type Props = {
  data: DiagramData;
  /** Boxes shown as active. */
  active: string[];
  /** Connections drawn in colour, as "from>to". */
  lit: Set<string>;
  /** Connections that draw themselves in, because the run just took them. */
  flowing?: Set<string>;
  /** Fades everything that isn't active or connected. */
  focus?: boolean;
  onChoose?: (id: string) => void;
};

type Spot = [number, number, number?, number?];
type Drawn = { width: number; height: number; routes: Point[][] };

export function Diagram({ data, active, lit, flowing, focus = false, onChoose }: Props) {
  const grid = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState<Drawn | null>(null);

  // The boxes are laid out by CSS. The lines are worked out from where the boxes ended up.
  useEffect(() => {
    const box = grid.current;
    if (!box) return;
    const draw = () => {
      const style = getComputedStyle(box);
      const boxes = [...box.querySelectorAll<HTMLElement>("[data-node]")].map((item) => ({
        id: item.dataset.node!,
        x: item.offsetLeft,
        y: item.offsetTop,
        w: item.offsetWidth,
        h: item.offsetHeight,
      }));
      const [width, height] = [box.clientWidth, box.clientHeight];
      const routes = routeLinks(boxes, data.edges, {
        width,
        height,
        gapX: parseFloat(style.columnGap),
        gapY: parseFloat(style.rowGap),
      });
      setDrawn({ width, height, routes });
    };
    const sizes = new ResizeObserver(draw);
    sizes.observe(box);
    return () => sizes.disconnect();
  }, [data]);

  const near = new Set(active);
  for (const key of lit) for (const id of key.split(">")) near.add(id);

  const place = (wide: Spot, small: Spot) =>
    ({
      "--wide-col": wide[0], "--wide-row": wide[1], "--wide-span": wide[2] ?? 1, "--wide-down": wide[3] ?? 1,
      "--small-col": small[0], "--small-row": small[1], "--small-span": small[2] ?? 1, "--small-down": small[3] ?? 1,
    }) as CSSProperties;

  return (
    <div className="diagram">
      <p className="sr-only">{data.summary}</p>
      <div
        ref={grid}
        className="diagram-grid"
        style={{ "--wide-cols": data.cols.wide, "--small-cols": data.cols.small } as CSSProperties}
      >
        {data.zones?.map((zone) => (
          <div key={zone.label} className="diagram-item diagram-zone" style={place(zone.wide, zone.small)}>
            <p className="px-3 pt-1 text-xs text-muted">{zone.label}</p>
          </div>
        ))}

        {drawn && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full"
            viewBox={`0 0 ${drawn.width} ${drawn.height}`}
          >
            {data.edges
              .map((edge, index) => ({ edge, points: drawn.routes[index], key: `${edge.from}>${edge.to}` }))
              // Coloured lines go on top.
              .sort((a, b) => Number(lit.has(a.key)) - Number(lit.has(b.key)))
              .map(({ edge, points, key }) => {
                if (points.length < 2) return null;
                const on = lit.has(key);
                const flow = flowing?.has(key);
                const [tip, before] = [points[points.length - 1], points[points.length - 2]];
                const angle = (Math.atan2(tip[1] - before[1], tip[0] - before[0]) * 180) / Math.PI;
                return (
                  <g key={`${key}${flow ? "-flow" : ""}`}>
                    <path
                      d={toPath(points)}
                      className={`wire ${flow ? "wire-flow" : ""}`}
                      data-on={on}
                      data-faded={focus && !on}
                      {...(flow && { pathLength: 1 })}
                      strokeDasharray={flow ? 1 : edge.dashed ? "4 5" : undefined}
                    />
                    <path
                      d="M-7 -4.5 0 0 -7 4.5"
                      className="wire"
                      data-on={on}
                      data-faded={focus && !on}
                      transform={`translate(${tip[0]} ${tip[1]}) rotate(${angle})`}
                    />
                  </g>
                );
              })}
          </svg>
        )}

        {drawn &&
          data.edges.map((edge, index) => {
            if (!edge.label || drawn.routes[index].length < 2) return null;
            const [x, y] = labelSpot(drawn.routes[index]);
            return (
              <span
                key={`${edge.from}>${edge.to}`}
                aria-hidden="true"
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded bg-panel px-1.5 text-xs whitespace-nowrap text-muted"
                style={{ left: x, top: y }}
              >
                {edge.label}
              </span>
            );
          })}

        {data.nodes.map((node) => {
          const on = active.includes(node.id);
          const inner = (
            <>
              <span className="node-name font-semibold">{node.label}</span>
              {node.tech && <small className={data.cols.small > 2 ? "max-sm:hidden" : ""}>{node.tech}</small>}
              <span className="sr-only">, {kinds[node.kind]}</span>
            </>
          );
          const shared = { className: "node", "data-kind": node.kind, "data-on": on, "data-faded": focus && !near.has(node.id) };
          return (
            <div key={node.id} data-node={node.id} className="diagram-item relative" style={place(node.wide, node.small)}>
              {onChoose ? (
                <button type="button" aria-pressed={on} onClick={() => onChoose(node.id)} {...shared}>
                  {inner}
                </button>
              ) : (
                <div {...shared}>{inner}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const legend: { kind: NodeKind; label: string }[] = [
  { kind: "ai", label: "Language model" },
  { kind: "model", label: "Small local model" },
  { kind: "code", label: "Code" },
  { kind: "data", label: "Storage" },
  { kind: "outside", label: "Outside service" },
];

/** Names the box styles used in one diagram. */
export function Legend({ data }: { data: DiagramData }) {
  return (
    <ul aria-label="What the box styles mean" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
      {legend
        .filter(({ kind }) => data.nodes.some((node) => node.kind === kind))
        .map(({ kind, label }) => (
          <li key={kind} className="flex items-center gap-2">
            <span aria-hidden="true" className="block h-4 w-6">
              <span className="node !rounded !p-0" data-kind={kind} style={kind === "data" ? { borderBottomWidth: 4 } : undefined} />
            </span>
            {label}
          </li>
        ))}
    </ul>
  );
}
