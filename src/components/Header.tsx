import Link from "next/link";
import { profile } from "@/content/profile";
import { Menu } from "./Menu";
import { ChatBubble } from "./chat/ChatBubble";
import { ThemeToggle } from "./ThemeToggle";
import { page } from "./ui";

const items = [
  { label: "Work", href: "/#work" },
  { label: "Experiments", href: "/#experiments" },
  { label: "Recruiters", href: "/#recruiter" },
  { label: "Ask AI", href: "/#ask" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "#contact" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-40 focus:bg-paper focus:px-5 focus:py-4">
        Skip to content
      </a>
      <div className={`${page} flex min-h-16 items-center justify-between gap-1`}>
        <Link href="/" className="inline-flex min-h-11 items-center font-display text-xl font-bold tracking-tight whitespace-nowrap max-[360px]:text-base">
          <svg aria-hidden="true" viewBox="0 0 32 28" className="mr-2 w-7 shrink-0 text-accent max-[480px]:hidden" fill="currentColor">
            <path d="M0 26 11 2h7L7 26zM12 26 23 2h7L19 26z" />
            <circle cx="28" cy="22.5" r="3.5" />
          </svg>
          {profile.name}
        </Link>
        <div className="flex items-center gap-1 max-[390px]:gap-0">
          <Menu items={items} />
          <ThemeToggle />
          <ChatBubble />
          <a
            href={profile.resumePath}
            target="_blank"
            rel="noopener"
            className="ml-2 inline-flex min-h-11 items-center rounded-full border border-field px-5 font-semibold max-[390px]:px-3 max-[360px]:px-2 max-[360px]:text-sm transition-colors hover:border-ink"
          >
            Resume
          </a>
        </div>
      </div>
    </header>
  );
}
