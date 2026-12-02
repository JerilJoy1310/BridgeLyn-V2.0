import { Link } from "react-router-dom";

import { Brand, useTranslation } from "@bridgelyn/maya-kit";

import { Backdrop } from "./Backdrop";

export function Footer() {
  const { t } = useTranslation("marketing");
  return (
    <footer className="relative isolate overflow-hidden bg-bridgedeep text-white">
      <Backdrop tone="dark" arcs="bottom-right" />
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6 sm:py-12">
        <div className="max-w-sm">
          <Brand variant="light" align="left" component="div" subtitle={t("Connecting Ambition With Experience")} />
          <p className="mt-4 text-sm text-white/70">
            {t("The AI-powered student operating system. India-first, globally aware.")}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-6 text-sm sm:grid-cols-3 sm:gap-12">
          <FooterCol heading={t("Product")}>
            <Link to="/product" className="hover:text-white">{t("Our product")}</Link>
            <Link to="/product#mentorship" className="hover:text-white">{t("Mentorship")}</Link>
            <Link to="/#paradox" className="hover:text-white">{t("Why now")}</Link>
          </FooterCol>
          <FooterCol heading={t("For you")}>
            <Link to="/register/student" className="hover:text-white">{t("Students")}</Link>
            <Link to="/apply/mentor" className="hover:text-white">{t("Mentors")}</Link>
            <Link to="/register/recruiter" className="hover:text-white">{t("Recruiters")}</Link>
          </FooterCol>
          <FooterCol heading={t("Company")}>
            <a href="mailto:hello@bridgelyn.in" className="hover:text-white">{t("Contact")}</a>
            <Link to="/privacy" className="hover:text-white">{t("Privacy")}</Link>
            <Link to="/terms" className="hover:text-white">{t("Terms")}</Link>
            <Link to="/login" className="hover:text-white">{t("Sign in")}</Link>
          </FooterCol>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <span>{t("© {{year}} Bridgelyn. All rights reserved.", { year: new Date().getFullYear() })}</span>
          <span className="italic">
            {t("“Every student deserves visibility. Every opportunity deserves verified talent.”")}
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
      <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
        {heading}
      </p>
      <div className="flex flex-col gap-2 text-white/80">{children}</div>
    </div>
  );
}
