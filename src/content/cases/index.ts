import { careerpilot } from "./careerpilot.ts";
import { cloudflare } from "./cloudflare.ts";
import { codesense } from "./codesense.ts";
import type { CaseStudy } from "./types.ts";

export const cases: CaseStudy[] = [careerpilot, cloudflare, codesense];
export const findCase = (slug: string) => cases.find((item) => item.slug === slug);
export type { CaseStudy } from "./types.ts";
