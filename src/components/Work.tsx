import Image from "next/image";
import Link from "next/link";
import { cases, type CaseStudy } from "@/content/cases";
import { DiffCard } from "./DiffCard";
import { bigHeading, page, textLink } from "./ui";

function ProjectCard({ item, first }: { item: CaseStudy; first: boolean }) {
  const parts = [
    ["The problem", item.card.problem],
    ["What I built", item.card.built],
    ["The hard part", item.card.hard],
  ];
  return (
    <article
      data-color={item.color}
      aria-labelledby={item.slug}
      className="grid overflow-hidden rounded-3xl border border-line bg-card lg:grid-cols-2"
    >
      <div className="flex flex-col p-6 sm:p-9">
        <p className="flex items-center gap-2 text-sm text-muted">
          <span aria-hidden="true" className={`size-2 rounded-full ${item.live ? "bg-accent" : "border border-field"}`} />
          {item.status}
        </p>
        <h3 id={item.slug} className="mt-2 font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
          <Link href={`/work/${item.slug}`} className="transition-colors hover:text-accent">
            {item.title}
          </Link>
        </h3>
        <dl className="mt-6 space-y-4">
          {parts.map(([name, text]) => (
            <div key={name}>
              <dt className="text-sm text-muted">{name}</dt>
              <dd className="mt-0.5 leading-relaxed">{text}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm leading-relaxed text-muted">{item.stack.join(", ")}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-1 pt-7">
          <Link
            href={`/work/${item.slug}`}
            className="inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-semibold text-on-accent transition-opacity hover:opacity-90"
          >
            Read the case study
            <span className="sr-only">: {item.title}</span>
          </Link>
          {item.links.demo && (
            <a href={item.links.demo} target="_blank" rel="noopener" className={`${textLink} inline-flex min-h-11 items-center`}>
              Live demo<span className="sr-only"> of {item.title}</span>
            </a>
          )}
          <a href={item.links.code} target="_blank" rel="noopener" className={`${textLink} inline-flex min-h-11 items-center`}>
            Code<span className="sr-only"> for {item.title}</span>
          </a>
        </div>
      </div>

      <div className="flex min-w-0 flex-col justify-center gap-8 bg-tint p-6 sm:p-9">
        <p>
          <span className="block font-display text-4xl leading-none font-bold tracking-[-0.04em] whitespace-nowrap sm:text-6xl">{item.card.figure.value}</span>
          <span className="mt-2.5 block text-lg text-muted">{item.card.figure.label}</span>
        </p>
        {item.image ? (
          <Image
            src={item.image.src}
            alt={item.image.alt}
            width={1206}
            height={704}
            sizes="(min-width: 1024px) 480px, 90vw"
            loading={first ? "eager" : "lazy"}
            className="h-auto w-full rounded-xl border border-line"
          />
        ) : (
          <DiffCard />
        )}
      </div>
    </article>
  );
}

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-16">
      <div className={`${page} py-20 sm:py-28`}>
        <h2 id="work-title" className={bigHeading}>
          Three systems, built end to end
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Each case study covers the architecture, the decisions behind it, how I tested it and what I'd change.
        </p>
        <div className="mt-10 space-y-6 sm:mt-14 sm:space-y-8">
          {cases.map((item, index) => (
            <ProjectCard key={item.slug} item={item} first={index === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}
