"use client";

import { useEffect, useRef } from "react";
import { mapPoints, type MapPoint } from "@/content/map";
import { prefersStill } from "@/lib/motion";

type Props = { chosen: MapPoint; onChoose: (point: MapPoint) => void; moving: boolean };
type Seen = { x: number; y: number; z: number; size: number };

const TILT = -0.22;
const turnTo = (point: MapPoint) => Math.atan2(point.at[0], -point.at[2]);

/** Draws the map. Everything it shows can also be reached with the search box beside it. */
export function MapCanvas({ chosen, onChoose, moving }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef(chosen);
  const choose = useRef(onChoose);
  const redraw = useRef<() => void>(() => {});
  const sway = useRef(moving);

  useEffect(() => {
    target.current = chosen;
    choose.current = onChoose;
    sway.current = moving;
    redraw.current();
  }, [chosen, onChoose, moving]);

  useEffect(() => {
    const element = canvas.current;
    const pen = element?.getContext("2d");
    if (!element || !pen) return;

    const still = prefersStill();
    let width = 0;
    let height = 0;
    let turn = turnTo(target.current) - (still ? 0 : 1.6);
    let drift = 0;
    let focus = target.current;
    let light = still ? 1 : 0;
    let visible = true;
    let frame = 0;
    let before = 0;
    let drag: { x: number; turn: number; moved: boolean } | null = null;
    let hover = -1;
    let seen: Seen[] = [];
    let colors: Record<string, string> = {};
    let font = "system-ui, sans-serif";

    function readTheme() {
      const style = getComputedStyle(element!);
      const names = ["ink", "paper", "muted", "coral", "jade", "gold", "rose"];
      colors = Object.fromEntries(names.map((name) => [name, style.getPropertyValue(`--${name}`).trim()]));
      font = style.fontFamily;
    }

    function resize() {
      const box = element!.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = box.width;
      height = box.height;
      element!.width = Math.round(width * ratio);
      element!.height = Math.round(height * ratio);
      pen!.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function place() {
      const middleX = width / 2;
      const middleY = height * 0.5;
      const scale = Math.min(width * 0.44, height * 0.46);
      const [sin, cos] = [Math.sin(turn + drift), Math.cos(turn + drift)];
      const [sinT, cosT] = [Math.sin(TILT), Math.cos(TILT)];
      seen = mapPoints.map(({ at }) => {
        const x = at[0] * cos + at[2] * sin;
        const deep = at[2] * cos - at[0] * sin;
        const y = at[1] * cosT - deep * sinT;
        const z = at[1] * sinT + deep * cosT;
        const size = 2.9 / (2.9 + z);
        return { x: middleX + x * scale * size, y: middleY + y * scale * size, z, size };
      });
    }

    function draw() {
      pen!.clearRect(0, 0, width, height);
      const current = target.current;
      const lit = (point: MapPoint) => point === current || point.fact.id === current.fact.id;
      const factSpot = new Map(mapPoints.flatMap((point, index) => (point.kind === "fact" ? [[point.fact.id, index]] : [])));

      // Threads from each skill to the fact that proves it.
      mapPoints.forEach((point, index) => {
        const end = factSpot.get(point.fact.id);
        if (point.kind === "fact" || end === undefined) return;
        const on = lit(point) && (point.kind !== "missing" || point === current);
        if (point.kind === "missing" && !on) return;
        const [a, b] = [seen[index], seen[end]];
        pen!.globalAlpha = on ? 0.35 + 0.55 * light : 0.13;
        pen!.strokeStyle = point.kind === "missing" ? colors.ink : colors[point.color];
        pen!.lineWidth = point === current ? 2 : 1;
        pen!.setLineDash(point.kind === "missing" ? [4, 5] : []);
        pen!.beginPath();
        pen!.moveTo(a.x, a.y);
        const reach = point === current ? light : 1;
        pen!.lineTo(a.x + (b.x - a.x) * reach, a.y + (b.y - a.y) * reach);
        pen!.stroke();
      });
      pen!.setLineDash([]);

      const order = mapPoints.map((_, index) => index).sort((a, b) => seen[b].z - seen[a].z);
      for (const index of order) {
        const point = mapPoints[index];
        const spot = seen[index];
        const on = lit(point) && (point.kind !== "missing" || point === current);
        const near = Math.min(1, Math.max(0, (1 - spot.z) / 2));
        const radius = (point.kind === "fact" ? 7 : 3.6) * spot.size * (on ? 1.35 : 1);
        pen!.globalAlpha = on ? 1 : 0.4 + 0.55 * near;

        if (point === current) {
          pen!.strokeStyle = colors.ink;
          pen!.lineWidth = 1.5;
          pen!.beginPath();
          pen!.arc(spot.x, spot.y, radius + 5, 0, Math.PI * 2);
          pen!.stroke();
        }
        pen!.beginPath();
        pen!.arc(spot.x, spot.y, radius, 0, Math.PI * 2);
        if (point.kind === "missing") {
          pen!.strokeStyle = point === current ? colors.ink : colors.muted;
          pen!.lineWidth = 1.5;
          pen!.stroke();
        } else {
          pen!.fillStyle = colors[point.color];
          pen!.fill();
        }
      }

      // Names, most important first, skipping any that would overlap.
      const taken: [number, number, number, number][] = [];
      const rank = (index: number) =>
        mapPoints[index] === target.current ? -9 : index === hover ? -8 : lit(mapPoints[index]) ? -5 + seen[index].z : seen[index].z;
      const named = order.filter((index) => mapPoints[index].kind !== "fact").sort((a, b) => rank(a) - rank(b));
      for (const index of named) {
        const point = mapPoints[index];
        const spot = seen[index];
        const main = point === current;
        const on = main || index === hover || (lit(point) && point.kind !== "missing");
        if (!on && spot.z > 0.1) continue;
        const px = main ? 22 : on ? 16 : 14;
        pen!.font = `${main ? 700 : 500} ${px}px ${font}`;
        const long = pen!.measureText(point.label).width;
        const away = main ? 18 : 10;
        const left = spot.x + away + long > width - 8 ? spot.x - away - long : spot.x + away;
        const box: [number, number, number, number] = [left - 4, spot.y - px * 0.8, left + long + 4, spot.y + px * 0.8];
        if (box[0] < 4 && !main) continue;
        if (taken.some((other) => box[0] < other[2] && box[2] > other[0] && box[1] < other[3] && box[3] > other[1])) continue;
        taken.push(box);
        pen!.globalAlpha = on ? 1 : 0.85;
        pen!.fillStyle = on ? colors.ink : colors.muted;
        pen!.textBaseline = "middle";
        // An edge in the page colour keeps names readable over dots and threads.
        pen!.strokeStyle = colors.paper;
        pen!.lineWidth = 5;
        pen!.lineJoin = "round";
        pen!.strokeText(point.label, left, spot.y);
        pen!.fillText(point.label, left, spot.y);
      }
      pen!.globalAlpha = 1;
    }

    function tick(now: number) {
      const passed = Math.min(50, now - (before || now));
      before = now;
      if (focus !== target.current) {
        focus = target.current;
        turn += drift;
        drift = 0;
        light = 0;
      }
      if (!drag) {
        const away = turnTo(focus) - turn;
        turn += Math.atan2(Math.sin(away), Math.cos(away)) * (1 - Math.exp(-passed / 420));
        if (sway.current) drift += (passed / 1000) * 0.045 * Math.cos(now / 3000);
      }
      light = Math.min(1, light + passed / 900);
      place();
      draw();
      frame = visible ? requestAnimationFrame(tick) : 0;
    }

    function drawStill() {
      if (!drag) turn = turnTo(target.current);
      drift = 0;
      light = 1;
      place();
      draw();
    }

    function find(event: PointerEvent) {
      const box = element!.getBoundingClientRect();
      const [x, y] = [event.clientX - box.left, event.clientY - box.top];
      let best = -1;
      let reach = event.pointerType === "touch" ? 30 : 20;
      seen.forEach((spot, index) => {
        if (mapPoints[index].kind === "fact") return;
        const away = Math.hypot(spot.x - x, spot.y - y) + (spot.z > 0.2 ? 6 : 0);
        if (away < reach) [best, reach] = [index, away];
      });
      return best;
    }

    const down = (event: PointerEvent) => {
      drag = { x: event.clientX, turn, moved: false };
    };
    const move = (event: PointerEvent) => {
      if (drag) {
        const way = event.clientX - drag.x;
        if (Math.abs(way) > 5) drag.moved = true;
        if (drag.moved) turn = drag.turn - way / 260;
      } else {
        hover = find(event);
        element.style.cursor = hover >= 0 ? "pointer" : "grab";
      }
      if (still) {
        place();
        draw();
      }
    };
    const up = (event: PointerEvent) => {
      const tapped = drag && !drag.moved;
      drag = null;
      const hit = tapped ? find(event) : -1;
      if (hit >= 0) choose.current(mapPoints[hit]);
    };
    const leave = () => {
      hover = -1;
      drag = null;
    };

    const sizes = new ResizeObserver(() => {
      resize();
      if (still) drawStill();
    });
    sizes.observe(element);
    readTheme();
    const theme = new MutationObserver(() => {
      readTheme();
      if (still) drawStill();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame && !still) {
        before = 0;
        frame = requestAnimationFrame(tick);
      }
    });
    watcher.observe(element);
    redraw.current = still ? drawStill : () => {};

    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", up);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("pointercancel", leave);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      theme.disconnect();
      watcher.disconnect();
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("pointercancel", leave);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden="true" className="size-full touch-pan-y" />;
}
