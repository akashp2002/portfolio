"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ChatBox } from "./chat/ChatBox";
import { useChat } from "./chat/ChatProvider";
import { solidButton } from "./ui";
import { FitReport } from "./FitReport";

/** The homepage section with the AI box, and the full job report below it. */
export function AiBox({ children }: { children: ReactNode }) {
  const { email, result, setPageBoxSeen, setUse, showJob, checking, job, use, view } = useChat();
  const box = useRef<HTMLDivElement>(null);
  const results = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!box.current) return;
    const watcher = new IntersectionObserver(([entry]) => setPageBoxSeen(entry.isIntersecting));
    watcher.observe(box.current);
    return () => {
      watcher.disconnect();
      setPageBoxSeen(false);
    };
  }, [setPageBoxSeen]);

  // A job checked in the chat window is shown there, so the page stays where it is.
  useEffect(() => {
    if (result?.from !== "page" || !results.current?.firstElementChild) return;
    results.current?.scrollIntoView({ block: "start" });
    document.getElementById("fit-result")?.focus({ preventScroll: true });
  }, [result]);

  return (
    <>
      <section id="ask" className="scroll-mt-16 border-y border-line bg-panel">
        <div className="page-width">
          <div className="grid items-center gap-6 py-9 sm:py-14 lg:grid-cols-[1fr_minmax(0,1.4fr)] lg:gap-16">
            <div>
              {children}
              <div className="mt-4 max-w-[44ch] border-t border-line pt-4">
                <h3 className="font-display text-2xl font-bold tracking-tight">Hiring for a role?</h3>
                <p className="mt-2 leading-relaxed text-muted">
                  Check a role against my projects and resume. See evidence for each match and where I have gaps.
                </p>
                <button type="button" disabled={checking} className={`${solidButton} mt-4 disabled:opacity-60`}
                  onClick={() => {
                    setUse("job");
                    showJob("write");
                    requestAnimationFrame(() => {
                      document.getElementById("job")?.focus({ preventScroll: true });
                      box.current?.scrollIntoView({ block: "center" });
                    });
                  }}>
                  {job ? "Edit job description" : "Paste a job description"}
                </button>
              </div>
            </div>
            <div ref={box} className="overflow-hidden rounded-3xl border border-line bg-card">
              <ChatBox place="page" />
            </div>
          </div>
        </div>
      </section>

      <div ref={results} className="scroll-mt-14">
        {use === "job" && view === "own" && result?.from === "page" && (
          <section aria-labelledby="fit-result" className="page-width py-16 sm:py-24">
            <FitReport report={result.report} email={email} />
          </section>
        )}
      </div>
    </>
  );
}
