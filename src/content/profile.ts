// Single source of truth for the facts on the site, taken from the resume.
// Never add a phone number here: everything in this file is public.

export const profile = {
  name: "Akash P",
  role: "AI engineer",
  headline: "I build AI agents that can prove their answers.",
  pitch: "I build AI agents and RAG systems, measure how well they work, and run them in production.",
  openTo: "Available now for AI engineer roles, remote or relocating",
  email: "akashp4010@gmail.com",
  resumePath: "/Akash_P_Resume.pdf",
  links: [
    { label: "GitHub", href: "https://github.com/akashp2002" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/akash-p-a80255291/" },
    { label: "LeetCode", href: "https://leetcode.com/u/akashp_2002/" },
  ],
};

/** Set by Vercel when the site is deployed, so links in previews and the sitemap are right. */
export const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";
