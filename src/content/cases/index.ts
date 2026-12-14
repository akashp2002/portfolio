import { careerpilot } from "./careerpilot";
import { cloudflare } from "./cloudflare";
import { codesense } from "./codesense";
import type { CaseStudy } from "./types";

export const cases: CaseStudy[] = [careerpilot, cloudflare, codesense];
export const findCase = (slug: string) => cases.find((item) => item.slug === slug);
export type { CaseStudy } from "./types";
