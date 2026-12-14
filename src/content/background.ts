// Taken from the resume. Keep the two in step.

export const skills = [
  {
    area: "Generative AI",
    items:
      "LangGraph, LangChain, LlamaIndex, RAG, AI agents, Model Context Protocol (MCP), prompt engineering, Hugging Face Transformers, Ollama, llama.cpp",
  },
  {
    area: "Retrieval and evaluation",
    items:
      "Embeddings, hybrid search, BM25, reranking, LLM-as-judge, NDCG, LangSmith",
  },
  { area: "Languages", items: "Python, SQL, Java, TypeScript" },
  {
    area: "Backend and frontend",
    items: "FastAPI, REST APIs, Node.js, Express.js, React",
  },
  {
    area: "Databases",
    items: "PostgreSQL, MySQL, MongoDB, Redis, Qdrant",
  },
  {
    area: "Cloud and DevOps",
    items: "AWS (EC2, RDS), Docker, GitHub Actions, Nginx, Git, pytest",
  },
];

type Entry = { when: string; title: string; detail: string; href?: string };

export const education: Entry[] = [
  {
    when: "2024 to 2026",
    title: "Master of Computer Applications (MCA)",
    detail: "TKM College of Engineering. CGPA 8.84/10.",
  },
  {
    when: "2022 to 2023",
    title: "MERN Stack Development course",
    detail: "Full-stack training in MongoDB, Express.js, React and Node.js.",
    href: "https://drive.google.com/file/d/160H9MN9rDfxMuiTQJ2P1WsOyoZ3HR4xA/view?usp=sharing",
  },
  {
    when: "2019 to 2022",
    title: "Bachelor of Computer Applications (BCA)",
    detail: "Morazha Co-Operative Arts and Science College.",
  },
];

export const certificates: Entry[] = [
  {
    when: "2026",
    title: "Deep Learning",
    detail: "DeepLearning.AI, on Coursera.",
    href: "https://drive.google.com/file/d/1RnvHH2LSI3zbsbfn6bsydcqW0SveHr_v/view?usp=sharing",
  },
  {
    when: "2025",
    title: "Data Structures and Algorithms Design",
    detail: "NPTEL, IIT Kanpur.",
    href: "https://archive.nptel.ac.in/content/noc/NOC25/SEM2/Ecertificates/106/noc25-cs81/Course/NPTEL25CS81S36090001710346636.pdf",
  },
];
