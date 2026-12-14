import { otherColor, sourceColors } from "./colors";
import { facts, type Fact } from "./facts";
import data from "./map.json";

type Place = [number, number, number];
type Raw = { kind: string; at: number[]; id?: string; label?: string; fact?: string; near?: string[] };

export type MapPoint = {
  kind: "fact" | "skill" | "missing";
  label: string;
  at: Place;
  /** The name of a theme colour. */
  color: string;
  /** The fact that shows this skill, or the closest one by meaning when I don't have the skill. */
  fact: Fact;
};

const byId = new Map(facts.map((fact) => [fact.id, fact]));

/** Made by scripts/build-map.mjs, which places each skill by the meaning of its name. */
export const mapPoints: MapPoint[] = (data as Raw[]).map((raw) => {
  const fact = byId.get(raw.id ?? raw.fact ?? raw.near![0])!;
  return {
    kind: raw.kind as MapPoint["kind"],
    label: raw.label ?? fact.text,
    at: raw.at as Place,
    color: raw.kind === "missing" ? "muted" : (sourceColors[fact.source.label] ?? otherColor),
    fact,
  };
});

export const mapSkills = mapPoints.filter((point) => point.kind !== "fact");
