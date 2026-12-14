import { AskMe } from "@/components/AskMe";
import { Hero } from "@/components/Hero";
import { MoreWork } from "@/components/MoreWork";
import { Principles } from "@/components/Principles";
import { Snapshot } from "@/components/Snapshot";
import { Work } from "@/components/Work";

export default function Home() {
  return (
    <>
      <Hero />
      <Snapshot />
      <Work />
      <AskMe />
      <Principles />
      <MoreWork />
    </>
  );
}
