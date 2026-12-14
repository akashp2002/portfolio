/** Links to the exact file behind a claim. */
export function SourceLink({ repo, file }: { repo: string; file: string }) {
  const name = file.split("/").pop();
  return (
    <a
      href={`${repo}/blob/main/${file}`}
      target="_blank"
      rel="noopener"
      title={file}
      className="inline-flex min-h-8 items-center gap-1.5 font-mono text-[0.8125rem] text-muted underline decoration-line decoration-2 underline-offset-4 transition-colors hover:text-ink hover:decoration-accent"
    >
      {name}
      <span className="sr-only"> on GitHub</span>
    </a>
  );
}
