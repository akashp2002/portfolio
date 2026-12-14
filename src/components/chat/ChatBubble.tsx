"use client";

import { useEffect, useRef, useState } from "react";
import { ChatBox } from "./ChatBox";
import { useChat } from "./ChatProvider";

/** Matches the `roomy` variant in globals.css. Anything smaller gets a full-screen chat. */
const ROOMY = "(min-width: 40rem) and (min-height: 31rem)";

/** The button in the corner of every page, and the chat window it opens. */
export function ChatBubble() {
  const { pageBoxSeen } = useChat();
  const [open, setOpen] = useState(false);
  // The window's contents are only built once someone asks for them.
  const [used, setUsed] = useState(false);
  const box = useRef<HTMLDialogElement>(null);
  const bubble = useRef<HTMLButtonElement>(null);
  // The homepage has the same box, so the bubble steps aside while that one is on screen.
  const hidden = open || pageBoxSeen;

  useEffect(() => {
    const dialog = box.current;
    if (!open || !dialog) return;
    const phone = !window.matchMedia(ROOMY).matches;
    if (phone) dialog.showModal();
    else dialog.show();
    // On a phone, focusing the field would open the keyboard over the suggested questions.
    const field = phone ? null : dialog.querySelector<HTMLElement>("input, textarea");
    (field ?? dialog).focus({ preventScroll: true });
  }, [open]);

  function close() {
    box.current?.close();
  }

  return (
    <>
      <button
        ref={bubble}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        inert={hidden}
        onClick={() => {
          setUsed(true);
          setOpen(true);
        }}
        className={`fixed right-4 bottom-4 z-20 inline-flex min-h-14 cursor-pointer items-center gap-2.5 rounded-full bg-accent pr-5 pl-4 font-semibold text-on-accent shadow-[0_6px_24px_rgb(0_0_0/0.35)] transition duration-200 hover:-translate-y-0.5 sm:right-6 sm:bottom-6 print:hidden ${hidden ? "invisible translate-y-3 opacity-0" : ""}`}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
          <path d="m8.5 10.5 2.5 2.5 4.5-5" />
        </svg>
        <span>
          Ask my AI<span className="max-sm:sr-only"> assistant</span>
        </span>
      </button>

      <dialog
        ref={box}
        tabIndex={-1}
        aria-labelledby="chat-title"
        onKeyDown={(event) => {
          // A window that isn't modal doesn't close with Escape by itself.
          if (event.key !== "Escape") return;
          event.preventDefault();
          close();
        }}
        onClose={() => {
          setOpen(false);
          // Wait until the bubble can take focus again.
          requestAnimationFrame(() => bubble.current?.focus({ preventScroll: true }));
        }}
        className="chat-window fixed inset-0 z-40 m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-hidden bg-card text-ink outline-none open:flex roomy:top-auto roomy:right-6 roomy:bottom-6 roomy:left-auto roomy:h-[min(43rem,100dvh-7rem)] roomy:w-[27rem] roomy:rounded-3xl roomy:border roomy:border-field roomy:shadow-[0_16px_60px_rgb(0_0_0/0.45)] print:hidden"
      >
        {used && (
          <>
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line py-2 pr-2 pl-5 sm:pl-7">
              <h2 id="chat-title" className="font-display text-xl font-bold tracking-tight">
                Ask my AI assistant
              </h2>
              <button
                type="button"
                aria-label="Close the chat"
                onClick={close}
                className="grid size-11 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-raised hover:text-ink"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 stroke-current stroke-2" strokeLinecap="round">
                  <path d="m5 5 10 10M15 5 5 15" />
                </svg>
              </button>
            </div>
            <ChatBox place="window" />
          </>
        )}
      </dialog>
    </>
  );
}
