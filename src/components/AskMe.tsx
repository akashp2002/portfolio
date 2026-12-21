import { bigHeading } from "./ui";
import { AiBox } from "./AiBox";

export function AskMe() {
  return (
    <AiBox>
      <h2 className={bigHeading}>Ask AI about me</h2>
      <p className="mt-4 max-w-[44ch] text-lg leading-relaxed text-pretty">
        Ask about my work or availability. Follow the links to verify the answers.
      </p>
    </AiBox>
  );
}
