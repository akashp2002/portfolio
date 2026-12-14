# Akash P, AI engineer

My portfolio: three AI systems explained through interactive architecture diagrams, real results and the decisions behind them. Built with Next.js, TypeScript and Tailwind CSS.

![The homepage, with an interactive diagram of CareerPilot's agent](docs/screenshot.webp)

## What's on the site

- **Case studies** for [CareerPilot AI](https://github.com/akashp2002/careerpilot_ai), the [Cloudflare Incident Assistant](https://github.com/akashp2002/CLOUDFLARE_ASSISTANT) and [CodeSense](https://github.com/akashp2002/CodeSense). Each one has an architecture diagram you can open up, a step-by-step run, results and links to the source files.
- **Ask AI about me.** Recruiters can type a question, on the homepage or from the chat bubble on every page. The AI may only use a fixed list of facts, code checks every number and tool it names, and anything it can't answer goes to my email.
- **Job check.** Paste a job description and AI marks what I match. It can only pick from a fixed list of facts, and code checks every match.
- **Skill search.** Type a skill to see which project shows it, or that I haven't used it yet.

## Run it locally

You need Node.js 22 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

The AI box needs a free Groq or Gemini key. Copy `.env.example` to `.env.local` and fill one in. Everything else works without keys.

Each visitor gets up to 20 AI questions and 6 job checks a day, so nobody can use up the free limits. Add a free Upstash Redis database to share those counts between servers.

## Checks

```bash
npm test
npm run typecheck
npm run build
```

The tests cover the rules that check the AI's answers and job ratings, and make sure no line in a diagram crosses a box.

## Where things are

| To change | Edit |
| --- | --- |
| Name, links and headline | `src/content/profile.ts` |
| Homepage text and smaller projects | `src/content/home.ts` |
| A case study and its diagrams | `src/content/cases/` |
| Skills and timeline | `src/content/background.ts` |
| Common questions, my answers to them and background facts | `src/content/answers.ts` |
| Project facts for the AI box | `src/content/facts.ts`, then rebuild the map with `scripts/build-map.mjs` |
| Resume | `public/Akash_P_Resume.pdf` |

## Contact

[LinkedIn](https://www.linkedin.com/in/akash-p-a80255291/) · [akashp4010@gmail.com](mailto:akashp4010@gmail.com)
