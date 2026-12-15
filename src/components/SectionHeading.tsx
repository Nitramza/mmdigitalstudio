"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ease, Reveal } from "@/components/Reveal";

// Encabezado de sección: la línea bronce se dibuja, las palabras del título suben
// desde una máscara y la entrada opcional aparece al lado en escritorio.
export function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  const reduce = useReducedMotion();
  const words = title.split(" ");

  return (
    <Reveal className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
      <div className="lg:col-span-7">
        <p className="mb-5 flex items-center gap-3 text-eyebrow font-medium text-accent-ink uppercase">
          <motion.span
            aria-hidden
            className="h-px w-8 origin-left bg-accent"
            initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease }}
          />
          {eyebrow}
        </p>
        <h2 id={id} className="max-w-[20ch] text-h2 font-semibold text-balance">
          {words.map((word, i) => (
            <span key={`${word}-${i}`} className="mr-[0.25em] inline-block overflow-hidden pb-[0.08em] align-top">
              <motion.span
                className="inline-block"
                initial={reduce ? false : { y: "110%" }}
                whileInView={{ y: "0%" }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.06 * i, ease }}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </h2>
      </div>
      {intro ? (
        <p className="max-w-[46ch] text-lead text-muted lg:col-span-5 lg:justify-self-end">{intro}</p>
      ) : null}
    </Reveal>
  );
}
