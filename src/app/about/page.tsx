import Link from "next/link";
import { projects } from "@/content/projects";
import type { Metadata } from "next";
import { SkillMap } from "@/components/SkillMap";
import { bigHeading, page, textLink } from "@/components/ui";
import { alsoKnow, journey, skills, type Project } from "@/content/background";
import { cases } from "@/content/cases";
import { profile } from "@/content/profile";
import { linkTo } from "@/lib/links";

export const metadata: Metadata = {
  title: "About",
  description: "Akash P's skills and where each one was used, how the projects happened, and education.",
};

const decisions = [
  {
    project: projects.cloudflare,
    text: "If the retrieved passages and their metadata contain none of the requested years, the assistant skips answer generation.",
    section: "workflow",
    label: "Follow the year check",
  },
  {
    project: projects.careerpilot,
    text: "A Ruby on Rails job ranked highly for a Python developer. I tested a second model and a language rule. The rule gave me the better ranking.",
    section: "results",
    label: "Compare the ranking tests",
  },
  {
    project: projects.codesense,
    text: "A developer should know exactly what they’re approving. CodeSense edits a copy and blocks publication if the diff changes after review.",
    section: "evidence",
    label: "Inspect the approval check",
  },
];

const short: Record<Project, string> = {
  careerpilot: "CareerPilot",
  "cloudflare-assistant": "Cloudflare",
  codesense: "CodeSense",
};
const colorOf = (slug: string) => cases.find((item) => item.slug === slug)!.color;
const [github, , leetcode] = profile.links;

export default function About() {
  return (
    <>
      <section className={`${page} grid items-center gap-9 py-10 sm:py-14 lg:grid-cols-[1fr_1.05fr] lg:gap-16`}>
        <div>
          <p className="font-semibold text-accent">{profile.name} · {profile.role}</p>
          <h1 className="mt-4 max-w-[19ch] font-display text-[clamp(2.4rem,4.6vw,4.5rem)] leading-[1.02] font-bold tracking-[-0.04em] text-balance">
            I like the part after the demo works.
          </h1>
          <div className="mt-6 max-w-[54ch] space-y-4 text-lg leading-relaxed text-pretty">
            <p>
              I’m from {profile.location}, India. I started with full-stack development and completed my MCA at TKM College of Engineering in 2026.
            </p>
            <p>
              A test asked my first RAG assistant about March 3, 2026. It described an outage from March 3, 2013. The search had found the right day and month. I added a year check and tested when the assistant should decline to answer.
            </p>
            <p>I built all three projects independently and deployed two as public demos. {profile.openTo}.</p>
          </div>
          <nav aria-label="About sections" className="mt-5 flex flex-wrap gap-x-5 text-sm font-medium">
            {[["Skills", "#skills"], ["Skill map", "#skill-map"], ["Education and projects", "#journey"]].map(([label, href]) => (
              <a key={label} href={href} className={`${textLink} inline-flex min-h-11 items-center`}>{label}</a>
            ))}
          </nav>
        </div>
        <div className="rounded-3xl border border-line bg-card p-5 sm:p-8">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Three decisions behind my work</h2>
          <ol className="mt-4 divide-y divide-line">
            {decisions.map(({ project, text, section, label }) => (
              <li key={project.slug} data-color={project.color} className="py-4 last:pb-0">
                <h3 className="font-semibold text-accent">{project.title}</h3>
                <p className="mt-1 max-w-[60ch] leading-relaxed">{text}</p>
                <Link href={`/work/${project.slug}#${section}`} className={`${textLink} inline-flex min-h-11 items-center gap-2 text-sm font-medium`}>
                  {label} <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="skills" aria-labelledby="skills-title" className="scroll-mt-16 border-t border-line">
        <div className={`${page} py-16 sm:py-24`}>
          <h2 id="skills-title" className={bigHeading}>
            Where I used each skill
          </h2>
          <ul aria-label="What the dots mean" className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-muted">
            {cases.map((item) => (
              <li key={item.slug} data-color={item.color} className="flex items-center gap-2">
                <span aria-hidden="true" className="size-2.5 rounded-full bg-accent" />
                {short[item.slug as Project]}
              </li>
            ))}
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-full border border-muted" />
              Smaller project
            </li>
          </ul>
          <dl className="mt-9">
            {skills.map((group) => (
              <div key={group.area} className="grid gap-x-10 gap-y-3 border-t border-line py-6 lg:grid-cols-[13rem_1fr]">
                <dt className="font-display text-xl font-bold tracking-tight">{group.area}</dt>
                <dd>
                  <ul className="flex flex-wrap gap-x-7 gap-y-3 text-lg">
                    {group.items.map((item) => (
                      <li key={item.name} className="flex items-center gap-2">
                        {item.name}
                        <span className="sr-only">
                          , used in {item.in.length ? item.in.map((slug) => short[slug]).join(" and ") : "a smaller project"}
                        </span>
                        <span aria-hidden="true" className="flex gap-1">
                          {item.in.map((slug) => (
                            <span key={slug} data-color={colorOf(slug)} className="size-2 rounded-full bg-accent" />
                          ))}
                          {item.in.length === 0 && <span className="size-2 rounded-full border border-muted" />}
                        </span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
            <div className="grid gap-x-10 gap-y-3 border-t border-line py-6 lg:grid-cols-[13rem_1fr]">
              <dt className="font-display text-xl font-bold tracking-tight">Also learned</dt>
              <dd className="text-lg text-muted">{alsoKnow}</dd>
            </div>
          </dl>
        </div>
      </section>

      <SkillMap />

      <section id="journey" aria-labelledby="journey-title" className="scroll-mt-16 border-t border-line">
        <div className={`${page} grid gap-x-14 gap-y-10 py-16 sm:py-24 lg:grid-cols-[1fr_1.6fr]`}>
          <div>
            <h2 id="journey-title" className={bigHeading}>
              How I got here
            </h2>
            <p className="mt-4 max-w-sm text-lg leading-relaxed text-muted">
              I moved from building web applications to testing how AI systems behave. Project dates mark the first commit in each repository.
            </p>
          </div>
          <ol>
            {journey.map((step) => (
              <li key={step.title} className="grid gap-x-8 gap-y-1 border-t border-line py-5 sm:grid-cols-[8rem_1fr]">
                <p className="text-muted">{step.when}</p>
                <div>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="mt-0.5 leading-relaxed text-muted">
                    {step.text}{" "}
                    {step.link && (
                      <a {...linkTo(step.link.href)} className={`${textLink} whitespace-nowrap text-ink`}>
                        {step.link.label}
                        <span className="sr-only"> for {step.title}</span>
                      </a>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="beyond" className="border-t border-line">
        <div className={`${page} grid gap-x-14 gap-y-8 py-16 sm:py-24 lg:grid-cols-[1fr_1.6fr]`}>
          <h2 id="beyond" className={bigHeading}>
            Beyond the projects
          </h2>
          <ul className="space-y-7 text-lg">
            <li>
              <h3 className="font-semibold">Problem solving</h3>
              <p className="mt-1 leading-relaxed text-muted">
                160+ LeetCode problems solved in Java and SQL, 60+ of them medium.{" "}
                <a {...linkTo(leetcode.href)} className={`${textLink} text-ink`}>
                  LeetCode profile
                </a>
              </p>
            </li>
            <li>
              <h3 className="font-semibold">Experiments in public</h3>
              <p className="mt-1 leading-relaxed text-muted">
                Local models on a small graphics card, quantization practice with llama.cpp and an MCP server that
                checks advice against company policy.{" "}
                <a {...linkTo(github.href)} className={`${textLink} text-ink`}>
                  GitHub profile
                </a>
              </p>
            </li>
            <li>
              <h3 className="font-semibold">This site</h3>
              <p className="mt-1 leading-relaxed text-muted">
                Built with Next.js. The diagrams are interactive and use no diagram library, and the{" "}
                <a href="/#ask" className={`${textLink} text-ink`}>
                  AI box
                </a>{" "}
                can only answer from a fixed list of facts about me.
              </p>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
