"use client";

import { useEffect, useState } from "react";
import { outlineButton } from "./ui";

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

  // Some work laptops block clipboard access. Show the address instead.
  if (state === "blocked") {
    return (
      <a href={`mailto:${email}`} className={outlineButton}>
        {email}
      </a>
    );
  }

  return (
    <button type="button" onClick={copy} className={`${outlineButton} min-w-36`}>
      <span aria-live="polite">{state === "copied" ? "Email copied" : "Copy email"}</span>
    </button>
  );
}
