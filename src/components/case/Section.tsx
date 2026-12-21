import type { ReactNode } from "react";
import { bigHeading, page } from "../ui";

type Props = { id: string; title: string; intro?: string; children: ReactNode };

export function Section({ id, title, intro, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 border-b border-line">
      <div className={`${page} py-14 sm:py-20`}>
        <h2 id={`${id}-title`} className={bigHeading}>
          {title}
        </h2>
        {intro && <p className="mt-4 max-w-[64ch] text-lg leading-relaxed text-pretty text-muted">{intro}</p>}
        <div className="mt-9 sm:mt-11">{children}</div>
      </div>
    </section>
  );
}
