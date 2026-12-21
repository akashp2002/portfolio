import { ProjectTour } from "@/components/ProjectTour";
import { AskMe } from "@/components/AskMe";
import { Hero } from "@/components/Hero";
import { MoreWork } from "@/components/MoreWork";
import { Principles } from "@/components/Principles";
import { Snapshot } from "@/components/Snapshot";
import { Work } from "@/components/Work";

export default function Home() {
  return (
    <ProjectTour>
      <Hero />
      <Work />
      <Principles />
      <Snapshot />
      <AskMe />
      <MoreWork />
    </ProjectTour>
  );
}
