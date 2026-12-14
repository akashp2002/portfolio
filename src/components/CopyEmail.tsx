"use client";

import { useEffect, useState } from "react";

type State = "idle" | "copied" | "blocked";

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<State>("idle");

  useEffect(() => {
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("blocked");
    }
  }

  const style =
    "inline-flex min-h-12 min-w-36 items-center justify-center rounded-md border border-line px-5 font-medium transition-colors hover:border-accent hover:text-accent";

  // Some work laptops block clipboard access. Show the address instead.
  if (state === "blocked") {
    return (
      <a href={`mailto:${email}`} className={style}>
        {email}
      </a>
    );
  }

  return (
    <button type="button" onClick={copy} className={`${style} cursor-pointer`}>
      <span aria-live="polite">{state === "copied" ? "Email copied" : "Copy email"}</span>
    </button>
  );
}
