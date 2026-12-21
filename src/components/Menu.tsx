"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Item = { label: string; href: string };

/** The navigation: a row of links on wide screens, a menu on phones. */
export function Menu({ items }: { items: Item[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const nav = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const update = () => {
      const line = Math.max(90, window.innerHeight * 0.22);
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const current = items.find(({ href }) => {
        const [route, id] = href.split("#");
        if (!id || (route && route !== path)) return false;
        const rect = document.getElementById(id)?.getBoundingClientRect();
        if (!rect) return false;
        if (bottom) return id === "contact";
        return rect.top <= line && rect.bottom > line;
      });
      setActive(current?.href ?? (path.startsWith("/work/") ? "/#work" : path));
    };
    update();
    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items, path]);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const outside = (event: Event) => {
      if (event.target instanceof Node && !nav.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  return (
    <nav ref={nav} aria-label="Main">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="menu"
        onClick={() => setOpen(!open)}
        className="min-h-11 cursor-pointer px-2 font-medium lg:hidden"
      >
        <span className="max-[480px]:sr-only">{open ? "Close" : "Menu"}</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5 min-[480px]:hidden">
          <path d={open ? "M5 5l14 14M19 5L5 19" : "M2 5h20M2 12h20M2 19h20"} />
        </svg>
      </button>
      <ul
        id="menu"
        className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto lg:max-h-none lg:overflow-visible flex-col border-b border-line bg-paper px-3 pb-4 lg:static lg:flex lg:flex-row lg:border-0 lg:p-0`}
      >
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={active === item.href ? (path === item.href ? "page" : "location") : undefined}
              className="flex min-h-11 items-center px-3 lg:px-2 xl:px-3 text-lg text-muted transition-colors hover:text-ink aria-[current]:text-ink aria-[current]:underline decoration-accent decoration-2 underline-offset-[6px] lg:text-base"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
