import { profile } from "@/content/profile";
import { linkTo } from "@/lib/links";
import { CopyEmail } from "./CopyEmail";
import { page, solidButton, textLink } from "./ui";

/** The end of every page. */
export function Contact() {
  return (
    <footer id="contact" className="scroll-mt-16 border-t border-line bg-panel">
      <div className={`${page} py-14 sm:py-20`}>
        <h2 className="max-w-4xl font-display text-5xl leading-[0.98] font-bold tracking-[-0.035em] text-balance sm:text-7xl">
          Hiring an AI engineer? Let's talk.
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed sm:text-xl">
          I'm looking for my next role, remote or relocating. Write to me at{" "}
          <a href={`mailto:${profile.email}`} className={textLink}>
            {profile.email}
          </a>
          .
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a {...linkTo(`mailto:${profile.email}`)} className={solidButton}>
            Email me
          </a>
          <CopyEmail email={profile.email} />
        </div>
        <ul className="mt-12 flex flex-wrap gap-x-6 border-t border-line pt-5">
          {[...profile.links, { label: "Resume (PDF)", href: profile.resumePath }].map((link) => (
            <li key={link.label}>
              <a href={link.href} target="_blank" rel="noopener" className={`${textLink} inline-flex min-h-11 items-center`}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
