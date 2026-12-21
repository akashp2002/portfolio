// Run against a local Next dev or production server, without calling either AI endpoint.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { cases } from "../src/content/cases/index.ts";
import { contributions } from "../src/content/contributions.ts";
import { profile } from "../src/content/profile.ts";
import { known } from "../src/content/answers.ts";
import { sampleDraft, sampleJob } from "../src/content/sample-job.ts";
import { checkDraft } from "../src/lib/fit/check.ts";
import { JOB_MAX } from "../src/lib/fit/limits.ts";
import { performance } from "node:perf_hooks";

const base = new URL(process.env.PORTFOLIO_URL ?? "http://127.0.0.1:3000");
const paths = ["/", "/about", ...cases.map(({ slug }) => `/work/${slug}`)];
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || (process.platform === "win32" ? "msedge" : undefined),
});
const failures = new Set();
const links = new Set(known.map(({ source }) => new URL(source.href, base).href));
const anchors = new Map();

try {
  const context = await browser.newContext({ baseURL: base.href, reducedMotion: "reduce" });
  const page = await context.newPage();
  // Replay the checked sample locally. A suggested question should never call a provider.
  await page.route("**/api/ask", (route) => {
    failures.add("Unexpected AI call for an instant answer");
    return route.abort();
  });
  await page.route("**/api/fit", (route) => {
    assert.equal(route.request().postDataJSON().jobDescription, sampleJob);
    return route.fulfill({ json: { ...checkDraft(sampleDraft, sampleJob), model: "fixture", ms: 0 } });
  });
  page.on("pageerror", (error) => failures.add(error.message));
  const pdf = await context.request.get(profile.resumePath);
  assert.ok(pdf.ok() && (await pdf.body()).subarray(0, 5).toString() === "%PDF-", "Resume unavailable");
  for (const path of paths) {
    await page.setViewportSize({ width: 1366, height: 900 });
    const start = performance.now();
    const response = await page.goto(path);
    assert.equal(response?.status(), 200, path);
    if (path !== "/about") await page.locator(".diagram-grid > svg").first().waitFor();
    if (path === "/") {
      const work = page.locator(".hero + #work");
      assert.equal(await page.locator('.hero a[href="/#open-source"]').count(), 1);
      for (const { source, status } of contributions) {
        const row = work.locator("#open-source li").filter({ has: page.locator(`a[href="${source.href}"]`) });
        assert.ok((await row.innerText()).includes(status), source.label);
      }
      assert.equal(await work.locator("article").count(), cases.length);
      for (const { slug, links } of cases) {
        const card = work.locator(`article[aria-labelledby="${slug}"]`);
        const video = card.getByRole("link", { name: /Watch video/ });
        assert.equal(await video.count(), links.video ? 1 : 0, slug);
        if (links.video) assert.equal(await video.getAttribute("href"), links.video);
        assert.equal(await card.getByRole("link", { name: /Live demo/ }).count(), links.demo ? 1 : 0, slug);
      }
    }
    await page.evaluate(() => document.fonts.ready);
    console.log(path, Math.round(performance.now() - start), "ms to load with fonts (local)");
    anchors.set(path, new Set(await page.locator("[id]").evaluateAll((els) => els.map((el) => el.id))));
    for (const url of await page.locator("a[href]").evaluateAll((els) => els.map((el) => el.href))) links.add(url);
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute("href")), "#main", path);
    await page.keyboard.press("Enter");
    for (const [width, height] of [[2560, 1440], [2045, 972], [1920, 1080], [1917, 911], [1536, 864], [1366, 768], [1024, 768], [768, 1024], [390, 844], [375, 812], [320, 720]]) {
      await page.setViewportSize({ width, height });
      const layout = await page.evaluate(() => {
        const header = document.querySelector("body > header .page-width").getBoundingClientRect();
        const chat = document.querySelector(".chat-trigger").getBoundingClientRect();
        const hero = document.querySelector(".hero")?.getBoundingClientRect();
        return {
          coverage: header.width / innerWidth,
          misaligned: hero && Math.abs(header.left - hero.left) > 1,
          chatOverlap: chat.top >= header.bottom && chat.left < header.right,
        };
      });
      if (layout.coverage < 0.8 || layout.misaligned || layout.chatOverlap) {
        failures.add(`${path} ${width} layout ${JSON.stringify(layout)}`);
      }
      if ([1917, 375].includes(width)) {
        for (const study of cases.filter((item) => item.image && (path === "/" || path === `/work/${item.slug}`))) {
          const trigger = page.getByRole("button", { name: `Expand ${study.title} screenshot` });
          await trigger.focus();
          await page.keyboard.press("Enter");
          const viewer = page.getByRole("dialog", { name: study.title });
          const photo = viewer.getByRole("img");
          await photo.evaluate((img) => img.decode());
          const fit = await photo.boundingBox();
          assert.ok(fit.width <= width && fit.height <= height);
          await viewer.getByRole("button", { name: "Zoom in" }).click();
          assert.ok((await photo.boundingBox()).width > fit.width);
          await viewer.getByRole("button", { name: "Fit to screen" }).click();
          await page.keyboard.press("Escape");
          await viewer.waitFor({ state: "hidden" });
          assert.ok(await trigger.evaluate((el) => document.activeElement === el));
        }
      }
      if (path === "/" && [1917, 375].includes(width)) {
        const overview = page.getByRole("button", { name: "Recruiter overview" });
        await overview.focus();
        await page.keyboard.press("Enter");
        const panel = page.getByRole("dialog", { name: "Recruiter overview" });
        assert.equal(await panel.getByRole("link", { name: "LinkedIn" }).getAttribute("href"), profile.links[1].href);
        await panel.getByRole("button", { name: /Watch the 60-second tour/ }).click();
        await page.waitForFunction(() => document.querySelector("video").currentTime > 0);
        await page.keyboard.press("Escape");
        await panel.waitFor();
        await page.keyboard.press("Escape");
        await panel.waitFor({ state: "hidden" });
        assert.ok(await overview.evaluate((el) => document.activeElement === el));
        for (const help of await page.locator("#work details, #experiments details").all()) {
          await help.locator("summary").focus();
          await page.keyboard.press("Enter");
          assert.ok(await help.locator("p").isVisible());
          await page.keyboard.press("Enter");
        }
        for (const id of ["work", "experiments", "recruiter", "ask", "contact"]) {
          await page.locator("#" + id).evaluate((el) => el.scrollIntoView());
          await page.waitForFunction((id) => document.querySelector("#menu [aria-current]")?.hash === "#" + id, id);
        }
        const summary = page.locator("#recruiter");
        assert.equal(await summary.getByRole("link", { name: "Email me" }).getAttribute("href"), `mailto:${profile.email}`);
        assert.equal(await summary.getByRole("link", { name: "View resume" }).getAttribute("href"), profile.resumePath);
        await page.getByRole("button", { name: "Show the fix and evaluation" }).click();
        await page.getByText("+0.026 vs. fitted weights", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Show the original failure" }).click();
        await page.getByRole("button", { name: /Live demo.*0 s/ }).click();
        await page.getByText(/13.7 percentage points/).waitFor();
        const assistant = page.locator("#ask");
        for (const name of [/evaluate RAG/, /deploy on AWS/]) {
          await assistant.getByRole("button", { name }).click();
          await assistant.getByText("Prewritten answer").waitFor();
          assert.ok(await assistant.locator("[data-turn] a").count());
          await assistant.getByRole("button", { name: "Clear chat" }).click();
        }
        await assistant.getByRole("button", { name: "Paste a job description" }).click();
        const input = assistant.locator("textarea");
        const submit = assistant.getByRole("button", { name: "Check the fit" });
        assert.ok(await submit.isDisabled());
        await input.fill("a".repeat(JOB_MAX + 1));
        assert.ok(await submit.isDisabled());
        await input.fill(sampleJob);
        await submit.click();
        await page.locator("#fit-result").waitFor();
        await assistant.getByRole("button", { name: "Check another job" }).click();
        await assistant.getByRole("button", { name: "Clear text" }).click();
        assert.equal(await input.inputValue(), "");
        await assistant.getByRole("button", { name: "View sample" }).click();
        await assistant.getByText("Sample AI engineer role").waitFor();
        await assistant.getByRole("tab", { name: "Ask a question" }).click();
        await page.getByRole("button", { name: /Watch the 60-second tour/ }).click();
        await page.waitForFunction(() => document.querySelector("video").currentTime > 0);
        const video = page.locator("video");
        assert.equal(await video.evaluate((el) => el.duration), 60);
        for (const seconds of [20, 40]) {
          await page.getByRole("button", { name: new RegExp(`^0:${seconds}`) }).click();
          await page.waitForFunction((t) => Math.floor(document.querySelector("video").currentTime) === t, seconds);
        }
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => document.querySelector("video").paused);
      }
      if (width === 375) {
        const menu = page.getByRole("button", { name: "Menu", exact: true });
        await menu.focus();
        await page.keyboard.press("Enter");
        await page.getByRole("button", { name: "Close", exact: true }).waitFor();
        await page.keyboard.press("Escape");
        await menu.waitFor();
        assert.ok(await menu.evaluate((el) => document.activeElement === el), "Menu lost keyboard focus");
      }
      for (const fig of await page.locator("figure:has(.diagram)").all()) {
        if ([1917, 375].includes(width)) {
          const expand = fig.getByRole("button", { name: /^Fullscreen/ });
          await expand.focus();
          await page.keyboard.press("Enter");
          const viewer = fig.getByRole("dialog");
          await viewer.locator(".diagram-grid > svg").waitFor();
          assert.equal(await viewer.evaluate((el) => el.clientWidth), width);
          await viewer.getByRole("button", { name: "Overview", exact: true }).click();
          const nodes = viewer.locator("button.node");
          const interactive = await nodes.count() > 0;
          if (interactive) await nodes.nth(1).click();
          else await viewer.getByRole("button", { name: "Next", exact: true }).click();
          await viewer.getByRole("button", { name: "Zoom in" }).click();
          assert.ok(await viewer.locator(".diagram-canvas").evaluate((el) => el.scrollWidth > el.clientWidth));
          assert.ok(await viewer.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
          await viewer.getByRole("button", { name: "Fit", exact: true }).click();
          if (width === 375) await viewer.getByRole("button", { name: "Close", exact: true }).click();
          else await page.keyboard.press("Escape");
          await viewer.waitFor({ state: "hidden" });
          await fig.locator('.diagram[data-technical="false"] .diagram-grid > svg').waitFor();
          assert.ok(await expand.evaluate((el) => document.activeElement === el));
          if (interactive) assert.equal(await fig.locator("button.node").nth(1).getAttribute("aria-pressed"), "true");
          else {
            await fig.getByText(/^Step 2 of/).waitFor();
            await fig.getByRole("button", { name: "Back", exact: true }).click();
          }
        }
        for (const view of ["Overview", "Technical"]) {
          const toggle = fig.getByRole("button", { name: view, exact: true });
          await toggle.focus();
          await page.keyboard.press("Space");
          await fig.locator(`.diagram[data-technical="${view === "Technical"}"]`).waitFor();
          if (await fig.evaluate((el) => el.scrollWidth > el.clientWidth + 1)) failures.add(`${path} ${width} ${view} diagram overflow`);
        }
      }
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) {
        failures.add(`${path} ${width} page overflow`);
      }
      if (![1920, 1366, 375].includes(width)) continue;
      // Exercise the alternate theme at laptop width on every route.
      const theme = page.getByRole("button", { name: "Switch between dark and light" });
      if (width === 1366) await theme.click();
      const report = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      if (width === 1366) await theme.click();
      for (const issue of report.violations) {
        for (const node of issue.nodes) failures.add(`${path} ${width} ${issue.id} ${node.target.join(" ")} ${node.failureSummary}`);
      }
    }
  }
  for (const link of links) {
    const { origin, pathname, hash } = new URL(link);
    if (origin !== base.origin || pathname === profile.resumePath) continue;
    const ids = anchors.get(pathname);
    if (!ids || (hash && !ids.has(decodeURIComponent(hash.slice(1))))) failures.add(`Missing target ${link}`);
  }
} finally {
  await browser.close();
}
if (failures.size) {
  for (const failure of failures) console.error(failure);
  process.exitCode = 1;
} else console.log("Browser checks passed");
