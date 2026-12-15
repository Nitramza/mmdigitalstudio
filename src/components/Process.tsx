"use client";

import { motion, useReducedMotion } from "framer-motion";
import { process, site } from "@/data/site";
import { spring, staggerContainer, staggerItem } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";

export function Process() {
  const reduce = useReducedMotion();
  const copy = site.sections.process;

  return (
    <section id="proceso" aria-labelledby="proceso-titulo" className="border-y border-border bg-card">
      <div className="mx-auto w-full max-w-[1600px] px-6 py-(--section-y) md:px-12 lg:px-16">
        <SectionHeading id="proceso-titulo" eyebrow={copy.eyebrow} title={copy.title} intro={copy.intro} />

        <div className="relative mt-14 md:mt-20">
          {/* Línea de tiempo: vertical en móvil, horizontal en escritorio. */}
          <motion.span
            aria-hidden
            className="absolute top-0 bottom-0 left-[0.3125rem] w-px origin-top bg-border md:hidden"
            initial={reduce ? false : { scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ ...spring, stiffness: 60 }}
          />
          <motion.span
            aria-hidden
            className="absolute top-[0.3125rem] right-0 left-0 hidden h-px origin-left bg-border md:block"
            initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ ...spring, stiffness: 60 }}
          />

          <motion.ol
            variants={staggerContainer}
            initial={reduce ? "show" : "hidden"}
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            className="relative grid grid-cols-1 gap-10 md:grid-cols-4 md:gap-8"
          >
            {process.map((step) => (
              <motion.li key={step.title} variants={staggerItem} className="relative pl-9 md:pt-12 md:pl-0">
                <span
                  aria-hidden
                  className="absolute top-1.5 left-0 h-2.5 w-2.5 rounded-full border-2 border-accent bg-card md:top-0"
                />
                <h3 className="text-h3 font-semibold">{step.title}</h3>
                <p className="mt-3 max-w-[34ch] text-body text-muted">{step.text}</p>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </div>
    </section>
  );
}
