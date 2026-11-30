import { Link } from "react-router-dom";

import { Brand } from "@bridgelyn/maya-kit";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6 sm:py-12">
        <div className="max-w-sm">
          <Brand subtitle="Connecting Ambition With Experience" />
          <p className="mt-4 text-sm text-slate-500">
            The AI-powered student operating system. India-first, globally aware.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-6 text-sm sm:grid-cols-3 sm:gap-12">
          <FooterCol heading="Product">
            <Link to="/product" className="hover:text-bridgeink">Our product</Link>
            <Link to="/product#mentorship" className="hover:text-bridgeink">Mentorship</Link>
            <Link to="/#paradox" className="hover:text-bridgeink">Why now</Link>
          </FooterCol>
          <FooterCol heading="For you">
            <Link to="/register/student" className="hover:text-bridgeink">Students</Link>
            <Link to="/apply/mentor" className="hover:text-bridgeink">Mentors</Link>
            <Link to="/register/recruiter" className="hover:text-bridgeink">Recruiters</Link>
          </FooterCol>
          <FooterCol heading="Company">
            <a href="mailto:hello@bridgelyn.in" className="hover:text-bridgeink">Contact</a>
            <Link to="/login" className="hover:text-bridgeink">Sign in</Link>
          </FooterCol>
        </div>
      </div>
      <div className="border-t border-slate-200">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Bridgelyn. All rights reserved.</span>
          <span className="italic">
            “Every student deserves visibility. Every opportunity deserves verified talent.”
          </span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
        {heading}
      </p>
      <div className="flex flex-col gap-2 text-slate-600">{children}</div>
    </div>
  );
}
