// What the question box may say about me, on top of the project facts in facts.ts.
// Everything here is public. Never add a phone number, salary or anything private.

import { retrieval, refusalResult } from "./metrics.ts";
import { projects as catalog, projectSource } from "./projects.ts";
import { facts } from "./facts.ts";
import { profile } from "./profile.ts";

export type Known = { id: string; text: string; source: { label: string; href: string } };

const resume = { label: "Resume", href: profile.resumePath };
const projects = { label: "Projects", href: "/#work" };
const journey = { label: "Education", href: "/about#journey" };
const smaller = { label: "Smaller projects", href: "/#more" };

const background: Known[] = [
  {
    id: "who",
    text: "I'm Akash P, an AI engineer. I independently built three AI systems and deployed two as public demos.",
    source: resume,
  },
  {
    id: "key-skills",
    text: "My key skills are Python, LangGraph, MCP, RAG, LlamaIndex, hybrid search, reranking, LLM evaluation, FastAPI, PostgreSQL, Redis, Qdrant, Docker, GitHub Actions and AWS.",
    source: { label: "Skills", href: "/about#skills" },
  },
  {
    id: "languages",
    text: "Python is my main programming language. I also use TypeScript and SQL in projects, and Java for LeetCode problems.",
    source: resume,
  },
  {
    id: "other-tools",
    text: "I have also learned Node.js, Express.js, MongoDB, MySQL and llama.cpp, but they aren't my main tools.",
    source: resume,
  },
  {
    id: "all-projects",
    text: "My three main projects are CareerPilot AI, Cloudflare Incident Assistant and CodeSense. Two of them are live, CareerPilot AI and Cloudflare Incident Assistant. CodeSense runs locally and isn't hosted.",
    source: projects,
  },
  {
    id: "careerpilot",
    text: "CareerPilot AI is an agent that plans job searches, reads the most promising postings, ranks them and checks resume quotes used to explain matches. When results are weak, it can adjust the search. It's live on AWS. I started it in August 2026.",
    source: projectSource(catalog.careerpilot),
  },
  {
    id: "cloudflare",
    text: `Cloudflare Incident Assistant answers questions about Cloudflare outages from ${retrieval.reports} public reports, cites its sources and can decline unsupported questions. The live demo skips reranking. I started it in July 2026.`,
    source: projectSource(catalog.cloudflare),
  },
  {
    id: "codesense",
    text: "CodeSense helps people understand and change an unfamiliar codebase. A supervisor sends each request to search, dependency, explanation or refactoring agents, and publishing a refactor requires approval of the diff. I started it in September 2026.",
    source: projectSource(catalog.codesense),
  },
  {
    id: "smaller-projects",
    text: "My smaller projects are GapFinder AI, a study assistant; a claim decision engine, which was a take-home project with five agents; Recon, an MCP server that checks AI advice against company policy; and a local LLM and RAG pipeline.",
    source: smaller,
  },
  {
    id: "masters",
    text: `My highest education is a Master of Computer Applications (MCA) from TKM College of Engineering, from 2024 to 2026, with a CGPA of ${profile.cgpa} out of 10.`,
    source: journey,
  },
  {
    id: "bachelors",
    text: "Before my master's I did a Bachelor of Computer Applications (BCA) at Morazha Co-Operative Arts and Science College, from 2019 to 2022.",
    source: journey,
  },
  {
    id: "mern-course",
    text: "I took a full-stack development course covering MongoDB, Express.js, React and Node.js from 2022 to 2023.",
    source: journey,
  },
  {
    id: "certificates",
    text: "My certificates are Deep Learning from DeepLearning.AI on Coursera (2026) and Data Structures and Algorithms Design from NPTEL, IIT Kanpur (2025).",
    source: journey,
  },
  {
    id: "experience",
    text: "I finished my MCA in 2026 and I haven't done an internship or a company job. My experience comes from building, deploying and running my own AI systems.",
    source: resume,
  },
  {
    id: "machine-learning",
    text: "I use machine learning inside my projects: CareerPilot learns its ranking weights from graded examples, and my search systems run pretrained embedding and reranking models. I haven't trained a neural network for a project.",
    source: projectSource(catalog.careerpilot, "#results"),
  },
  {
    id: "looking-for",
    text: `I'm looking for AI engineer roles and can join immediately, with no notice period. I'm open to remote work and to relocating. I'm based in ${profile.location}, India.`,
    source: { label: "Contact", href: "/about#contact" },
  },
  {
    id: "hardest-problem",
    text: `My Cloudflare assistant answered a question about 2026 with a 2013 outage. I added report dates and a year check before answer generation. ${refusalResult}`,
    source: projectSource(catalog.cloudflare, "#results"),
  },
  {
    id: "how-i-work",
    text: "I measure before I believe a change helps, let code check what AI suggests, and keep a person in charge of important decisions.",
    source: projects,
  },
  {
    id: "contact",
    text: `The best way to reach me is email: ${profile.email}. My GitHub is akashp2002, and my LinkedIn and resume are linked on this site.`,
    source: { label: "Contact", href: "/about#contact" },
  },
  {
    id: "this-site",
    text: "I built this site with Next.js and TypeScript. This box uses a language model on Groq, with Gemini as backup. It uses a fixed list of facts. Code checks numbers and recognized tool names against those facts.",
    source: { label: "About this site", href: "/about" },
  },
];

/**
 * What each main project really runs on, taken from its repository. Code uses this to stop
 * an answer from giving one project another project's tools.
 */
export const stacks = Object.values(catalog).map((project) => ({
  name: project.name,
  page: projectSource(project).href,
  title: project.title,
  text: `${project.title} uses ${[...project.stack, ...project.additional].join(", ")}. ${project.hosting}`,
}));

/** Everything the AI can point to when it answers a question. */
export const known: Known[] = [
  ...background,
  ...stacks.map(({ page, title, text }) => ({ id: `stack-${page.split("/").pop()}`, text, source: { label: title, href: page } })),
  // These say the same as the background facts above.
  ...facts.filter((fact) => !["degree", "location"].includes(fact.id)).map(({ id, text, source }) => ({ id, text, source })),
];

export type ReadyAnswer = { question: string; text: string; facts: string[] };

/** The questions recruiters ask most. I wrote these answers, so they are instant and never use the AI. */
export const readyAnswers: ReadyAnswer[] = [
  {
    question: "What are your key skills?",
    text: "Mostly AI agents and RAG systems: LangGraph, MCP, LlamaIndex, hybrid search, reranking and LLM evaluation.\nI build around them in Python with FastAPI, PostgreSQL, Redis and Qdrant, and deploy with Docker, GitHub Actions and AWS.",
    facts: ["key-skills", "all-projects"],
  },
  {
    question: "What have you built?",
    text: `CareerPilot AI is an agent that finds jobs and shows resume quotes alongside its reasoning. It's live on AWS.\nCloudflare Incident Assistant answers questions from ${retrieval.reports} outage reports and cites its sources. It's live too.\nCodeSense explains and refactors unfamiliar code, with diff approval before publication. It runs locally.`,
    facts: ["careerpilot", "cloudflare", "codesense"],
  },
  {
    question: "How did you evaluate RAG?",
    text: `I checked whether the correct incident report came first for ${retrieval.questions} questions. With reranking, top-1 report retrieval reached ${retrieval.final} on the tuning set and ${retrieval.heldOut} in the held-out check. ${retrieval.limitation}`,
    facts: ["rag", "search"],
  },
  {
    question: "What did you deploy on AWS?",
    text: "I deployed CareerPilot AI on AWS using EC2 and RDS behind Nginx. Its automatic deployment runs after the tests and ranking and agent evaluation checks pass.",
    facts: ["aws", "ci-cd", "careerpilot"],
  },
  {
    question: "What is your highest education?",
    text: `A Master of Computer Applications (MCA) from TKM College of Engineering. I finished in 2026 with a CGPA of ${profile.cgpa} out of 10.\nBefore that I did a Bachelor of Computer Applications.`,
    facts: ["masters", "experience"],
  },
  {
    question: "Do you have work experience?",
    text: "Not at a company yet, and I haven't done an internship. I finished my MCA in 2026.\nI independently built three AI projects and deployed two as public demos.",
    facts: ["experience", "careerpilot", "cloudflare"],
  },
  {
    question: "Why should we hire you?",
    text: `I test AI systems and use the failures to improve them. My Cloudflare assistant once described an outage from the wrong year. I added report dates and a year check. ${refusalResult}`,
    facts: ["hardest-problem", "how-i-work"],
  },
  {
    question: "When can you join, and where?",
    text: `I can join immediately. I'm open to relocating and to remote work, and I'm based in ${profile.location}.`,
    facts: ["looking-for"],
  },
];
