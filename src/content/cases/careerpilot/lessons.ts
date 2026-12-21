import type { CaseStudy } from "../types.ts";

export const lessons: CaseStudy["lessons"] = {
  learned: [
    { title: "A simpler model won", text: "The cross-encoder was trained to match search queries to passages, not resumes to jobs. Testing it saved me from shipping something slower and worse." },
    { title: "Skill counting isn't fit", text: "A Ruby on Rails job scored as a strong match for a Python developer, because the title, city and “REST APIs” all matched. That's why the ranker now knows which language a job is built on." },
    { title: "Testing the parts isn't testing the agent", text: "Every step had tests, yet the first full run found four mistakes. One was that “no fintech” only looked at job titles. The automatic release workflow now runs the agent regression suite." },
    { title: "A learned number can be too strict", text: "The fitted cut-off for “Good” left a real search with no good match in 39 jobs. I lowered it by hand and wrote down why." },
  ],
  next: [
    "Grade more candidates and jobs, with more than one person grading, so the ranking numbers mean more.",
    "Stop rating neighbouring roles too highly, such as a QA job for a backend engineer.",
    "Speed up reading job posts, which is the slowest part on free limits.",
  ],
};
