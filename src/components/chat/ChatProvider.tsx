"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { AskError, AskReply } from "@/app/api/ask/route";
import type { FitError, FitReport } from "@/app/api/fit/route";
import { QUESTION_MAX } from "@/lib/ask/limits";
import type { Requirement } from "@/lib/fit/check";
import { JOB_MAX, JOB_MIN } from "@/lib/fit/limits";

const askMessages: Record<AskError["error"], string> = {
  length: `Please keep the question under ${QUESTION_MAX} characters.`,
  busy: "That's a lot of questions in a minute. Please wait a moment, or email me.",
  blocked: "I couldn't take that question. Please reload the page, or email me.",
};

const jobMessages: Record<FitError["error"], string> = {
  length: `Please paste between ${JOB_MIN} and ${JOB_MAX.toLocaleString("en")} characters.`,
  busy: "That's a few checks in a row. Please try again in a minute.",
  daily: "That's all the job checks for today. Please email me the role, and I'll reply myself.",
  blocked: "I couldn't check that. Please reload the page and try again.",
  "not-a-job": "I couldn't find any requirements in that. Please paste the full job description.",
  unavailable: "The check isn't available right now. My resume and projects cover the same ground.",
};

export type Turn = { id: number; question: string; reply?: AskReply; error?: string };
export type Ready = { question: string; reply: AskReply };
export type Use = "ask" | "job";
export type JobView = "sample" | "write" | "own";
/** The box is on the homepage, and in the window that the bubble opens. */
export type Place = "page" | "window";

/** Both can be on one page, so the window's ids need their own names. */
export const idFor = (place: Place) => (name: string) => (place === "page" ? name : `chat-${name}`);

type Given = {
  email: string;
  /** My own answers to the most common questions. They show at once, with no AI. */
  ready: Ready[];
  /** The checked result for the sample job, shown before anyone pastes their own. */
  sample: Requirement[];
};

/** Everything both boxes share, so a conversation started in one carries on in the other. */
function useChatState({ email, ready, sample }: Given) {
  const [use, setUse] = useState<Use>("ask");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [view, setView] = useState<JobView>("sample");
  const [job, setJob] = useState("");
  const [checkedJob, setCheckedJob] = useState("");
  const [checking, setChecking] = useState(false);
  const [jobError, setJobError] = useState<string | null>(null);
  const [result, setResult] = useState<{ report: FitReport; from: Place } | null>(null);
  const [pageBoxSeen, setPageBoxSeen] = useState(false);

  const answering = turns.some((turn) => !turn.reply && !turn.error);

  async function ask(question: string) {
    const wanted = question.replace(/\s+/g, " ").trim();
    if (wanted.length < 2 || answering) return;
    const id = turns.length;
    const before = turns.at(-1)?.question;
    const finish = (end: Pick<Turn, "reply" | "error">) =>
      setTurns((all) => all.map((turn) => (turn.id === id ? { ...turn, ...end } : turn)));

    const known = ready.find((item) => item.question === wanted)?.reply;
    setTurns((all) => [...all, { id, question: wanted, ...(known && { reply: known }) }]);
    if (known) return;
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: wanted, before }),
        signal: AbortSignal.timeout(28_000),
      });
      const body = (await response.json()) as AskReply | AskError;
      finish("error" in body ? { error: askMessages[body.error] } : { reply: body });
    } catch {
      finish({ error: "I couldn't reach the AI just now. Please try again, or email me." });
    }
  }

  async function checkJob(from: Place) {
    const text = job.trim();
    if (checking) return;
    if (text.length < JOB_MIN || text.length > JOB_MAX) {
      setJobError(jobMessages.length);
      return;
    }
    setChecking(true);
    setJobError(null);
    setResult(null);
    try {
      const response = await fetch("/api/fit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription: text }),
        signal: AbortSignal.timeout(50_000),
      });
      const body = (await response.json()) as FitReport | FitError;
      if ("error" in body) setJobError(jobMessages[body.error] ?? jobMessages.unavailable);
      else {
        setCheckedJob(text);
        setResult({ report: body, from });
        setView("own");
      }
    } catch {
      setJobError(jobMessages.unavailable);
    } finally {
      setChecking(false);
    }
  }

  const showJob = useCallback((next: JobView) => {
    setJobError(null);
    setView(next);
  }, []);

  function clearJob() {
    if (checking) return;
    setJob("");
    setCheckedJob("");
    setResult(null);
    showJob("write");
  }

  /** Someone pasted a whole posting as a question. */
  const openJob = useCallback(
    (text: string) => {
      setJob(text);
      setUse("job");
      showJob("write");
    },
    [showJob],
  );

  return {
    email, ready, sample, use, setUse, turns, ask, answering,
    clearTurns: () => { if (!answering) setTurns([]); },
    view, showJob, job, setJob, openJob, clearJob,
    checkedJob, checkJob, checking, jobError, result, pageBoxSeen, setPageBoxSeen,
  };
}

const Chat = createContext<ReturnType<typeof useChatState> | null>(null);

export function ChatProvider({ children, email, ready, sample }: Given & { children: ReactNode }) {
  const given = useMemo(() => ({ email, ready, sample }), [email, ready, sample]);
  return <Chat value={useChatState(given)}>{children}</Chat>;
}

export function useChat() {
  const chat = useContext(Chat);
  if (!chat) throw new Error("useChat needs a ChatProvider above it");
  return chat;
}
