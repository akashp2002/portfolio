import { createHash, createHmac } from "node:crypto";

// Keeps one visitor from using up the free AI limits that everyone shares.

/** Reads a JSON body, but gives up as soon as it's larger than it should be. Null when it can't be used. */
export async function readBody(request: Request, mostBytes: number): Promise<Record<string, unknown> | null> {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const parts: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > mostBytes) {
        await reader.cancel();
        return null;
      }
      parts.push(value);
    }
    const body: unknown = JSON.parse(Buffer.concat(parts).toString("utf8"));
    return body !== null && typeof body === "object" ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** True when the request comes from a page on this site. Browsers set these headers, and pages can't change them. */
export function fromThisSite(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === (request.headers.get("x-forwarded-host") ?? request.headers.get("host"));
  } catch {
    return false;
  }
}

/**
 * The visitor's network. Vercel sets this header itself, so it can't be faked there. One IPv6
 * user holds billions of addresses that share the first half, so only that half counts.
 */
export function networkOf(request: Request) {
  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim().toLowerCase() || "unknown";
  if (!address.includes(":")) return address;
  if (address.startsWith("::ffff:") && address.includes(".")) return address.slice(7);
  const [start, end] = address.split("::");
  const first = start ? start.split(":") : [];
  const last = end ? end.split(":") : [];
  const full = end === undefined ? first : [...first, ...Array(Math.max(0, 8 - first.length - last.length)).fill("0"), ...last];
  return full.slice(0, 4).map((part) => part.replace(/^0+(?=.)/, "")).join(":");
}

type Count = { value: number; until: number };
const counts = new Map<string, Count>();
const MOST_COUNTS = 5000;

function countHere(key: string, seconds: number) {
  const now = Date.now();
  if (counts.size >= MOST_COUNTS) {
    for (const [old, { until }] of counts) if (until <= now) counts.delete(old);
    if (counts.size >= MOST_COUNTS) counts.delete(counts.keys().next().value!);
  }
  const known = counts.get(key);
  const next = known && known.until > now ? { ...known, value: known.value + 1 } : { value: 1, until: now + seconds * 1000 };
  counts.set(key, next);
  return next.value;
}

/**
 * Adds one and returns the new total. With a free Upstash Redis database the total is shared
 * by every server. Without one, each server keeps its own, which starts again when it restarts.
 */
async function count(key: string, seconds: number) {
  const here = countHere(key, seconds);
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return here;
  try {
    const response = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify([["INCR", key], ["EXPIRE", key, String(seconds), "NX"]]),
      signal: AbortSignal.timeout(1500),
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`status ${response.status}`);
    const total = Number((await response.json())?.[0]?.result);
    return Number.isFinite(total) ? Math.max(total, here) : here;
  } catch (error) {
    console.warn(`limits: shared count failed (${error instanceof Error ? error.message : "unknown error"})`);
    return here;
  }
}

const DAY = 86_400;

/** Counts one AI call, and says whether this visitor has had enough for the minute or the day. */
export function createLimit(name: string, most: { minute: number; day: number }) {
  return async (request: Request): Promise<"ok" | "minute" | "day"> => {
    // The address itself is never stored, only a keyed hash that can't be turned back.
    const secret = process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY || "local";
    const visitor = createHmac("sha256", secret).update(networkOf(request)).digest("hex").slice(0, 24);
    const now = Math.floor(Date.now() / 1000);
    if ((await count(`${name}:m:${Math.floor(now / 60)}:${visitor}`, 60)) > most.minute) return "minute";
    if ((await count(`${name}:d:${Math.floor(now / DAY)}:${visitor}`, DAY)) > most.day) return "day";
    return "ok";
  };
}

/** The same text gets the same answer, and doesn't use the free limits twice. Only a hash is kept as the key. */
export function createMemory<T>(most: number) {
  const saved = new Map<string, T>();
  const keyOf = (text: string) => createHash("sha256").update(text.replace(/\s+/g, " ")).digest("hex");
  return {
    get: (text: string) => saved.get(keyOf(text)),
    set(text: string, value: T) {
      if (saved.size >= most) saved.delete(saved.keys().next().value!);
      saved.set(keyOf(text), value);
    },
  };
}
