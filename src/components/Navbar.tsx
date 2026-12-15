"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { navItems, site } from "@/data/site";
import { spring } from "@/components/Reveal";

// Barra superior fija. Resalta la sección activa, añade fondo al hacer scroll
// y en móvil despliega un menú accesible (Escape cierra, el foco vuelve al botón).
export function Navbar() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  const [active, setActive] = useState<string>("inicio");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const sections = navItems
      .map((n) => document.getElementById(n.id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));

    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  // Escape cierra el menú; al pasar a escritorio se cierra solo.
  useEffect(() => {
    if (!open) return;
    firstLinkRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    const mq = window.matchMedia("(min-width: 768px)");
    const onMq = () => mq.matches && close(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open, close]);

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        solid ? "border-border bg-card/90 backdrop-blur-md" : "border-transparent"
      }`}
    >
      {/* Progreso de lectura: línea bronce bajo la barra. */}
      <motion.span
        aria-hidden
        className="absolute inset-x-0 -bottom-px h-px origin-left bg-accent"
        style={{ scaleX: reduce ? scrollYProgress : progress }}
      />

      <a
        href="#contenido"
        className="sr-only rounded-lg bg-primary px-4 py-3 text-small font-medium text-on-primary focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        {site.skipLink}
      </a>

      <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between gap-6 px-6 md:h-[4.5rem] md:px-12 lg:px-16">
        <a href="#inicio" className="flex min-h-11 items-center gap-2.5 text-body font-semibold tracking-tight">
          <span aria-hidden className="h-2 w-2 rotate-45 bg-accent" />
          {site.name}
        </a>

        <nav aria-label={site.nav.label} className="hidden md:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? "location" : undefined}
                    className={`relative inline-flex min-h-11 items-center px-3.5 text-small font-medium transition-colors ${
                      isActive ? "text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    {item.label}
                    {isActive ? (
                      <motion.span
                        layoutId="nav-indicator"
                        aria-hidden
                        transition={reduce ? { duration: 0 } : spring}
                        className="absolute inset-x-3.5 bottom-2 h-px bg-accent"
                      />
                    ) : null}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="#contacto"
            className="hidden min-h-11 items-center rounded-full bg-primary px-5 text-small font-medium text-on-primary transition-colors hover:bg-primary-hover sm:inline-flex"
          >
            {site.nav.cta}
          </a>
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? site.nav.closeMenu : site.nav.openMenu}
            onClick={() => setOpen((v) => !v)}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card md:hidden"
          >
            <span aria-hidden className="relative block h-3 w-5">
              <span
                className={`absolute left-0 h-px w-5 bg-ink transition-transform duration-300 ${
                  open ? "top-1.5 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 h-px w-5 bg-ink transition-transform duration-300 ${
                  open ? "top-1.5 -rotate-45" : "top-3"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            id="menu-movil"
            aria-label={site.nav.label}
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={spring}
            className="border-t border-border bg-card md:hidden"
          >
            <ul className="flex flex-col px-6 py-4">
              {navItems.map((item, i) => {
                const isActive = active === item.id;
                return (
                  <li key={item.id}>
                    <a
                      ref={i === 0 ? firstLinkRef : undefined}
                      href={`#${item.id}`}
                      aria-current={isActive ? "location" : undefined}
                      onClick={() => close(false)}
                      className={`flex min-h-12 items-center justify-between border-b border-border text-lead font-medium ${
                        isActive ? "text-ink" : "text-muted"
                      }`}
                    >
                      {item.label}
                      {isActive ? <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" /> : null}
                    </a>
                  </li>
                );
              })}
            </ul>
            <div className="px-6 pb-6">
              <a
                href="#contacto"
                onClick={() => close(false)}
                className="flex min-h-12 items-center justify-center rounded-full bg-primary text-body font-medium text-on-primary"
              >
                {site.nav.cta}
              </a>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
