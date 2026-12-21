import { projects } from "@/content/projects";

const explanations = {
  ranking: {
    label: "What does NDCG@10 mean?",
    text: "It measures how well the ten highest-ranked jobs match a candidate. A good match counts more near the top. A score of 1 means the best possible ordering for the graded jobs.",
  },
  retrieval: {
    label: "How is retrieval measured?",
    text: "The report score counts questions where the correct report came first. The passage score checks for the exact section containing the evidence. Reranking uses a second model to reorder search results. Answer accuracy is tested separately.",
  },
};

export function MetricHelp({ slug }: { slug: string }) {
  const help = slug === projects.careerpilot.slug ? explanations.ranking
    : slug === projects.cloudflare.slug ? explanations.retrieval : null;
  if (!help) return null;
  return (
    <details className="mt-1 max-w-[56ch] text-sm">
      <summary className="w-fit cursor-pointer py-2 font-medium underline decoration-field underline-offset-4 hover:decoration-accent">
        {help.label}
      </summary>
      <p className="pb-2 leading-relaxed text-pretty">{help.text}</p>
    </details>
  );
}
