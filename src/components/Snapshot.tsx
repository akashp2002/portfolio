import Link from "next/link";
import { capabilities } from "@/content/home";
import { page, textLink } from "./ui";

export function Snapshot() {
  return (
    <section aria-labelledby="snapshot" className="border-y border-line bg-panel">
      <div className={`${page} py-12 sm:py-14`}>
        <h2 id="snapshot" className="text-muted">
          What I work on
        </h2>
        <ul className="mt-5 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
          {capabilities.map((item) => (
            <li key={item.name} data-color={item.color} className="flex flex-col">
              <h3 className="font-display text-xl font-bold tracking-tight">{item.name}</h3>
              <p className="mt-1.5 flex-1 text-[0.9375rem] leading-relaxed text-muted">{item.text}</p>
              <Link href={item.link.href} className={`${textLink} mt-1 inline-flex min-h-11 items-center self-start text-[0.9375rem]`}>
                {item.link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
