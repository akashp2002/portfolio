"use client";

/** Switches between dark and light, and remembers the choice. */
export function ThemeToggle() {
  function change() {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Private windows can block storage. The theme still changes for this visit.
    }
  }

  const icon = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, "aria-hidden": true };
  return (
    <button
      type="button"
      onClick={change}
      aria-label="Switch between dark and light"
      className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:text-ink"
    >
      <svg {...icon} data-theme-icon="dark">
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M18.5 5.5l-1.4 1.4M6.9 17.1l-1.4 1.4" />
      </svg>
      <svg {...icon} data-theme-icon="light" strokeLinejoin="round">
        <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2Z" />
      </svg>
    </button>
  );
}
