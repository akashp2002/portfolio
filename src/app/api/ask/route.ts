import { createLimit, createMemory, fromThisSite, readBody } from "@/lib/ai/guard";
import { answerFromSearch, answerWithoutAi, checkAnswer, type Answer } from "@/lib/ask/check";
import { QUESTION_MAX, QUESTION_MIN } from "@/lib/ask/limits";
import { draftAnswer } from "@/lib/ask/model";

export const maxDuration = 30;

export type AskReply = Answer & { model?: string; ms?: number };
export type AskError = { error: "length" | "busy" | "blocked" };

const fail = (error: AskError["error"], status: number) =>
  Response.json({ error } satisfies AskError, { status });

// One visitor can use at most about a third of the main model's free daily limit.
const limit = createLimit("ask", { minute: 8, day: 20 });
const memory = createMemory<AskReply>(300);

const asText = (value: unknown) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "");

export async function POST(request: Request) {
  if (!fromThisSite(request)) return fail("blocked", 403);
  const body = await readBody(request, 5_000);
  const question = asText(body?.question);
  const before = asText(body?.before).slice(0, QUESTION_MAX);
  if (question.length < QUESTION_MIN || question.length > QUESTION_MAX) return fail("length", 400);

  const simple = answerWithoutAi(question);
  if (simple) return Response.json(simple satisfies AskReply);

  const key = `${before}\n${question}`.toLowerCase();
  const saved = memory.get(key);
  if (saved) return Response.json(saved);
  const allowed = await limit(request);
  if (allowed === "minute") return fail("busy", 429);
  // Past the daily limit, questions still get an answer, just without the AI.
  if (allowed === "day") return Response.json(answerFromSearch(question) satisfies AskReply);

  const started = Date.now();
  const drafted = await draftAnswer(question, before || undefined);
  // Not remembered, so the AI gets another chance next time.
  if (!drafted) return Response.json(answerFromSearch(question) satisfies AskReply);

  const { problem, ...answer } = checkAnswer(drafted.draft, question);
  // Says which check failed, never what was asked.
  if (problem) console.info(`answer: replaced (${problem})`);
  const reply: AskReply = { ...answer, model: drafted.model, ms: Date.now() - started };
  memory.set(key, reply);
  return Response.json(reply);
}
