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

  // Every marketing page opens on the light canvas (ADR-025), so the nav is always the
  // light variant; it gains a frosted ground once the page scrolls.
  const linkClass = "text-bridgeink/80 transition hover:text-bridgeink";
  const signInClass =
    "inline-flex min-h-[44px] items-center rounded-full px-4 text-sm font-medium text-bridgeink transition hover:bg-bridgecanvas-200";
  const ctaClass =
    "inline-flex min-h-[44px] items-center rounded-full bg-bridgeaction px-5 text-sm font-semibold text-white transition hover:bg-bridgeaction-700";
  const burgerClass =
    "inline-flex h-11 w-11 items-center justify-center rounded-full text-bridgeink hover:bg-bridgecanvas-200 md:hidden";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all ${
        scrolled || open
          ? "border-b border-bridgecanvas-300/70 bg-bridgecanvas/90 backdrop-blur"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 sm:px-6">
        <Link to="/" aria-label="Bridgelyn home" className="flex items-center">
          <Brand variant="dark" component="span" />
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
            className="border-t border-bridgecanvas-300 bg-bridgecanvas md:hidden"
          >
            <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4 text-base font-medium text-bridgeink">
              {navLinks.map((l) => (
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
                  Sign in
                </Link>
                <Link
                  to="/register/student"
                  className="flex min-h-[44px] items-center justify-center rounded-full bg-bridgeaction px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Get started as a student
                </Link>
                <Link
                  to="/apply/mentor"
                  className="flex min-h-[44px] items-center justify-center rounded-full border border-bridgeink/40 px-4 py-2.5 text-sm font-medium text-stone-700"
                >
                  Apply to mentor
                </Link>
                <Link
                  to="/register/recruiter"
                  className="flex min-h-[44px] items-center justify-center rounded-full border border-bridgeink/40 px-4 py-2.5 text-sm font-medium text-stone-700"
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
