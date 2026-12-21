import { known, readyAnswers, stacks, type Known } from "../../content/answers.ts";
import { notShown, placesNotShown, toolsUsed } from "../../content/facts.ts";
import { mentions, yearsAsked } from "../fit/check.ts";
import { closestFacts } from "./search.ts";

/** What the model returns. Nothing in here is trusted until checkAnswer has looked at it. */
export type AnswerDraft = { can_answer: boolean; answer: string; facts: string[] };

export type Answer = {
  text: string;
  sources: Known["source"][];
  /** Shows the email button: the answer isn't here, or only part of it is. */
  email: boolean;
  /** "ready" is written by me, "ai" passed the checks, "facts" replaced an answer that didn't, "search" stood in when every AI was busy, "code" is a fixed reply. */
  by: "ready" | "ai" | "facts" | "search" | "code";
};

/** Skills a question may name that I have nothing to show for. Places are left out: "London?" is about moving. */
const gaps = notShown.filter((term) => !placesNotShown.includes(term));

const byId = new Map(known.map((fact) => [fact.id, fact]));

// A number can be present in the evidence and still describe the wrong metric.
// Keep measured results together with their original scope and qualifications.
const benchmarks = new Set(["search", "evaluation", "agent-evaluation", "ranking", "performance", "hardest-problem"]);

const plain = (text: string) => text.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();

function sourcesOf(facts: Known[], most = 3) {
  const seen = new Set<string>();
  return facts.map((fact) => fact.source).filter(({ href }) => !seen.has(href) && seen.add(href)).slice(0, most);
}

/** My own answer to a common question, if this is one. */
export function readyAnswer(question: string): Answer | null {
  const found = readyAnswers.find((item) => plain(item.question) === plain(question));
  if (!found) return null;
  const facts = found.facts.map((id) => byId.get(id)).filter((fact): fact is Known => fact !== undefined);
  return { text: found.text, sources: sourcesOf(facts), email: false, by: "ready" };
}

/** Things I'd rather discuss in person. Code spots these, so they never depend on the AI. */
const personal: { reply: string; words: RegExp }[] = [
  {
    reply: "I'd rather talk about pay directly.",
    words: /\b(?:salary|salaries|ctc|lpa|compensation|stipend|hourly rate|day rate|pay (?:range|expectation\w*)|expected pay|how much (?:do|does|would|will) \w+ (?:want|expect|charge|cost))\b/i,
  },
  {
    reply: "I don't share my phone number here.",
    words: /\b(?:(?:phone|mobile|contact|whatsapp|telephone) (?:number|no)\b|whatsapp|his number|your number|phone\?|call (?:him|her|them|you|akash)\b)/i,
  },
  { reply: "Visa and work permit details aren't listed here.", words: /\b(?:visa|work permit|work authori[sz]ation|sponsorship|citizen\w*|passport)\b/i },
  { reply: "References aren't listed here.", words: /\b(?:references|referees)\b/i },
  {
    reply: "I keep personal details off this site.",
    words: /\b(?:how old|(?:his|her|their|your|akash's) age|date of birth|birthday|married|marital|religio\w*|caste|gender|girlfriend|boyfriend|children|home address|aadhaar|politic\w*)\b/i,
  },
];

const personalReply = (question: string) => {
  const found = personal.find(({ words }) => words.test(question));
  return found ? `${found.reply} Send me an email and I'll answer myself.` : null;
};

const UNKNOWN = "That isn't in my resume or projects. If it's about me or my work, send me an email and I'll answer myself.";

/** Answers that need no AI: the common questions, and anything personal asked on its own. */
export function answerWithoutAi(question: string): Answer | null {
  const ready = readyAnswer(question);
  if (ready) return ready;
  const reply = personalReply(question);
  // "Your education and expected salary?" still deserves the first half of an answer.
  const asksMore = /\band\b|[,;&]|\?.*\w/i.test(question);
  return reply && !asksMore ? { text: reply, sources: [], email: true, by: "code" } : null;
}

const numberWords = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/** Every number in a text, as digits. "One" is left out, because it's usually just a word. */
function numbersIn(text: string) {
  const digits = text.replace(/(?<=\d),(?=\d{3})/g, "").match(/\d+(?:\.\d+)?/g) ?? [];
  const words = plain(text).split(" ").map((word) => numberWords.indexOf(word)).filter((value) => value > 1);
  return [...digits, ...words.map(String)];
}

const says = /\b(?:not|no|none|never|haven't|hasn't|don't|doesn't|isn't|aren't|yet)\b/i;

// Words the AI may use that make no claim about me.
const neutral = new Set(
  ("about also and another answer answers any are aren around back based because been before being best both build builds building built but can cannot come comes completed could current currently does doing don each email every example experience few finished first for from full further general goes has have haven help helps here highest how including into isn its just keep keeps kind know knowledge known like main mainly make makes many more most mostly much my need needs not now off one only other our out over own part project projects recent recently related resume right role roles same second see seen several shown shows since site skill skills some such system systems than that the their them then there these they thing things this those through too under until use used uses using very was way well were what when where which while who why will with within work worked working works would years yes yet you your provide provides create created develop developed design designed include includes hands practical strong specifically well alongside together plus time latest earlier later end different various degree holds hold earned havent hasnt dont doesnt isnt arent studied study learn learned available ability able allow allows ensure ensures handle handles support supports apply applied tool tools technology technologies application applications")
    .split(" "),
);
// Everyday short forms that name a field, not a claim.
const shortForms = new Set(["AI", "API", "APIs", "CI", "CD", "CI/CD", "LLM", "LLMs"]);
const stem = (word: string) => word.slice(0, 5);

/** Praise and seniority that no fact on this site backs up. */
const boasts = /\b(?:expert\w*|extensive\w*|senior|seasoned|proven|world-class|exceptional\w*|outstanding|guru|genius|perfect|years of|worst|terrible|lazy|stupid|fired)\b/i;

/**
 * True when a sentence gives a project a tool or number that belongs to another one. Each
 * fact can be right on its own and still be wrong when it's attached to the wrong project.
 */
function mixesProjects(answer: string, facts: Known[], question: string) {
  const namedIn = (text: string) => stacks.filter(({ name }) => name.test(text));
  const asked = namedIn(question);
  let about = asked.length === 1 ? asked : [];
  for (const part of answer.split(/(?<=[.!?])\s+|\n|;|,?\s+\b(?:while|whereas|but)\b/)) {
    const named = namedIn(part);
    // "The frontend is React" is still about the project in the sentence before it.
    if (named.length > 0) about = named;
    if (about.length === 0) continue;
    if ([...toolsUsed, "railway", "vercel"].some((tool) => mentions(part, tool) && !about.every(({ text }) => mentions(text, tool)))) return true;

    const others = stacks.filter((stack) => !about.includes(stack));
    const own = facts.filter(({ source }) => !others.some(({ page }) => source.href.startsWith(page)));
    const numbers = new Set(numbersIn(own.map((fact) => fact.text).join(" ")));
    if (numbersIn(part).some((value) => !numbers.has(value))) return true;
  }
  return false;
}

/** The reason an answer can't be shown, or null when the facts support it. */
export function problemWith(answer: string, facts: Known[], question: string): string | null {
  // A project named in the answer may always use its own stack. mixesProjects keeps the stacks apart.
  const named = stacks.filter(({ name }) => name.test(answer)).map(({ text }) => text);
  const proof = [...facts.map((fact) => `${fact.text} ${fact.source.label}`), ...named].join(" ");
  // A bare "Yes." proves nothing.
  if (answer.length < 15 || answer.length > 700) return "length";
  if (/https?:|www\.|<|\[|\*\*/i.test(answer)) return "link or markup";
  const allowed = new Set(numbersIn(proof));
  if (numbersIn(answer).some((value) => !allowed.has(value))) return "number";
  if (boasts.test(answer)) return "unsupported praise";

  for (const sentence of answer.split(/(?<=[.!?])\s+|\n/)) {
    const admits = says.test(sentence);
    const claimed = [...toolsUsed, ...notShown, ...placesNotShown].filter((term) => mentions(sentence, term) && !mentions(proof, term));
    // "I haven't used Kubernetes" may name Kubernetes, but only because the question did.
    if (claimed.some((term) => !(admits && mentions(question, term)))) return "tool";
    // Names such as companies and colleges. The first word of a sentence always has a capital.
    const names = sentence.match(/(?<=\S\s+["“(]?)[A-Z][\w+#.-]*[\w+#]|\b[A-Z]{2,}\b/g) ?? [];
    if (names.some((name) => !shortForms.has(name) && !plain(proof).includes(plain(name)) && !(admits && plain(question).includes(plain(name))))) return "name";
  }

  if (mixesProjects(answer, facts, question)) return "wrong project";

  // Most of the remaining words should come from the facts too.
  const backed = new Set(plain(proof).split(" ").map(stem));
  const asked = gaps.some((term) => mentions(question, term)) ? plain(question).split(" ") : [];
  const words = plain(answer).split(" ").filter((word) => word.length > 3 && !neutral.has(word) && !asked.includes(word));
  const fresh = words.filter((word) => !backed.has(stem(word)));
  if (fresh.length > 2 && fresh.length / words.length > 0.4) return "wording";

  const years = yearsAsked(question);
  if (years && /^\s*(?:yes|yeah|absolutely|i (?:do|have))\b/i.test(answer)) return "years";
  return null;
}

/** Turns the model's draft into an answer that only says what the facts support. */
export function checkAnswer(draft: AnswerDraft, question: string): Answer & { problem?: string } {
  const reply = personalReply(question);
  const facts = [...new Set(draft.facts)].map((id) => byId.get(id)).filter((fact): fact is Known => fact !== undefined).slice(0, 5);
  const gap = gaps.some((term) => mentions(question, term));

  if (!draft.can_answer || facts.length === 0) {
    if (reply) return { text: reply, sources: [], email: true, by: "code" };
    // An honest no is more useful than "I can't answer that".
    if (gap) {
      const closest = facts.length > 0 ? ` The closest I have is this: ${facts[0].text}` : "";
      return { text: `Not yet. That isn't in my resume or projects.${closest}`, sources: sourcesOf(facts, 1), email: true, by: "code" };
    }
    return { text: UNKNOWN, sources: [], email: true, by: "code" };
  }

  const text = draft.answer.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
  let problem = problemWith(text, facts, question);
  if (!problem && gap && !says.test(text) && !gaps.some((term) => mentions(question, term) && mentions(text, term))) problem = "missed gap";

  const values = new Set(numbersIn(text));
  const measurements = facts.filter((item) =>
    benchmarks.has(item.id) && numbersIn(item.text).some((value) => values.has(value)),
  );
  if (!gap && measurements.length && !measurements.some((item) => item.text === text)) {
    const cited = measurements.slice(0, 3);
    return {
      text: cited.map((item) => `${item.source.label} — ${item.text}`).join("\n") + (reply ? `\n${reply}` : ""),
      sources: sourcesOf(cited),
      email: reply !== null,
      by: "facts",
      ...(problem && { problem }),
    };
  }

  // When the AI's wording fails a check, my own words take its place.
  const shown = problem
    ? (gap ? "Not yet. That isn't in my resume or projects. The closest I have is this: " : "") + facts.slice(0, gap ? 1 : 2).map((fact) => fact.text).join("\n")
    : text;
  const more = reply ? `\n${reply}` : "";
  return {
    text: shown + more,
    sources: sourcesOf(facts),
    email: reply !== null || gap,
    by: problem ? "facts" : "ai",
    ...(problem && { problem }),
  };
}

/** The answer when no AI model is free: my own facts, found by plain word search. */
export function answerFromSearch(question: string): Answer {
  const reply = personalReply(question);
  if (reply) return { text: reply, sources: [], email: true, by: "code" };
  if (gaps.some((term) => mentions(question, term))) {
    return { text: "Not yet. That isn't in my resume or projects.", sources: [], email: true, by: "code" };
  }
  const facts = closestFacts(question);
  if (facts.length === 0) return { text: UNKNOWN, sources: [], email: true, by: "code" };
  return { text: facts.map((fact) => fact.text).join("\n"), sources: sourcesOf(facts), email: true, by: "search" };
}
