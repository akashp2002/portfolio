"use client";

import { useRef, type ReactNode } from "react";
import { TourButton } from "./ProjectTour";
import { textLink } from "./ui";

export function RecruiterOverview({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}
        className={`${textLink} min-h-11 cursor-pointer px-1 text-sm font-medium`}>
        Recruiter overview
      </button>
      <dialog ref={dialog} aria-labelledby="overview-title" className="m-auto max-h-[92dvh] w-[min(92vw,33rem)] max-w-none overflow-auto rounded-3xl border border-line bg-card text-ink backdrop:bg-black/60">
        <div className="sticky top-0 flex items-center justify-between gap-2 border-b border-line bg-card px-5 py-2 sm:px-7">
          <h2 id="overview-title" className="text-sm font-semibold">Recruiter overview</h2>
          <button type="button" onClick={() => dialog.current?.close()} className="min-h-11 cursor-pointer text-sm font-semibold hover:text-accent">Close</button>
        </div>
        <div className="space-y-3 px-4 py-4 sm:space-y-5 sm:px-7 sm:pb-7">
          {children}
          <TourButton secondary />
        </div>
      </dialog>
    </>
  );
}
