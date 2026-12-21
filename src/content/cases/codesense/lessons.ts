import type { CaseStudy } from "../types.ts";

export const lessons: CaseStudy["lessons"] = {
  learned: [
    { title: "Rules first, AI second", text: "If a rename can be read straight from the request, an agent only adds ways to fail." },
    { title: "Limits belong in the tools", text: "A prompt can ask an agent to behave. A server that refuses the call makes sure of it." },
    { title: "A second copy of the truth gets old", text: "A graph is only as fresh as its last index, so chat answers about impact read the source directly." },
  ],
  next: [
    "Run the repository's own tests before offering a diff for approval.",
    "Measure search accuracy with a test set, as I did for the Cloudflare assistant.",
    "Support more than renames and exact edits, such as moving or extracting functions.",
  ],
};
