import { MetricHelp } from "@/components/MetricHelp";
import type { Metadata } from "next";
import { ProjectScreenshot } from "@/components/ProjectScreenshot";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Evidence } from "@/components/case/Evidence";
import { Contents } from "@/components/case/Contents";
import { Points } from "@/components/case/Points";
import { Results } from "@/components/case/Results";
import { Section } from "@/components/case/Section";
import { Explorer } from "@/components/diagram/Explorer";
import { Runner } from "@/components/diagram/Runner";
import { DiffCard } from "@/components/DiffCard";
import { SourceLink } from "@/components/SourceLink";
import { outlineButton, page, textLink } from "@/components/ui";
import { cases, findCase } from "@/content/cases";

export const dynamicParams = false;

export function generateStaticParams() {
  return cases.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const study = findCase((await params).slug);
  if (!study) return {};
  return { title: `${study.title}, case study`, description: study.line };
}

const contents = [
  { id: "problem", label: "Problem" },
  { id: "architecture", label: "Architecture" },
  { id: "workflow", label: "How it runs" },
  { id: "decisions", label: "Decisions" },
  { id: "results", label: "Results" },
  { id: "evaluation", label: "Testing" },
  { id: "deployment", label: "Deployment" },
  { id: "lessons", label: "Lessons" },
];

export default async function CaseStudyPage({ params }: Props) {
  const study = findCase((await params).slug);
  if (!study) notFound();

  const next = cases[(cases.indexOf(study) + 1) % cases.length];
  const { executive } = study;

  return (
    <article data-color={study.color}>
      <header className="bg-tint">
        <div className={`${page} py-6 sm:py-9`}>
          <div className="grid items-center gap-x-10 gap-y-7 lg:grid-cols-[1.1fr_1fr] xl:gap-x-16">
            <div className="min-w-0">
              <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold">
                <span className="text-xs tracking-[0.12em] uppercase">Executive summary</span>
                <span className="rounded-full bg-card px-3 py-1 text-accent">{study.status}</span>
              </div>
              <h1 className="font-display text-[clamp(2.2rem,4.6vw,4rem)] leading-[0.98] font-bold tracking-[-0.04em] text-balance">
                {study.title}
              </h1>
              <p className="mt-4 max-w-[52ch] text-lg leading-snug text-pretty">{study.line}</p>
              <p className="mt-2 max-w-[60ch] leading-snug text-muted">{study.role}</p>
              <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 max-[480px]:gap-x-2 max-[480px]:[&>a]:px-2 max-[480px]:[&>a]:text-sm">
                {study.links.demo && (
                  <a
                    href={study.links.demo}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-semibold text-on-accent transition-opacity hover:opacity-90"
                  >
                    Live demo
                  </a>
                )}
                <a href={study.links.code} target="_blank" rel="noopener" className={outlineButton}>
                  GitHub
                </a>
                {study.links.video && (
                  <a href={study.links.video} target="_blank" rel="noopener" className={`${textLink} inline-flex min-h-12 items-center px-2`}>
                    Watch video
                  </a>
                )}
              </div>
              <section aria-label="Engineering decision and results" className="mt-5 rounded-2xl border border-line bg-card p-4 sm:px-5 sm:pt-5 pb-2">
                <p className="leading-relaxed text-pretty">{executive.decision}</p>
                <dl className="my-3 grid grid-cols-2 gap-3 border-y border-line py-3 max-[370px]:grid-cols-1">
                  {executive.results.map(({ value, label }) => (
                    <div key={label} className="flex flex-col gap-1">
                      <dt className="text-sm leading-snug text-pretty">{label}</dt>
                      <dd className="order-first font-display text-2xl font-bold tracking-tight text-accent sm:text-3xl">{value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="text-sm leading-relaxed text-muted">{executive.context}</p>
                <MetricHelp slug={study.slug} />
                <div className="flex flex-wrap items-center gap-x-5">
                  <a href="#results" className={`${textLink} mt-1 inline-flex min-h-11 items-center text-sm font-semibold`}>
                    See the results <span aria-hidden="true" className="ml-2">↓</span>
                  </a>
                  <a href="#evidence" className={`${textLink} mt-1 inline-flex min-h-11 items-center text-sm font-semibold`}>
                    Verify sources
                  </a>
                </div>
              </section>
            </div>
            <div className="min-w-0">
              {study.image ? (
                <ProjectScreenshot image={study.image} title={study.title} preload />
              ) : (
                <DiffCard />
              )}
              {study.demoNote && <p className="mt-3 text-sm leading-relaxed text-muted">{study.demoNote}</p>}
              <dl className="mt-5 grid gap-3 text-sm leading-relaxed">
                {[["For", study.users], ["Built with", study.stack.join(", ")]].map(([name, text]) => (
                  <div key={name} className="grid gap-1 sm:grid-cols-[6rem_1fr]">
                    <dt className="font-semibold">{name}</dt>
                    <dd className="text-muted">{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </header>

      <Contents items={contents} />

      <Section id="problem" title="The problem">
        <div className="grid gap-x-14 gap-y-8 lg:grid-cols-2">
          <div className="space-y-4 text-lg leading-relaxed">
            {study.problem.text.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <div className="self-start border-l-2 border-accent pl-5">
            <h3 className="font-semibold">Why the usual ways fall short</h3>
            <p className="mt-1.5 leading-relaxed text-muted">{study.problem.before}</p>
          </div>
        </div>
        <h3 className="mt-14 font-display text-2xl font-bold tracking-tight">What made it hard</h3>
        <ul className="mt-5 grid gap-x-10 gap-y-7 md:grid-cols-3">
          {study.problem.challenges.map((item) => (
            <li key={item.title} className="border-t border-line pt-5">
              <h4 className="text-lg font-semibold">{item.title}</h4>
              <p className="mt-1.5 leading-relaxed text-muted">{item.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="architecture" title="Architecture" intro={study.architecture.intro}>
        <Explorer title="System architecture" data={study.architecture.diagram} repo={study.repo} start={study.architecture.start} />
      </Section>

      <Section id="workflow" title="How a request runs" intro={study.workflow.intro}>
        <Runner data={study.workflow.diagram} scenarios={study.workflow.scenarios} />
      </Section>

      <Section id="decisions" title="Decisions and trade-offs">
        <dl>
          {study.decisions.map((item) => (
            <div key={item.question} className="grid gap-x-12 gap-y-2 border-t border-line py-6 lg:grid-cols-[1fr_1.7fr]">
              <dt className="font-display text-xl leading-snug font-bold tracking-tight">{item.question}</dt>
              <dd>
                <p className="leading-relaxed">{item.answer}</p>
                {item.tradeoff && (
                  <p className="mt-2.5 leading-relaxed text-muted">
                    <span className="font-medium text-ink">Trade-off:</span> {item.tradeoff}
                  </p>
                )}
                {item.file && (
                  <p className="mt-2">
                    <SourceLink repo={study.repo} file={item.file} />
                  </p>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="results" title="What improved" intro={study.results.intro}>
        <Evidence repo={study.repo} />
        <Results items={study.results.items} />
        {study.results.caveat && (
          <p className="mt-8 max-w-3xl border-l-2 border-accent pl-5 leading-relaxed text-muted">
            <span className="font-medium text-ink">How far to trust this:</span> {study.results.caveat}
          </p>
        )}
      </Section>

      <Section id="evaluation" title="Testing and monitoring">
        <Points items={study.evaluation} repo={study.repo} />
      </Section>

      <Section id="deployment" title="Deployment" intro={study.deployment.intro}>
        <Explorer
          title="Deployment architecture"
          data={study.deployment.diagram}
          repo={study.repo}
          start={study.deployment.start}
        />
        <div className="mt-11">
          <Points items={study.deployment.points} repo={study.repo} />
        </div>
      </Section>

      <Section id="lessons" title="What I learned">
        <ul className="grid gap-x-10 gap-y-7 md:grid-cols-3">
          {study.lessons.learned.map((item) => (
            <li key={item.title} className="border-t border-line pt-5">
              <h3 className="font-display text-xl leading-snug font-bold tracking-tight">{item.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{item.text}</p>
            </li>
          ))}
        </ul>
        <h3 className="mt-14 font-display text-2xl font-bold tracking-tight">What I'd do next</h3>
        <ul className="mt-4 max-w-2xl list-disc space-y-2 pl-5 leading-relaxed marker:text-accent">
          {study.lessons.next.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>

      <nav aria-label="Next case study" data-color={next.color}>
        <Link href={`/work/${next.slug}`} className="group block bg-tint">
          <span className={`${page} block py-12 sm:py-16`}>
            <span className="block text-muted">Next case study</span>
            <span className="mt-1 block font-display text-3xl font-bold tracking-tight transition-colors group-hover:text-accent sm:text-5xl">
              {next.title}
            </span>
          </span>
        </Link>
      </nav>
    </article>
  );
}
