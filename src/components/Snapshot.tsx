import Link from "next/link";
import { capabilities } from "@/content/home";
import { profile } from "@/content/profile";
import { mergedContribution } from "@/content/contributions";
import { page, solidButton, textLink } from "./ui";

export function RecruiterFacts({ overview = false }: { overview?: boolean }) {
  return (
    <>
      <div>
        {overview && <p className="font-semibold text-accent">{profile.name}</p>}
        <p className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">{profile.role} · {profile.location}, India</p>
        <p className="mt-2 font-medium">{profile.openTo}</p>
        <p className="mt-1 text-sm leading-relaxed text-muted">MCA · TKM College of Engineering · 2026 · {profile.cgpa}/10</p>
        <a href={mergedContribution.source.href} target="_blank" rel="noopener" className={`${textLink} inline-flex min-h-11 items-center text-sm font-medium`}>
          Merged contribution to {mergedContribution.project}
        </a>
      </div>
      {overview && <p className="border-y border-line py-4 leading-relaxed">{profile.pitch}</p>}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 max-[390px]:gap-x-3 max-[390px]:text-sm">
        <a href={profile.resumePath} target="_blank" rel="noopener" className={`${solidButton} max-[390px]:px-3`}>View resume</a>
        <a href={`mailto:${profile.email}`} className={`${textLink} inline-flex min-h-11 items-center`}>Email me</a>
        {overview && <a href={profile.links[1].href} target="_blank" rel="noopener" className={`${textLink} inline-flex min-h-11 items-center`}>LinkedIn</a>}
      </div>
    </>
  );
}

export function Snapshot() {
  return (
    <section id="recruiter" aria-labelledby="snapshot" className="scroll-mt-16 border-b border-line">
      <div className={`${page} pt-8 pb-5 sm:pt-10 sm:pb-7`}>
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 pb-6">
          <h2 id="snapshot" className="w-full text-xs font-semibold tracking-[0.12em] text-muted uppercase">Recruiter summary</h2>
          <RecruiterFacts />
        </div>
        <details className="border-t border-line pt-3">
          <summary className="cursor-pointer py-3 font-semibold">Skills and project examples</summary>
          <ul className="mt-5 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
            {capabilities.map((item) => (
              <li key={item.name} data-color={item.color} className="flex flex-col">
                <h3 className="font-display text-xl font-bold tracking-tight">{item.name}</h3>
                <p className="mt-1.5 flex-1 text-[0.9375rem] leading-relaxed text-muted">{item.text}</p>
                <Link href={item.link.href} className={`${textLink} mt-1 inline-flex min-h-11 items-center self-start text-[0.9375rem]`}>
                  {item.link.label}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}
