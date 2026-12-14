"use client";

import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent } from "react";
import type { AskReply } from "@/app/api/ask/route";
import { QUESTION_MAX } from "@/lib/ask/limits";
import { prefersStill } from "@/lib/motion";
import { idFor, useChat, type Place, type Turn } from "./ChatProvider";

const origin: Record<AskReply["by"], string> = {
  ready: "Written by me",
  ai: "Written by AI from my facts, checked by code",
  facts: "The AI's wording didn't pass the checks, so this is mine",
  search: "The AI is busy, so these are my own notes",
  code: "",
};

const link = "underline decoration-accent decoration-2 underline-offset-4";

function Reply({ turn, email }: { turn: Turn; email: string }) {
  const { reply, error, question } = turn;
  if (!reply && !error) {
    return (
      <p className="mt-2 flex min-h-7 items-center gap-2 text-muted">
        <span aria-hidden="true" className="thinking size-2.5 rounded-full bg-accent" />
        Looking through my work…
      </p>
    );
  }
  const subject = encodeURIComponent("A question from your portfolio");
  const body = encodeURIComponent(`Hi Akash,\n\n${question}\n`);
  return (
    <div className="step-in mt-2">
      <div className="space-y-2 leading-relaxed text-pretty">
        {(reply?.text ?? error ?? "").split("\n").map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      {reply && reply.sources.length > 0 && (
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          <span className="text-muted">See</span>
          {reply.sources.map((source) => (
            <a key={source.href} href={source.href} target="_blank" rel="noopener" className={link}>
              {source.label}
            </a>
          ))}
        </p>
      )}
      {(reply?.email || error) && (
        <p className="mt-3">
          <a
            href={`mailto:${email}?subject=${subject}&body=${body}`}
            className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 font-semibold text-on-accent transition-opacity hover:opacity-90"
          >
            Email me
          </a>
          <span className="ml-3 break-all text-muted select-all">{email}</span>
        </p>
      )}
      {reply && origin[reply.by] && <p className="mt-3 text-sm text-muted">{origin[reply.by]}</p>}
    </div>
  );
}

/** Questions and answers about me. Common questions are answered on the spot, the rest by AI. */
export function AskPanel({ place }: { place: Place }) {
  const { email, ready, turns, ask, answering, openJob } = useChat();
  const [text, setText] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const id = idFor(place);
  const fill = place === "window";

  // Keep the newest question at the top of the box, with its answer below.
  useEffect(() => {
    const box = list.current;
    const last = box?.querySelector<HTMLElement>("[data-turn]:last-of-type");
    if (box && last) box.scrollTo({ top: last.offsetTop, behavior: prefersStill() ? "auto" : "smooth" });
  }, [turns]);

  function send(question: string) {
    if (answering) return;
    ask(question);
    setText("");
    // The button that was pressed goes away, so keep keyboard focus nearby. The page itself stays put.
    list.current?.focus({ preventScroll: true });
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (text.trim().length > 1) send(text);
    field.current?.focus({ preventScroll: true });
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text");
    if (pasted.trim().length <= QUESTION_MAX) return;
    event.preventDefault();
    openJob(pasted.trim());
  }

  const asked = new Set(turns.map((turn) => turn.question));
  const left = ready.filter((item) => !asked.has(item.question));

  // The row of buttons takes its height from the list, so the box never changes size.
  const height = fill ? "min-h-0 flex-1" : turns.length > 0 && left.length > 0 ? "h-[21.6875rem]" : "h-[26rem]";

  return (
    <>
      <div
        ref={list}
        role="log"
        aria-label="Questions and answers"
        tabIndex={0}
        className={`relative ${height} overflow-y-auto px-5 sm:px-7`}
      >
        {turns.length === 0 ? (
          <ul className="flex min-h-full flex-col justify-center py-2">
            {ready.map((item) => (
              <li key={item.question} className="border-b border-line last:border-0">
                <button
                  type="button"
                  onClick={() => send(item.question)}
                  className={`group flex ${fill ? "min-h-13" : "min-h-15"} w-full cursor-pointer items-center justify-between gap-4 text-left text-lg font-medium transition-colors hover:text-accent`}
                >
                  {item.question}
                  <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 shrink-0 fill-none stroke-current stroke-2 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent">
                    <path d="M3 10h13M11 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <>
            {turns.map((turn, index) => (
              <article
                key={turn.id}
                data-turn
                className={`border-line py-5 ${index > 0 ? "border-t" : ""} ${index === turns.length - 1 ? "min-h-full" : ""}`}
              >
                <h3 className="font-display text-xl font-bold tracking-tight break-words">{turn.question}</h3>
                <Reply turn={turn} email={email} />
              </article>
            ))}
          </>
        )}
      </div>

      {turns.length > 0 && left.length > 0 && (
        <ul aria-label="More questions" className="flex shrink-0 gap-2 overflow-x-auto [@media(max-height:30.99rem)]:hidden border-t border-line px-5 py-3 sm:px-7">
          {left.map((item) => (
            <li key={item.question} className="shrink-0">
              <button
                type="button"
                onClick={() => send(item.question)}
                className="min-h-11 cursor-pointer rounded-full border border-field px-4 transition-colors hover:border-ink"
              >
                {item.question}
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={onSubmit} className="shrink-0 border-t border-line bg-panel px-5 py-4 sm:px-7">
        <label htmlFor={id("question")} className="sr-only">
          Your question
        </label>
        <div className="flex gap-2">
          <input
            id={id("question")}
            ref={field}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onPaste={onPaste}
            maxLength={QUESTION_MAX}
            autoComplete="off"
            enterKeyHint="send"
            placeholder="Ask about my work"
            aria-describedby={id("question-note")}
            className="min-h-12 min-w-0 flex-1 rounded-full border border-field bg-card px-5"
          />
          <button
            type="submit"
            disabled={answering}
            className="min-h-12 cursor-pointer rounded-full bg-accent px-6 font-semibold text-on-accent transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
          >
            Ask
          </button>
        </div>
        <p id={id("question-note")} className="mt-2.5 text-sm text-muted">
          Typed questions go to Groq or Google Gemini, so please leave out anything confidential.
        </p>
      </form>
    </>
  );
}
