// Single source of truth for the facts on the site, taken from the resume.
// Never add a phone number here: everything in this file is public.

export const headlineLines = ["I build and test", "AI agents."] as const;

export const profile = {
  name: "Akash P",
  cgpa: 8.84,
  location: "Kannur, Kerala",
  role: "AI engineer",
  headline: headlineLines.join(" "),
  pitch: "I independently built three AI systems, evaluated their behavior and deployed two as public demos.",
  openTo: "Available now for remote work or relocation",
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
