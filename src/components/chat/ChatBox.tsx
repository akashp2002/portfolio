"use client";

import { useState, type KeyboardEvent } from "react";
import { AskPanel } from "./AskPanel";
import { idFor, useChat, type Place, type Use } from "./ChatProvider";
import { JobPanel } from "./JobPanel";

const uses: { id: Use; label: string }[] = [
  { id: "ask", label: "Ask a question" },
  { id: "job", label: "Check a job" },
];

/** The two tabs: ask a question about me, or check a job description against my work. */
export function ChatBox({ place }: { place: Place }) {
  const { use, setUse, view } = useChat();
  const [tour, setTour] = useState(false);
  const id = idFor(place);
  const fill = place === "window";

  function choose(next: Use) {
    if (next === use) return;
    setUse(next);
    // The sample plays each time it's opened.
    setTour(next === "job" && view === "sample");
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = use === "ask" ? "job" : "ask";
    choose(next);
    document.getElementById(id(`use-${next}`))?.focus();
  }

  return (
    <>
      <div role="tablist" aria-label="What the AI should do" className="flex shrink-0 gap-1 border-b border-line p-2">
        {uses.map((item) => (
          <button
            key={item.id}
            id={id(`use-${item.id}`)}
            type="button"
            role="tab"
            aria-selected={use === item.id}
            aria-controls={id("ai-panel")}
            tabIndex={use === item.id ? 0 : -1}
            onClick={() => choose(item.id)}
            onKeyDown={onTabKey}
            className={`min-h-11 flex-1 cursor-pointer rounded-2xl px-3 font-semibold transition-colors ${use === item.id ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div
        id={id("ai-panel")}
        role="tabpanel"
        aria-labelledby={id(`use-${use}`)}
        className={fill ? "flex min-h-0 flex-1 flex-col" : undefined}
      >
        {use === "ask" ? <AskPanel place={place} /> : <JobPanel place={place} tour={tour} setTour={setTour} />}
      </div>
    </>
  );
}
