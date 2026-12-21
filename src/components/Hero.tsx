import Link from "next/link";
import { careerpilot } from "@/content/cases/careerpilot";
import { engineeringHighlights } from "@/content/home";
import { headlineLines, profile } from "@/content/profile";
import { RecruiterOverview } from "./RecruiterOverview";
import { RecruiterFacts } from "./Snapshot";
import { Runner } from "./diagram/Runner";
import { outlineButton, page, solidButton, textLink } from "./ui";

export function Hero() {
  return (
    <section className={`${page} hero grid items-center gap-y-10`}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <p className="font-medium text-muted">
            <span className="font-semibold text-ink">{profile.name}</span> · {profile.role}
          </p>
          <p className="availability max-[350px]:px-2 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-current" />
            {profile.openTo}
          </p>
        </div>
        <h1 className="hero-title mt-5 font-display font-bold">
          {headlineLines[0]} <span className="block text-accent">{headlineLines[1]}</span>
        </h1>
        <p className="mt-4 max-w-[49ch] text-lg leading-relaxed text-pretty sm:text-xl">
          I built LangGraph agents that rank jobs and propose code edits, plus a RAG assistant that cites incident reports.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-0 max-[380px]:gap-x-2 max-[380px]:[&>a]:px-3 max-[380px]:[&>a]:text-sm">
          <Link href="/#work" className={`${solidButton} gap-2`}>
            Explore projects <span aria-hidden="true" className="max-[420px]:hidden">↓</span>
          </Link>
          <a href={profile.resumePath} target="_blank" rel="noopener" className={outlineButton}>
            View resume
          </a>
          <RecruiterOverview>
            <RecruiterFacts overview />
          </RecruiterOverview>
        </div>
        <h2 className="mt-3 sm:mt-6 text-xs font-semibold tracking-[0.12em] text-muted uppercase">Engineering highlights</h2>
        <ul className="highlights mt-3 border-y border-line">
          {engineeringHighlights.map(({ label, href, value, detail, color }) => (
            <li key={href} data-color={color}>
              <Link href={href} className="highlight group">
                <span className="highlight-value font-display text-2xl font-bold tracking-tight text-accent">{value}</span>
                <span className="highlight-label flex items-center justify-between gap-1 text-sm font-semibold">
                  {label}
                  <span aria-hidden="true" className="text-lg leading-none text-muted group-hover:text-accent">→</span>
                </span>
                <span className="text-sm leading-snug text-pretty text-muted">{detail}</span>
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-2 flex text-sm flex-wrap gap-x-5">
          <li>
            <Link href="/#ask" className={`${textLink} inline-flex min-h-11 items-center`}>
              Ask AI about me
            </Link>
          </li>
          <li>
            <Link href="/#open-source" className={`${textLink} inline-flex min-h-11 items-center`}>Open source</Link>
          </li>
          {profile.links.slice(0, 2).map((link) => (
            <li key={link.label}>
              <a href={link.href} target="_blank" rel="noopener" className={`${textLink} inline-flex min-h-11 items-center`}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div data-color={careerpilot.color} className="min-w-0">
        <Runner data={careerpilot.workflow.diagram} scenarios={careerpilot.workflow.scenarios} autoplay compact />
        <p className="mt-3 text-sm text-muted">
          See how{" "}
          <Link href="/work/careerpilot" className={textLink}>
            CareerPilot
          </Link>{" "}
          adapts when a search returns too few strong matches.
        </p>
      </div>
    </section>
  );
}
