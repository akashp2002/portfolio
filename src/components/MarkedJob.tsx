"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { Level, Requirement } from "@/lib/fit/check";
import { markPhrases } from "@/lib/fit/marks";
import { prefersStill } from "@/lib/motion";

const TOUR_MS = 2800;

const looks: Record<Level, { label: string; fill: string; text: string }> = {
  strong: { label: "Strong match", fill: "color-mix(in srgb, var(--jade) 15%, var(--card))", text: "font-medium text-ink" },
  partial: { label: "Partial match", fill: "color-mix(in srgb, var(--gold) 19%, var(--card))", text: "underline decoration-field decoration-2 underline-offset-4" },
  missing: {
    label: "Not shown in my work",
    fill: "transparent",
    text: "text-muted underline decoration-dashed decoration-2 underline-offset-4",
  },
};

type Props = {
  job: string;
  requirements: Requirement[];
  /** Moves through the marked phrases on its own until it has shown each one or someone steps in. */
  tour?: boolean;
  onTourEnd?: () => void;
  /** Takes the height that's left, for the chat window. */
  fill?: boolean;
};

/** The job description with every requirement marked up. Choosing one shows the proof for it. */
export function MarkedJob({ job, requirements, tour = false, onTourEnd, fill = false }: Props) {
  const pieces = useMemo(() => markPhrases(job, requirements.map((item) => item.phrase)), [job, requirements]);
  const [chosen, setChosen] = useState(() => pieces.find((piece) => piece.mark !== null)?.mark ?? 0);
  const paper = useRef<HTMLDivElement>(null);

  // Long job descriptions open with paragraphs about the company. Start at the first marked phrase.
  useEffect(() => {
    const box = paper.current;
    const first = box?.querySelector<HTMLElement>("[role=button]");
    if (box && first && first.offsetTop + first.offsetHeight > box.clientHeight) box.scrollTop = first.offsetTop - 48;
  }, [pieces]);

  const item = requirements[chosen];

  // The tour only starts for people who are fine with motion.
  useEffect(() => {
    if (!tour) return;
    if (prefersStill()) {
      onTourEnd?.();
      return;
    }
    const timer = setTimeout(() => {
      const marks = pieces.flatMap((piece) => (piece.mark === null ? [] : [piece.mark]));
      const next = marks[marks.indexOf(chosen) + 1];
      if (next === undefined) {
        onTourEnd?.();
        return;
      }
      setChosen(next);
      const box = paper.current;
      const target = box?.querySelector<HTMLElement>(`[data-mark="${next}"]`);
      if (box && target) box.scrollTo({ top: target.offsetTop - box.clientHeight / 2, behavior: "smooth" });
    }, TOUR_MS);
    return () => clearTimeout(timer);
  }, [tour, chosen, pieces, onTourEnd]);

  function choose(mark: number) {
    onTourEnd?.();
    setChosen(mark);
  }

  function onKey(event: KeyboardEvent, mark: number) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    choose(mark);
  }

  let order = 0;
  return (
    <>
      <div
        ref={paper}
        onWheel={onTourEnd}
        onTouchMove={onTourEnd}
        tabIndex={0}
        role="group"
        aria-label="Marked job description. Choose a marked phrase to see the proof."
        className={`relative [overflow-wrap:anywhere] overflow-y-auto px-5 py-4 leading-[1.7] whitespace-pre-wrap sm:px-7 ${fill ? "min-h-36 flex-1" : "max-h-[clamp(11rem,32dvh,22rem)]"}`}
      >
        {pieces.map(({ text, mark }, index) => {
          if (mark === null) return <span key={index}>{text}</span>;
          const look = looks[requirements[mark].level];
          const delay = `${300 + 90 * order++}ms`;
          return (
            <span
              key={index}
              role="button"
              tabIndex={0}
              aria-pressed={mark === chosen}
              data-mark={mark}
              onClick={() => choose(mark)}
              onKeyDown={(event) => onKey(event, mark)}
              style={{ ["--stroke" as string]: look.fill, animationDelay: delay }}
              className={`stroke stroke-in cursor-pointer transition-shadow ${look.text} ${mark === chosen ? "shadow-[0_3px_0_var(--accent)]" : "hover:shadow-[0_3px_0_var(--field)]"}`}
            >
              {text}
              <span className="sr-only"> ({look.label})</span>
            </span>
          );
        })}
      </div>

      <div aria-live={tour ? "off" : "polite"} data-proof className="min-h-32 shrink-0 border-t border-line bg-panel px-5 py-3 sm:px-7">
        <p className="font-semibold">
          <span
            className={`stroke ml-0 ${looks[item.level].text}`}
            style={{ ["--stroke" as string]: looks[item.level].fill }}
          >
            {looks[item.level].label}
          </span>
        </p>
        {item.note && <p className="mt-2">{item.note}</p>}
        {item.evidence.slice(0, 1).map((proof) => (
          <p key={proof.text} className="mt-2">
            {item.level === "missing" && "Closest: "}
            {proof.text}{" "}
            <a
              href={proof.source.href}
              target="_blank"
              rel="noopener"
              className="underline decoration-accent decoration-2 underline-offset-4"
            >
              {proof.source.label}
            </a>
          </p>
        ))}
        {!item.note && item.evidence.length === 0 && (
          <p className="mt-2">I don't have a project that shows this, so the AI can't claim it.</p>
        )}
      </div>
    </>
  );
}
