// Keep external availability checks separate from the offline test suite.
import { cases } from "../src/content/cases/index.ts";
import { sourceUrl, sourcesFor } from "../src/content/evidence.ts";
import { smallerWork } from "../src/content/home.ts";
import { contributions } from "../src/content/contributions.ts";

const urls = new Set([
  ...contributions.map(({ source }) => source.href),
  ...cases.flatMap(({ repo }) => sourcesFor(repo).map(({ file }) => sourceUrl(repo, file))),
  ...cases.flatMap(({ links }) => Object.values(links)),
  ...smallerWork.flatMap(({ code, demo }) => demo ? [code, demo] : [code]),
]);
async function check(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
    await response.body?.cancel();
    console.log(response.status, url);
    if (!response.ok) process.exitCode = 1;
  } catch (error) {
    console.error(error.cause?.code ?? error.message, url);
    process.exitCode = 1;
  }
}
await Promise.all([...urls].map(check));
