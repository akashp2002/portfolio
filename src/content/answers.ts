// What the question box may say about me, on top of the project facts in facts.ts.
// Everything here is public. Never add a phone number, salary or anything private.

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
    text: "I'm Akash P, an AI engineer who builds AI agents and RAG systems, measures how well they work and runs them in production.",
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
    text: "CareerPilot AI is an agent that plans job searches, reads the most promising postings, ranks them and backs each strength with a quote from the resume. When results are weak, it works out why and searches again. It's live on AWS. I started it in August 2026.",
    source: { label: "CareerPilot AI", href: "/work/careerpilot" },
  },
  {
    id: "cloudflare",
    text: "Cloudflare Incident Assistant answers questions about Cloudflare outages from 99 public reports, cites its sources and declines when the reports don't have the answer. It's live. I started it in July 2026.",
    source: { label: "Cloudflare Incident Assistant", href: "/work/cloudflare-assistant" },
  },
  {
    id: "codesense",
    text: "CodeSense helps people understand and change an unfamiliar codebase. A supervisor sends each request to search, dependency, explanation or refactoring agents, and a person approves every change. I started it in September 2026.",
    source: { label: "CodeSense", href: "/work/codesense" },
  },
  {
    id: "smaller-projects",
    text: "My smaller projects are GapFinder AI, a study assistant; a claim decision engine, which was a take-home project with five agents; Recon, an MCP server that checks AI advice against company policy; and a local LLM and RAG pipeline.",
    source: smaller,
  },
  {
    id: "masters",
    text: "My highest education is a Master of Computer Applications (MCA) from TKM College of Engineering, from 2024 to 2026, with a CGPA of 8.84 out of 10.",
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
    source: { label: "CareerPilot AI", href: "/work/careerpilot#results" },
  },
  {
    id: "looking-for",
    text: "I'm looking for AI engineer roles and can join immediately, with no notice period. I'm open to remote work and to relocating. I'm based in Kannur, Kerala, India.",
    source: { label: "Contact", href: "/about#contact" },
  },
  {
    id: "hardest-problem",
    text: "One of the hardest problems was an answer about the wrong outage in my Cloudflare assistant. My evaluation exposed it, I fixed it, and 29 of 30 sampled answers were then judged correct.",
    source: { label: "Cloudflare Incident Assistant", href: "/work/cloudflare-assistant#evaluation" },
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
    text: "I built this site with Next.js and TypeScript. This box uses a language model on Groq, with Gemini as backup. It can only answer from a fixed list of facts, and code checks its numbers and tool names.",
    source: { label: "About this site", href: "/about" },
  },
];

/**
 * What each main project really runs on, taken from its repository. Code uses this to stop
 * an answer from giving one project another project's tools.
 */
export const stacks: { name: RegExp; page: string; title: string; text: string }[] = [
  {
    name: /career ?pilot/i,
    page: "/work/careerpilot",
    title: "CareerPilot AI",
    text: "CareerPilot AI is built with Python, FastAPI, LangGraph, MCP, PostgreSQL, Redis, React and TypeScript. It calls models on Groq, with Gemini as backup. It runs on AWS, on EC2 and RDS behind Nginx, and deploys through GitHub Actions.",
  },
  {
    name: /cloudflare/i,
    page: "/work/cloudflare-assistant",
    title: "Cloudflare Incident Assistant",
    text: "Cloudflare Incident Assistant is built with Python, FastAPI, LlamaIndex, Qdrant, BM25, Hugging Face Transformers for reranking, LangSmith, Docker and React. It calls a model on Groq. Its backend runs on Railway and its frontend on Vercel, with GitHub Actions for checks.",
  },
  {
    name: /code ?sense/i,
    page: "/work/codesense",
    title: "CodeSense",
    text: "CodeSense is built with Python, FastAPI, LangGraph, LangChain, MCP, Tree-sitter, Qdrant, BM25, Neo4j, Celery, Redis, Docker Compose, React and TypeScript. It calls a model on Groq. It runs locally.",
  },
];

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
    text: "CareerPilot AI is an agent that finds jobs and shows the proof behind each match. It's live on AWS.\nCloudflare Incident Assistant answers questions from 99 outage reports and cites its sources. It's live too.\nCodeSense explains and refactors unfamiliar code, with a person approving every change. It runs locally.",
    facts: ["careerpilot", "cloudflare", "codesense"],
  },
  {
    question: "What is your highest education?",
    text: "A Master of Computer Applications (MCA) from TKM College of Engineering. I finished in 2026 with a CGPA of 8.84 out of 10.\nBefore that I did a Bachelor of Computer Applications.",
    facts: ["masters", "experience"],
  },
  {
    question: "Do you have work experience?",
    text: "Not at a company yet, and I haven't done an internship. I finished my MCA in 2026.\nWhat I can show is two AI products that I built, deployed and keep running, with tests and real results.",
    facts: ["experience", "careerpilot", "cloudflare"],
  },
  {
    question: "Why should we hire you?",
    text: "I do the part that comes after the demo: testing whether the AI is right, fixing what fails and keeping it running.\nFor example, my tests caught the Cloudflare assistant describing the wrong outage. I fixed it, and 29 of 30 sampled answers were then judged correct.",
    facts: ["hardest-problem", "how-i-work"],
  },
  {
    question: "When can you join, and where?",
    text: "I can join immediately. I'm open to relocating and to remote work, and I'm based in Kannur, Kerala.",
    facts: ["looking-for"],
  },
];
