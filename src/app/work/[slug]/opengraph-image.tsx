import { cases, findCase } from "@/content/cases";
import { profile } from "@/content/profile";
import { shareImage, shareSize } from "@/lib/share-image";

export const alt = "Case study";
export const size = shareSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return cases.map(({ slug }) => ({ slug }));
}

export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const study = findCase((await params).slug)!;
  return shareImage({ title: study.title, line: study.line, figure: study.card.figure, color: study.color, foot: `${profile.name}, ${profile.role}` });
}
