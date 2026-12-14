import { createLimit, createMemory, fromThisSite, readBody } from "@/lib/ai/guard";
import { checkDraft, type Checked } from "@/lib/fit/check";
import { draftFit } from "@/lib/fit/model";
import { JOB_MAX, JOB_MIN } from "@/lib/fit/limits";

export const maxDuration = 60;

export type FitReport = Checked & { model: string; ms: number };
export type FitError = { error: "length" | "busy" | "daily" | "blocked" | "not-a-job" | "unavailable" };

const fail = (error: FitError["error"], status: number) =>
  Response.json({ error } satisfies FitError, { status });

// A job description costs far more of the free limit than a question does.
const limit = createLimit("fit", { minute: 3, day: 6 });
const memory = createMemory<FitReport>(60);

export async function POST(request: Request) {
  if (!fromThisSite(request)) return fail("blocked", 403);
  const body = await readBody(request, 60_000);
  const jobDescription =
    typeof body?.jobDescription === "string" ? body.jobDescription.trim() : "";
  if (jobDescription.length < JOB_MIN || jobDescription.length > JOB_MAX) return fail("length", 400);

  const saved = memory.get(jobDescription);
  if (saved) return Response.json(saved);
  const allowed = await limit(request);
  if (allowed !== "ok") return fail(allowed === "day" ? "daily" : "busy", 429);

  const started = Date.now();
  const answer = await draftFit(jobDescription);
  if (!answer) return fail("unavailable", 503);

  const checked = checkDraft(answer.draft, jobDescription);
  if (!answer.draft.is_job_description || checked.requirements.length === 0) {
    return fail("not-a-job", 422);
  }

  const report: FitReport = { ...checked, model: answer.model, ms: Date.now() - started };
  memory.set(jobDescription, report);
  return Response.json(report);
}
