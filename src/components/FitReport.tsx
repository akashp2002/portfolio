import type { FitReport as Report } from "@/app/api/fit/route";
import type { Level, Requirement } from "@/lib/fit/check";

const groups: { level: Level; title: string; evidence: string; bar: string }[] = [
  { level: "strong", title: "Strong match", evidence: "", bar: "bg-accent" },
  { level: "partial", title: "Partial match", evidence: "", bar: "border border-accent bg-accent/30" },
  { level: "missing", title: "Not shown in my work", evidence: "Closest: ", bar: "border border-field" },
];

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

function RequirementRow({ item, prefix }: { item: Requirement; prefix: string }) {
  return (
    <li className="grid gap-x-8 gap-y-1 border-b border-line py-4 md:grid-cols-[1fr_1.6fr]">
      <p className="font-medium break-words first-letter:uppercase">{item.phrase}</p>
      <div className="space-y-2 text-muted">
        {item.note && <p>{item.note}</p>}
        {item.evidence.map((proof) => (
          <p key={proof.text}>
            {prefix}
            {proof.text}{" "}
            <a
              href={proof.source.href}
              target="_blank"
              rel="noopener"
              className="text-ink underline decoration-line decoration-2 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
            >
              {proof.source.label}
            </a>
          </p>
        ))}
        {!item.note && item.evidence.length === 0 && <p>I don't have a project that shows this.</p>}
      </div>
    </li>
  );
}

export function FitReport({ report, email }: { report: Report; email: string }) {
  const count = (level: Level) => report.requirements.filter((item) => item.level === level).length;
  const partial = count("partial");
  const missing = count("missing");
  const rest = [
    partial > 0 && plural(partial, "partial match", "partial matches"),
    missing > 0 && `${missing} not shown in my work`,
  ].filter(Boolean);

  return (
    <>
      <h2 id="fit-result" tabIndex={-1} className="scroll-mt-8 font-display text-4xl font-bold tracking-tight text-balance outline-none sm:text-6xl">
        I strongly match {count("strong")} of {report.requirements.length} requirements
      </h2>
      {rest.length > 0 && <p className="mt-3 text-xl text-muted">{rest.join(", ")}</p>}
      <div aria-hidden="true" className="mt-6 flex gap-1.5">
        {groups.flatMap((group) =>
          report.requirements
            .filter((item) => item.level === group.level)
            .map((item) => <span key={item.phrase} className={`h-2.5 flex-1 rounded-full ${group.bar}`} />),
        )}
      </div>

      {groups.map((group) => {
        const items = report.requirements.filter((item) => item.level === group.level);
        if (items.length === 0) return null;
        return (
          <div key={group.level} className="mt-8">
            <h3 className={`text-xl font-semibold ${group.level === "strong" ? "text-accent" : ""}`}>
              {group.title}
            </h3>
            <ul className="mt-3 border-t border-line">
              {items.map((item) => (
                <RequirementRow key={item.phrase} item={item} prefix={group.evidence} />
              ))}
            </ul>
          </div>
        );
      })}

      <p className="mt-8">
        <a
          href={`mailto:${email}?subject=${encodeURIComponent("About a role for you")}`}
          className="inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-semibold text-on-accent transition-opacity hover:opacity-90"
        >
          Email me about this role
        </a>
      </p>

      <details className="mt-6 max-w-2xl">
        <summary className="min-h-11 w-fit cursor-pointer py-2 underline decoration-line decoration-2 underline-offset-4 hover:text-accent hover:decoration-accent">
          How this was checked
        </summary>
        <div className="mt-2 space-y-3 text-muted">
          <p>
            An AI model read the job description and matched each requirement to a fixed list of facts
            from my resume and project pages. It can't write its own claims about me.
          </p>
          <p>
            Code then checked its work: every requirement must be quoted from the job description, and a
            strong match needs a fact that names what was asked for.{" "}
            {report.lowered + report.removed === 0
              ? "This time it found nothing to correct."
              : `This time it lowered ${plural(report.lowered, "rating", "ratings")} and removed ${plural(report.removed, "requirement", "requirements")}.`}
          </p>
          <p>
            Model: {report.model}. Time: {(report.ms / 1000).toFixed(1)} seconds.
          </p>
        </div>
      </details>
    </>
  );
}
