"use client";

import { MetricHelp } from "./MetricHelp";
import { useState } from "react";
import { cpuTrials, ranking, reranking, retrieval } from "@/content/metrics";
import { sourceUrl } from "@/content/evidence";
import { projects } from "@/content/projects";
import { textLink } from "./ui";

const trials = [
  { label: "Fitted weights", tag: "Baseline", score: ranking.fitted, reason: "I used BGE embeddings and learned weights as the starting point for two experiments." },
  { label: "Cross-encoder", tag: "Rejected", score: ranking.crossEncoder, reason: "Rescoring the top 20 jobs with a cross-encoder lowered ranking quality. I left it switched off." },
  { label: "Language rule", tag: "Used", score: ranking.final, reason: "I kept the fitted weights and penalized mismatches between the job’s main language and the candidate’s stack." },
];

const row = "grid min-h-14 w-full cursor-pointer items-center gap-2 rounded-lg border border-transparent px-2 py-2 text-left text-sm hover:bg-panel aria-pressed:border-accent aria-pressed:bg-tint sm:gap-4 sm:px-3";
const card = "flex min-w-0 flex-col rounded-3xl border border-line bg-card p-4 sm:p-6 xl:p-8";
const heading = "mt-3 font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl";

function Outcome({ before, after, children }: { before: string; after: string; children: React.ReactNode }) {
  return (
    <div className="mt-4 lg:min-h-[8rem] rounded-2xl bg-tint p-4 sm:p-5">
      <p className="flex flex-wrap items-center gap-2 font-display text-[clamp(1.5rem,8vw,1.875rem)] font-bold tracking-tight tabular-nums xl:text-4xl">
        <span>{before}</span>
        <span aria-hidden="true" className="text-xl">→</span>
        <span className="sr-only">to</span>
        <span className="text-accent">{after}</span>
      </p>
      <p className="mt-1 text-sm leading-relaxed">{children}</p>
    </div>
  );
}

function Method({ name, tag }: { name: string; tag: string }) {
  return (
    <span className="flex flex-col items-start">
      <span className="font-medium">{name}</span>
      <span className={tag === "Used" ? "text-xs font-semibold text-accent" : "text-xs text-muted"}>{tag}</span>
    </span>
  );
}

function Bar({ value }: { value: number }) {
  return (
    <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-field/25">
      <span className="block h-full rounded-full bg-accent" style={{ width: value + "%" }} />
    </span>
  );
}

function Ranking() {
  const [selected, select] = useState(0);
  const trial = trials[selected];
  const difference = trial.score - ranking.fitted;
  const fixed = selected === 2;
  return (
    <article data-color="coral" className={card}>
      <p className="text-sm font-semibold text-accent">{projects.careerpilot.title}</p>
      <h3 className={heading}>A language rule improved job ranking</h3>
      <Outcome before={ranking.fitted.toFixed(3)} after={ranking.final.toFixed(3)}>
        {ranking.metric} across {ranking.matches} graded matches. I compared the fitted weights with two alternatives. Only the programming-language rule improved the score.
      </Outcome>
      <MetricHelp slug={projects.careerpilot.slug} />
      <div className="mt-5 flex justify-between px-2 text-xs text-muted sm:px-3">
        <span>Ranking method</span><span>{ranking.metric} · 1 is best</span>
      </div>
      <div role="group" aria-label="Compare ranking methods" className="mb-5 mt-1 space-y-1">
        {trials.map(({ label, score, tag }, index) => (
          <button key={label} type="button" aria-pressed={index === selected} onClick={() => select(index)}
            className={`${row} grid-cols-[8rem_minmax(0,1fr)_auto]`}>
            <Method name={label} tag={tag} />
            <Bar value={score * 100} />
            <strong className="tabular-nums">{score.toFixed(3)}</strong>
          </button>
        ))}
      </div>
      <div aria-live="polite" className="border-t border-line pt-5">
        <p className="font-semibold">{difference === 0 ? "Baseline for this comparison" :
          `${difference > 0 ? "+" : "−"}${Math.abs(difference).toFixed(3)} vs. fitted weights`}</p>
        <p className="mt-2 leading-relaxed">{trial.reason}</p>
      </div>
      <div className="my-6 rounded-xl bg-panel p-4 sm:p-5">
        <h4 className="font-semibold">Why did a Rails job match a Python developer?</h4>
        <p className="mt-2 leading-relaxed text-muted" aria-live="polite">
          {fixed
            ? "The new rule groups frameworks by language. When a candidate lacks the main language, the job loses points and cannot receive a Good or Strong rating."
            : "The title, city and REST API skills matched. Those signals gave a Ruby on Rails job a Strong rating even though the developer worked in Python."}
        </p>
        <button type="button" className={`${textLink} mt-2 min-h-11 cursor-pointer text-sm`}
          onClick={() => select(fixed ? 0 : 2)}>{fixed ? "Show the original failure" : "Show the fix and evaluation"}</button>
      </div>
      <p className="mt-auto text-sm leading-relaxed text-muted">
        I held out one of {ranking.candidates} synthetic profiles at a time when fitting weights against {ranking.postings} postings. {ranking.limitation}
      </p>
      <a className={`${textLink} mt-3 self-start py-2`} target="_blank" rel="noopener"
        href={sourceUrl(projects.careerpilot.repo, ranking.source + "#L148-L159")}>View ranking evidence on GitHub</a>
    </article>
  );
}

function Retrieval() {
  const [selected, select] = useState(0);
  const trial = cpuTrials[selected];
  const full = cpuTrials[0];
  const lost = parseFloat(full.precision) - parseFloat(trial.precision);
  return (
    <article data-color="jade" className={card}>
      <p className="text-sm font-semibold text-accent">{projects.cloudflare.title}</p>
      <h3 className={heading}>Reranking improved passage retrieval</h3>
      <Outcome before={reranking.passageBefore} after={reranking.passageAfter}>
        Right passage first across {retrieval.questions} questions. The full reranker added {reranking.finalSeconds} seconds on average for {reranking.timedQuestions} questions on {reranking.cpuThreads} CPU threads.
      </Outcome>
      <MetricHelp slug={projects.cloudflare.slug} />
      <div className="mt-5 grid grid-cols-[1fr_2.5rem_3rem] items-end gap-2 px-2 text-right text-xs text-muted sm:gap-4 sm:px-3">
        <span className="text-left">Configuration</span><span>Time</span><span>Top 1</span>
      </div>
      <div role="group" aria-label="Compare reranking settings" className="mb-5 mt-1 space-y-1">
        {cpuTrials.map(({ name, seconds, precision, tag }, index) => (
          <button key={name} type="button" aria-pressed={index === selected} onClick={() => select(index)}
            className={`${row} grid-cols-[5.5rem_minmax(0,1fr)_2.5rem_3rem] max-[375px]:gap-1 max-[375px]:px-1 tabular-nums`}>
            <Method name={name} tag={tag === "Live demo" ? "No reranker" : tag} />
            <Bar value={parseFloat(precision)} />
            <span className="text-right">{seconds} s</span>
            <strong className="text-right">{precision}</strong>
          </button>
        ))}
      </div>
      <div aria-live="polite" className="border-t border-line pt-5">
        <p className="font-semibold">{trial.setup}</p>
        <p className="mt-2 leading-relaxed">
          {selected === 0
            ? "I kept the direct scorer for the full pipeline. It put the right passage first more often than any of the faster settings."
            : `This saved ${(full.seconds - trial.seconds).toFixed(1)} seconds of reranking per question and cost ${lost.toFixed(1)} percentage points of passage precision compared with the full model.`}
        </p>
      </div>
      <p className="my-6 rounded-xl bg-panel p-4 leading-relaxed sm:p-5">
        {retrieval.limitation} The server has limited memory. Times cover reranking only. Search and answer generation still take time.
      </p>
      <p className="mt-auto text-sm leading-relaxed text-muted">
        The settings were tuned on these questions. The {retrieval.final} figure on the project card measures finding the right report, which can contain many passages.
      </p>
      <a className={`${textLink} mt-3 self-start py-2`} target="_blank" rel="noopener"
        href={sourceUrl(projects.cloudflare.repo, retrieval.source + "#reranker-latency-on-cpu")}>View CPU benchmarks on GitHub</a>
    </article>
  );
}

export function Experiments() {
  return <div className="mt-8 grid gap-6 lg:grid-cols-2"><Ranking /><Retrieval /></div>;
}
