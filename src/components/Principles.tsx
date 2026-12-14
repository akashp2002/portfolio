import Link from "next/link";
import { principles } from "@/content/home";
import { bigHeading, page, textLink } from "./ui";

export function Principles() {
  return (
    <section aria-labelledby="principles">
      <div className={`${page} py-20 sm:py-28`}>
        <h2 id="principles" className={bigHeading}>
          How I build
        </h2>
        <ul className="mt-10 grid gap-x-14 sm:mt-14 md:grid-cols-2">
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
