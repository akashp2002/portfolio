import Image from "next/image";
import { featuredProjects, smallerProject } from "@/content/projects";

type LinksProps = {
  title: string;
  links: { demo: string; code: string; video?: string };
};

function ProjectLinks({ title, links }: LinksProps) {
  const textLink =
    "inline-flex min-h-11 items-center underline decoration-line decoration-2 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent";
  const about = <span className="sr-only"> for {title}</span>;

  return (
    <p className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <a
        href={links.demo}
        target="_blank"
        rel="noopener"
        className="inline-flex min-h-11 items-center rounded-md border border-accent px-4 font-medium text-accent transition-colors hover:bg-accent hover:text-on-accent"
      >
        Try the demo{about}
      </a>
      {links.video && (
        <a href={links.video} target="_blank" rel="noopener" className={textLink}>
          Video{about}
        </a>
      )}
      <a href={links.code} target="_blank" rel="noopener" className={textLink}>
        Code{about}
      </a>
    </p>
  );
}

export function Projects() {
  return (
    <section id="projects" className="pb-14 sm:pb-24">
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Projects</h2>

      {featuredProjects.map((project) => (
        <article key={project.slug} id={project.slug} className="scroll-mt-8 pt-10 sm:pt-14">
          <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-12">
            <Image
              src={project.image.src}
              alt={project.image.alt}
              width={1206}
              height={704}
              sizes="(min-width: 1024px) 464px, 100vw"
              className="h-auto w-full rounded-md border border-line"
            />
            <div>
              <h3 className="text-2xl font-bold tracking-tight">{project.title}</h3>
              <p className="mt-2 text-lg leading-snug">{project.summary}</p>
              <ul className="mt-5 list-disc space-y-2 pl-5 text-muted marker:text-accent">
                {project.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <p className="mt-5 text-sm">{project.stack.join(", ")}</p>
              <div className="mt-5">
                <ProjectLinks title={project.title} links={project.links} />
              </div>
              <p className="mt-2 text-sm text-muted">{project.demoNote}</p>
            </div>
          </div>
        </article>
      ))}

      <article
        id={smallerProject.slug}
        className="mt-12 scroll-mt-8 border-t border-line pt-8 sm:mt-16 lg:grid lg:grid-cols-2 lg:gap-12"
      >
        <div>
          <h3 className="text-xl font-bold tracking-tight">{smallerProject.title}</h3>
          <p className="mt-2 text-muted">{smallerProject.summary}</p>
          <p className="mt-3 text-sm">{smallerProject.stack.join(", ")}</p>
        </div>
        <div className="mt-5 lg:mt-0">
          <ProjectLinks title={smallerProject.title} links={smallerProject.links} />
          <p className="mt-2 text-sm text-muted">{smallerProject.demoNote}</p>
        </div>
      </article>
    </section>
  );
}
