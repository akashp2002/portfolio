import { known, type Known } from "../../content/answers.ts";
import { facts } from "../../content/facts.ts";

// Used only when every AI model is busy: finds the facts that share the most telling words with a question.

/** Words people use for facts that don't contain them. */
const alsoAsked: Record<string, string> = {
  who: "introduce yourself about summary profile akash",
  "key-skills": "skill skills tech stack technologies strengths good",
  languages: "programming coding language languages",
  "all-projects": "project projects built portfolio live demo many",
  masters: "education degree qualification study studied college university cgpa gpa marks graduate highest",
  bachelors: "education degree college bca undergraduate percentage",
  certificates: "certification certifications certified course courses",
  experience: "experience experienced work worked job company internship fresher intern employment",
  "looking-for": "location located live based relocate relocation remote onsite hybrid available availability join joining start immediately notice period soon date role open city",
  contact: "contact email reach github linkedin hire",
  "how-i-work": "approach why strength different philosophy",
  "hardest-problem": "hardest challenge challenging difficult problem proud",
  "machine-learning": "ml machine learning model models",
  "this-site": "website site chatbot box portfolio made",
};

const ignored = new Set(
  "a about an and any are as at be can could did do does for from get give has have he her hers him his how i in is it its know me my of on or she should tell than that the their them they this to us use used was we were what when where which who will with would you your yours".split(" "),
);
const stem = (word: string) => word.slice(0, 6);
const wordsIn = (text: string) =>
  (text.toLowerCase().match(/[a-z0-9+#]+/g) ?? []).filter((word) => word.length > 1 && !ignored.has(word)).map(stem);

const terms = new Map(facts.map((fact) => [fact.id, fact.terms.join(" ").replaceAll("*", "")]));
const index = known.map((fact) => ({
  fact,
  words: new Set(wordsIn(`${fact.text} ${fact.source.label} ${terms.get(fact.id) ?? ""}`)),
  asked: new Set(wordsIn(alsoAsked[fact.id] ?? "")),
}));

/** Up to two facts, best first. Empty when nothing is close. */
export function closestFacts(question: string): Known[] {
  const words = [...new Set(wordsIn(question))];
  // A word found in few facts says more than one found in many.
  const weight = (word: string) => Math.log(1 + index.length / (1 + index.filter(({ words: all }) => all.has(word)).length));
  const scored = index
    .map(({ fact, words: all, asked }) => ({
      fact,
      score: words.reduce((sum, word) => sum + (asked.has(word) ? 4 : all.has(word) ? weight(word) : 0), 0),
    }))
    .sort((a, b) => b.score - a.score);
  const best = scored[0].score;
  return best < 1.5 ? [] : scored.slice(0, 2).filter(({ score }) => score > best * 0.75).map(({ fact }) => fact);
}
