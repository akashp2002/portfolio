import { smallerWork } from "@/content/home";
import { page, textLink } from "./ui";

export function MoreWork() {
  return (
    <section id="more" aria-labelledby="more-title" className="scroll-mt-16 border-t border-line">
      <div className={`${page} grid gap-x-14 gap-y-8 py-20 sm:py-24 lg:grid-cols-[1fr_2fr]`}>
        <h2 id="more-title" className="font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
          Smaller projects
        </h2>
        <ul>
          {smallerWork.map((item) => (
            <li key={item.title} className="grid gap-x-8 gap-y-1 border-t border-line py-5 first:border-t-0 first:pt-0 sm:grid-cols-[1fr_auto]">
              <div>
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-1 leading-relaxed text-muted">{item.text}</p>
                {item.note && <p className="mt-1 text-sm text-muted">{item.note}</p>}
              </div>
              <p className="flex gap-5">
                {item.demo && (
                  <a href={item.demo} target="_blank" rel="noopener" className={`${textLink} inline-flex min-h-11 items-center`}>
                    Demo<span className="sr-only"> of {item.title}</span>
                  </a>
                )}
                <a href={item.code} target="_blank" rel="noopener" className={`${textLink} inline-flex min-h-11 items-center`}>
                  Code<span className="sr-only"> for {item.title}</span>
                </a>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
