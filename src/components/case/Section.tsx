import type { ReactNode } from "react";
import { page } from "../ui";

type Props = { id: string; title: string; intro?: string; children: ReactNode };

export function Section({ id, title, intro, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 border-b border-line">
      <div className={`${page} py-16 sm:py-24`}>
        <h2 id={`${id}-title`} className="font-display text-3xl leading-tight font-bold tracking-[-0.025em] text-balance sm:text-5xl">
          {title}
        </h2>
        {intro && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-pretty text-muted">{intro}</p>}
        <div className="mt-9 sm:mt-11">{children}</div>
      </div>
    </section>
  );
}
