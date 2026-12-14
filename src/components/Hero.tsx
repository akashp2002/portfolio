import Link from "next/link";
import { careerpilot } from "@/content/cases/careerpilot";
import { profile } from "@/content/profile";
import { Runner } from "./diagram/Runner";
import { outlineButton, page, solidButton, textLink } from "./ui";

export function Hero() {
  return (
    <section className={`${page} grid items-center gap-x-14 gap-y-12 py-12 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:py-20`}>
      <div>
        <p className="text-lg text-muted">
          <span className="font-semibold text-ink">{profile.name}</span>, {profile.role}
        </p>
        <h1 className="mt-4 font-display text-[clamp(2.9rem,6.4vw,5rem)] leading-[0.97] font-bold tracking-[-0.04em] text-balance">
          {profile.headline}
        </h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-pretty sm:text-xl">
          They quote the resume, cite the report or show the exact code change. Then code checks the AI's work before
          you see it.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/#work" className={solidButton}>
            Explore projects
          </Link>
          <a href={profile.resumePath} target="_blank" rel="noopener" className={outlineButton}>
            View resume
          </a>
        </div>
        <p className="mt-7 flex items-center gap-2.5">
          <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-accent" />
          {profile.openTo}
        </p>
        <ul className="mt-1 flex flex-wrap gap-x-5">
          <li>
            <Link href="/#ask" className={`${textLink} inline-flex min-h-11 items-center`}>
              Ask AI about me
            </Link>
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
          The real agent graph inside{" "}
          <Link href="/work/careerpilot" className={textLink}>
            CareerPilot
          </Link>
          , on a search that comes back weak.
        </p>
      </div>
    </section>
  );
}
