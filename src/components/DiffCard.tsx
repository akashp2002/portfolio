import { renameDiff } from "@/content/cases/codesense";

/** CodeSense has no public demo, so its picture is real output from its rename tool. */
export function DiffCard() {
  const edits = renameDiff.reduce((sum, item) => sum + item.edits, 0);
  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-card text-left">
      <figcaption className="border-b border-line px-4 py-3 sm:px-5">
        <p className="font-semibold">“Rename client_ip to visitor_ip”</p>
        <p className="text-sm text-muted">
          {edits} edits in {renameDiff.length} files of CareerPilot's code, waiting for approval
        </p>
      </figcaption>
      <div className="divide-y divide-line font-mono text-[0.75rem] leading-relaxed sm:text-[0.8125rem]">
        {renameDiff.map((item) => (
          <div key={item.file} className="px-4 py-3 sm:px-5">
            <p className="flex justify-between gap-4 text-muted">
              <span className="truncate">{item.file}</span>
              <span className="shrink-0">{item.edits} edits</span>
            </p>
            <p className="mt-1.5 truncate text-muted line-through decoration-field">
              <span className="sr-only">Removed: </span>
              {item.removed}
            </p>
            <p className="mt-0.5 truncate rounded bg-tint px-1.5 py-0.5 -mx-1.5">
              <span className="sr-only">Added: </span>
              {item.added}
            </p>
          </div>
        ))}
      </div>
    </figure>
  );
}
