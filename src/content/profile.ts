// Single source of truth for the facts on the site, taken from the resume.
// Never add a phone number here: everything in this file is public.

export const profile = {
  name: "Akash P",
  role: "AI engineer",
  pitch: "I build LLM applications, measure how well they work, and ship them.",
  background:
    "MCA graduate (2026) from Kannur, Kerala. Open to remote work and to relocating.",
  email: "akashp4010@gmail.com",
  resumePath: "/Akash_P_Resume.pdf",
  links: [
    { label: "GitHub", href: "https://github.com/akashp2002" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/akash-p-a80255291/" },
    { label: "LeetCode", href: "https://leetcode.com/u/akashp_2002/" },
  ],
};

export const improvements = [
  {
    before: "0.68",
    after: "0.94",
    what: "Job ranking quality (NDCG@10)",
    project: "CareerPilot AI",
    slug: "careerpilot",
  },
  {
    before: "92.5%",
    after: "96.9%",
    what: "Questions where the right source ranks first",
    project: "Cloudflare Incident Assistant",
    slug: "cloudflare-assistant",
  },
  {
    before: "13.8 s",
    after: "3.5 s",
    what: "Reranking time per question, on CPU",
    project: "Cloudflare Incident Assistant",
    slug: "cloudflare-assistant",
  },
];
