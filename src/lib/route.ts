// Draws diagram connections as right-angled lines that go around boxes instead of through them.
// It's a shortest-path search over a small lattice, where bends, crossings and shared lanes cost extra.

export type Box = { id: string; x: number; y: number; w: number; h: number };
export type Link = { from: string; to: string };
export type Point = [number, number];
type Options = { width: number; height: number; gapX: number; gapY: number };

const BEND = 46;
const CROSS = 34;
const SHARE = 900;
const OFF_CENTRE = 9;
const REUSED_PORT = 120;

// Up, right, down, left.
const STEPS: Point[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];

const unique = (values: number[], low: number, high: number) =>
  [...new Set(values.map((value) => Math.round(value)))].filter((value) => value >= low && value <= high).sort((a, b) => a - b);

/** A minimal priority queue. */
class Queue {
  private heap: [number, number][] = [];
  get size() {
    return this.heap.length;
  }
  push(cost: number, state: number) {
    const heap = this.heap;
    heap.push([cost, state]);
    for (let i = heap.length - 1; i > 0; ) {
      const up = (i - 1) >> 1;
      if (heap[up][0] <= heap[i][0]) break;
      [heap[up], heap[i]] = [heap[i], heap[up]];
      i = up;
    }
  }
  pop() {
    const heap = this.heap;
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      for (let i = 0; ; ) {
        const left = i * 2 + 1;
        if (left >= heap.length) break;
        const least = left + 1 < heap.length && heap[left + 1][0] < heap[left][0] ? left + 1 : left;
        if (heap[i][0] <= heap[least][0]) break;
        [heap[i], heap[least]] = [heap[least], heap[i]];
        i = least;
      }
    }
    return top;
  }
}

/** Returns the corner points of each connection, in the same order as the links. */
export function routeLinks(boxes: Box[], links: Link[], { width, height, gapX, gapY }: Options): Point[][] {
  const byId = new Map(boxes.map((box) => [box.id, box]));
  const offX = (box: Box) => Math.min(16, box.w / 5);
  const offY = (box: Box) => Math.min(12, box.h / 5);
  const midX = (box: Box) => Math.round(box.x + box.w / 2);
  const midY = (box: Box) => Math.round(box.y + box.h / 2);
  const lanes = [0.25, 0.5, 0.75];

  const xs = unique(
    boxes.flatMap((box) => [
      midX(box), midX(box) - offX(box), midX(box) + offX(box),
      ...lanes.flatMap((lane) => [box.x - gapX * lane, box.x + box.w + gapX * lane]),
    ]),
    1, width - 1,
  );
  const ys = unique(
    boxes.flatMap((box) => [
      midY(box), midY(box) - offY(box), midY(box) + offY(box),
      ...lanes.flatMap((lane) => [box.y - gapY * lane, box.y + box.h + gapY * lane]),
    ]),
    1, height - 1,
  );
  const [columns, rows] = [xs.length, ys.length];
  const at = (ix: number, iy: number) => iy * columns + ix;

  // Which box each lattice point sits inside, if any.
  const inside: (string | null)[] = [];
  for (const y of ys) {
    for (const x of xs) {
      inside.push(boxes.find((box) => x > box.x - 3 && x < box.x + box.w + 3 && y > box.y - 3 && y < box.y + box.h + 3)?.id ?? null);
    }
  }

  // Lines already drawn through each point, and along each step between points.
  const through = new Map<number, { link: number; flat: boolean; turn: boolean }[]>();
  const along = new Map<string, number[]>();
  const ports = new Map<string, number[]>();
  const stepKey = (a: number, b: number) => (a < b ? `${a}:${b}` : `${b}:${a}`);
  // Lines that share a start or an end may share a lane, like wires in one cable.
  const related = (a: number, b: number) => links[a].from === links[b].from || links[a].to === links[b].to;

  const result: Point[][] = links.map(() => []);
  const order = links
    .map((link, index) => {
      const [a, b] = [byId.get(link.from)!, byId.get(link.to)!];
      return { index, far: Math.abs(midX(a) - midX(b)) + Math.abs(midY(a) - midY(b)) };
    })
    .sort((a, b) => a.far - b.far);

  for (const { index } of order) {
    const link = links[index];
    const [start, end] = [byId.get(link.from)!, byId.get(link.to)!];
    const cost = new Map<number, number>();
    const from = new Map<number, number>();
    const queue = new Queue();
    const offer = (state: number, value: number, parent: number) => {
      if (value >= (cost.get(state) ?? Infinity)) return;
      cost.set(state, value);
      from.set(state, parent);
      queue.push(value, state);
    };
    const portCost = (box: Box, side: number, x: number, y: number) => {
      const offset = side % 2 === 0 ? x - midX(box) : y - midY(box);
      const used = ports.get(`${box.id}:${side}:${Math.round(offset)}`) ?? [];
      return (offset === 0 ? 0 : OFF_CENTRE) + (used.some((other) => !related(other, index)) ? REUSED_PORT : 0);
    };

    for (let side = 0; side < 4; side += 1) {
      const upright = side % 2 === 0;
      for (const offset of [0, -1, 1]) {
        const x = Math.round(midX(start) + (upright ? offset * offX(start) : 0));
        const y = Math.round(midY(start) + (upright ? 0 : offset * offY(start)));
        const [ix, iy] = [xs.indexOf(x), ys.indexOf(y)];
        if (ix >= 0 && iy >= 0) offer(at(ix, iy) * 4 + side, portCost(start, side, x, y), -1);
      }
    }

    let reached = -1;
    while (queue.size) {
      const [value, state] = queue.pop();
      if (value > cost.get(state)!) continue;
      const way = state % 4;
      const spot = (state - way) / 4;
      const [ix, iy] = [spot % columns, Math.floor(spot / columns)];
      const home = inside[spot];
      const centred = way % 2 === 0 ? ys[iy] === midY(end) : xs[ix] === midX(end);
      if (home === end.id && centred) {
        reached = state;
        break;
      }
      for (let turn = 0; turn < 4; turn += 1) {
        if ((turn + 2) % 4 === way) continue;
        // Lines leave and enter a box in a straight line.
        if (turn !== way && home !== null) continue;
        const [nx, ny] = [ix + STEPS[turn][0], iy + STEPS[turn][1]];
        if (nx < 0 || ny < 0 || nx >= columns || ny >= rows) continue;
        const next = at(nx, ny);
        const room = inside[next];
        if (room !== null && room !== end.id && !(room === start.id && home === start.id)) continue;
        const distance = Math.abs(xs[nx] - xs[ix]) + Math.abs(ys[ny] - ys[iy]);
        const sharing = along.get(stepKey(spot, next)) ?? [];
        const clash = sharing.some((other) => !related(other, index));
        let add = distance * (sharing.length && !clash ? 0.7 : 1) + (clash ? SHARE : 0) + (turn === way ? 0 : BEND);
        // Lines that meet in the middle of a box are hidden behind it, so only open space counts.
        for (const line of room === null ? (through.get(next) ?? []) : []) {
          if (!related(line.link, index) && (line.turn || line.flat !== (turn % 2 === 1))) add += CROSS;
        }
        if (room === end.id && home !== end.id) {
          const side = (turn + 2) % 4;
          const offset = side % 2 === 0 ? xs[nx] - midX(end) : ys[ny] - midY(end);
          const limit = side % 2 === 0 ? offX(end) : offY(end);
          if (Math.abs(offset) > limit + 1) continue;
          add += portCost(end, side, xs[nx], ys[ny]);
        }
        offer(next * 4 + turn, value + add, state);
      }
    }
    if (reached < 0) continue;

    const states: number[] = [];
    for (let state = reached; state >= 0; state = from.get(state)!) states.unshift(state);
    const spots = states.map((state) => Math.floor(state / 4));
    states.forEach((state, step) => {
      const flat = (state % 4) % 2 === 1;
      const turn = step > 0 && states[step - 1] % 4 !== state % 4;
      const seen = through.get(spots[step]) ?? [];
      seen.push({ link: index, flat, turn });
      through.set(spots[step], seen);
      if (step === 0) return;
      if (turn) (through.get(spots[step - 1]) ?? []).push({ link: index, flat, turn: true });
      const key = stepKey(spots[step - 1], spots[step]);
      along.set(key, [...(along.get(key) ?? []), index]);
    });

    // Keep only the corners, and stop at the edge of each box.
    const path: Point[] = spots.map((spot) => [xs[spot % columns], ys[Math.floor(spot / columns)]]);
    const corners = path.filter((point, step) => {
      if (step === 0 || step === path.length - 1) return true;
      const [before, after] = [path[step - 1], path[step + 1]];
      return !((before[0] === point[0] && point[0] === after[0]) || (before[1] === point[1] && point[1] === after[1]));
    });
    const trim = (point: Point, toward: Point, box: Box): Point =>
      point[0] === toward[0]
        ? [point[0], toward[1] < point[1] ? box.y : box.y + box.h]
        : [toward[0] < point[0] ? box.x : box.x + box.w, point[1]];
    const last = corners.length - 1;
    const first = trim(corners[0], corners[1], start);
    const final = trim(corners[last], corners[last - 1], end);
    const note = (box: Box, point: Point, toward: Point) => {
      const upright = point[0] === toward[0];
      const side = upright ? (toward[1] < point[1] ? 0 : 2) : toward[0] > point[0] ? 1 : 3;
      const offset = Math.round(upright ? point[0] - midX(box) : point[1] - midY(box));
      const key = `${box.id}:${side}:${offset}`;
      ports.set(key, [...(ports.get(key) ?? []), index]);
    };
    note(start, corners[0], corners[1]);
    note(end, corners[last], corners[last - 1]);
    corners[0] = first;
    corners[last] = final;
    result[index] = corners;
  }
  return result;
}

/** Turns corner points into an SVG path with rounded corners. */
export function toPath(points: Point[], radius = 9): string {
  if (points.length < 2) return "";
  let path = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const [before, corner, after] = [points[i - 1], points[i], points[i + 1]];
    const reach = (point: Point) => Math.abs(point[0] - corner[0]) + Math.abs(point[1] - corner[1]);
    const bend = Math.min(radius, reach(before) / 2, reach(after) / 2);
    const towards = (point: Point): Point => {
      const far = reach(point) || 1;
      return [corner[0] + ((point[0] - corner[0]) / far) * bend, corner[1] + ((point[1] - corner[1]) / far) * bend];
    };
    const [a, b] = [towards(before), towards(after)];
    path += `L${a[0]} ${a[1]}Q${corner[0]} ${corner[1]} ${b[0]} ${b[1]}`;
  }
  const end = points[points.length - 1];
  return `${path}L${end[0]} ${end[1]}`;
}

/** The middle of the longest straight part, where a label has the most room. */
export function labelSpot(points: Point[]): Point {
  let best: Point = points[0] ?? [0, 0];
  let longest = -1;
  for (let i = 1; i < points.length; i += 1) {
    const [a, b] = [points[i - 1], points[i]];
    const length = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
    if (length > longest) [longest, best] = [length, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]];
  }
  return best;
}
