import type { Result } from "@/content/cases/types";

function Bars({ item }: { item: Extract<Result, { kind: "bars" }> }) {
  const compares = item.rows.some((row) => row.tone !== "used");
  return (
    <ul className="space-y-4">
      {item.rows.map((row) => {
        const used = row.tone === "used";
        return (
          <li key={row.label} className={used ? "font-semibold" : ""}>
            <p className="flex justify-between gap-6">
              <span className={used ? "" : "text-muted"}>
                {row.label}
                {used && compares && " (used)"}
              </span>
              <span className="whitespace-nowrap tabular-nums">{row.text}</span>
            </p>
            <span aria-hidden="true" className="mt-1.5 block h-2.5 rounded-r bg-raised">
              <span
                className={`block h-full rounded-r ${used ? "bg-accent" : "bg-field"}`}
                style={{ width: `${(row.value / item.max) * 100}%` }}
              />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function Table({ item }: { item: Extract<Result, { kind: "table" }> }) {
  return (
    <table className="w-full border-collapse text-left">
      <caption className="sr-only">{item.title}</caption>
      <thead>
        <tr className="border-b border-field align-bottom text-sm text-muted">
          {item.columns.map((column, index) => (
            <th key={column} scope="col" className={`py-2.5 font-normal ${index ? "pl-4 text-right" : "pr-2"}`}>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {item.rows.map((row) => (
          <tr key={row.cells[0]} className={`border-b border-line ${row.used ? "font-semibold" : ""}`}>
            <th scope="row" className={`py-3 pr-2 ${row.used ? "font-semibold" : "font-normal"}`}>
              {row.cells[0]}
              {row.tag && (
                <span
                  className={`mt-1 block w-fit rounded-full px-2 py-0.5 text-xs font-medium sm:mt-0 sm:ml-2.5 sm:inline ${
                    row.used ? "bg-accent text-on-accent" : "border border-line text-muted"
                  }`}
                >
                  {row.tag}
                </span>
              )}
            </th>
            {row.cells.slice(1).map((cell, index) => (
              <td key={item.columns[index + 1]} className="py-3 pl-4 text-right whitespace-nowrap tabular-nums">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Results({ items }: { items: Result[] }) {
  const measured = items.filter((item) => item.kind !== "text");
  const written = items.filter((item) => item.kind === "text");
  return (
    <>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        {measured.map((item, index) => (
          <div
            key={item.title}
            className={`min-w-0 rounded-2xl border border-line bg-panel p-5 sm:p-7 ${
              measured.length % 2 === 1 && index === measured.length - 1 ? "lg:col-span-2" : ""
            }`}
          >
            <h3 className="text-lg font-semibold">{item.title}</h3>
            {item.note && <p className="mt-1 text-[0.9375rem] leading-relaxed text-muted">{item.note}</p>}
            <div className="mt-5">{item.kind === "bars" ? <Bars item={item} /> : <Table item={item} />}</div>
          </div>
        ))}
      </div>
      {written.length > 0 && (
        <ul className={`grid gap-x-12 gap-y-8 ${measured.length ? "mt-9" : "md:grid-cols-3"}`}>
          {written.map((item) => (
            <li key={item.title} className="max-w-2xl border-t border-line pt-5">
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-1.5 leading-relaxed text-muted">{item.text}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
