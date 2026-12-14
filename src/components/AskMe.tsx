import { AiBox } from "./AiBox";
import { bigHeading } from "./ui";

export function AskMe() {
  return (
    <AiBox>
      <h2 className={bigHeading}>Ask AI about me</h2>
      <p className="mt-5 max-w-md text-lg leading-relaxed text-pretty sm:text-xl">
        Ask about my skills, projects or education. Or paste a job description to see where I fit and where I don't.
      </p>
      <p className="mt-4 max-w-md leading-relaxed text-muted text-pretty">
        It only knows my resume and projects, and code checks the numbers and tools it names. When it doesn't know, it
        gives you my email.
      </p>
    </AiBox>
  );
}
