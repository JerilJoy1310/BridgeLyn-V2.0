import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { Brand, LanguageSwitcher, useTranslation, type TFunction } from "@bridgelyn/maya-kit";

const navLinks = (t: TFunction) => [
  { to: "/#paradox", label: t("Why now") },
  { to: "/product", label: t("Product") },
  { to: "/product#mentorship", label: t("Mentors") },
  { to: "/#recruiters", label: t("Recruiters") },
];

interface NavProps {
  /** `dark` for pages that open on a dark band (the home gate). */
  tone?: "light" | "dark";
}

export function Nav({ tone = "light" }: NavProps) {
  const { t } = useTranslation("marketing");
  const links = navLinks(t);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // Close the mobile drawer on any route change (incl. browser back/forward).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [location]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [open]);

  // Light pages get ink text; the dark home gate gets white text and a mint CTA.
  const dark = tone === "dark";
  const linkClass = dark
    ? "uppercase tracking-[0.08em] text-[13px] font-bold text-white/80 transition hover:text-white"
    : "text-bridgeink/80 transition hover:text-bridgeink";
  const signInClass = dark
    ? "inline-flex min-h-[44px] items-center rounded-full px-4 text-sm font-bold uppercase tracking-[0.06em] text-white transition hover:bg-white/10"
    : "inline-flex min-h-[44px] items-center rounded-full px-4 text-sm font-medium text-bridgeink transition hover:bg-bridgecanvas-200";
  const ctaClass = dark
    ? "inline-flex min-h-[44px] items-center rounded-full bg-bridgeaction-300 px-5 text-sm font-extrabold uppercase tracking-[0.06em] text-bridgeink transition hover:bg-white"
    : "inline-flex min-h-[44px] items-center rounded-full bg-bridgeaction px-5 text-sm font-semibold text-white transition hover:bg-bridgeaction-700";
  const burgerClass = dark
    ? "inline-flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/10 md:hidden"
    : "inline-flex h-11 w-11 items-center justify-center rounded-full text-bridgeink hover:bg-bridgecanvas-200 md:hidden";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all ${
        scrolled || open
          ? dark
            ? "border-b border-white/10 bg-[#08160F]/90 backdrop-blur"
            : "border-b border-bridgecanvas-300/70 bg-bridgecanvas/90 backdrop-blur"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 sm:px-6">
        <Link to="/" aria-label={t("Bridgelyn home")} className="flex items-center">
          <Brand variant={dark ? "light" : "dark"} component="span" />
        </Link>

        <nav className={`hidden items-center gap-8 text-sm font-medium md:flex ${linkClass}`}>
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="transition">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <LanguageSwitcher display="label" onDark={dark} />
          <Link to="/login" className={signInClass}>
            {t("Sign in")}
          </Link>
          <Link to="/register/student" className={ctaClass}>
            {t("Get started")}
          </Link>
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <LanguageSwitcher display="icon" onDark={dark} />
          <button
            type="button"
            className={burgerClass}
            aria-label={open ? t("Close menu") : t("Open menu")}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="drawer"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="border-t border-bridgecanvas-300 bg-bridgecanvas md:hidden"
          >
            <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4 text-base font-medium text-bridgeink">
              {links.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  className="rounded-lg px-3 py-3 transition hover:bg-bridgecanvas-200"
                >
                  {l.label}
                </Link>
              ))}
              <div className="mt-3 grid gap-2">
                <Link
                  to="/login"
                  className="flex min-h-[44px] items-center justify-center rounded-full border border-bridgeink/40 px-4 py-2.5 text-sm font-medium text-stone-700"
                >
                  {t("Sign in")}
                </Link>
                <Link
                  to="/register/student"
                  className="flex min-h-[44px] items-center justify-center rounded-full bg-bridgeaction px-4 py-2.5 text-sm font-semibold text-white"
                >
                  {t("Get started as a student")}
                </Link>
                <Link
                  to="/apply/mentor"
                  className="flex min-h-[44px] items-center justify-center rounded-full border border-bridgeink/40 px-4 py-2.5 text-sm font-medium text-stone-700"
                >
                  {t("Apply to mentor")}
                </Link>
                <Link
                  to="/register/recruiter"
                  className="flex min-h-[44px] items-center justify-center rounded-full border border-bridgeink/40 px-4 py-2.5 text-sm font-medium text-stone-700"
                >
                  {t("Hire verified talent")}
                </Link>
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
