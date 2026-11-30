import type { ReactNode } from "react";

import { Footer } from "./Footer";
import { Nav } from "./Nav";

export const CONTACT_EMAIL = "hello@bridgelyn.in";

export interface LegalSection {
  /** Anchor id, so a section can be linked directly (e.g. /privacy#google). */
  id: string;
  heading: string;
  body: ReactNode;
}

interface LegalLayoutProps {
  title: string;
  updated: string;
  intro: ReactNode;
  sections: LegalSection[];
}

/**
 * Shared layout for the legal pages: one readable column with numbered
 * sections, inside the same nav and footer as the rest of the public site.
 */
export function LegalLayout({ title, updated, intro, sections }: LegalLayoutProps) {
  return (
    <div className="bg-bridgecanvas">
      <Nav />
      <main className="px-5 pb-16 pt-28 text-bridgeink sm:px-6 sm:pb-20 sm:pt-36">
        <article className="mx-auto max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bridgeaction-700">
            Legal
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight text-bridgeink sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 text-sm text-bridgemuted">Last updated: {updated}</p>
          <div className="mt-6 space-y-4 text-base leading-relaxed">{intro}</div>
          <ol className="mt-10 space-y-10">
            {sections.map((section, index) => (
              <li key={section.id} id={section.id} className="scroll-mt-28">
                <h2 className="text-xl font-semibold text-bridgeink sm:text-2xl">
                  {index + 1}. {section.heading}
                </h2>
                <div className="mt-3 space-y-3 text-base leading-relaxed [&_a]:font-medium [&_a]:text-bridgeaction-700 [&_a]:underline [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                  {section.body}
                </div>
              </li>
            ))}
          </ol>
        </article>
      </main>
      <Footer />
    </div>
  );
}

export function ContactLink() {
  return <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
}
