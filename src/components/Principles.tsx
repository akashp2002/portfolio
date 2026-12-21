import Link from "next/link";
import { principles } from "@/content/home";
import { Experiments } from "./Experiments";
import { bigHeading, page, textLink } from "./ui";

export function Principles() {
  return (
    <section id="experiments" aria-labelledby="principles" className="scroll-mt-16 border-y border-line bg-panel">
      <div className={`${page} py-10 sm:py-14`}>
        <h2 id="principles" className={bigHeading}>
          Engineering experiments
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Select a method to see what changed, what I kept and why.
        </p>
        <Experiments />
        <ul className="mt-10 grid gap-x-10 sm:mt-14 lg:grid-cols-3">
          {principles.map((item) => (
            <li key={item.title} data-color={item.color} className="border-t border-line py-7">
              <h3 className="font-display text-2xl leading-tight font-bold tracking-tight">{item.title}</h3>
              <p className="mt-2.5 leading-relaxed text-muted">{item.text}</p>
              <Link href={item.link.href} className={`${textLink} mt-1 inline-flex min-h-11 items-center`}>
                {item.link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
