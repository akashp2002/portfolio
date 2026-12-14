import type { Draft } from "../lib/fit/check.ts";

export const sampleJob = `AI Engineer (0-2 years)
Bengaluru, hybrid

We're building AI assistants for customer support teams and need an engineer who can take features from idea to production.

What you'll do
- Build RAG pipelines and AI agents using LangGraph or similar frameworks
- Design evaluation pipelines to measure and improve answer quality
- Build backend services in Python and FastAPI
- Deploy and monitor services on AWS

What we're looking for
- Strong Python skills
- Experience with vector databases such as Pinecone or Qdrant
- Familiarity with Docker and CI/CD
- Experience with Kubernetes
- Experience fine-tuning models with PyTorch
- Degree in Computer Science or a related field`;

/**
 * A real answer from gpt-oss-120b for the job above, saved on 14 December 2026 so the page can show
 * a result straight away. It goes through the same code check as a live answer.
 */
export const sampleDraft: Draft = {
  is_job_description: true,
  requirements: [
    { phrase: "Build RAG pipelines", level: "strong", facts: ["rag"] },
    { phrase: "Design evaluation pipelines", level: "strong", facts: ["evaluation"] },
    { phrase: "Build backend services in Python and FastAPI", level: "strong", facts: ["python-backend"] },
    { phrase: "Deploy and monitor services on AWS", level: "strong", facts: ["aws"] },
    { phrase: "Strong Python skills", level: "strong", facts: ["python-backend"] },
    { phrase: "Experience with vector databases such as Pinecone or Qdrant", level: "strong", facts: ["vector-database"] },
    { phrase: "Familiarity with Docker", level: "strong", facts: ["docker"] },
    { phrase: "Familiarity with CI/CD", level: "strong", facts: ["ci-cd"] },
    { phrase: "Experience with Kubernetes", level: "missing", facts: [] },
    { phrase: "Experience fine-tuning models with PyTorch", level: "missing", facts: [] },
    { phrase: "Degree in Computer Science or related field", level: "strong", facts: ["degree"] },
  ],
};
