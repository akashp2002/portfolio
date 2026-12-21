"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { chapters, chapterSeconds, shotSeconds, tourSeconds } from "@/content/tour";
import { outlineButton, solidButton, textLink } from "./ui";

const TourContext = createContext<(() => void) | null>(null);

export function TourButton({ secondary = false }: { secondary?: boolean }) {
  const open = useContext(TourContext);
  if (!open) throw new Error("TourButton needs a ProjectTour");
  return (
    <button type="button" className={`${secondary ? outlineButton : solidButton} gap-2 max-[380px]:px-3 max-[380px]:text-sm`} aria-haspopup="dialog" onClick={open}>
      <svg viewBox="0 0 16 16" fill="currentColor" className="size-4" aria-hidden="true"><path d="M3 1.5 14 8 3 14.5Z" /></svg>
      Watch the {tourSeconds}-second tour
    </button>
  );
}

export function ProjectTour({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);
  const current = Math.min(chapters.length - 1, Math.floor(time / chapterSeconds));
  const shot = Math.min(chapters[current].shots.length - 1, Math.floor((time - current * chapterSeconds) / shotSeconds));
  const play = useCallback((index: number) => {
    const video = player.current!;
    if (!dialog.current!.open) dialog.current!.showModal();
    video.currentTime = index * chapterSeconds;
    setTime(video.currentTime);
    // Native controls remain available when a browser blocks automatic playback.
    void video.play().catch(() => {});
  }, []);
  const open = useCallback(() => play(0), [play]);
  return (
    <TourContext.Provider value={open}>
      {children}
      <dialog ref={dialog} aria-labelledby="tour-title" onClose={() => player.current?.pause()}
        className="m-auto max-h-[94dvh] w-[min(94vw,68rem)] max-w-none overflow-y-auto rounded-2xl border border-line bg-card text-ink backdrop:bg-black/65">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <h2 id="tour-title" className="font-display text-xl font-bold">Three projects in one minute</h2>
          <button type="button" onClick={() => dialog.current?.close()} className="min-h-11 cursor-pointer px-2 font-semibold">Close</button>
        </div>
        <video ref={player} controls playsInline preload="none" src="/project-tour.mp4" aria-label="Captioned project walkthrough"
          className="aspect-video max-h-[64dvh] w-full bg-black"
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)} />
        <p className="min-h-24 bg-panel px-4 py-3 text-sm leading-relaxed lg:hidden">{chapters[current].shots[shot].caption}</p>
        <div className="p-4 sm:p-6">
          <div role="group" aria-label="Jump to project" className="flex flex-wrap gap-2">
            {chapters.map(({ project }, index) => (
              <button key={project.slug} type="button" aria-pressed={index === current} onClick={() => play(index)}
                className="min-h-11 cursor-pointer rounded-xl border border-line px-3 text-left text-sm aria-pressed:bg-ink aria-pressed:text-paper">
                <span className="mr-2 font-mono">0:{String(index * chapterSeconds).padStart(2, "0")}</span>
                {project.title}
              </button>
            ))}
          </div>
          <details className="mt-4">
            <summary className={`${textLink} cursor-pointer py-2`}>Read the transcript</summary>
            {chapters.map(({ project, shots }) => (
              <div key={project.slug} className="mt-4 max-w-prose leading-relaxed">
                <h3 className="font-semibold">{project.title}</h3>
                <p className="mt-1 text-muted">{shots.map(({ caption }) => caption).join(" ")}</p>
              </div>
            ))}
          </details>
        </div>
      </dialog>
    </TourContext.Provider>
  );
}
