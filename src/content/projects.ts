// Facts come from the resume and the project READMEs. Update them together.

type ProjectLinks = { demo: string; code: string; video?: string };

export type FeaturedProject = {
  slug: string;
  title: string;
  summary: string;
  points: string[];
  stack: string[];
  links: ProjectLinks;
  demoNote: string;
  image: { src: string; alt: string };
};

export const featuredProjects: FeaturedProject[] = [
  {
    slug: "careerpilot",
    title: "CareerPilot AI",
    summary:
      "An AI agent that finds jobs matching your resume and shows the proof behind each match.",
    points: [
      "Plans its own searches across Adzuna, RemoteOK and 75 company career pages, and widens them when matches are weak.",
      "Backs every claimed strength with a resume quote that the code has checked, and drops anything it can't support.",
      "Deploys to AWS automatically, but only after 500+ tests and a ranking-quality check pass.",
    ],
    stack: ["LangGraph", "MCP", "FastAPI", "PostgreSQL", "Redis", "React", "AWS"],
    links: {
      demo: "https://ai-careerpilot.duckdns.org",
      code: "https://github.com/akashp2002/careerpilot_ai",
      video: "https://youtu.be/57b9VlmswFI",
    },
    demoNote: "No sign-up needed. A search usually takes under two minutes.",
    image: {
      src: "/projects/careerpilot.webp",
      alt: "A CareerPilot job match listing the skills met and missing, with a resume quote backing up PostgreSQL",
    },
  },
  {
    slug: "cloudflare-assistant",
    title: "Cloudflare Incident Assistant",
    summary:
      "Answers questions about Cloudflare outages from 99 public postmortems, with a source for every claim.",
    points: [
      "In testing, 29 of 30 sampled answers were judged correct, and it refused all 30 questions the reports couldn't answer.",
      "My evaluation caught it describing a 2013 outage when asked about a 2026 one that never happened. A date check fixed it.",
      "Every pull request re-runs the retrieval benchmark and fails if accuracy drops.",
    ],
    stack: ["RAG", "LlamaIndex", "Qdrant", "FastAPI", "React", "Docker"],
    links: {
      demo: "https://cloudflare-assistant.vercel.app/",
      code: "https://github.com/akashp2002/CLOUDFLARE_ASSISTANT",
      video: "https://youtu.be/mhkmam5SiZw",
    },
    demoNote: "No sign-up needed. It may take a moment to wake up.",
    image: {
      src: "/projects/cloudflare-assistant.webp",
      alt: "The assistant answering that the January 2026 route leak lasted 25 minutes, with a link to Cloudflare's report",
    },
  },
];

export const smallerProject = {
  slug: "gapfinder",
  title: "GapFinder AI",
  summary:
    "A study assistant that quizzes students on their own notes, finds their weak topics and plans what to revise.",
  stack: ["Next.js", "RAG", "Groq"],
  links: {
    demo: "https://gapfinder-ai-blush.vercel.app/",
    code: "https://github.com/akashp2002/gapfinder-ai",
  } as ProjectLinks,
  demoNote:
    "Log in with student@demo.com and gapfinder2026, then upload a PDF or text file of notes.",
};
