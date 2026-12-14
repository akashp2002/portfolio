import { facts, fieldsNotShown, notShown, otherClouds, toolsUsed, type Fact } from "../../content/facts.ts";

export type Level = "strong" | "partial" | "missing";

/** What the model returns. Nothing in here is trusted until checkDraft has looked at it. */
export type Draft = {
  is_job_description: boolean;
  requirements: { phrase: string; level: Level; facts: string[] }[];
};

export type Requirement = {
  phrase: string;
  level: Level;
  note?: string;
  evidence: { text: string; source: Fact["source"] }[];
};

export type Checked = {
  requirements: Requirement[];
  /** Requirements the model gave that aren't in the job description. */
  removed: number;
  /** Matches the model rated higher than the facts support. */
  lowered: number;
};

const MAX_REQUIREMENTS = 12;
const factsById = new Map(facts.map((fact) => [fact.id, fact]));

function simplify(text: string) {
  return text
    .normalize("NFKC")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[‐-―]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

const MAX_PHRASE = 140;

const smallWords = new Set(
  "a an and as at by e.g for from have in including of on or our the to with you your".split(" "),
);

const tidy = (quote: string) => quote.replace(/\s+/g, " ").trim().replace(/[.,;:\u2013\u2014-]+$/, "").trim();

/**
 * Finds the job description's own wording for a phrase, or null if it isn't there.
 * Models sometimes reword a line ("Experience with Docker" for "Experience with AWS,
 * Docker"), so this also accepts the shortest part of one line that holds the same
 * words. What we show, and what we rate, is always the original text.
 */
export function quoteFrom(jobDescription: string, phrase: string) {
  const wanted = simplify(phrase).replace(/[.,;:]+$/, "");
  if (wanted.length < 2 || wanted.length > MAX_PHRASE) return null;
  if (simplify(jobDescription).includes(wanted)) return tidy(phrase);

  const split = (text: string) => simplify(text).match(/[a-z0-9][a-z0-9+#.]*/g)?.map((word) => word.replace(/\.+$/, "").replace(/(?<=..)s$/, "")) ?? [];
  const words = [...new Set(split(wanted).filter((word) => !smallWords.has(word)))];
  const needed = Math.max(2, Math.ceil(words.length * 0.8));
  if (words.length < 2) return null;

  let best: string | null = null;
  for (const line of jobDescription.split(/\n/)) {
    const original = line.trim().split(/\s+/);
    const found = original.map((word) => split(word).filter((part) => words.includes(part)));
    for (let start = 0; start < original.length; start += 1) {
      if (found[start].length === 0) continue;
      const held = new Set<string>();
      for (let end = start; end < original.length; end += 1) {
        found[end].forEach((word) => held.add(word));
        if (held.size < needed) continue;
        let stop = end;
        // Keep going while more of the phrase follows closely.
        for (let next = end + 1; next < original.length && next <= stop + 3; next += 1) {
          if (found[next].some((word) => !held.has(word))) stop = next;
        }
        // Don't cut a bracketed list in half.
        const openBrackets = () => original.slice(start, stop + 1).join(" ").replace(/\([^)]*\)/g, "").includes("(");
        while (openBrackets() && stop + 1 < original.length) stop += 1;
        // Show the whole sentence when it fits, so quotes don't start or stop mid-thought.
        let from = start;
        let to = stop;
        while (from > 0 && !/[.;:!?\u2022]$/.test(original[from - 1])) from -= 1;
        while (to + 1 < original.length && !/[.;!?]$/.test(original[to])) to += 1;
        const sentence = tidy(original.slice(from, to + 1).join(" ").replace(/^[-*\u2022\u00b7\s]+/, ""));
        const quote = sentence.length <= MAX_PHRASE ? sentence : tidy(original.slice(start, stop + 1).join(" "));
        if (quote.length <= MAX_PHRASE && (best === null || quote.length < best.length)) best = quote;
        break;
      }
    }
  }
  return best;
}

export function mentions(text: string, term: string) {
  const open = term.endsWith("*");
  const word = (open ? term.slice(0, -1) : term).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const end = open ? "" : "(?:s|es)?(?![a-z0-9+#])";
  return new RegExp(`(?<![a-z0-9])${word}${end}`).test(simplify(text));
}

/** The lowest number of years asked for, or null when the phrase doesn't ask for any. */
export function yearsAsked(phrase: string) {
  const match = simplify(phrase).match(
    /(\d+)(?:\.\d+)?\s*(?:\+|plus)?\s*(?:(?:-|to)\s*\d+\s*\+?\s*)?(?:years?|yrs?)\b/,
  );
  return match ? Number(match[1]) : null;
}

const namesAny = (phrase: string, terms: string[]) => terms.some((term) => mentions(phrase, term));

/**
 * Finds the line that asks for years of experience. Models often leave it out, and a
 * report that hides it would make a senior role look like a better fit than it is.
 */
export function findYearsLine(jobDescription: string) {
  for (const line of jobDescription.split(/\n|(?<=[.!?])\s+(?=[A-Z])/)) {
    const years = yearsAsked(line);
    if (years === null || years > 20) continue;
    const asksForIt = /experience|\bexp\b|(?:years?|yrs?)\s+(?:in|of|as|with|building|working)\b/i.test(line);
    // "Over the past 10 years, we have..." is about the company.
    const aboutThem = /\b(?:we|our|founded|past|last)\b/i.test(line) && !/experience|\byou/i.test(line);
    if (!asksForIt || aboutThem) continue;
    const text = line.trim().replace(/^[-*\u2022\u00b7\s]+/, "");
    const start = text.length > 110 ? Math.max(0, text.search(/\d+(?:\.\d+)?\s*(?:\+|plus|-|\u2013|to|years?|yrs?)/i)) : 0;
    const rest = text.slice(start);
    return (rest.length > 110 ? rest.slice(0, 110).replace(/\s+\S*$/, "") : rest).replace(/[.,;:]+$/, "");
  }
  return null;
}

/** True for "AWS, GCP or Azure", where having one of them is enough. */
const offersChoice = (phrase: string) =>
  /\bor\b|\/|such as|\blike\b|e\.g|similar|equivalent|any of/i.test(phrase.replace(/ci\/cd/gi, ""));

/**
 * True when every skill I don't have sits in a choice with one I do. "Java, Go or Python"
 * is one choice. "Kubernetes, and AWS or GCP" isn't, and neither is "SQL and a warehouse
 * like Snowflake".
 */
function usedIsAChoice(phrase: string) {
  const namesGap = (text: string) => namesAny(text, notShown);
  const [before, ...examples] = phrase.split(/\bsuch as\b|\blike\b|\be\.g\.?/i);
  if (examples.length > 0) return !namesGap(before) && namesAny(examples.join(" "), toolsUsed);
  return phrase
    .split(/\band\b(?!\/or)/i)
    .every((part) => !namesGap(part) || (offersChoice(part) && namesAny(part, toolsUsed)));
}

/**
 * Degrees are decided here, not by the model. My MCA answers any computing degree up to
 * a master's, and no degree in another subject. Null means the phrase isn't about a degree.
 */
export function degreeMatch(phrase: string): Level | null {
  const text = simplify(phrase);
  const asks = /\b(?:bachelor|master|graduate degree|degree|mca|bca|b\.? ?(?:tech|sc?|e)\b|m\.? ?(?:tech|sc?)\b)/;
  if (!asks.test(text) || yearsAsked(phrase) !== null) return null;
  if (/\bms (?:office|excel|word|sql|teams|project|dynamics)\b|\b(?:scrum|web) ?master|\bmaster data/.test(text)) return null;

  // Internships for current students: I have already graduated.
  if (/\b(?:pursuing|enrolled|must graduate|current student)\b/.test(text)) return "missing";

  const doctorate = /\b(?:ph\.? ?d|doctorate)\b/;
  if (doctorate.test(text) && !/\b(?:bachelor|master|b\.? ?s|m\.? ?s|b\.? ?tech|m\.? ?tech)\b/.test(text)) return "missing";
  // A line that also names a skill I don't have isn't answered by a degree.
  if (notShown.some((term) => !doctorate.test(term) && mentions(phrase, term))) return null;

  if (/\b(?:comput\w*|software|information technology|stem|mca|bca)\b/.test(text)) return "strong";
  if (/\b(?:mechanical|civil|chemical|electrical|electronics?|industrial|aerospace|biomedical) /.test(text)) return "missing";
  if (/\b(?:engineering|technical|quantitative)\b/.test(text)) return "strong";
  return /\b(?:in|of)\s+\w/.test(text) ? "missing" : null;
}

function decide(phrase: string, proposed: Level, cited: Fact[]): Pick<Requirement, "level" | "note"> {
  const years = yearsAsked(phrase);
  if (years !== null && years > 0) {
    return {
      level: "missing",
      note: "I graduated in 2026, so my experience comes from building and shipping my own projects.",
    };
  }

  // A range that starts at zero, such as "0-2 years", is open to new graduates.
  const gaps = [...notShown, ...fieldsNotShown].filter((term) => mentions(phrase, term));
  if (years === 0) return { level: gaps.length > 0 ? "partial" : "strong" };

  const degree = degreeMatch(phrase);
  if (degree) return { level: degree };

  const backed = cited.filter((fact) => namesAny(phrase, fact.terms));
  const namesGap = gaps.length > 0;

  // "Kubernetes" can't be matched by Docker. "Pinecone or Qdrant" can be matched by Qdrant.
  if (namesGap && backed.length === 0) return { level: "missing" };
  if (proposed === "missing" || cited.length === 0) return { level: "missing" };

  const oneIsEnough =
    namesAny(phrase, toolsUsed) &&
    !namesAny(phrase, fieldsNotShown) &&
    (gaps.every((gap) => otherClouds.includes(gap)) || usedIsAChoice(phrase));
  const canBeStrong =
    backed.some((fact) => fact.best === "strong") && (!namesGap || oneIsEnough);
  if (!canBeStrong) return { level: "partial" };
  // "Expert Python" asks for more than my projects can show, whatever the model thinks.
  if (/\b(?:expert\w*|mastery|extensive)\b/i.test(phrase)) return { level: "partial" };
  // A tool I have really used is a strong match. Left to the model, this changed from one run to the next.
  const namesTool = toolsUsed.some(
    (tool) => mentions(phrase, tool) && backed.some((fact) => fact.best === "strong" && (mentions(fact.text, tool) || fact.terms.includes(tool))),
  );
  return { level: proposed === "strong" || namesTool ? "strong" : "partial" };
}

const rank: Record<Level, number> = { missing: 0, partial: 1, strong: 2 };

/** True when every word of `inner` sits together inside `outer`. */
function covers(outer: string, inner: string) {
  const plain = (text: string) => ` ${simplify(text).replace(/[,;:()]/g, " ").replace(/\s+/g, " ").trim()} `;
  return plain(outer).includes(plain(inner));
}

/** Turns the model's draft into a report that only says what the facts support. */
export function checkDraft(draft: Draft, jobDescription: string): Checked {
  const items = [...draft.requirements];
  const yearsLine = findYearsLine(jobDescription);
  // Only a quote that survives the check below counts as covering the years.
  const coversYears = (phrase: string) => yearsAsked(quoteFrom(jobDescription, phrase) ?? "") !== null;
  if (yearsLine && !items.some((item) => coversYears(item.phrase))) {
    items.unshift({ phrase: yearsLine, level: "missing", facts: [] });
  }

  // Keep real quotes only, and fold overlapping ones into the longer quote.
  let removed = 0;
  const quoted: Draft["requirements"] = [];
  for (const item of items) {
    const phrase = quoteFrom(jobDescription, item.phrase);
    if (phrase === null) {
      removed += 1;
      continue;
    }
    const twin = quoted.find((other) => covers(other.phrase, phrase) || covers(phrase, other.phrase));
    if (!twin) {
      quoted.push({ phrase, level: item.level, facts: [...item.facts] });
      continue;
    }
    if (phrase.length > twin.phrase.length) twin.phrase = phrase;
    if (rank[item.level] < rank[twin.level]) twin.level = item.level;
    twin.facts.push(...item.facts);
  }

  let lowered = 0;
  const requirements = quoted.slice(0, MAX_REQUIREMENTS).map((item): Requirement => {
    const { phrase } = item;
    const aboutStudies = yearsAsked(phrase) === 0 || degreeMatch(phrase) === "strong";
    const ids = aboutStudies ? ["degree"] : item.facts;
    const cited = [...new Set(ids)]
      .map((id) => factsById.get(id))
      .filter((fact): fact is Fact => fact !== undefined);
    const { level, note } = decide(phrase, item.level, cited);
    if (rank[level] < rank[item.level]) lowered += 1;

    // Lead with the fact that actually names what was asked for.
    const names = (fact: Fact) => namesAny(phrase, fact.terms);
    const evidence = cited
      .filter((fact) => !note || names(fact))
      .sort((a, b) => Number(names(b)) - Number(names(a)))
      .slice(0, note ? 1 : 2)
      .map(({ text, source }) => ({ text, source }));

    return { phrase, level, ...(note && { note }), evidence };
  });

  return { requirements, removed, lowered };
}
