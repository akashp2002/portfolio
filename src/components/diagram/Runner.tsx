"use client";

import { useEffect, useRef, useState } from "react";
import type { DiagramData, Scenario, Step } from "@/content/cases/types";
import { prefersStill } from "@/lib/motion";
import { DiagramFrame } from "./DiagramFrame";
import { Diagram, Legend, Paths } from "./Diagram";

const STEP_MS = 4600;
const nodesOf = (step: Step) => [step.node].flat();

type Props = {
  data: DiagramData;
  scenarios: Scenario[];
  /** Starts by itself the first time it's on screen. Used once, on the homepage. */
  autoplay?: boolean;
  /** The homepage version: the diagram with a short caption. */
  compact?: boolean;
};

/** Walks through a diagram one step at a time. */
export function Runner({ data, scenarios, autoplay = false, compact = false }: Props) {
  const [technical, setTechnical] = useState(!compact);
  const [which, setWhich] = useState(0);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLElement>(null);
  const { steps } = scenarios[which];
  const step = steps[at];
  const last = at === steps.length - 1;

  useEffect(() => {
    if (!autoplay || !root.current || prefersStill()) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPlaying(true);
        watcher.disconnect();
      },
      { threshold: 0.6 },
    );
    watcher.observe(root.current);
    return () => watcher.disconnect();
  }, [autoplay]);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => (last ? setPlaying(false) : setAt(at + 1)), STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, at, last]);

  function go(next: number) {
    setPlaying(false);
    setAt(next);
  }

  function play() {
    if (playing) return setPlaying(false);
    if (last) setAt(0);
    setPlaying(true);
  }

  const links = (index: number) =>
    index === 0
      ? []
      : data.edges
          .filter((edge) => nodesOf(steps[index - 1]).includes(edge.from) && nodesOf(steps[index]).includes(edge.to))
          .map((edge) => `${edge.from}>${edge.to}`);
  const taken = new Set(steps.slice(0, at + 1).flatMap((_, index) => links(index)));
  const now = new Set(links(at));
  const choices = data.edges.filter((edge) => edge.condition && nodesOf(step).includes(edge.from));
  const next = last ? [] : nodesOf(steps[at + 1]);

  const button =
    "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-field px-4 font-medium transition-colors hover:border-ink disabled:cursor-default disabled:opacity-40 disabled:hover:border-field";

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={play} className={`${button} min-w-20 bg-ink text-paper hover:opacity-85`}>
        {playing ? "Pause" : last ? "Replay" : "Play"}
      </button>
      <button type="button" onClick={() => go(at - 1)} disabled={at === 0} className={button}>
        Back
      </button>
      <button type="button" onClick={() => go(at + 1)} disabled={last} className={button}>
        Next
      </button>
    </div>
  );

  const words = (
    <div key={`${which}-${at}`} aria-live={playing ? "off" : "polite"} data-step className="step-in">
      <p className="mb-1 text-sm text-muted">
        Step {at + 1} of {steps.length}
      </p>
      <p className="font-display text-xl leading-tight font-bold tracking-tight">{step.title}</p>
      <p className="mt-2 leading-relaxed">{step.text}</p>
      {technical && step.writes && (
        <p className="mt-4 break-words text-sm text-muted">
          Output <span className="ml-1 font-mono text-xs text-ink">{step.writes}</span>
        </p>
      )}
      {technical && !compact && !last && choices.length > 0 && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="text-sm font-semibold">Routing rules</p>
          <ul className="mt-2 space-y-3 text-sm">
            {choices.map((edge) => (
              <li key={edge.to} className={next.includes(edge.to) ? "border-l-2 border-accent pl-3" : "border-l-2 border-line pl-3 text-muted"}>
                <span className="block font-semibold">
                  {data.nodes.find((node) => node.id === edge.to)?.label}
                  {next.includes(edge.to) && <span className="ml-2 text-xs text-accent">Next</span>}
                </span>
                {edge.condition}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );

  const diagram = (
    <>
      <Diagram data={data} technical={technical} active={nodesOf(step)} lit={taken} flowing={now} />
      <Paths data={data} />
    </>
  );

  if (compact) {
    return (
      <figure ref={root} className="walkthrough rounded-3xl border border-line bg-card">
        <DiagramFrame title="CareerPilot walkthrough" technical={technical} onChange={setTechnical}>
          <div className="diagram-canvas bg-panel px-2 sm:px-3">{diagram}</div>
          <div className="flex flex-col gap-4 border-t border-line px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {controls}
              <div aria-hidden="true" className="hidden gap-1 sm:flex">
                {steps.map((entry, index) => (
                  <span key={entry.title} className={`h-1.5 w-4 rounded-full ${index <= at ? "bg-accent" : "bg-line"}`} />
                ))}
              </div>
            </div>
            <div className="min-h-40 sm:min-h-32">{words}</div>
          </div>
        </DiagramFrame>
      </figure>
    );
  }

  return (
    <figure ref={root} className="overflow-hidden rounded-2xl border border-line bg-panel">
      <DiagramFrame title="Request workflow" technical={technical} onChange={setTechnical}>
        <div role="group" aria-label="Choose a run" className="flex flex-wrap gap-1 border-b border-line p-2.5">
          {scenarios.map((scenario, index) => (
            <button
              key={scenario.label}
              type="button"
              aria-pressed={index === which}
              onClick={() => {
                setWhich(index);
                go(0);
              }}
              className={`min-h-11 cursor-pointer rounded-full px-4 transition-colors ${
                index === which ? "bg-ink font-semibold text-paper" : "text-muted hover:text-ink"
              }`}
            >
              {scenario.label}
            </button>
          ))}
        </div>
        <div className="diagram-layout grid lg:grid-cols-[minmax(0,1fr)_clamp(19rem,25vw,27rem)]">
          <div className="diagram-canvas min-w-0 self-center px-2 pb-5 sm:px-4">
            {diagram}
            <div className="px-2 pt-4 sm:px-4">
              <Legend data={data} />
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-5 border-t border-line bg-card px-5 py-6 lg:min-h-84 lg:border-t-0 lg:border-l">
            {controls}
            <div className="max-lg:min-h-56">{words}</div>
          </div>
        </div>
      </DiagramFrame>
    </figure>
  );
}
