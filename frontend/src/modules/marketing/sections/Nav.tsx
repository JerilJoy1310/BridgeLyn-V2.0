import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { Brand } from "@bridgelyn/maya-kit";

const navLinks = [
  { to: "/#paradox", label: "Why now" },
  { to: "/product", label: "Product" },
  { to: "/product#mentorship", label: "Mentors" },
  { to: "/#recruiters", label: "Recruiters" },
];

export function Nav() {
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

  // When the hero is in view (top of page, not scrolled) the nav sits over
  // a dark hero — flip to a light/inverted theme. Once the user scrolls past
  // it, the nav background turns white and we revert to dark text.
  const onDark = !scrolled && !open;

  const linkClass = onDark
    ? "text-white/80 transition hover:text-white"
    : "text-slate-600 transition hover:text-bridgeink";

  const signInClass = onDark
    ? "rounded-lg px-3 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
    : "rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100";

  const ctaClass = onDark
    ? "rounded-lg bg-white px-4 py-2 text-sm font-semibold text-bridgeink transition hover:bg-white/90"
    : "rounded-lg bg-bridgeblue px-4 py-2 text-sm font-semibold text-white transition hover:bg-bridgeblue-600";

  const burgerClass = onDark
    ? "inline-flex h-11 w-11 items-center justify-center rounded-lg text-white hover:bg-white/10 md:hidden"
    : "inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 md:hidden";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all ${
        scrolled || open
          ? "border-b border-slate-200/70 bg-white/90 backdrop-blur"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 sm:px-6">
        <Link to="/" aria-label="Bridgelyn home" className="flex items-center">
          <Brand variant={onDark ? "light" : "dark"} />
        </Link>

        <nav className={`hidden items-center gap-8 text-sm font-medium md:flex ${linkClass}`}>
          {navLinks.map((l) => (
            <Link key={l.to} to={l.to} className="transition">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link to="/login" className={signInClass}>
            Sign in
          </Link>
          <Link to="/register/student" className={ctaClass}>
            Get started
          </Link>
        </div>

        <button
          type="button"
          className={burgerClass}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="drawer"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="border-t border-slate-200 bg-white md:hidden"
          >
            <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4 text-base font-medium text-slate-700">
              {navLinks.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  className="rounded-lg px-3 py-3 transition hover:bg-slate-100"
                >
                  {l.label}
                </Link>
              ))}
              <div className="mt-3 grid gap-2">
                <Link
                  to="/login"
                  className="flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700"
                >
                  Sign in
                </Link>
                <Link
                  to="/register/student"
                  className="flex min-h-[44px] items-center justify-center rounded-lg bg-bridgeblue px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Get started as a student
                </Link>
                <Link
                  to="/apply/mentor"
                  className="flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700"
                >
                  Apply to mentor
                </Link>
                <Link
                  to="/register/recruiter"
                  className="flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700"
                >
                  Hire verified talent
                </Link>
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
