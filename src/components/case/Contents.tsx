"use client";

import { useEffect, useState } from "react";

type Item = { id: string; label: string };

/** Lists the parts of a case study and marks the one being read. */
export function Contents({ items }: { items: Item[] }) {
  const [current, setCurrent] = useState(items[0].id);

  useEffect(() => {
    const sections = items.map((item) => document.getElementById(item.id)!);
    const update = () => {
      const line = window.innerHeight * 0.35;
      const passed = sections.filter((section) => section.getBoundingClientRect().top <= line);
      setCurrent((passed.at(-1) ?? sections[0]).id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [items]);

  // On narrow screens the list scrolls sideways, so keep the current part in view.
  useEffect(() => {
    const link = document.querySelector<HTMLElement>(`[data-contents="${current}"]`);
    const list = link?.closest("ul");
    if (link && list) list.scrollTo({ left: link.offsetLeft - 20 });
  }, [current]);

  return (
    <nav aria-label="On this page" className="sticky top-16 z-20 border-y border-line bg-paper">
      <ul className="relative mx-auto flex max-w-6xl [scrollbar-width:none] overflow-x-auto px-2 sm:px-5">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              data-contents={item.id}
              aria-current={current === item.id ? "location" : undefined}
              className="flex min-h-12 items-center border-b-2 border-transparent px-3 whitespace-nowrap text-muted transition-colors hover:text-ink focus-visible:-outline-offset-2 aria-[current=location]:border-accent aria-[current=location]:text-ink"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
