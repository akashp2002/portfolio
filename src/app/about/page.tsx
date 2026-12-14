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
      <section className={`${page} py-14 sm:py-20`}>
        <h1 className="max-w-4xl font-display text-[clamp(2.6rem,6vw,4.5rem)] leading-[0.99] font-bold tracking-[-0.04em] text-balance">
          I like the part after the demo works.
        </h1>
        <div className="mt-8 grid max-w-4xl gap-x-12 gap-y-4 text-lg leading-relaxed md:grid-cols-2">
          <p>
            Getting a language model to answer is quick. Getting it to answer correctly, decline when it should and
            keep working after the next change is the real job. That's where I spend my time.
          </p>
          <p>
            I'm Akash, an AI engineer from Kannur, Kerala. I finished my MCA in 2026, so my experience comes from
            building and running my own systems, two of them live. {profile.openTo}.
          </p>
        </div>
      </section>

      <section id="skills" aria-labelledby="skills-title" className="scroll-mt-16 border-t border-line">
        <div className={`${page} py-16 sm:py-24`}>
          <h2 id="skills-title" className={bigHeading}>
            Skills, and where I used them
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
              Full-stack first, then AI systems. Projects are dated by their first commit.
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
