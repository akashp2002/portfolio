// Capture the portfolio's own diagrams, product screenshots and diff. No live API requests.
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chapters, shotSeconds, tourSeconds } from "../src/content/tour.ts";

const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || (process.platform === "win32" ? "msedge" : undefined),
});
const dir = mkdtempSync(join(tmpdir(), "portfolio-tour-"));
try {
  const page = await browser.newPage({
    baseURL: process.env.PORTFOLIO_URL ?? "http://127.0.0.1:3000",
    viewport: { width: 1280, height: 720 },
    reducedMotion: "reduce",
  });
  let frame = 0;
  for (const [index, { project, shots }] of chapters.entries()) {
    await page.goto("/work/" + project.slug);
    await page.locator("#workflow .diagram-grid > svg").waitFor();
    await page.evaluate(() => document.fonts.ready);
    // Use a fixed recording stage so sticky navigation never covers the walkthrough.
    await page.addStyleTag({ content: `
      #record { position:fixed; inset:0; z-index:100; background:var(--paper); padding:0 60px;
        display:grid; grid-template-rows:100px 480px 140px; }
      #record h1 { font:700 40px var(--font-display); letter-spacing:-.03em; }
      #record header { display:flex; align-items:center; justify-content:space-between; }
      #record header span { font-size:20px; font-weight:600; color:var(--accent); }
      #record article { display:grid; place-items:center; background:var(--panel);
        border-radius:22px; border:1px solid var(--line); }
      #record .diagram { width:1080px; }
      #record img { height:452px; width:auto; border-radius:10px; }
      #record figure { width:900px; }
      #record figure .font-mono { font-size:16px; }
      #record footer { display:flex; gap:38px; align-items:center; font-size:27px; line-height:1.35; }
      #record footer span { color:var(--accent); font-weight:600; white-space:nowrap; font-size:20px; }
    ` });
    await page.evaluate(({ project, index }) => {
      const stage = document.createElement("div");
      stage.id = "record";
      stage.dataset.color = project.color;
      stage.innerHTML = "<header><h1></h1><span></span></header><article></article><footer><span></span><p></p></footer>";
      stage.querySelector("h1").textContent = project.title;
      stage.querySelector("header span").textContent = "Akash P    /    Project 0" + (index + 1) + " of 03";
      document.body.append(stage);
    }, { project: { color: project.color, title: project.title }, index });
    let current = 0;
    for (const shot of shots) {
      if (shot.step !== null) {
        while (current < shot.step) {
          await page.locator("#workflow").getByRole("button", { name: "Next", exact: true }).evaluate((el) => el.click());
          current++;
          await page.locator("#workflow [data-step]").getByText(new RegExp("^Step " + (current + 1) + " of")).waitFor();
        }
      }
      await page.evaluate(async ({ step, caption }) => {
        const stage = document.querySelector("#record");
        const target = stage.querySelector("article");
        const diagram = document.querySelector("#workflow .diagram");
        const original = step === null ? document.querySelector("main header img, main header figure") : diagram;
        if (original instanceof HTMLImageElement) await original.decode();
        // Preserve the graph's measured geometry when cloning the current highlighted state.
        const copy = original.cloneNode(true);
        target.replaceChildren(copy);
        if (step !== null) {
          copy.style.width = diagram.offsetWidth + "px";
          copy.style.transform = "scale(" + Math.min(1080 / diagram.offsetWidth, 450 / diagram.offsetHeight) + ")";
        }
        if (copy instanceof HTMLImageElement) await copy.decode();
        stage.querySelector("footer span").textContent = step !== null ? "Example workflow" :
          copy instanceof HTMLImageElement ? "Product view" : "Rename output";
        stage.querySelector("footer p").textContent = caption;
        if (copy.getBoundingClientRect().height > 480) throw Error("Tour content exceeds the stage");
      }, shot);
      await page.waitForTimeout(250);
      await page.screenshot({ path: join(dir, frame++ + ".png") });
    }
  }
  execFileSync("ffmpeg", [
    "-v", "error", "-y", "-framerate", "1/" + shotSeconds, "-i", join(dir, "%d.png"),
    "-filter_complex", `[0:v]fps=24[base];color=c=0x272729:s=1280x6:r=24[bar];[base][bar]overlay=x='W*t/${tourSeconds}-W':y=714:shortest=1`,
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17", "-movflags", "+faststart",
    "-t", String(tourSeconds), "public/project-tour.mp4",
  ]);
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
