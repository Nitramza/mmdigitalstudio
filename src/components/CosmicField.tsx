"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { WORLD_COLS, WORLD_ROWS, WORLD_ROWS_DATA } from "@/data/worldMask";

// Campo cósmico en tres actos:
// 1) La Tierra gira en 3D con los contornos de los continentes marcados con líneas (México en bronce).
// 2) La Tierra explota en partículas que se apagan y quedan como estrellas.
// 3) Después aparece el mapa del mundo en puntos, con luces aleatorias y México resaltado.
// Canvas 2D con proyección propia (sin dependencias). Respeta prefers-reduced-motion.

const SKY_N = 420;
const EXPLODE_AT = 4.6; // segundos
const FOCAL = 3.2;
const LIGHT = "230, 237, 245";
const MUTED = "154, 169, 187";
const BRONZE = "201, 167, 116";
const EARTH_HI = "26, 48, 74";
const EARTH_LO = "10, 24, 40";
// Centro de México en la malla de 2° (columna, fila): enfoque del mapa en móvil.
const MEX_COL = 39.5;
const MEX_ROW = 34;

// Luces que se encienden y apagan al azar sobre el mapa. Más en América (presencia de la agencia),
// sin excluir otras regiones. Regiones aproximadas por coordenadas, solo para repartir los puntos.
const REGION_SLOTS = [12, 6, 6, 6, 6]; // américa, europa, áfrica, asia, oceanía

type Slot = { region: number; cell: [number, number]; start: number; dur: number; peak: number };
type Vec3 = [number, number, number];

// Un segmento de contorno de continente sobre la esfera. Al explotar, su punto medio es la partícula.
type Piece = {
  ax: number; ay: number; az: number; // extremo A
  bx: number; by: number; bz: number; // extremo B
  mx: number; my: number; mz: number; // punto medio (origen de la partícula)
  x: number; y: number; z: number;    // posición actual de la partícula
  vx: number; vy: number; vz: number;
  accent: boolean;                    // México
};

type Star = { u: number; v: number; r: number; ph: number; speed: number; bronze: boolean };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

// Punto sobre la esfera unitaria a partir de latitud y longitud en grados.
function sphere3(latDeg: number, lonDeg: number): Vec3 {
  const la = (latDeg * Math.PI) / 180;
  const lo = (lonDeg * Math.PI) / 180;
  return [Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)];
}

// Contornos de tierra: cada borde de celda que separa tierra de mar se vuelve un segmento sobre la esfera.
function buildEarth(): Piece[] {
  const pieces: Piece[] = [];
  const isLand = (r: number, c: number) => {
    if (r < 0 || r >= WORLD_ROWS) return false;
    const cc = ((c % WORLD_COLS) + WORLD_COLS) % WORLD_COLS;
    return WORLD_ROWS_DATA[r][cc] !== "0";
  };
  // Esquina (i, j) de la malla de 2°: i = fila de latitud, j = columna de longitud.
  const corner = (i: number, j: number) => sphere3(90 - i * 2, -180 + j * 2);
  const add = (p: Vec3, q: Vec3, accent: boolean) => {
    const sx = p[0] + q[0];
    const sy = p[1] + q[1];
    const sz = p[2] + q[2];
    const len = Math.hypot(sx, sy, sz) || 1;
    pieces.push({
      ax: p[0], ay: p[1], az: p[2],
      bx: q[0], by: q[1], bz: q[2],
      mx: sx / len, my: sy / len, mz: sz / len,
      x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
      accent,
    });
  };

  for (let r = 0; r < WORLD_ROWS; r++) {
    for (let c = 0; c < WORLD_COLS; c++) {
      if (!isLand(r, c)) continue;
      const accent = WORLD_ROWS_DATA[r][c] === "2";
      if (!isLand(r - 1, c)) add(corner(r, c), corner(r, c + 1), accent);
      if (!isLand(r + 1, c)) add(corner(r + 1, c), corner(r + 1, c + 1), accent);
      if (!isLand(r, c - 1)) add(corner(r, c), corner(r + 1, c), accent);
      if (!isLand(r, c + 1)) add(corner(r, c + 1), corner(r + 1, c + 1), accent);
    }
  }
  return pieces;
}

// Centros de cada celda de tierra sobre la esfera: sirven para teñir los continentes.
function buildEarthCells(): { p: Vec3; accent: boolean }[] {
  const cells: { p: Vec3; accent: boolean }[] = [];
  for (let r = 0; r < WORLD_ROWS; r++) {
    for (let c = 0; c < WORLD_COLS; c++) {
      const ch = WORLD_ROWS_DATA[r][c];
      if (ch === "0") continue;
      cells.push({ p: sphere3(90 - (r + 0.5) * 2, -180 + (c + 0.5) * 2), accent: ch === "2" });
    }
  }
  return cells;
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

// Puntos de tierra por región (índices de celda), para las luces aleatorias.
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

function regionOf(lon: number, lat: number): number {
  if (lon < -30) return 0;
  if (lon < 60) return lat > 35 ? 1 : 2;
  return lat > -11 ? 3 : 4;
}

export function CosmicField() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !parent || !ctx) return;

    const pieces = buildEarth();
    const earthCells = buildEarthCells();
    const sky = buildSky();
    const pools = buildPools();
    const cosT = Math.cos(0.35);
    // Inclinación que muestra el hemisferio norte de frente (México al centro, no arriba).
    const sinT = Math.sin(-0.35);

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
    // zf > 0 significa cara trasera de la esfera.
    const project = (x: number, y: number, z: number, rot: number) => {
      const c = Math.cos(rot);
      const s = Math.sin(rot);
      const X = x * c + z * s;
      const Z = -x * s + z * c;
      const Y = y * cosT - Z * sinT;
      const Zf = y * sinT + Z * cosT;
      if (FOCAL + Zf < 0.3) return null;
      const k = FOCAL / (FOCAL + Zf);
      // En canvas el eje Y crece hacia abajo: se invierte para que el norte quede arriba.
      return { sx: cx + X * R * k, sy: cy - Y * R * k, k, zf: Zf };
    };

    let t = 0;
    // El frente visible es la longitud rot - 90°. Arranca en -70° (centro visual de América,
    // entre Norteamérica y Sudamérica) y gira despacio hacia el oeste.
    let rot = (20 * Math.PI) / 180;
    let grow = 0;
    let boom = 0;
    let exploded = false;
    let still = false;
    let last = performance.now();
    let raf = 0;

    const explode = () => {
      exploded = true;
      boom = 1;
      for (const n of pieces) {
        const sp = 0.6 + Math.random() * 1.0;
        n.vx = n.mx * sp;
        n.vy = n.my * sp;
        n.vz = n.mz * sp;
      }
    };

    const step = (dt: number) => {
      t += dt;
      rot -= dt * 0.04;
      grow = easeOut(clamp(t / 1.6));
      if (!exploded && t >= EXPLODE_AT) explode();
      boom = Math.max(0, boom - dt * 0.9);

      if (!exploded) {
        for (const n of pieces) {
          n.x = n.mx * grow;
          n.y = n.my * grow;
          n.z = n.mz * grow;
        }
      } else {
        const drag = Math.pow(0.4, dt);
        for (const n of pieces) {
          n.vx *= drag;
          n.vy *= drag;
          n.vz *= drag;
          n.x += n.vx * dt;
          n.y += n.vy * dt;
          n.z += n.vz * dt;
        }
      }
    };

    // La Tierra: atmósfera, disco sombreado, retícula tenue y contornos de continentes.
    const drawEarth = (A: number) => {
      const halo = ctx.createRadialGradient(cx, cy, R * 0.95, cx, cy, R * 1.35);
      halo.addColorStop(0, `rgba(${BRONZE}, ${(0.16 * A).toFixed(3)})`);
      halo.addColorStop(1, `rgba(${BRONZE}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.35, 0, Math.PI * 2);
      ctx.fill();

      const disc = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.35, R * 0.1, cx, cy, R);
      disc.addColorStop(0, `rgba(${EARTH_HI}, ${(0.95 * A).toFixed(3)})`);
      disc.addColorStop(1, `rgba(${EARTH_LO}, ${(0.95 * A).toFixed(3)})`);
      ctx.fillStyle = disc;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(${LIGHT}, ${(0.2 * A).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      // Retícula de meridianos y paralelos.
      ctx.strokeStyle = `rgba(${LIGHT}, ${(0.07 * A).toFixed(3)})`;
      ctx.beginPath();
      const polyline = (points: Vec3[]) => {
        let started = false;
        for (const [x, y, z] of points) {
          const p = project(x, y, z, rot);
          if (!p) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(p.sx, p.sy);
            started = true;
          } else {
            ctx.lineTo(p.sx, p.sy);
          }
        }
      };
      for (let lon = -180; lon < 180; lon += 30) {
        const pts: Vec3[] = [];
        for (let lat = -90; lat <= 90; lat += 4) pts.push(sphere3(lat, lon));
        polyline(pts);
      }
      for (let lat = -60; lat <= 60; lat += 30) {
        const pts: Vec3[] = [];
        for (let lon = -180; lon <= 180; lon += 4) pts.push(sphere3(lat, lon));
        polyline(pts);
      }
      ctx.stroke();

      // Continentes teñidos: celdas de tierra de la cara visible (México en bronce).
      const cellSize = R * 0.035; // ~2° sobre la esfera
      for (const cell of earthCells) {
        const p = project(cell.p[0] * grow, cell.p[1] * grow, cell.p[2] * grow, rot);
        if (!p || p.zf > 0) continue;
        ctx.fillStyle = cell.accent
          ? `rgba(${BRONZE}, ${(0.75 * A).toFixed(3)})`
          : `rgba(${MUTED}, ${(0.45 * A).toFixed(3)})`;
        const s = cellSize * p.k;
        ctx.fillRect(p.sx - s / 2, p.sy - s / 2, s, s);
      }

      // Contornos de continentes. Cara trasera tenue, México en bronce.
      ctx.lineCap = "round";
      const outline = (accent: boolean, back: boolean, color: string, alpha: number, width: number) => {
        ctx.strokeStyle = `rgba(${color}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = width;
        ctx.beginPath();
        for (const n of pieces) {
          if (n.accent !== accent) continue;
          const pa = project(n.ax * grow, n.ay * grow, n.az * grow, rot);
          const pb = project(n.bx * grow, n.by * grow, n.bz * grow, rot);
          if (!pa || !pb) continue;
          if ((pa.zf + pb.zf) / 2 > 0 !== back) continue;
          ctx.moveTo(pa.sx, pa.sy);
          ctx.lineTo(pb.sx, pb.sy);
        }
        ctx.stroke();
      };
      outline(false, true, LIGHT, 0.12 * A, 1);
      outline(false, false, LIGHT, 0.85 * A, 1.3);
      outline(true, false, BRONZE, 0.95 * A, 1.7);
    };

    // Partículas de la explosión: se apagan con la distancia y quedan como estrellas.
    const drawParticles = () => {
      for (const n of pieces) {
        const p = project(n.x, n.y, n.z, rot);
        if (!p) continue;
        const d = Math.hypot(n.x, n.y, n.z);
        const alpha = Math.max(0.15, clamp(1 - (d - 1) / 1.1)) * 0.9;
        ctx.fillStyle = `rgba(${n.accent ? BRONZE : LIGHT}, ${alpha.toFixed(3)})`;
        const s = (n.accent ? 2.4 : 1.6) * p.k;
        ctx.fillRect(p.sx - s / 2, p.sy - s / 2, s, s);
      }
    };

    // Mapa del mundo en puntos, centrado. México se resalta en bronce con pulso.
    const drawMap = (time: number, a: number) => {
      // Escritorio: mapa completo centrado. Móvil: zoom sobre América, centrado en México.
      const mobile = w < 768;
      const mapW = Math.min(w * 1.02, h * 2.3);
      const cell = mobile ? w / 56 : mapW / WORLD_COLS;
      const ox = mobile ? w / 2 - MEX_COL * cell : (w - mapW) / 2;
      const oy = mobile ? h * 0.36 - MEX_ROW * cell : (h - cell * WORLD_ROWS) / 2 + h * 0.04;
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

    // Luces aleatorias por región: cada una se enciende, se apaga y pasa a otra celda.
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

      if (!still) {
        // Acto 1 y 2: la Tierra se desvanece al explotar.
        const earthA = grow * (1 - clamp((t - EXPLODE_AT) / 0.6));
        if (earthA > 0.01) drawEarth(earthA);
        if (exploded) drawParticles();

        if (boom > 0) {
          const radius = R * (1 + (1 - boom) * 2.4);
          ctx.strokeStyle = `rgba(${BRONZE}, ${(boom * 0.35).toFixed(3)})`;
          ctx.lineWidth = 0.5 + boom * 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Acto 3: el mapa aparece después de la explosión.
      const mapA = still ? 1 : clamp((t - EXPLODE_AT - 0.2) / 1.4);
      if (mapA > 0.01) drawMap(t, mapA);
    };

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(loop);
    };

    if (reduce) {
      // Movimiento reducido: cielo y mapa en su estado final, sin animación.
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
