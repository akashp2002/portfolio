"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ChatBox } from "./chat/ChatBox";
import { useChat } from "./chat/ChatProvider";
import { FitReport } from "./FitReport";

/** The homepage section with the AI box, and the full job report below it. */
export function AiBox({ children }: { children: ReactNode }) {
  const { email, result, setPageBoxSeen } = useChat();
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
    if (result?.from !== "page") return;
    results.current?.scrollIntoView({ block: "start" });
    document.getElementById("fit-result")?.focus({ preventScroll: true });
  }, [result]);

  return (
    <>
      <section id="ask" className="scroll-mt-16 border-y border-line bg-panel">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid items-center gap-10 py-20 sm:py-28 lg:grid-cols-[1fr_minmax(0,35rem)] lg:gap-16">
            <div>{children}</div>
            <div ref={box} className="overflow-hidden rounded-3xl border border-line bg-card">
              <ChatBox place="page" />
            </div>
          </div>
        </div>
      </section>

      <div ref={results} className="scroll-mt-14">
        {result?.from === "page" && (
          <section aria-labelledby="fit-result" className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <FitReport report={result.report} email={email} />
          </section>
        )}
      </div>
    </>
  );
}
