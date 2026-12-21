import { MetricHelp } from "./MetricHelp";
import { ProjectScreenshot } from "@/components/ProjectScreenshot";
import Link from "next/link";
import { cases, type CaseStudy } from "@/content/cases";
import { contributions } from "@/content/contributions";
import { DiffCard } from "./DiffCard";
import { TourButton } from "./ProjectTour";
import { bigHeading, page, textLink } from "./ui";

function ProjectCard({ item }: { item: CaseStudy }) {
  const { card, links, image, title, slug } = item;
  const path = `/work/${slug}`;
  const primary = "inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-5 font-semibold text-on-accent hover:opacity-90";
  const secondary = `${textLink} inline-flex min-h-11 items-center`;

  return (
    <article data-color={item.color} aria-labelledby={slug}
      className="project-card grid overflow-hidden transition-colors rounded-3xl border border-line bg-card lg:grid-cols-2">
      <div className="flex min-w-0 flex-col justify-center p-5 sm:p-8 xl:p-10">
        <p className="flex items-center gap-2 text-sm font-medium text-muted">
          <span aria-hidden="true" className={`size-2 rounded-full ${item.live ? "bg-accent" : "border border-field"}`} />
          {item.status}
        </p>
        <h3 id={slug} className="mt-2 font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl xl:text-5xl">
          <Link href={path} className="hover:text-accent">{title}</Link>
        </h3>
        <p className="mt-2 max-w-[50ch] text-pretty leading-relaxed xl:text-lg">{card.summary}</p>
        <div className="my-5 border-l-2 border-accent pl-4">
          <p className="font-display text-3xl font-bold tracking-tight text-accent sm:text-4xl">{card.figure.value}</p>
          <p className="mt-1 max-w-[54ch] text-sm leading-relaxed text-muted">{card.figure.label}</p>
          <MetricHelp slug={slug} />
        </div>
        <ul aria-label="Key technologies" className="flex flex-wrap gap-2">
          {card.technologies.map((tech) => (
            <li key={tech} className="rounded-md bg-panel px-2.5 py-1 text-sm font-medium">{tech}</li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm xl:text-base">
          <div className="flex flex-wrap items-center gap-2 max-[380px]:[&>a]:px-3">
            {links.demo && (
              <a href={links.demo} target="_blank" rel="noopener" className={primary}>
                Live demo<span className="sr-only"> of {title}</span>
              </a>
            )}
            <Link href={path} className={links.demo ? "inline-flex min-h-12 items-center rounded-full border border-field px-4 font-semibold hover:border-accent" : primary}>
              Case study<span className="sr-only"> for {title}</span>
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-x-4">
            <a href={links.code} target="_blank" rel="noopener" className={secondary}>
              GitHub<span className="sr-only"> repository for {title}</span>
            </a>
            {links.video && (
              <a href={links.video} target="_blank" rel="noopener" className={secondary}>
                Watch video<span className="sr-only"> of {title} on YouTube</span>
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="flex min-w-0 flex-col justify-center project-preview bg-tint p-4 sm:p-7 xl:p-9">
        {image ? (
          <ProjectScreenshot image={image} title={title} />
        ) : (
          <DiffCard />
        )}
      </div>
    </article>
  );
}

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-16 border-t border-line">
      <div className={`${page} pt-10 pb-16 sm:pt-14 sm:pb-20`}>
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 sm:mb-10">
          <h2 id="work-title" className={`${bigHeading} max-[380px]:text-3xl`}>Featured projects</h2>
          <TourButton />
        </div>
        <div className="space-y-6 sm:space-y-8">
          {cases.map((item) => <ProjectCard key={item.slug} item={item} />)}
        </div>
        <section id="open-source" aria-labelledby="contributions-title" className="mt-14 scroll-mt-24 sm:mt-20">
          <h2 id="contributions-title" className={bigHeading}>Open source</h2>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {contributions.map(({ id, project, status, source, summary, detail }) => (
              <li key={id} className="grid items-start gap-3 py-6 md:grid-cols-[2fr_3fr] md:gap-10 md:py-8">
                <div>
                  <h3 className="font-display text-xl font-bold tracking-tight sm:text-2xl">{project}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 text-sm">
                    <span className="rounded-md bg-panel px-2.5 py-1 font-semibold">{status}</span>
                    <a className={`${textLink} inline-flex min-h-11 items-center font-medium`} href={source.href} target="_blank" rel="noopener">
                      <span className="sr-only">{project} </span>Pull request #{source.href.split("/").pop()}
                    </a>
                  </div>
                </div>
                <div className="max-w-[64ch]">
                  <p className="leading-relaxed sm:text-lg">{summary}</p>
                  {detail && <p className="mt-2 text-sm leading-relaxed text-muted">{detail}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
