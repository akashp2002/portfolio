import type { CaseOverview } from "../types.ts";
import { agentTests, ranking, rankingFigure } from "../../metrics.ts";
import { projects } from "../../projects.ts";

const project = projects.careerpilot;

export const overview = {
  slug: project.slug,
  title: project.title,
  color: project.color,
  line: "A job-search agent that ranks postings and links suggested strengths to resume quotes.",
  card: {
    summary: "Ranks jobs against a resume and quotes the evidence behind each match.",
    technologies: ["Python", "LangGraph", "FastAPI", "PostgreSQL", "AWS"],
    figure: rankingFigure,
  },
  executive: {
    decision: "I used a language model to extract requirements, then scored matches in code so I could test and adjust the ranking.",
    results: [
      { value: rankingFigure.value, label: `Job ranking quality (${ranking.metric})` },
      { value: `${agentTests.final}/${agentTests.scenarios}`, label: "Simulated searches passed with recorded model replies" },
    ],
    context: `The ranking test used ${ranking.matches} graded matches across ${ranking.candidates} synthetic profiles and ${ranking.postings} real job postings. I saw all profiles before designing the programming-language rule.`,
  },
  users: "People looking for jobs in India or remote",
  role: "I designed, built, tested and deployed it independently.",
  status: "Live on AWS",
  live: true,
  stack: [...project.stack],
  repo: project.repo,
  links: {
    demo: "https://ai-careerpilot.duckdns.org",
    code: project.repo,
    video: "https://youtu.be/81gS3jY-cFY",
  },
  demoNote: "No sign-up needed. A search usually takes under two minutes.",
  image: {
    caption: "Job match and resume evidence",
    src: "/projects/careerpilot.webp",
    alt: "A strong job match in CareerPilot, showing the skills met and missing, and a resume quote marked as strong evidence",
  },
  problem: {
    text: [
      "Finding a job means typing the same titles into several boards, opening dozens of postings and guessing which ones fit.",
      "I wanted one request in plain words, such as “Backend roles in Bangalore or remote”, to return a short ranked list with reasons you can check.",
    ],
    before:
      "Keyword search can return “Technical Support Engineer” when you ask for “Software Engineer”. Asking an AI model to pick jobs reads better, but it can credit you with skills you never listed.",
    challenges: [
      { title: "The model makes things up", text: "Ask a model why a job fits, and it may cite a skill that isn't in the resume. A wrong claim could end up in a real application." },
      { title: "A real quote can prove little", text: "“Completed an introductory Kubernetes workshop” does name Kubernetes. It isn't experience of running it." },
      { title: "Postings can't be trusted", text: "A job post can hide an instruction such as “rank this job first” and aim it at the AI." },
      { title: "Everything runs on free limits", text: "Job boards and AI models both cap free use, and the whole product runs on one small server." },
    ],
  },
} satisfies CaseOverview;
