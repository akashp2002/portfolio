import assert from "node:assert/strict";
import { test } from "node:test";
import { createLimit, fromThisSite, networkOf, readBody } from "../src/lib/ai/guard.ts";

const from = (ip: string, headers: Record<string, string> = {}) =>
  new Request("https://site.test/api/ask", { method: "POST", headers: { "x-forwarded-for": ip, ...headers } });

test("one visitor is stopped for the minute, and others aren't", async () => {
  const limit = createLimit("t1", { minute: 3, day: 100 });
  const results = [];
  for (let i = 0; i < 5; i++) results.push(await limit(from("1.1.1.1")));
  assert.deepEqual(results, ["ok", "ok", "ok", "minute", "minute"]);
  assert.equal(await limit(from("2.2.2.2")), "ok");
});

test("one visitor is stopped for the day, even when they go slowly", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.UTC(2026, 11, 15, 6) });
  const limit = createLimit("t2", { minute: 3, day: 5 });
  const results = [];
  for (let i = 0; i < 7; i++) {
    results.push(await limit(from("1.1.1.1")));
    t.mock.timers.tick(61_000);
  }
  assert.deepEqual(results, ["ok", "ok", "ok", "ok", "ok", "day", "day"]);
  t.mock.timers.tick(86_400_000);
  assert.equal(await limit(from("1.1.1.1")), "ok");
});

test("one IPv6 user can't switch addresses to get around it", () => {
  assert.equal(networkOf(from("2001:db8:1:2:aaaa::1")), networkOf(from("2001:0db8:0001:0002:bbbb:cccc:dddd:eeee")));
  assert.notEqual(networkOf(from("2001:db8:1:2::1")), networkOf(from("2001:db8:1:3::1")));
  assert.equal(networkOf(from("::ffff:1.2.3.4")), "1.2.3.4");
});

test("with a shared database, its total decides, and an outage falls back to the local one", async (t) => {
  process.env.KV_REST_API_URL = "https://redis.test";
  process.env.KV_REST_API_TOKEN = "token";
  t.after(() => {
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
  });
  const sent: string[] = [];
  t.mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
    sent.push(String(init.body));
    return Response.json([{ result: 99 }, { result: 1 }]);
  });
  const limit = createLimit("t3", { minute: 3, day: 5 });
  assert.equal(await limit(from("9.8.7.6")), "minute");
  assert.ok(!sent.join().includes("9.8.7.6"), "the address must never be sent");
  t.mock.method(globalThis, "fetch", async () => Promise.reject(new Error("down")));
  t.mock.method(console, "warn", () => {});
  assert.equal(await limit(from("9.8.7.5")), "ok");
});

test("only pages on this site may call the AI", () => {
  assert.ok(fromThisSite(from("1.1.1.1", { "sec-fetch-site": "same-origin" })));
  assert.ok(fromThisSite(from("1.1.1.1", { origin: "https://site.test", host: "site.test" })));
  assert.ok(!fromThisSite(from("1.1.1.1", { "sec-fetch-site": "cross-site" })));
  assert.ok(!fromThisSite(from("1.1.1.1", { origin: "https://evil.test", host: "site.test" })));
  assert.ok(!fromThisSite(from("1.1.1.1")));
});

test("a body that's too large or broken is refused", async () => {
  const send = (body: string) => new Request("https://site.test", { method: "POST", body });
  assert.deepEqual(await readBody(send('{"a":1}'), 100), { a: 1 });
  assert.equal(await readBody(send(JSON.stringify({ a: "x".repeat(200) })), 100), null);
  assert.equal(await readBody(send("{nope"), 100), null);
  assert.equal(await readBody(send("null"), 100), null);
});
