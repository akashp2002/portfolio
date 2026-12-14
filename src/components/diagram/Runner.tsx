"use client";

import { useEffect, useRef, useState } from "react";
import type { DiagramData, Scenario, Step } from "@/content/cases/types";
import { prefersStill } from "@/lib/motion";
import { Diagram, Legend } from "./Diagram";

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

  const button =
    "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-field px-4 font-medium transition-colors hover:border-ink disabled:cursor-default disabled:opacity-40 disabled:hover:border-field";

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={play} className={`${button} min-w-20`}>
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
      {!compact && step.writes && (
        <p className="mt-4 text-sm text-muted">
          Passes on: <span className="text-ink">{step.writes}</span>
        </p>
      )}
    </div>
  );

  const diagram = <Diagram data={data} active={nodesOf(step)} lit={taken} flowing={now} />;

  if (compact) {
    return (
      <figure ref={root} className="rounded-2xl border border-line bg-panel">
        <div className="px-2 sm:px-3">{diagram}</div>
        <div className="mt-3 border-t border-line px-5 py-5">
          <div className="min-h-40 sm:min-h-32">{words}</div>
          <div className="mt-4">{controls}</div>
        </div>
      </figure>
    );
  }

  return (
    <figure ref={root} className="overflow-hidden rounded-2xl border border-line bg-panel">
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
      <div className="grid lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0 self-center px-2 pb-5 sm:px-4">
          {diagram}
          <div className="px-2 pt-4 sm:px-4">
            <Legend data={data} />
          </div>
        </div>
        <div className="flex flex-col justify-between gap-6 border-t border-line bg-card px-5 py-6 lg:min-h-84 lg:border-t-0 lg:border-l">
          <div className="max-lg:min-h-56">{words}</div>
          {controls}
        </div>
      </div>
    </figure>
  );
}
