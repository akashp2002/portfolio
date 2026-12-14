import Link from "next/link";
import { page, solidButton } from "@/components/ui";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className={`${page} py-24 sm:py-36`}>
      <h1 className="font-display text-5xl font-bold tracking-tight sm:text-7xl">I couldn't find that page.</h1>
      <p className="mt-5 text-lg text-muted">The link may be old. My projects are all on the homepage.</p>
      <Link href="/#work" className={`${solidButton} mt-8`}>
        See my projects
      </Link>
    </section>
  );
}
