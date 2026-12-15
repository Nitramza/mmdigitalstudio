"use client";

import { motion, useReducedMotion } from "framer-motion";
import { services, site } from "@/data/site";
import { spring, staggerContainer, staggerItem } from "@/components/Reveal";
import { CosmicField } from "@/components/CosmicField";

export function Hero() {
  const reduce = useReducedMotion();

  return (
    <section
      id="inicio"
      aria-labelledby="inicio-titulo"
      className="relative flex min-h-[100svh] flex-col overflow-hidden"
    >
      <CosmicField />

      {/* Núcleo de luz bronce detrás de la esfera: misma posición que el centro de la constelación. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-[42%] right-[-10%] h-[120%] w-[90%] -translate-y-1/2 md:top-1/2 md:left-[72%] md:right-auto md:w-[80%] md:-translate-x-1/2"
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in oklab, var(--accent) 16%, transparent), transparent)",
        }}
        initial={reduce ? false : { opacity: 0.6, scale: 0.96 }}
        animate={reduce ? undefined : { opacity: [0.6, 1, 0.6], scale: [0.96, 1.04, 0.96] }}
        transition={reduce ? undefined : { duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        variants={staggerContainer}
        initial={reduce ? "show" : "hidden"}
        animate="show"
        className="relative mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-center px-6 pt-32 pb-16 md:px-12 lg:px-16"
      >
        <h1 id="inicio-titulo" className="max-w-[16ch] text-display font-semibold">
          {site.hero.title.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.06em]">
              <motion.span
                className="block"
                initial={reduce ? false : { y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ ...spring, delay: 0.1 + i * 0.08 }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.div
          variants={staggerItem}
          className="mt-10 grid max-w-5xl grid-cols-1 gap-8 md:mt-12 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-16"
        >
          <p className="max-w-[46ch] text-lead text-muted">{site.hero.text}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              href="#contacto"
              className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-primary px-7 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover"
            >
              {site.hero.primaryCta}
              <span aria-hidden className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </a>
            <a
              href="#servicios"
              className="inline-flex min-h-12 items-center text-body font-medium text-ink underline decoration-border decoration-1 underline-offset-[6px] transition-colors hover:decoration-accent"
            >
              {site.hero.secondaryCta}
            </a>
          </div>
        </motion.div>
      </motion.div>

      {/* Índice de servicios: orienta al visitante sin inventar prueba social. */}
      <motion.div
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ ...spring, delay: 0.5 }}
        className="relative border-t border-border"
      >
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 px-6 py-6 md:flex-row md:items-center md:gap-10 md:px-12 lg:px-16">
          <p className="text-eyebrow font-medium text-accent-ink uppercase">{site.hero.indexLabel}</p>
          <ul className="flex flex-wrap gap-x-8 gap-y-2">
            {services.map((s) => (
              <li key={s.id} className="text-small text-muted">
                {s.title}
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </section>
  );
}
