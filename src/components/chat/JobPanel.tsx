"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { sampleJob } from "@/content/sample-job";
import { JOB_MAX, JOB_MIN } from "@/lib/fit/limits";
import { MarkedJob } from "../MarkedJob";
import { idFor, useChat, type Place } from "./ChatProvider";

const solid =
  "min-h-12 cursor-pointer rounded-full bg-accent px-6 font-semibold text-on-accent transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70";
const quiet =
  "inline-flex min-h-12 cursor-pointer items-center px-2 underline decoration-line decoration-2 underline-offset-4 transition-colors hover:decoration-accent";

type Props = { place: Place; tour: boolean; setTour: (tour: boolean) => void };

/** A sample job, a place to paste one, and the marked-up result. */
export function JobPanel({ place, tour, setTour }: Props) {
  const { email, sample, view, showJob, job, setJob, clearJob, checkedJob, checkJob, checking, jobError, result } = useChat();
  const [replay, setReplay] = useState(0);
  const field = useRef<HTMLTextAreaElement>(null);
  const endTour = useCallback(() => setTour(false), [setTour]);
  const id = idFor(place);
  const fill = place === "window";

  useEffect(() => {
    if (view === "write" && !checking) field.current?.focus({ preventScroll: true });
  }, [view, checking]);

  const length = job.trim().length;
  const valid = length >= JOB_MIN && length <= JOB_MAX;
  if (view === "write") {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          checkJob(place);
        }}
        className={fill ? "flex min-h-0 flex-1 flex-col overflow-y-auto" : undefined}
      >
        <label htmlFor={id("job")} className="block px-5 pt-5 text-lg font-semibold tracking-tight sm:px-7 sm:pt-6">
          Paste your job description
        </label>
        <p id={id("job-help")} className="px-5 pt-1 text-muted sm:px-7">
          Include responsibilities and required skills. I’ll show the evidence behind each match.
        </p>
        <div
          className={`relative mx-5 mt-4 overflow-hidden rounded-lg border border-field sm:mx-7 ${fill ? "flex min-h-40 flex-1" : ""}`}
        >
          <textarea
            id={id("job")}
            ref={field}
            value={job}
            onChange={(event) => setJob(event.target.value)}
            readOnly={checking}
            placeholder="Paste the role and requirements here…"
            rows={7}
            aria-describedby={`${id("job-help")} ${id("job-note")}`}
            className="block w-full focus-visible:-outline-offset-4 resize-none bg-transparent p-4 leading-relaxed"
          />
          {checking && (
            <div
              aria-hidden="true"
              className="reading-band pointer-events-none absolute inset-x-0 top-0 h-14 bg-accent/20"
            />
          )}
        </div>
        <div className="mx-5 mt-2 flex flex-wrap items-center justify-between gap-x-3 text-sm sm:mx-7">
          <span className={length && !valid ? "font-medium text-accent" : "text-muted"}>
            {length > JOB_MAX ? `Remove ${length - JOB_MAX} characters` :
              length < JOB_MIN ? `Add ${JOB_MIN - length} characters to check` : `${length.toLocaleString("en")} / ${JOB_MAX.toLocaleString("en")} characters`}
          </span>
          <button type="button" className="min-h-11 cursor-pointer underline disabled:opacity-50" disabled={!job || checking}
            onClick={() => { clearJob(); field.current?.focus(); }}>Clear text</button>
        </div>
        {jobError && (
          <p role="alert" className="mx-5 mt-3 font-medium sm:mx-7">
            {jobError}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 pt-4 sm:px-7">
          <button type="submit" disabled={checking || !valid} className={`${solid} min-w-36`}>
            {checking ? "Checking…" : "Check the fit"}
          </button>
          <button type="button" disabled={checking} onClick={() => showJob("sample")} className={quiet}>
            View sample
          </button>
        </div>
        <p role="status" className="sr-only">
          {checking && "Reading the job description. This takes a few seconds."}
        </p>
        <p id={id("job-note")} className="px-5 pt-3 pb-5 text-sm text-muted sm:px-7 sm:pb-6">
          Submitting sends the description for analysis. Groq or Google Gemini may process it. Omit confidential details.
        </p>
      </form>
    );
  }

  const own = view === "own" && result !== null;
  const shown = own ? result.report.requirements : sample;
  const levels = [
    { level: "strong", label: "Strong", color: "text-[var(--jade)]" },
    { level: "partial", label: "Partial", color: "text-[var(--gold)]" },
    { level: "missing", label: "Not shown", color: "text-muted" },
  ];

  return (
    <div className={fill ? "flex min-h-0 flex-1 flex-col overflow-y-auto" : undefined}>
      <div className="shrink-0 border-b border-line px-5 py-4 sm:px-7">
        <h3 className="text-lg font-semibold tracking-tight">
          {own ? "Your job requirements" : "Sample AI engineer role"}
        </h3>
        <dl className="my-2 grid grid-cols-3 divide-x divide-line rounded-xl bg-panel py-2 text-center">
          {levels.map(({ level, label, color }) => (
            <div key={level} className="flex flex-col">
              <dt className="text-xs font-medium text-muted">{label}</dt>
              <dd className={`order-first font-display text-2xl font-bold ${color}`}>
                {shown.filter((item) => item.level === level).length}
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-sm text-muted">Select a marked phrase to see the evidence below.</p>
      </div>
      <MarkedJob
        key={own ? checkedJob : `sample-${replay}`}
        job={own ? checkedJob : sampleJob}
        requirements={shown}
        tour={!own && tour}
        onTourEnd={endTour}
        fill={fill}
      />
      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-5 py-3 sm:px-7">
        <button
          type="button"
          onClick={() => {
            setTour(false);
            showJob("write");
          }}
          className={solid}
        >
          {own ? "Check another job" : "Check your own job"}
        </button>
        {!own ? (
          <button
            type="button"
            onClick={() => {
              if (!tour) setReplay(replay + 1);
              setTour(!tour);
            }}
            className={`${quiet} motion-reduce:hidden`}
          >
            {tour ? "Pause" : "Play"}
          </button>
        ) : result.from === "window" ? (
          <a href={`mailto:${email}?subject=${encodeURIComponent("About a role for you")}`} className={quiet}>
            Email me
          </a>
        ) : (
          <a href="#fit-result" className={quiet}>
            See the full report
          </a>
        )}
      </div>
    </div>
  );
}
