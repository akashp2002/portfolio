import Link from "next/link";
import { profile } from "@/content/profile";
import { Menu } from "./Menu";
import { ThemeToggle } from "./ThemeToggle";
import { page } from "./ui";

const items = [
  { label: "Work", href: "/#work" },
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
      <div className={`${page} flex min-h-16 items-center justify-between gap-4 max-[359px]:gap-1`}>
        <Link href="/" className="inline-flex min-h-11 items-center font-display text-xl font-bold tracking-tight whitespace-nowrap">
          {profile.name}
        </Link>
        <div className="flex items-center gap-1">
          <Menu items={items} />
          <ThemeToggle />
          <a
            href={profile.resumePath}
            target="_blank"
            rel="noopener"
            className="ml-1 inline-flex min-h-11 items-center rounded-full border border-field px-5 font-semibold max-[359px]:px-3.5 transition-colors hover:border-ink"
          >
            Resume
          </a>
        </div>
      </div>
    </header>
  );
}
