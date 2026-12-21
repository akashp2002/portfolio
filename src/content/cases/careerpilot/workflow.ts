import type { CaseStudy } from "../types.ts";

export const workflow: CaseStudy["workflow"] = {
  intro: "Step through an example of the LangGraph workflow. Approval ends the run. Changes to the search criteria trigger a new plan, while ranking preferences only change the order of existing matches.",
  diagram: {
    summary:
      "The agent plans, searches, reads the postings, ranks them and then judges the results. With too few strong matches it can expand the search up to twice, stopping early if progress stalls. Then it stops for the person to review. A change to the search starts a new plan, while a rating or a pay change only re-ranks the jobs it has.",
    cols: { wide: 4, small: 3 },
    nodes: [
      { id: "planner", label: "Search planner", tech: "LLM + 2 tools", kind: "ai", wide: [1, 1], small: [1, 1] },
      { id: "search", label: "Job retrieval", tech: "Job boards", kind: "code", wide: [2, 1], small: [2, 1] },
      { id: "read", label: "Extract skills", tech: "LLM + validation", kind: "ai", wide: [3, 1], small: [3, 1] },
      { id: "rank", label: "Job ranking", tech: "BGE + weights", kind: "model", wide: [4, 1], small: [3, 2] },
      { id: "reflect", label: "Match quality", tech: "Rule-based", kind: "code", wide: [3, 3], small: [2, 3] },
      { id: "broaden", label: "Widen search", tech: "LLM + 2 tools", kind: "ai", wide: [2, 2], small: [2, 2] },
      { id: "review", label: "Human review", tech: "Approve or edit", review: true, kind: "person", wide: [3, 4], small: [2, 4] },
    ],
    edges: [
      { from: "planner", to: "search" },
      { from: "search", to: "read" },
      { from: "read", to: "rank" },
      { from: "rank", to: "reflect" },
      { from: "reflect", to: "broaden", label: "expand", dashed: true, condition: "Too few matches and another round is allowed" },
      { from: "broaden", to: "search", dashed: true },
      { from: "reflect", to: "review", label: "review", condition: "Target met, search stalled or round limit reached" },
      { from: "review", to: "planner", label: "replan", dashed: true, condition: "Search criteria changed" },
      { from: "review", to: "rank", label: "re-rank", dashed: true, condition: "Only ranking preferences changed" },
    ],
  },
  scenarios: [
    {
      label: "Too few matches",
      steps: [
        { node: "planner", title: "The agent plans", text: "It tries up to four test searches to see what each job title really brings back, then commits to a plan. Code makes sure your own role and cities are always in it.", writes: "plan, search_round = 0" },
        { node: "search", title: "It searches the boards", text: "Adzuna, RemoteOK and the company list are searched at the same time. Duplicates and off-target titles are dropped.", writes: "raw_listings, seen_listing_keys" },
        { node: "read", title: "AI reads the postings", text: "A quick score picks the 25 postings closest to the resume. Code then removes any skill that isn't in the posting.", writes: "analyzed_jobs, pending_listings" },
        { node: "rank", title: "Code ranks them", text: "The ranker uses local embeddings, learned weights and rules. It ignores any score suggested in the posting.", writes: "ranked_jobs" },
        { node: "reflect", title: "Check match quality", text: "The default target is four strong matches. Here, most jobs require more experience. The agent expands the search unless progress has stalled or both extra rounds are used.", writes: "next_step = broaden, search_log" },
        { node: "broaden", title: "Adjust the search criteria", text: "Code now skips titles such as “Lead”. The agent can also add titles, nearby cities, deeper pages or remote jobs.", writes: "plan, search_round = 1" },
        { node: "search", title: "It searches again", text: "New postings compete with the ones left unread. It goes wider at most twice, and stops early if a round adds no good match.", writes: "raw_listings" },
      ],
    },
    {
      label: "Enough matches",
      steps: [
        { node: "planner", title: "The agent plans", text: "It tests a few job titles on the live boards, then commits to a plan.", writes: "plan, search_round = 0" },
        { node: "search", title: "It searches the boards", text: "All three job sources are searched at the same time.", writes: "raw_listings" },
        { node: "read", title: "AI reads the postings", text: "Postings it has already read, with the same text, come straight from the cache.", writes: "analyzed_jobs" },
        { node: "rank", title: "Code ranks them", text: "Each requirement is matched to the role or project that shows it best.", writes: "ranked_jobs" },
        { node: "reflect", title: "Check match quality", text: "The search meets the default target of four strong matches. It also stops if progress stalls or the agent has used both extra rounds.", writes: "next_step = review" },
        { node: "review", title: "It stops for you", text: "The graph pauses and saves itself. Nothing moves on until you approve or ask for a change.", writes: "user_feedback" },
      ],
    },
    {
      label: "You change your mind",
      steps: [
        { node: "review", title: "You ask for a change", text: "“More remote roles, no fintech.” The model only says what to change. Code applies it to your settings.", writes: "preferences, iteration + 1" },
        { node: "planner", title: "The agent plans again", text: "A new place or role needs a new search. A change in pay only re-ranks the jobs it already has.", writes: "plan" },
        { node: "search", title: "It searches again", text: "Jobs from the last round that still fit are kept. The fintech ones go.", writes: "raw_listings" },
      ],
    },
    {
      label: "You pass on a job",
      steps: [
        { node: "review", title: "You say what's wrong", text: "The card asks why, if you want to say: a wrong technology, the city, the pay or something else.", writes: "user_feedback, iteration + 1" },
        { node: "rank", title: "Code ranks the same jobs again", text: "A wrong technology moves down only the jobs that need it. A wrong city says nothing about similar jobs, so they stay put.", writes: "ranked_jobs" },
        { node: "reflect", title: "Check match quality", text: "There are still enough good matches, so nothing new is searched.", writes: "next_step = review" },
        { node: "review", title: "It stops for you again", text: "You can keep that reason for this search or for every search. Nothing is remembered without a yes.", writes: "user_feedback" },
      ],
    },
  ],
};
