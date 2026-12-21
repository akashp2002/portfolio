# Akash P · AI engineer

I build and test AI agents and retrieval systems. This portfolio lets you follow a request through each system, inspect the implementation and see how I evaluated it.

[Resume](public/Akash_P_Resume.pdf) · [60-second project tour](public/project-tour.mp4) · [Run locally](#run-it-locally) · [Checks](#checks) · [LinkedIn](https://www.linkedin.com/in/akash-p-a80255291/)

![Portfolio homepage with three engineering highlights and the CareerPilot walkthrough](docs/screenshot.webp)

## Projects and evidence

| Project | What I tested | Inspect the work |
| --- | --- | --- |
| [CareerPilot AI](https://github.com/akashp2002/careerpilot_ai) | Job ranking improved from **0.680 to 0.940 NDCG@10** on 330 graded pairs of six synthetic profiles and 55 real postings. The language rule was designed after seeing all six profiles. | [Ranking experiments](https://github.com/akashp2002/careerpilot_ai/blob/7a652b46638b23e5db8dae848db9a8b42a20d5f8/docs/DEVELOPMENT.md#L148-L159) · [Live demo](https://ai-careerpilot.duckdns.org) · [Video](https://youtu.be/81gS3jY-cFY) |
| [Cloudflare Incident Assistant](https://github.com/akashp2002/CLOUDFLARE_ASSISTANT) | The right report ranked first on **96.9%** of 322 tuning questions and **96.6%** in the held-out check. Both scores measure retrieval with reranking. The demo skips reranking. | [Retrieval benchmark](https://github.com/akashp2002/CLOUDFLARE_ASSISTANT/blob/61622a1a7006310a03689f9ab0757e01e6a69abf/README.md#retrieval-benchmark) · [Live demo](https://cloudflare-assistant.vercel.app/) · [Video](https://youtu.be/mhkmam5SiZw) |
| [CodeSense](https://github.com/akashp2002/CodeSense) | One Python rename made **10 edits across 3 files** in a copy of CareerPilot. This is a recorded example from a local run. Publication requires approval of the exact diff. | [Rename example](src/content/cases/codesense/rename.ts) · [Approval check](https://github.com/akashp2002/CodeSense/blob/0f6830cf6839a11babb51c317c3ee07e59621796/Backend/src/codesense/api.py#L665-L680) |

## Explore the architecture

Open a case study and choose **Fullscreen** in the diagram toolbar. Select a component to see its responsibilities, connections and source file. Switch between **Overview** and **Technical**, or follow a scenario one step at a time. **Esc** returns to the same selection.

![CareerPilot system architecture with the search agent selected and its connections highlighted](docs/architecture.webp)

## How the portfolio works

The site uses Next.js App Router, TypeScript and Tailwind CSS. Case studies are statically generated. Interactive diagrams and chat run in client components.

| Feature | Implementation |
| --- | --- |
| Interactive diagrams | [Diagram components](src/components/diagram) lay out the nodes, then [route connectors](src/lib/route.ts) using their measured positions. |
| Ask AI | [Common questions](src/content/answers.ts) have instant answers. For custom questions, the [API](src/app/api/ask/route.ts) checks model output against [portfolio facts](src/lib/ask/check.ts) and can fall back to notes. |
| Job fit | The [job checker](src/lib/fit/check.ts) verifies quoted requirements, matches evidence and can lower unsupported ratings. Try the [saved sample](src/content/sample-job.ts) without a provider key. |
| Technical evidence | [Pinned revisions](src/content/evidence.ts) connect claims to the code used in each case study. [Benchmark data](src/content/metrics.ts) supplies the figures shown across the site. |

## Run it locally

You need Node.js 22 or later.

```bash
npm ci
npm run dev
```

Open [the local site](http://localhost:3000).

The project tour, case studies, instant answers and sample job report work without API keys. For live AI requests, copy [the example environment file](.env.example) to `.env.local` and configure Groq or Google Gemini. Keep keys out of version control. Avoid submitting confidential questions or job descriptions to a model provider.

Uncached model requests have daily limits of 20 questions and 6 job checks per visitor. Configure Upstash Redis to share limits across server instances.

## Checks

```bash
npm test
npm run typecheck
npm run build
```

The one-minute project tour uses the case studies’ product screenshots, example workflows and recorded rename output. Its captions and chapter order live in `src/content/tour.ts`. With the local server running and FFmpeg available, run `npm run record:tour` to regenerate `public/project-tour.mp4` after changing the tour. The same captions supply the accessible transcript.

The offline suite checks AI answers, job ratings, diagram geometry, benchmark consistency, citations and public assets.

Additional checks run separately because they need a browser, internet access or local project clones.

| Command | What it checks |
| --- | --- |
| `npm run test:browser` | Start the site first. Tests all five pages at 11 widths from 320 to 2560 px, checks content width, chat placement, keyboard navigation, internal links and the resume, and runs axe at 375, 1366 and 1920 px. Local load timings are diagnostic. |
| `npm run test:sources` | Verifies source paths at pinned commits in sibling clones of careerpilot_ai, CLOUDFLARE_ASSISTANT (or Rag_Cloudflare) and CodeSense. Pass a different parent folder with `npm run test:sources -- /path/to/repos`. |
| `npm run test:links` | Checks HTTP responses for public project repositories, pinned evidence links, videos and demos. This requires internet access. |

The browser check uses Edge on Windows. Elsewhere, install Chromium with `npx playwright install chromium`. Set `BROWSER_CHANNEL` to choose another installed channel or `PORTFOLIO_URL` to change the default local URL of `http://127.0.0.1:3000`.

## Where things are

| To change | Edit |
| --- | --- |
| Name, links and headline | `src/content/profile.ts` |
| Homepage text and smaller projects | `src/content/home.ts` |
| Project names, repository URLs and shared technology lists | `src/content/projects.ts` |
| Shared benchmarks, sample sizes, limits and evidence paths | `src/content/metrics.ts` |
| A case study and its diagrams | `src/content/cases/<project>/` contains the overview, architecture, workflow, decisions, results, evaluation, deployment and lessons. The adjacent `<project>.ts` assembles them. |
| CodeSense rename example and edit counts | `src/content/cases/codesense/rename.ts` |
| Skills and timeline | `src/content/background.ts` |
| Common questions, my answers to them and background facts | `src/content/answers.ts` |
| Project facts for the AI box | `src/content/facts.ts`. The skill map resolves labels by fact ID. Rebuild semantic neighbours with `scripts/build-map.mjs` when changing skill associations or meaning. |
| Resume | `public/Akash_P_Resume.pdf` |

## Contact

[LinkedIn](https://www.linkedin.com/in/akash-p-a80255291/) · [akashp4010@gmail.com](mailto:akashp4010@gmail.com)
