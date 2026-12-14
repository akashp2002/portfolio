import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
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
  const details = [
    ["For", study.users],
    ["My part", study.role],
    ["Status", study.status],
    ["Built with", study.stack.join(", ")],
  ];

  return (
    <article data-color={study.color}>
      <header className="bg-tint">
        <div className={`${page} py-12 sm:py-20`}>
          <div className="grid items-center gap-x-14 gap-y-10 lg:grid-cols-[1fr_1.05fr]">
            <div className="min-w-0">
              <h1 className="font-display text-[clamp(2.6rem,6vw,4.5rem)] leading-[0.98] font-bold tracking-[-0.04em] text-balance">
                {study.title}
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-pretty sm:text-xl">{study.line}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                {study.links.demo && (
                  <a
                    href={study.links.demo}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-semibold text-on-accent transition-opacity hover:opacity-90"
                  >
                    Try it live
                  </a>
                )}
                <a href={study.links.code} target="_blank" rel="noopener" className={outlineButton}>
                  View the code
                </a>
                {study.links.video && (
                  <a href={study.links.video} target="_blank" rel="noopener" className={`${textLink} inline-flex min-h-12 items-center px-2`}>
                    Watch the demo video
                  </a>
                )}
              </div>
              {study.demoNote && <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">{study.demoNote}</p>}
            </div>
            <div className="min-w-0">
              {study.image ? (
                <Image
                  src={study.image.src}
                  alt={study.image.alt}
                  width={1206}
                  height={704}
                  sizes="(min-width: 1024px) 560px, 92vw"
                  preload
                  className="h-auto w-full rounded-xl border border-line"
                />
              ) : (
                <DiffCard />
              )}
            </div>
          </div>
          <dl className="mt-12 grid gap-x-10 gap-y-5 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {details.map(([name, text]) => (
              <div key={name}>
                <dt className="text-sm text-muted">{name}</dt>
                <dd className="mt-0.5 leading-relaxed">{text}</dd>
              </div>
            ))}
          </dl>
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
        <Explorer data={study.architecture.diagram} repo={study.repo} start={study.architecture.start} />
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
