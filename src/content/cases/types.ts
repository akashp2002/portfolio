// Case studies are data, so every page has the same shape and each claim sits next to its source file.

/** "ai" calls a language model. "model" is a small local model. "code" is ordinary code. */
export type NodeKind = "person" | "ai" | "model" | "code" | "data" | "outside";

/** [column, row], plus an optional column span. Both start at 1. */
export type Place = [number, number, number?];

export type DiagramNode = {
  id: string;
  label: string;
  /** The tool or model behind it. */
  tech?: string;
  kind: NodeKind;
  review?: boolean;
  wide: Place;
  small: Place;
  /** What it is responsible for. */
  role?: string;
  /** How it does that, one point each. */
  points?: string[];
  /** Path in the project's repository. */
  file?: string;
};

export type DiagramEdge = {
  from: string;
  to: string;
  /** Only for choices, such as "too few". */
  label?: string;
  dashed?: boolean;
  /** Routing rule shown beside the active workflow step. */
  condition?: string;
};

export type DiagramZone = { label: string; wide: [number, number, number, number]; small: [number, number, number, number] };

export type DiagramData = {
  /** Describes the whole diagram for people who can't see it. */
  summary: string;
  cols: { wide: number; small: number };
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  zones?: DiagramZone[];
};

export type Step = {
  node: string | string[];
  title: string;
  text: string;
  /** Fields this step writes to the shared state, or what it hands on. */
  writes?: string;
};

export type Scenario = { label: string; steps: Step[] };

export type Row = { label: string; value: number; text: string; tone?: "used" | "before" };

export type Result =
  | { kind: "bars"; title: string; note?: string; max: number; rows: Row[] }
  | { kind: "table"; title: string; note?: string; columns: string[]; rows: { cells: string[]; used?: boolean; tag?: string }[] }
  | { kind: "text"; title: string; text: string };

export type Decision = { question: string; answer: string; tradeoff?: string; file?: string };
export type Point = { title: string; text: string; file?: string };

export type CaseOverview = {
  slug: string;
  title: string;
  color: "coral" | "jade" | "gold";
  line: string;
  /** Short version for the homepage card. */
  card: { summary: string; technologies: string[]; figure: { value: string; label: string } };
  executive: {
    decision: string;
    results: [{ value: string; label: string }, { value: string; label: string }];
    context: string;
  };
  users: string;
  role: string;
  status: string;
  live: boolean;
  stack: string[];
  repo: string;
  links: { demo?: string; code: string; video?: string };
  demoNote?: string;
  image?: { src: string; alt: string; caption: string };
  problem: { text: string[]; before: string; challenges: Point[] };
};

export type CaseStudy = CaseOverview & {
  architecture: { intro: string; start: string; diagram: DiagramData };
  workflow: { intro: string; diagram: DiagramData; scenarios: Scenario[] };
  decisions: Decision[];
  results: { intro: string; items: Result[]; caveat?: string };
  evaluation: Point[];
  deployment: { intro: string; start: string; diagram: DiagramData; points: Point[] };
  lessons: { learned: Point[]; next: string[] };
};
