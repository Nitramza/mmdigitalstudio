"use client";

import { motion, useReducedMotion } from "framer-motion";
import { services, site } from "@/data/site";
import { spring, staggerContainer, staggerItem } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";

// Spotlight radial que sigue al cursor dentro de cada tarjeta (sin re-render: variables CSS).
function onCardMove(e: React.PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

export function Services() {
  const reduce = useReducedMotion();
  const copy = site.sections.services;

  return (
    <section
      id="servicios"
      aria-labelledby="servicios-titulo"
      className="mx-auto w-full max-w-[1600px] px-6 py-(--section-y) md:px-12 lg:px-16"
    >
      <SectionHeading id="servicios-titulo" eyebrow={copy.eyebrow} title={copy.title} intro={copy.intro} />

      {/* Bento Grid: 2+1 / 1+2 en escritorio, sin huecos. */}
      <motion.ul
        variants={staggerContainer}
        initial={reduce ? "show" : "hidden"}
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className="mt-14 grid grid-cols-1 gap-4 md:mt-20 md:grid-cols-3 md:gap-5"
      >
        {services.map((s) => (
          <motion.li
            key={s.id}
            variants={staggerItem}
            whileHover={reduce ? undefined : { y: -4, transition: spring }}
            onPointerMove={reduce ? undefined : onCardMove}
            className={`group relative isolate flex min-h-[18rem] flex-col justify-between overflow-hidden rounded-3xl border border-border bg-card p-7 transition-colors hover:border-primary/40 md:p-10 ${
              s.wide ? "md:col-span-2" : ""
            }`}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background:
                  "radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklab, var(--accent) 14%, transparent), transparent 70%)",
              }}
            />
            <div>
              <span
                aria-hidden
                className="mb-10 block h-px w-10 bg-accent transition-[width] duration-500 group-hover:w-20"
              />
              <h3 className="text-h3 font-semibold">{s.title}</h3>
              <p className={`mt-4 text-body text-muted ${s.wide ? "max-w-[52ch] md:text-lead" : "max-w-[40ch]"}`}>
                {s.text}
              </p>
            </div>
            <ul aria-label={`${copy.tagsLabel} ${s.title.toLowerCase()}`} className="mt-10 flex flex-wrap gap-2">
              {s.tags.map((t) => (
                <li
                  key={t}
                  className="rounded-full border border-border/80 bg-background px-3 py-1 text-small text-muted"
                >
                  {t}
                </li>
              ))}
            </ul>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}
