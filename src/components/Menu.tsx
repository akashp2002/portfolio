"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Item = { label: string; href: string };

/** The navigation: a row of links on wide screens, a menu on phones. */
export function Menu({ items }: { items: Item[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  return (
    <nav aria-label="Main">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="menu"
        onClick={() => setOpen(!open)}
        className="min-h-11 cursor-pointer px-2 font-medium md:hidden"
      >
        {open ? "Close" : "Menu"}
      </button>
      <ul
        id="menu"
        className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col border-b border-line bg-paper px-3 pb-4 md:static md:flex md:flex-row md:border-0 md:p-0`}
      >
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={path === item.href ? "page" : undefined}
              className="flex min-h-11 items-center px-3 text-lg text-muted transition-colors hover:text-ink aria-[current=page]:text-ink md:text-base"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
