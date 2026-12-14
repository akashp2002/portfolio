export type Piece = { text: string; mark: number | null };

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Matches a quote in the original text, even if the spacing, quotes or dashes differ. */
function finder(phrase: string) {
  const pattern = phrase
    .trim()
    .split(/\s+/)
    .map((word) => escape(word).replace(/['‘’]/g, "['‘’]").replace(/["“”]/g, '["“”]').replace(/[-‐-―]/g, "[-‐-―]"))
    .join("\\s+");
  return new RegExp(pattern, "i");
}

/** Splits a job description into plain text and the stretches that quote a requirement. */
export function markPhrases(text: string, phrases: string[]): Piece[] {
  const spans = phrases
    .map((phrase, mark) => {
      const found = phrase ? finder(phrase).exec(text) : null;
      return found && { start: found.index, end: found.index + found[0].length, mark };
    })
    .filter((span) => span !== null)
    .sort((a, b) => a.start - b.start);

  const pieces: Piece[] = [];
  let at = 0;
  for (const { start, end, mark } of spans) {
    if (start < at) continue;
    if (start > at) pieces.push({ text: text.slice(at, start), mark: null });
    pieces.push({ text: text.slice(start, end), mark });
    at = end;
  }
  if (at < text.length) pieces.push({ text: text.slice(at), mark: null });
  return pieces;
}
