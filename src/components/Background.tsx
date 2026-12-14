import { certificates, education, skills } from "@/content/background";

const row =
  "grid gap-x-8 gap-y-1 border-b border-line py-4 sm:grid-cols-[17rem_1fr] sm:items-baseline";
const heading = "text-3xl font-bold tracking-tight sm:text-4xl";

function Entries({ entries }: { entries: typeof education }) {
  return (
    <ul className="mt-4 border-t border-line">
      {entries.map((entry) => (
        <li key={entry.title} className={row}>
          <p className="text-muted">{entry.when}</p>
          <div>
            <p className="font-bold">{entry.title}</p>
            <p className="text-muted">
              {entry.detail}
              {entry.href && (
                <>
                  {" "}
                  <a
                    href={entry.href}
                    target="_blank"
                    rel="noopener"
                    className="text-ink underline decoration-line decoration-2 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                  >
                    See certificate
                    <span className="sr-only"> for {entry.title}</span>
                  </a>
                </>
              )}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Background() {
  return (
    <>
      <section id="skills" className="pb-14 sm:pb-24">
        <h2 className={heading}>Skills</h2>
        <dl className="mt-6 border-t border-line">
          {skills.map((skill) => (
            <div key={skill.area} className={row}>
              <dt className="font-bold">{skill.area}</dt>
              <dd className="max-w-2xl">{skill.items}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="education" className="pb-14 sm:pb-24">
        <h2 className={heading}>Education</h2>
        <div className="mt-6">
          <Entries entries={education} />
        </div>
        <h3 className="mt-10 text-lg font-bold">Certificates</h3>
        <Entries entries={certificates} />
      </section>
    </>
  );
}
