import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import type { ReactNode } from "react";
import { ChatBubble } from "@/components/chat/ChatBubble";
import { ChatProvider } from "@/components/chat/ChatProvider";
import { Contact } from "@/components/Contact";
import { Header } from "@/components/Header";
import { readyAnswers } from "@/content/answers";
import { profile, siteUrl } from "@/content/profile";
import { sampleDraft, sampleJob } from "@/content/sample-job";
import { readyAnswer } from "@/lib/ask/check";
import { checkDraft } from "@/lib/fit/check";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${profile.name}, ${profile.role}`, template: `%s | ${profile.name}` },
  description: `${profile.pitch} ${profile.openTo}.`,
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: `${profile.name}, ${profile.role}`, locale: "en_US", url: "./" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#f8f8f7", interactiveWidget: "resizes-content" };

// Runs before the page is painted, so a saved dark theme never flashes light.
const theme = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark"}catch{}`;

// Worked out on the server, so the fact list never has to be sent to the browser.
const ready = readyAnswers.map(({ question }) => ({ question, reply: readyAnswer(question)! }));
const sample = checkDraft(sampleDraft, sampleJob).requirements;

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  description: profile.pitch,
  url: siteUrl,
  sameAs: profile.links.map((link) => link.href),
  knowsAbout: ["AI agents", "Retrieval-augmented generation", "LLM evaluation", "LangGraph", "Model Context Protocol"],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`${geist.variable} ${bricolage.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
      </head>
      <body className="font-sans antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        <ChatProvider email={profile.email} ready={ready} sample={sample}>
          <Header />
          <main id="main">{children}</main>
          <Contact />
          <ChatBubble />
        </ChatProvider>
      </body>
    </html>
  );
}
