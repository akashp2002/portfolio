import { profile } from "@/content/profile";
import { ProfileActions } from "./ProfileActions";

export function Contact() {
  return (
    <section id="contact" className="pb-16 sm:pb-28">
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Contact</h2>
      <p className="mt-4 max-w-2xl text-lg leading-snug sm:text-xl">
        I'm looking for an AI engineer role, and I'm open to remote work or relocating. Email me at{" "}
        <a
          href={`mailto:${profile.email}`}
          className="text-accent underline decoration-2 underline-offset-4 transition-opacity hover:opacity-80"
        >
          {profile.email}
        </a>
        .
      </p>
      <div className="mt-8">
        <ProfileActions />
      </div>
    </section>
  );
}
