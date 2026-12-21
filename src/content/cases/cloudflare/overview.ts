import type { CaseOverview } from "../types.ts";
import { retrieval, retrievalFigure } from "../../metrics.ts";
import { projects } from "../../projects.ts";

const project = projects.cloudflare;

export const overview = {
  slug: project.slug,
  title: project.title,
  color: project.color,
  line: "A RAG assistant that answers outage questions using public Cloudflare reports.",
  card: {
    summary: `Answers outage questions using ${retrieval.reports} public Cloudflare reports and cites the passages it used.`,
    technologies: ["RAG", "LlamaIndex", "Qdrant", "BM25", "FastAPI"],
    figure: retrievalFigure,
  },
  executive: {
    decision: "I added report titles and dates to each passage so the search could distinguish outages with similar descriptions.",
    results: [
      { value: retrieval.final, label: `Correct report ranked first on the ${retrieval.questions}-question tuning set` },
      { value: retrieval.heldOut, label: "Correct report ranked first in a held-out check" },
    ],
    context: "Both scores measure report retrieval with reranking. Answer accuracy is tested separately. " + retrieval.limitation,
  },
  users: "Engineers looking into past outages",
  role: "I built the data pipeline, search, tests, API and interface independently.",
  status: "Live on Vercel and Railway",
  live: true,
  stack: [...project.stack],
  repo: project.repo,
  links: {
    demo: "https://cloudflare-assistant.vercel.app/",
    code: project.repo,
    video: "https://youtu.be/mhkmam5SiZw",
  },
  demoNote: "No sign-up needed. The server’s memory limit rules out reranking in the demo.",
  image: {
    caption: "Outage answer and cited source",
    src: "/projects/cloudflare-assistant.webp",
    alt: "The assistant answering that the January 2026 route leak lasted 25 minutes, with a link to Cloudflare's report",
  },
  problem: {
    text: [
      "Cloudflare publishes detailed reports after its outages. They're useful, but there are many of them, they're long, and they describe similar failures in similar words.",
      "I wanted straight answers with a link to the exact report, and an honest “I couldn't find this” when there isn't one.",
    ],
    before:
      "Vector search is good at meaning but vague about names, dates and figures, and those are what people ask about. In my tests, plain keyword search found the right report more often.",
    challenges: [
      { title: "Growth broke the search", text: `Going from ${retrieval.initialReports} reports to ${retrieval.reports} reduced top-1 report retrieval on my hand-written questions from 96.5% to 86.0%.` },
      { title: "The right day, the wrong year", text: "A test question about March 3, 2026 retrieved a March 3, 2013 report. The first version described the wrong incident." },
      { title: "The accurate step was too slow", text: "The original CPU reranker added about 14 seconds per question in my timing test." },
    ],
  },
} satisfies CaseOverview;
