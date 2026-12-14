import type { Point } from "@/content/cases/types";
import { SourceLink } from "../SourceLink";

export function Points({ items, repo }: { items: Point[]; repo: string }) {
  return (
    <ul className="grid gap-x-12 gap-y-8 md:grid-cols-2">
      {items.map((item) => (
        <li key={item.title} className="border-t border-line pt-5">
          <h3 className="text-lg font-semibold">{item.title}</h3>
          <p className="mt-1.5 leading-relaxed text-muted">{item.text}</p>
          {item.file && (
            <p className="mt-2">
              <SourceLink repo={repo} file={item.file} />
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
