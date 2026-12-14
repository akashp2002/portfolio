import type { MetadataRoute } from "next";
import { cases } from "@/content/cases";
import { siteUrl } from "@/content/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/about", ...cases.map(({ slug }) => `/work/${slug}`)].map((path) => ({ url: `${siteUrl}${path}` }));
}
