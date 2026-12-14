import { Background } from "@/components/Background";
import { Contact } from "@/components/Contact";
import { Hero } from "@/components/Hero";
import { Projects } from "@/components/Projects";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-5 sm:px-8">
      <Hero />
      <Projects />
      <Background />
      <Contact />
    </main>
  );
}
