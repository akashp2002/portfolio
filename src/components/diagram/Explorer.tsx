"use client";

import { useRef, useState } from "react";
import type { DiagramData } from "@/content/cases/types";
import { SourceLink } from "../SourceLink";
import { DiagramFrame } from "./DiagramFrame";
import { Diagram, Legend, Paths } from "./Diagram";

type Props = { data: DiagramData; repo: string; start: string; title: string };

/** A diagram where each box can be opened to see what it does and what it works with. */
export function Explorer({ data, repo, start, title }: Props) {
  const [technical, setTechnical] = useState(true);
  const [chosen, setChosen] = useState(start);
  const panel = useRef<HTMLDivElement>(null);
  const node = data.nodes.find((item) => item.id === chosen)!;
  const touching = data.edges.filter((edge) => edge.from === chosen || edge.to === chosen);
  const neighbours = [...new Set(touching.map((edge) => (edge.from === chosen ? edge.to : edge.from)))].map(
    (id) => data.nodes.find((item) => item.id === id)!,
  );

  function choose(id: string) {
    setChosen(id);
    // On a phone the details sit below the diagram, so bring them into view.
    if (window.matchMedia("(max-width: 63.99rem)").matches) {
      requestAnimationFrame(() => panel.current?.scrollIntoView({ block: "nearest" }));
    }
  }

  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-panel">
      <DiagramFrame title={title} technical={technical} onChange={setTechnical}>
        <div className="diagram-layout grid lg:grid-cols-[minmax(0,1fr)_clamp(19rem,25vw,27rem)]">
          <div className="diagram-canvas min-w-0 px-2 pb-5 sm:px-4">
            <Diagram
              data={data}
              technical={technical}
              active={[chosen]}
              lit={new Set(touching.map((edge) => `${edge.from}>${edge.to}`))}
              focus
              onChoose={choose}
            />
            <Paths data={data} />
            <div className="px-2 pt-4 sm:px-4">
              <Legend data={data} />
            </div>
          </div>
          <div
            ref={panel}
            aria-live="polite"
            data-panel
            className="scroll-mb-4 border-t border-line bg-card px-5 py-6 max-lg:min-h-72 lg:border-t-0 lg:border-l"
          >
            <div key={chosen} className="step-in">
              <button type="button" className="mb-2 min-h-11 cursor-pointer text-sm font-semibold underline lg:hidden"
                onClick={() => {
                  const selected = panel.current?.parentElement?.querySelector<HTMLButtonElement>('button.node[aria-pressed="true"]');
                  selected?.focus({ preventScroll: true });
                  selected?.scrollIntoView({ block: "center", inline: "center" });
                }}>
                ↑ Back to diagram
              </button>
              <p className="font-display text-2xl leading-tight font-bold tracking-tight">{node.label}</p>
              {technical && node.tech && <p className="mt-0.5 text-muted">{node.tech}</p>}
              <p className="mt-4 leading-relaxed">{node.role}</p>
              {technical && node.points && (
                <ul className="mt-3 space-y-2 text-[0.9375rem] leading-relaxed text-muted">
                  {node.points.map((point) => (
                    <li key={point} className="border-l-2 border-line pl-3">
                      {point}
                    </li>
                  ))}
                </ul>
              )}
              {neighbours.length > 0 && (
                <div className="mt-5">
                  <p className="text-sm text-muted">Works with</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {neighbours.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setChosen(item.id)}
                        className="min-h-9 cursor-pointer rounded-full border border-line px-3 text-sm transition-colors hover:border-ink"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {node.file && (
                <p className="mt-5">
                  <SourceLink repo={repo} file={node.file} />
                </p>
              )}
            </div>
          </div>
        </div>
      </DiagramFrame>
    </figure>
  );
}
