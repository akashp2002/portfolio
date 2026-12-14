import { profile } from "@/content/profile";
import { CopyEmail } from "./CopyEmail";

/** Resume button, email button and profile links. Used at the top and bottom of the page. */
export function ProfileActions() {
  return (
    <>
      <div className="flex flex-wrap gap-3">
        <a
          href={profile.resumePath}
          target="_blank"
          rel="noopener"
          className="inline-flex min-h-12 items-center rounded-md bg-accent px-5 font-medium text-on-accent transition-opacity hover:opacity-90"
        >
          View resume
        </a>
        <CopyEmail email={profile.email} />
      </div>
      <ul className="mt-4 -ml-2 flex flex-wrap">
        {profile.links.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-11 items-center px-2 underline decoration-line decoration-2 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
