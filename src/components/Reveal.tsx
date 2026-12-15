"use client";

import { motion, useReducedMotion, type Transition, type Variants } from "framer-motion";
import type { ReactNode } from "react";

// Física única para todo el sitio (ui-design.md §6).
export const spring: Transition = { type: "spring", stiffness: 300, damping: 25 };

// Curva de desaceleración suave para revelados de texto y bloques.
export const ease = [0.22, 1, 0.36, 1] as const;

// Entrada al hacer scroll: sube, aparece y se enfoca desde un ligero desenfoque.
// Respeta prefers-reduced-motion.
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 32, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

// Contenedor con entrada escalonada para listas y cuadrículas.
export const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: spring },
};
