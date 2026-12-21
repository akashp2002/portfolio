"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import type { CaseStudy } from "@/content/cases";

type Props = {
  image: NonNullable<CaseStudy["image"]>;
  title: string;
  preload?: boolean;
};

export function ProjectScreenshot({ image, title, preload = false }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const heading = useId();
  const [zoomed, setZoomed] = useState(false);

  function toggleZoom() {
    viewport.current?.scrollTo(0, 0);
    setZoomed(!zoomed);
  }

  // Both originals are small WebPs. Reuse the same file at both sizes to keep small text sharp.
  const source = { src: image.src, width: 1206, height: 704, unoptimized: true };
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}
        className="group block w-full cursor-zoom-in overflow-hidden rounded-2xl border border-line bg-card text-left shadow-md transition-colors hover:border-accent">
        <Image {...source} alt="" preload={preload} className="h-auto w-full" />
        <span className="flex min-h-12 items-center justify-between gap-3 border-t border-line px-4 py-2 text-sm font-medium">
          <span>{image.caption}</span>{" "}
          <span className="inline-flex shrink-0 items-center gap-1.5 text-accent group-hover:underline">
            Expand<span className="sr-only"> {title} screenshot</span>
            <svg aria-hidden="true" className="size-4" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.8" fill="none">
              <path d="M12 3h5v5M17 3l-6 6M8 17H3v-5M3 17l6-6" />
            </svg>
          </span>
        </span>
      </button>
      <dialog ref={dialog} aria-labelledby={heading}
        onClose={() => { setZoomed(false); viewport.current?.scrollTo(0, 0); }}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        className="m-auto w-[min(96vw,1400px)] max-w-none overflow-hidden rounded-2xl border border-line bg-card text-ink backdrop:bg-black/75">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line px-4 py-2">
          <h2 id={heading} className="font-display text-lg font-bold">{title}</h2>
          <div className="flex items-center gap-4 text-sm font-semibold">
            <button type="button" onClick={toggleZoom} className="min-h-11 cursor-pointer text-accent">
              {zoomed ? "Fit to screen" : "Zoom in"}
            </button>
            <button type="button" onClick={() => dialog.current?.close()} className="min-h-11 cursor-pointer px-2">Close</button>
          </div>
        </div>
        <div ref={viewport} role="region" aria-label={image.caption} tabIndex={0}
          className="max-h-[min(72dvh,calc(94dvh-7rem))] overflow-auto overscroll-contain bg-panel focus-visible:-outline-offset-4">
          <Image {...source} alt={image.alt} onClick={toggleZoom}
            className={zoomed ? "h-auto w-[max(960px,165%)] max-w-none cursor-zoom-out" : "mx-auto h-auto max-h-[min(72dvh,calc(94dvh-7rem))] w-auto cursor-zoom-in"} />
        </div>
      </dialog>
    </>
  );
}
