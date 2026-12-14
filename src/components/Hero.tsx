import { improvements, profile } from "@/content/profile";
import { ProfileActions } from "./ProfileActions";

export function Hero() {
  return (
    <section className="py-14 sm:py-24">
      <h1 className="text-4xl leading-[1.1] font-bold tracking-tight sm:text-6xl">
        {profile.name}, <span className="whitespace-nowrap text-accent">{profile.role}</span>
      </h1>
      <p className="mt-6 text-xl leading-snug text-pretty sm:text-2xl">
        {profile.pitch}
      </p>
      <p className="mt-3 max-w-2xl text-muted">{profile.background}</p>

      <div className="mt-8">
        <ProfileActions />
      </div>

      <h2 className="mt-14 text-lg font-bold sm:mt-20">What I improved, before and after</h2>
      <ul className="mt-4 border-t border-line">
        {improvements.map((item) => (
          <li
            key={item.what}
            className="grid gap-x-8 gap-y-1 border-b border-line py-4 sm:grid-cols-[17rem_1fr] sm:items-baseline"
          >
            <p className="text-2xl whitespace-nowrap">
              <span className="text-muted">{item.before}</span>
              <span className="px-2.5 text-muted" aria-hidden="true">
                →
              </span>
              <span className="sr-only"> to </span>
              <span className="font-bold">{item.after}</span>
            </p>
            <p>
              {item.what}
              <a
                href={`#${item.slug}`}
                className="block w-fit text-muted underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
              >
                {item.project}
              </a>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
