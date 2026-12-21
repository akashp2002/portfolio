import { revisionFor, sourcesFor, sourceUrl } from "@/content/evidence";
import { textLink } from "../ui";

export function Evidence({ repo }: { repo: string }) {
  const revision = revisionFor(repo);
  return (
    <aside id="evidence" aria-labelledby="evidence-title"
      className="mb-8 scroll-mt-32 rounded-2xl border border-line bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2">
        <div className="min-w-0">
          <h3 id="evidence-title" className="font-display text-xl font-bold">Verify on GitHub</h3>
          <a href={repo} target="_blank" rel="noopener" className={`${textLink} mt-1 inline-block font-mono text-sm [overflow-wrap:anywhere]`}>
            {repo.split("/").slice(-2).join("/")} <span aria-hidden="true">↗</span>
          </a>
        </div>
        <a href={`${repo}/commit/${revision}`} target="_blank" rel="noopener" className={`${textLink} text-sm text-muted`}>
          Commit <code>{revision.slice(0, 7)}</code>
        </a>
      </div>
      <p className="mt-4 text-sm text-muted">These links open the files at the commit used for this case study.</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {sourcesFor(repo).map(({ label, file }) => (
          <li key={file}>
            <a href={sourceUrl(repo, file)} target="_blank" rel="noopener" title={file}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-tint px-3 text-sm font-medium hover:underline">
              {label} <span aria-hidden="true" className="text-accent">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
