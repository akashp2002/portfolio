import { projects } from "./projects.ts";

/** The theme colour for each source of facts, matching the case studies. */
export const sourceColors: Record<string, string> = Object.fromEntries(
  Object.values(projects).map(({ title, color }) => [title, color]),
);
/** Anything from outside the three main projects. */
export const otherColor = "rose";
