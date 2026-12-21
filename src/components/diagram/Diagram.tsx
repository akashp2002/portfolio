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
  person: "human interaction",
};

type Props = {
  data: DiagramData;
  technical: boolean;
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

export function Diagram({ data, technical, active, lit, flowing, focus = false, onChoose }: Props) {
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
    box.querySelectorAll("[data-node]").forEach((node) => sizes.observe(node));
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
    <div className="diagram" data-technical={technical}>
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
                      className={`wire ${flow && !edge.dashed ? "wire-flow" : ""}`}
                      data-on={on}
                      data-current={flow}
                      data-faded={focus && !on}
                      {...(flow && !edge.dashed && { pathLength: 1 })}
                      strokeDasharray={edge.dashed ? "4 4" : flow ? 1 : undefined}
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
                className="wire-label pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded bg-panel px-1 text-xs whitespace-nowrap"
                data-on={lit.has(`${edge.from}>${edge.to}`)}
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
              <span className="node-name font-semibold">
                {node.review && (
                  <svg aria-hidden="true" viewBox="0 0 20 20" className="mr-1 inline size-4 align-text-bottom" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <circle cx="7" cy="5" r="3" />
                    <path d="M1 17v-1a6 6 0 0 1 10-4m0 3 2.5 2.5L19 11" />
                  </svg>
                )}
                {node.label}
              </span>
              {technical && node.tech && <small>{node.tech}</small>}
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
  { kind: "person", label: "Human interaction" },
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
              <span className="node !p-0" data-kind={kind} style={{ borderRadius: kind === "person" ? 999 : 4, borderBottomWidth: kind === "data" ? 4 : undefined }} />
            </span>
            {label}
          </li>
        ))}
    </ul>
  );
}

export function Paths({ data }: { data: DiagramData }) {
  const alternate = data.edges.some((edge) => edge.dashed);
  return (
    <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 py-2 text-xs text-muted">
      <span><i className="mr-1.5 inline-block w-5 align-middle border-t-2" />{alternate ? "Main path" : "Connection"}</span>
      {alternate && <span><i className="mr-1.5 inline-block w-5 align-middle border-t-2 border-dashed" />Alternate path</span>}
      <span><i className="mr-1.5 inline-block w-5 align-middle border-t-2 border-accent" />Highlighted</span>
    </div>
  );
}
