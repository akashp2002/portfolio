"use client";

import { useRef, useState, type ReactNode } from "react";

type Props = {
  title: string;
  technical: boolean;
  onChange: (technical: boolean) => void;
  children: ReactNode;
};

/** The parent owns the selection and playback. Only one copy of the graph is mounted. */
export function DiagramFrame({ title, technical, onChange, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const inline = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [zoom, setZoom] = useState(false);
  const expanded = height !== null;

  function open() {
    setHeight(inline.current!.getBoundingClientRect().height);
    dialog.current!.showModal();
    dialog.current!.querySelector(".diagram-body")?.scrollTo(0, 0);
  }

  function toggleZoom() {
    setZoom(!zoom);
    requestAnimationFrame(() => {
      const active = dialog.current?.querySelector<HTMLElement>('.node[data-on="true"]');
      active?.scrollIntoView({ block: "nearest", inline: "center", behavior: "instant" });
    });
  }

  const detail = (
    <div role="group" aria-label="Diagram detail" className="flex rounded-full border border-line bg-card p-0.5">
      {["Overview", "Technical"].map((label, index) => (
        <button key={label} type="button" aria-pressed={technical === Boolean(index)}
          onClick={() => onChange(Boolean(index))}
          className="min-h-8 cursor-pointer rounded-full px-3 text-xs font-medium text-muted aria-pressed:bg-ink aria-pressed:text-paper">
          {label}
        </button>
      ))}
    </div>
  );
  const action = "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-line bg-card px-3 text-sm font-medium hover:border-accent";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-3 sm:px-4">
        <span className="text-sm font-semibold">{title}</span>
        <div className="flex flex-wrap items-center gap-2">
          {detail}
          <button type="button" aria-haspopup="dialog" aria-label={`Fullscreen ${title}`} onClick={open} className={action}>
            <svg aria-hidden="true" className="size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M2 7V2h5M13 2h5v5M18 13v5h-5M7 18H2v-5" />
            </svg>
            <span className="max-sm:sr-only lg:max-xl:sr-only">Fullscreen</span>
          </button>
        </div>
      </div>
      <div ref={inline} style={{ height: height ?? undefined }}>{!expanded && children}</div>
      <dialog ref={dialog} aria-label={title} data-zoom={zoom}
        onClose={() => { setHeight(null); setZoom(false); }}
        className="diagram-view m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-hidden bg-panel text-ink open:flex">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-line bg-card px-3 py-2 sm:px-6">
          <h2 className="font-display text-lg font-bold">{title}</h2>
          <button type="button" className={`${action} sm:order-last`} onClick={() => dialog.current?.close()}>
            Close <span aria-hidden="true">×</span>
          </button>
          <div className="flex flex-wrap items-center gap-2 max-sm:w-full max-sm:justify-between sm:ml-auto">
            {expanded && detail}
            <button type="button" className={action} onClick={toggleZoom}>
              {zoom ? "Fit" : "Zoom in"}
            </button>
          </div>
        </div>
        <div className="diagram-body min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {expanded && children}
        </div>
      </dialog>
    </>
  );
}
