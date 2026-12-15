"use client";

import { motion, useReducedMotion } from "framer-motion";
import { differentiators, site } from "@/data/site";
import { Reveal, staggerContainer, staggerItem } from "@/components/Reveal";

export function Nosotros() {
  const reduce = useReducedMotion();
  const copy = site.sections.about;

  return (
    <section
      id="nosotros"
      aria-labelledby="nosotros-titulo"
      className="mx-auto w-full max-w-[1600px] px-6 py-(--section-y) md:px-12 lg:px-16"
    >
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-6">
          <p className="mb-5 flex items-center gap-3 text-eyebrow font-medium text-accent-ink uppercase">
            <span aria-hidden className="h-px w-8 bg-accent" />
            {copy.eyebrow}
          </p>
          <h2 id="nosotros-titulo" className="max-w-[18ch] text-h2 font-semibold text-balance">
            {copy.title}
          </h2>
          <p className="mt-6 max-w-[46ch] text-lead text-muted">{copy.intro}</p>
        </Reveal>

        <motion.ul
          variants={staggerContainer}
          initial={reduce ? "show" : "hidden"}
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          className="divide-y divide-border border-y border-border lg:col-span-6 lg:self-end"
        >
          {differentiators.map((item) => (
            <motion.li key={item} variants={staggerItem} className="flex items-start gap-5 py-6 md:py-7">
              <span aria-hidden className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rotate-45 bg-accent" />
              <span className="text-lead text-ink">{item}</span>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
