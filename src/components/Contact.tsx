"use client";

import { motion, useReducedMotion } from "framer-motion";
import { site } from "@/data/site";
import { Reveal } from "@/components/Reveal";

export function Contact() {
  const reduce = useReducedMotion();
  const copy = site.sections.contact;
  return (
    <section
      id="contacto"
      aria-labelledby="contacto-titulo"
      className="mx-auto w-full max-w-[1600px] px-6 pb-(--section-y) md:px-12 lg:px-16"
    >
      <Reveal>
        <div className="on-primary relative overflow-hidden rounded-[2rem] bg-primary px-7 py-16 text-on-primary md:px-16 md:py-24 lg:px-20">
          {/* Halo bronce que deriva lentamente: el 3% de acento en movimiento. */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -top-1/2 -right-1/4 h-[140%] w-[80%]"
            style={{
              background:
                "radial-gradient(closest-side, color-mix(in oklab, var(--accent) 28%, transparent), transparent)",
            }}
            animate={reduce ? undefined : { x: [0, -40, 0], y: [0, 30, 0] }}
            transition={reduce ? undefined : { duration: 14, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className="relative grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="mb-5 flex items-center gap-3 text-eyebrow font-medium text-accent uppercase">
                <span aria-hidden className="h-px w-8 bg-accent" />
                {copy.eyebrow}
              </p>
              <h2 id="contacto-titulo" className="max-w-[16ch] text-h2 font-semibold text-balance">
                {copy.title}
              </h2>
              <p className="mt-6 max-w-[44ch] text-lead text-on-primary/80">{copy.intro}</p>
            </div>
            <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end">
              <a
                href={`mailto:${site.contact.email}`}
                className="group inline-flex min-h-12 max-w-full items-center gap-3 rounded-full bg-on-primary px-7 text-body font-medium break-all text-primary transition-transform hover:-translate-y-0.5"
              >
                {site.contact.email}
                <span aria-hidden className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </a>
              <a
                href="#servicios"
                className="inline-flex min-h-11 items-center text-small font-medium text-on-primary/80 underline decoration-on-primary/30 underline-offset-[6px] transition-colors hover:text-on-primary hover:decoration-accent"
              >
                {copy.secondaryCta}
              </a>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
