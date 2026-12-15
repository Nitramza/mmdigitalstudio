"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { WORLD_COLS, WORLD_ROWS, WORLD_ROWS_DATA } from "@/data/worldMask";

// Campo cósmico: una esfera 3D de constelación que se arma, rota y explota
// en partículas que se apagan hasta formar un cielo de estrellas.
// Sobre el cielo, un mapa del mundo en puntos con México resaltado.
// Canvas 2D con proyección propia (sin dependencias). Respeta prefers-reduced-motion.

const SPHERE_N = 170;
const SKY_N = 260;
const EXPLODE_AT = 3.4; // segundos
const FOCAL = 3.2;
const LIGHT = "230, 237, 245";
const MUTED = "154, 169, 187";
const BRONZE = "201, 167, 116";
const MAP_LABEL = "México";

// Luces que se encienden y apagan al azar sobre el mapa. Más en América (presencia de la agencia),
// sin excluir otras regiones. Regiones aproximadas por coordenadas, solo para repartir los puntos.
const REGION_SLOTS = [12, 6, 6, 6, 6]; // américa, europa, áfrica, asia, oceanía

type Slot = { region: number; cell: [number, number]; start: number; dur: number; peak: number };

function regionOf(lon: number, lat: number): number {
  if (lon < -30) return 0;
  if (lon < 60) return lat > 35 ? 1 : 2;
  return lat > -11 ? 3 : 4;
}

function buildPools(): [number, number][][] {
  const pools: [number, number][][] = REGION_SLOTS.map(() => []);
  for (let row = 0; row < WORLD_ROWS; row++) {
    for (let col = 0; col < WORLD_COLS; col++) {
      if (WORLD_ROWS_DATA[row][col] !== "1") continue; // México y mar fuera
      const lon = -180 + (col + 0.5) * 2;
      const lat = 90 - (row + 0.5) * 2;
      pools[regionOf(lon, lat)].push([col, row]);
    }
  }
  return pools;
}

type Node = {
  bx: number; by: number; bz: number; // posición base sobre la esfera
  x: number; y: number; z: number;    // posición actual
  vx: number; vy: number; vz: number;
  glint: boolean;
  edges: number[];
};

type Star = { u: number; v: number; r: number; ph: number; speed: number; bronze: boolean };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

// Esfera de Fibonacci: puntos casi uniformes. Cada nodo se une a sus 3 vecinos (constelación).
function buildSphere(): Node[] {
  const pts: Node[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < SPHERE_N; i++) {
    const y = 1 - (i / (SPHERE_N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    pts.push({
      bx: Math.cos(th) * r, by: y, bz: Math.sin(th) * r,
      x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
      glint: i % 13 === 0,
      edges: [],
    });
  }
  pts.forEach((p, i) => {
    p.edges = pts
      .map((q, j) => ({ j, d: (p.bx - q.bx) ** 2 + (p.by - q.by) ** 2 + (p.bz - q.bz) ** 2 }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .map((o) => o.j);
  });
  return pts;
}

// Cielo de fondo: estrellas en coordenadas de pantalla (0..1), con parpadeo.
function buildSky(): Star[] {
  return Array.from({ length: SKY_N }, () => ({
    u: Math.random(),
    v: Math.random(),
    r: 0.4 + Math.pow(Math.random(), 3) * 1.6,
    ph: Math.random() * Math.PI * 2,
    speed: 0.6 + Math.random() * 1.2,
    bronze: Math.random() < 0.08,
  }));
}

export function CosmicField() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !parent || !ctx) return;

    const sphere = buildSphere();
    const sky = buildSky();
    const cosT = Math.cos(0.35);
    const sinT = Math.sin(0.35);

    let w = 0;
    let h = 0;
    let cx = 0;
    let cy = 0;
    let R = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = parent.clientWidth;
      h = parent.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const desktop = w >= 768;
      cx = desktop ? w * 0.72 : w * 0.5;
      cy = desktop ? h * 0.5 : h * 0.82;
      R = Math.min(w, h) * (desktop ? 0.34 : 0.26);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    // Proyección con rotación en Y e inclinación en X. Devuelve null si queda detrás de cámara.
    const project = (x: number, y: number, z: number, rot: number) => {
      const c = Math.cos(rot);
      const s = Math.sin(rot);
      const X = x * c + z * s;
      const Z = -x * s + z * c;
      const Y = y * cosT - Z * sinT;
      const Zf = y * sinT + Z * cosT;
      if (FOCAL + Zf < 0.3) return null;
      const k = FOCAL / (FOCAL + Zf);
      return { sx: cx + X * R * k, sy: cy + Y * R * k, k };
    };

    let t = 0;
    let rot = 0;
    let grow = 0;
    let boom = 0;
    let exploded = false;
    let still = false;
    let last = performance.now();
    let raf = 0;

    const explode = () => {
      exploded = true;
      boom = 1;
      for (const n of sphere) {
        const len = Math.hypot(n.bx, n.by, n.bz) || 1;
        const sp = 0.6 + Math.random() * 1.0;
        n.vx = (n.bx / len) * sp;
        n.vy = (n.by / len) * sp;
        n.vz = (n.bz / len) * sp;
      }
    };

    const step = (dt: number) => {
      t += dt;
      rot += dt * (exploded ? 0.1 : 0.22);
      grow = easeOut(clamp(t / 1.6));
      if (!exploded && t >= EXPLODE_AT) explode();
      boom = Math.max(0, boom - dt * 0.9);

      if (!exploded) {
        for (const n of sphere) {
          n.x = n.bx * grow;
          n.y = n.by * grow;
          n.z = n.bz * grow;
        }
      } else {
        const drag = Math.pow(0.4, dt);
        for (const n of sphere) {
          n.vx *= drag;
          n.vy *= drag;
          n.vz *= drag;
          n.x += n.vx * dt;
          n.y += n.vy * dt;
          n.z += n.vz * dt;
        }
      }
    };

    // Luces aleatorias por región: cada una se enciende, se apaga y pasa a otra celda.
    const pools = buildPools();
    const slots: Slot[] = [];
    pools.forEach((pool, region) => {
      for (let i = 0; i < REGION_SLOTS[region]; i++) {
        slots.push({
          region,
          cell: pool[Math.floor(Math.random() * pool.length)],
          start: -Math.random() * 6,
          dur: 3 + Math.random() * 3,
          peak: 0.55 + Math.random() * 0.45,
        });
      }
    });
    const reseed = (s: Slot, time: number) => {
      const pool = pools[s.region];
      s.cell = pool[Math.floor(Math.random() * pool.length)];
      s.start = time;
      s.dur = 3 + Math.random() * 3;
      s.peak = 0.55 + Math.random() * 0.45;
    };

    // Mapa del mundo en puntos, centrado. México se resalta en bronce con pulso.
    const drawMap = (time: number, a: number) => {
      const mapW = Math.min(w * 1.02, h * 2.3);
      const cell = mapW / WORLD_COLS;
      const mapH = cell * WORLD_ROWS;
      const ox = (w - mapW) / 2;
      const oy = (h - mapH) / 2 + h * 0.04;
      const r = cell * 0.34;

      const land: [number, number][] = [];
      const mex: [number, number][] = [];
      for (let row = 0; row < WORLD_ROWS; row++) {
        const line = WORLD_ROWS_DATA[row];
        for (let col = 0; col < WORLD_COLS; col++) {
          const ch = line[col];
          if (ch === "0") continue;
          const p: [number, number] = [ox + (col + 0.5) * cell, oy + (row + 0.5) * cell];
          if (ch === "1") land.push(p);
          else mex.push(p);
        }
      }

      const dots = (points: [number, number][], radius: number) => {
        ctx.beginPath();
        for (const [x, y] of points) {
          ctx.moveTo(x + radius, y);
          ctx.arc(x, y, radius, 0, Math.PI * 2);
        }
        ctx.fill();
      };

      ctx.fillStyle = `rgba(${MUTED}, ${(a * 0.3).toFixed(3)})`;
      dots(land, r);

      if (mex.length) {
        const pulse = 0.7 + 0.3 * Math.sin(time * 1.6);
        ctx.fillStyle = `rgba(${BRONZE}, ${(a * 0.2 * pulse).toFixed(3)})`;
        dots(mex, r * 2.6);
        ctx.fillStyle = `rgba(${BRONZE}, ${(a * 0.95 * pulse).toFixed(3)})`;
        dots(mex, r * 1.25);

        // Etiqueta con línea guía, sobre el centro de México.
        const mx = mex.reduce((s, p) => s + p[0], 0) / mex.length;
        const my = mex.reduce((s, p) => s + p[1], 0) / mex.length;
        const lx = mx - cell * 9;
        const ly = my - cell * 7;
        ctx.strokeStyle = `rgba(${BRONZE}, ${(a * 0.6).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(lx, ly);
        ctx.lineTo(lx - cell * 3, ly);
        ctx.stroke();
        ctx.font = "500 0.8rem system-ui, sans-serif";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillStyle = `rgba(${BRONZE}, ${(a * 0.9).toFixed(3)})`;
        ctx.fillText(MAP_LABEL, lx - cell * 3.5, ly);
      }

      // Luces aleatorias: fundido suave (seno al cuadrado) y salto a otra celda al apagarse.
      for (const s of slots) {
        const p = (time - s.start) / s.dur;
        if (p >= 1) {
          reseed(s, time);
          continue;
        }
        if (p < 0) continue;
        const env = Math.sin(Math.PI * p);
        const alpha = env * env * s.peak * a;
        const x = ox + (s.cell[0] + 0.5) * cell;
        const y = oy + (s.cell[1] + 0.5) * cell;
        ctx.fillStyle = `rgba(${LIGHT}, ${(alpha * 0.22).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, r * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${LIGHT}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, r * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      // Cielo de fondo: aparece suavemente y parpadea.
      const starA = clamp((t - 0.2) / 2);
      for (const s of sky) {
        const tw = 0.55 + 0.45 * Math.sin(t * s.speed + s.ph);
        ctx.fillStyle = `rgba(${s.bronze ? BRONZE : LIGHT}, ${(starA * tw * 0.7).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.u * w, s.v * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      drawMap(t, starA);

      if (!still) {
        const P = sphere.map((n) => project(n.x, n.y, n.z, rot));

        // Aristas de la constelación: se apagan al explotar.
        const edgeA = grow * (1 - clamp((t - EXPLODE_AT) / 0.5));
        if (edgeA > 0.01) {
          ctx.lineWidth = 1;
          sphere.forEach((n, i) => {
            const p = P[i];
            if (!p) return;
            for (const j of n.edges) {
              const q = P[j];
              if (!q) continue;
              ctx.strokeStyle = `rgba(${LIGHT}, ${(edgeA * 0.2 * Math.min(p.k, q.k)).toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(p.sx, p.sy);
              ctx.lineTo(q.sx, q.sy);
              ctx.stroke();
            }
          });
        }

        // Nodos: en la esfera brillan; tras la explosión se vuelven estrellas tenues.
        sphere.forEach((n, i) => {
          const p = P[i];
          if (!p) return;
          const d = Math.hypot(n.x, n.y, n.z);
          const alpha = exploded
            ? Math.max(0.15, clamp(1 - (d - 1) / 1.1)) * 0.9
            : grow * 0.85;
          if (alpha < 0.02) return;
          if (n.glint) {
            ctx.fillStyle = `rgba(${BRONZE}, ${(alpha * 0.18).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, 5 * p.k, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = `rgba(${n.glint ? BRONZE : LIGHT}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, (n.glint ? 1.8 : 1.2) * p.k, 0, Math.PI * 2);
          ctx.fill();
        });

        // Onda de choque al explotar.
        if (boom > 0) {
          const radius = R * (1 + (1 - boom) * 2.4);
          ctx.strokeStyle = `rgba(${BRONZE}, ${(boom * 0.35).toFixed(3)})`;
          ctx.lineWidth = 0.5 + boom * 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    };

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(loop);
    };

    if (reduce) {
      // Movimiento reducido: solo el cielo, en su estado final y estático.
      still = true;
      t = 10;
      draw();
    } else {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [reduce]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref={ref} className="h-full w-full" />
    </div>
  );
}
