"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { sourceColors } from "@/content/colors";
import { mapSkills, type MapPoint } from "@/content/map";
import { linkTo } from "@/lib/links";
import { prefersStill } from "@/lib/motion";
import { MapCanvas } from "./MapCanvas";
import { bigHeading, page, textLink } from "./ui";

const examples = ["RAG", "Multi-agent systems", "LLM-as-judge", "Kubernetes", "AWS"];
const named = (label: string) => mapSkills.find((point) => point.label.toLowerCase() === label.trim().toLowerCase());
const legend: { name: string; color?: string }[] = [
  ...Object.entries(sourceColors).map(([name, color]) => ({ name, color })),
  { name: "Other work", color: "rose" },
  { name: "Not in my work yet" },
];
const EXAMPLE_MS = 4600;

/** A map of my skills, placed by meaning, with the proof for each one. */
export function SkillMap() {
  const [chosen, setChosen] = useState<MapPoint>(named(examples[0])!);
  const [text, setText] = useState("");
  const [unknown, setUnknown] = useState("");
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLElement>(null);

  // Shows a few examples the first time the map is on screen.
  useEffect(() => {
    if (!root.current || prefersStill()) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPlaying(true);
        watcher.disconnect();
      },
      { threshold: 0.4 },
    );
    watcher.observe(root.current);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      const next = examples[(examples.indexOf(chosen.label) + 1) % examples.length];
      setChosen(named(next)!);
    }, EXAMPLE_MS);
    return () => clearTimeout(timer);
  }, [playing, chosen]);

  function choose(point: MapPoint) {
    setPlaying(false);
    setUnknown("");
    setChosen(point);
  }

  function search(event: FormEvent) {
    event.preventDefault();
    const query = text.trim();
    if (!query) return;
    const found = named(query) ?? mapSkills.find((point) => point.label.toLowerCase().includes(query.toLowerCase()));
    if (found) {
      choose(found);
      setText("");
    } else {
      setPlaying(false);
      setUnknown(query);
    }
  }

  const missing = chosen.kind === "missing";

  return (
    <section id="skill-map" ref={root} aria-labelledby="map-title" className="scroll-mt-16 border-t border-line">
      <div className={`${page} grid gap-x-12 gap-y-6 py-16 sm:py-24 lg:grid-cols-[1fr_1.25fr] lg:items-center`}>
        <div className="min-w-0">
          <h2 id="map-title" className={bigHeading}>
            Looking for something specific?
          </h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">
            Type a skill to see the proof, or to see that I haven't used it yet. Similar skills sit near each other.
          </p>
          <form onSubmit={search} className="mt-6 flex gap-2">
            <label htmlFor="skill" className="sr-only">
              Find a skill
            </label>
            <input
              id="skill"
              list="skills-on-map"
              value={text}
              onChange={(event) => setText(event.target.value)}
              onFocus={() => setPlaying(false)}
              placeholder="Find a skill"
              autoComplete="off"
              className="min-h-12 w-full min-w-0 rounded-full border border-field bg-card px-5 placeholder:text-muted"
            />
            <datalist id="skills-on-map">
              {mapSkills.map((point) => (
                <option key={point.label} value={point.label} />
              ))}
            </datalist>
            <button
              type="submit"
              className="min-h-12 shrink-0 cursor-pointer rounded-full bg-ink px-6 font-semibold text-paper transition-opacity hover:opacity-85"
            >
              Find
            </button>
          </form>
          <div className="mt-2 flex flex-wrap items-center gap-1">
            {examples.map((label) => (
              <button
                key={label}
                type="button"
                aria-pressed={chosen.label === label}
                onClick={() => choose(named(label)!)}
                className={`min-h-11 cursor-pointer rounded-full px-3 transition-colors ${
                  chosen.label === label ? "bg-raised font-semibold text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPlaying(!playing)}
              className={`${textLink} min-h-11 cursor-pointer px-3 motion-reduce:hidden`}
            >
              {playing ? "Pause" : "Play"}
            </button>
          </div>

          <div data-found aria-live={playing ? "off" : "polite"} className="mt-5 min-h-44 border-t border-line pt-5">
            {unknown ? (
              <p className="text-lg leading-relaxed">
                “{unknown}” isn't on the map.{" "}
                <Link href="/#ask" className={textLink}>
                  Ask the AI
                </Link>{" "}
                instead.
              </p>
            ) : (
              <div key={chosen.label} className="step-in">
                <p className="font-display text-2xl font-bold tracking-tight">{chosen.label}</p>
                {missing && <p className="mt-1 text-muted">Not in my work yet. The closest thing I've done:</p>}
                <p className="mt-1.5 text-lg leading-relaxed text-pretty">
                  {chosen.fact.text}{" "}
                  <a {...linkTo(chosen.fact.source.href)} className={textLink}>
                    {chosen.fact.source.label}
                  </a>
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0">
          <div className="h-[23rem] sm:h-[32rem]">
            <MapCanvas chosen={chosen} onChoose={choose} moving={playing} />
          </div>
          <ul aria-label="What the dots mean" className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted lg:justify-center">
            {legend.map(({ name, color }) => (
              <li key={name} className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={`size-2.5 rounded-full ${color ? "" : "border-[1.5px] border-muted"}`}
                  style={{ background: color && `var(--${color})` }}
                />
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
