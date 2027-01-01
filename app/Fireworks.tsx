"use client";
import { useEffect, useRef } from "react";

// Salva porteña de Año Nuevo con paleta cálida + acentos TELUS (violeta y verde lima).
// Los fuegos con forma (TELUS, TELUS Digital, Claude asterisco, Claude muñeco y < />)
// se muestrean desde trazos fieles con chispas finas que estallan, brillan y luego
// caen por gravedad con estelas reales. Optimizado con sprites de halo cacheados y
// batching de paths por color para mantener 60 FPS fluidos.
type Style =
  | "chrysanthemum"
  | "willow"
  | "ring"
  | "peony"
  | "code"
  | "claude"
  | "claudeMascot"
  | "telus"
  | "telusDigital";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  opacity: number;
  color: number;
  tw: number;
  thick: number;
  gravity: number;
  glitter: boolean;
  shaped?: boolean;
};

const palette = [
  ["255,222,155", "255,162,92", "255,248,218"],  // 0: champán y oro cálido
  ["255,176,198", "238,122,164", "255,226,184"], // 1: rosa amanecer y durazno
  ["202,164,255", "134,76,224", "248,238,255"],  // 2: violeta TELUS y lavanda
  ["252,208,136", "255,180,94", "255,246,208"],  // 3: ámbar festivo
  ["132,235,34", "174,116,255", "250,244,255"],  // 4: TELUS oficial (verde lima #66cc00 + violeta luminoso + blanco)
  ["242,126,80", "217,108,68", "255,232,212"],   // 5: terracota naranja Claude
] as const;

const TWO_PI = Math.PI * 2;

// Muestrea un canvas offscreen en chispas finas manteniendo un límite sano para 60 FPS
function sampleOffscreen(
  w: number,
  h: number,
  drawFn: (c: CanvasRenderingContext2D) => void,
  step: number,
  next: () => number,
  maxAspect = 1.45,
  maxSparks = 560,
): Particle[] {
  if (typeof document === "undefined") return [];
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const c = off.getContext("2d");
  if (!c) return [];

  drawFn(c);
  const { data } = c.getImageData(0, 0, w, h);
  const raw: { nx: number; ny: number; color: number }[] = [];
  const halfH = h / 2;

  for (let py = 1; py < h - 1; py += step) {
    for (let px = 1; px < w - 1; px += step) {
      const idx = (py * w + px) * 4;
      if (data[idx + 3] < 110) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      let color = 1;
      if (r > 235 && g > 235 && b > 235) color = 2;
      else if (g > r + 25 && g > b + 20) color = 0;
      else if (r > b + 35 && g < 180) color = 0;

      const nx = ((px - w / 2) / halfH) * (maxAspect / (w / h));
      const ny = (py - halfH) / halfH;
      raw.push({ nx, ny, color });
    }
  }

  // Submuestreo uniforme si supera maxSparks para evitar caídas de FPS sin perder nitidez
  const stride = raw.length > maxSparks ? raw.length / maxSparks : 1;
  const out: Particle[] = [];
  for (let idx = 0; idx < raw.length; idx += stride) {
    const { nx, ny, color } = raw[Math.floor(idx)];
    out.push({
      x: nx + (next() - 0.5) * 0.012,
      y: ny + (next() - 0.5) * 0.012,
      vx: (next() - 0.5) * 0.08 + nx * 0.035,
      vy: (next() - 0.5) * 0.06 + ny * 0.025,
      life: 2.85 + next() * 0.65,
      opacity: 0.8 + next() * 0.2,
      color,
      tw: next() * 6.28,
      thick: 0.5 + next() * 0.3,
      gravity: 0.068 + next() * 0.025,
      glitter: next() > 0.35,
      shaped: true,
    });
  }
  return out;
}

function makeShapeParticles(
  style: "code" | "claude" | "claudeMascot" | "telus" | "telusDigital",
  next: () => number,
): Particle[] {
  if (style === "telus") {
    return sampleOffscreen(
      240,
      84,
      (c) => {
        c.lineCap = "round";
        c.lineJoin = "round";
        c.strokeStyle = "#8c52ff";
        c.lineWidth = 4.2;
        c.beginPath();
        c.moveTo(14, 41);
        c.lineTo(66, 21);
        c.stroke();

        c.strokeStyle = "#66cc00";
        c.lineWidth = 4.8;
        c.beginPath();
        c.moveTo(12, 62);
        c.quadraticCurveTo(38, 38, 45, 20);
        c.quadraticCurveTo(38, 17, 30, 40);
        c.quadraticCurveTo(26, 61, 46, 56);
        c.quadraticCurveTo(56, 53, 62, 43);
        c.stroke();

        c.fillStyle = "#8c52ff";
        c.font = '800 32px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
        c.textBaseline = "middle";
        c.fillText("T E L U S", 78, 44);
      },
      2,
      next,
      2.15,
      540,
    );
  }

  if (style === "telusDigital") {
    return sampleOffscreen(
      276,
      84,
      (c) => {
        c.fillStyle = "#66cc00";
        c.beginPath();
        c.moveTo(12, 34);
        c.quadraticCurveTo(20, 17, 50, 19);
        c.quadraticCurveTo(29, 25, 20, 43);
        c.closePath();
        c.fill();

        c.beginPath();
        c.moveTo(27, 63);
        c.quadraticCurveTo(25, 31, 56, 21);
        c.quadraticCurveTo(37, 35, 33, 59);
        c.closePath();
        c.fill();

        c.fillStyle = "#8c52ff";
        c.textBaseline = "middle";
        c.font = '800 28px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
        c.fillText("TELUS", 68, 44);
        c.font = '400 28px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
        c.fillText("Digital", 174, 44);
      },
      2,
      next,
      2.35,
      560,
    );
  }

  if (style === "claude") {
    return sampleOffscreen(
      120,
      120,
      (c) => {
        c.translate(60, 60);
        c.strokeStyle = "#d97757";
        c.lineCap = "round";
        const rays = 12;
        for (let i = 0; i < rays; i++) {
          const a = (i / rays) * Math.PI * 2 - Math.PI / 2;
          const len = i % 2 === 0 ? 44 : 33;
          c.lineWidth = 6.2;
          c.beginPath();
          c.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
          c.lineTo(Math.cos(a) * len, Math.sin(a) * len);
          c.stroke();
        }
        c.fillStyle = "#ffffff";
        c.beginPath();
        c.arc(0, 0, 7, 0, TWO_PI);
        c.fill();
      },
      2,
      next,
      1.0,
      460,
    );
  }

  if (style === "claudeMascot") {
    return sampleOffscreen(
      132,
      96,
      (c) => {
        const grid = [
          "  ########  ",
          "  ########  ",
          "  # #  # #  ",
          "############",
          "############",
          "  ########  ",
          "  # #  # #  ",
        ];
        const cell = 9;
        const ox = (132 - grid[0].length * cell) / 2;
        const oy = (96 - grid.length * cell) / 2;
        for (let r = 0; r < grid.length; r++) {
          for (let col = 0; col < grid[r].length; col++) {
            if (grid[r][col] === "#") {
              c.fillStyle = "#d97757";
              c.fillRect(ox + col * cell, oy + r * cell, cell, cell);
            } else if (r === 2 && (col === 3 || col === 8)) {
              c.fillStyle = "#ffffff";
              c.fillRect(ox + col * cell, oy + r * cell, cell, cell);
            }
          }
        }
      },
      2,
      next,
      1.3,
      480,
    );
  }

  return sampleOffscreen(
    150,
    88,
    (c) => {
      c.fillStyle = "#8ce63b";
      c.font = '700 46px "Fira Code", "Consolas", monospace';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("< />", 75, 46);
    },
    2,
    next,
    1.65,
    420,
  );
}

function makeShower(index: number, style: Style): Particle[] {
  let seed = (index + 13) * 24527;
  const next = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  if (
    style === "code" ||
    style === "claude" ||
    style === "claudeMascot" ||
    style === "telus" ||
    style === "telusDigital"
  ) {
    return makeShapeParticles(style, next);
  }

  const count = style === "ring" ? 96 : style === "willow" ? 112 : 136;
  return Array.from({ length: count }, (_, i) => {
    const golden = 2 * Math.PI * (i * 0.618034 + next() * 0.045);
    if (style === "ring") {
      const inner = i % 3 === 0;
      const angle = (i / count) * Math.PI * 2 + next() * 0.04;
      const r = inner ? 0.42 + next() * 0.14 : 0.88 + next() * 0.14;
      return {
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r,
        vx: 0,
        vy: 0,
        life: inner ? 1.45 + next() * 0.35 : 1.85 + next() * 0.55,
        opacity: 0.62 + next() * 0.38,
        color: inner ? 2 : i % 2 === 0 ? 0 : 1,
        tw: next() * 6.28,
        thick: inner ? 0.85 : 1.05 + next() * 0.4,
        gravity: 0.135,
        glitter: i % 4 === 0,
      };
    }

    if (style === "willow") {
      const r = 0.38 + next() * 0.72;
      return {
        x: Math.cos(golden) * r,
        y: Math.sin(golden) * r * 0.86,
        vx: 0,
        vy: 0,
        life: 2.15 + next() * 0.85,
        opacity: 0.56 + next() * 0.44,
        color: i % 6 === 0 ? 2 : 0,
        tw: next() * 6.28,
        thick: 0.65 + next() * 0.65,
        gravity: 0.255,
        glitter: i % 3 === 0,
      };
    }

    if (style === "peony") {
      const core = i % 4 === 0;
      const r = core ? 0.22 + next() * 0.34 : 0.54 + next() * 0.54;
      return {
        x: Math.cos(golden) * r,
        y: Math.sin(golden) * r,
        vx: 0,
        vy: 0,
        life: 1.4 + next() * 0.85,
        opacity: 0.58 + next() * 0.42,
        color: i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0,
        tw: next() * 6.28,
        thick: 0.72 + next() * 0.75,
        gravity: 0.15,
        glitter: i % 2 === 0,
      };
    }

    const core = i % 5 === 0;
    const r = core ? 0.24 + next() * 0.35 : 0.62 + next() * 0.5;
    const v = 0.72 + next() * 0.42;
    return {
      x: Math.cos(golden) * r,
      y: Math.sin(golden) * r,
      vx: 0,
      vy: 0,
      life: core ? 1.38 + v * 0.4 : 1.65 + next() * 1.05,
      opacity: 0.56 + next() * 0.44,
      color: i % 8 === 0 ? 2 : i % 3 === 0 ? 1 : 0,
      tw: next() * 6.28,
      thick: 0.62 + next() * 0.88,
      gravity: 0.165,
      glitter: i % 5 === 0,
    };
  });
}

// Clásicos + figuritas temáticas (TELUS, TELUS Digital, Claude asterisco, Claude muñeco, < />)
const rawPattern: [number, number, number, number, number, Style][] = [
  [0.145, 0.28, 0.168, 0, 0.35, "chrysanthemum"],
  [0.855, 0.25, 0.148, 4, 0.9, "ring"],
  [0.21, 0.165, 0.088, 4, 1.45, "telus"],          // Logo oficial TELUS (más compacto para verse entero)
  [0.745, 0.105, 0.095, 1, 2.65, "peony"],
  [0.835, 0.17, 0.114, 5, 3.35, "claude"],         // Asterisco Claude
  [0.245, 0.135, 0.112, 3, 4.35, "willow"],
  [0.165, 0.195, 0.108, 4, 5.25, "code"],          // < /> programación
  [0.095, 0.435, 0.098, 2, 6.2, "peony"],
  [0.78, 0.185, 0.084, 4, 6.85, "telusDigital"],   // Logo oficial TELUS Digital (más compacto para verse entero)
  [0.905, 0.375, 0.124, 0, 8.05, "willow"],
  [0.19, 0.21, 0.102, 5, 8.85, "claudeMascot"],    // Muñeco naranja Claude
  [0.805, 0.28, 0.142, 0, 9.95, "chrysanthemum"],
  [0.165, 0.255, 0.15, 1, 10.9, "willow"],
  [0.125, 0.39, 0.11, 2, 11.8, "ring"],
  [0.695, 0.13, 0.102, 3, 12.6, "chrysanthemum"],
];

const CYCLE = 13.5;
const pattern = rawPattern.map(([x, y, r, p, delay, style], i) => ({
  x,
  y,
  r,
  p,
  delay,
  style,
  isShape:
    style === "code" ||
    style === "claude" ||
    style === "claudeMascot" ||
    style === "telus" ||
    style === "telusDigital",
  particles: makeShower(i, style),
}));

// Instante sereno y luminoso para quienes eligen movimiento reducido.
const finalePattern = [...pattern, ...pattern.map((s,i)=>{
  const style:Style = i%3===0?"chrysanthemum":i%3===1?"peony":"willow";
  return {...s,x:Math.max(.08,Math.min(.92,1-s.x+(i%2?.07:-.07))),y:Math.min(.48,s.y+.09),r:s.r*.88,p:(s.p+2)%palette.length,delay:(s.delay+.46+(i%3)*.17)%CYCLE,style,isShape:false,particles:makeShower(i+pattern.length,style)};
})];

const STATIC_SHELLS: { index: number; age: number }[] = [
  { index: 0, age: 0.72 },
  { index: 2, age: 0.78 }, // TELUS oficial en reposo
  { index: 4, age: 0.78 }, // Claude asterisco en reposo
  { index: 8, age: 0.78 }, // TELUS Digital oficial en reposo
];

export default function Fireworks({
  active,
  fading = false,
  finale = false,
  still = false,
}: {
  active: boolean;
  fading?: boolean;
  finale?: boolean;
  still?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el || (!active && !fading)) return;
    const ctx = el.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefs = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let scale = 1;
    let narrow = false;
    let frame = 0;
    let last = 0;
    let start = performance.now();

    // Cache de sprites de halo radial por color (evita crear gradientes en cada frame)
    const glowCache = new Map<string, HTMLCanvasElement>();
    const getGlowSprite = (c: string) => {
      let sprite = glowCache.get(c);
      if (sprite) return sprite;
      sprite = document.createElement("canvas");
      sprite.width = 64;
      sprite.height = 64;
      const gctx = sprite.getContext("2d");
      if (gctx) {
        const grad = gctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, `rgba(${c},1)`);
        grad.addColorStop(0.24, `rgba(${c},0.46)`);
        grad.addColorStop(1, `rgba(${c},0)`);
        gctx.fillStyle = grad;
        gctx.fillRect(0, 0, 64, 64);
      }
      glowCache.set(c, sprite);
      return sprite;
    };

    const haze = (x: number, y: number, r: number, c: string, a: number) => {
      if (a <= 0.004 || r <= 0) return;
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(getGlowSprite(c), x - r, y - r, r * 2, r * 2);
      ctx.globalAlpha = 1;
    };

    function shapePos(
      x: number,
      y: number,
      r: number,
      p: Particle,
      t: number,
      staticMode: boolean,
    ): [number, number] {
      const dist = 1 - Math.exp(-6.5 * Math.max(t, 0));
      if (staticMode) {
        return [x + r * p.x * dist, y + r * p.y * dist];
      }
      const fall = Math.max(0, t - 0.95);
      return [
        x + r * (p.x * dist + p.vx * fall),
        y + r * (p.y * dist + p.vy * fall + p.gravity * fall * fall),
      ];
    }

    function drawShell(
      idx: number,
      s: (typeof pattern)[number],
      age: number,
      staticMode: boolean,
    ) {
      if (!ctx) return;
      const rawR =
        s.r *
        Math.min(
          width * (narrow ? (s.style === "telus" || s.style === "telusDigital" ? 0.85 : s.isShape ? 0.94 : 1.48) : 1.04),
          height * (narrow ? 1.02 : 1.56),
        );
      const padX =
        s.style === "telusDigital"
          ? rawR * 2.55
          : s.style === "telus"
            ? rawR * 2.35
            : s.isShape
              ? rawR * 1.3
              : rawR * 0.25;
      const rawX = width * (narrow ? 0.1 + s.x * 0.8 : s.x);
      const x = Math.max(padX, Math.min(width - padX, rawX));
      const y = height * (narrow ? s.y * 0.56 + 0.065 : s.y);
      const r = rawR;
      const cols = palette[s.p];

      if (!staticMode && age > CYCLE - 0.82 && age < CYCLE) {
        const z = (age - (CYCLE - 0.82)) / 0.82;
        const dh = height * 0.68 - y;
        const dir = idx % 2 ? 1 : -1;
        const point = (q: number) => [
          x + dir * (1 - q) * width * 0.034 + Math.sin(q * 10) * 1.1,
          y + dh * (1 - q) ** 1.45,
        ];
        for (let m = 0; m < 16; m++) {
          const p = point(z - m * 0.012);
          const q = point(z - (m + 1) * 0.012);
          ctx.beginPath();
          ctx.moveTo(p[0], p[1]);
          ctx.lineTo(q[0], q[1]);
          ctx.strokeStyle = `rgba(${cols[0]},${(16 - m) * 0.036})`;
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }
        const head = point(z);
        haze(head[0], head[1], 13, cols[2], 0.56);
        return;
      }

      if (age < 0 || age > (s.isShape ? 3.55 : 3.15)) return;

      const alpha = Math.min(1, age * 5.4) * Math.max(0, 1 - age * 0.28);
      haze(x, y, r * (s.isShape ? 1.48 : 1.25), cols[1], (s.isShape ? 0.22 : 0.19) * alpha);
      haze(x, y, r * 0.52, cols[0], 0.26 * alpha);
      haze(x, y, r * 0.22, cols[2], 0.38 * alpha);

      if (s.isShape) {
        // Batching de chispas y estelas por canal de color (3 draw calls por explosión en lugar de ~3000)
        const rise = Math.min(1, age * 8.5);
        const fade = Math.max(0, 1 - (age / 3.45) ** 2.2);
        const baseA = rise * fade;
        const sizeScale = narrow ? 1.04 : 1.26;
        const trailA = baseA * 0.52;
        const showTrail = !staticMode && age > 0.06;

        for (let colorIdx = 0; colorIdx < 3; colorIdx++) {
          const tint = cols[colorIdx];

          if (showTrail && trailA > 0.02) {
            ctx.beginPath();
            ctx.lineWidth = 1.08;
            ctx.strokeStyle = `rgba(${tint},${trailA.toFixed(3)})`;
            for (let i = 0; i < s.particles.length; i++) {
              if (narrow && i % 2 === 1) continue;
              const p = s.particles[i];
              if (p.color !== colorIdx || age > p.life) continue;
              const [fx, fy] = shapePos(x, y, r, p, age, false);
              const ta = Math.max(0, age - 0.12 - 0.02 * age);
              const [tx, ty] = shapePos(x, y, r, p, ta, false);
              ctx.moveTo(fx, fy);
              ctx.lineTo(tx, ty);
            }
            ctx.stroke();
          }

          // Chispas principales agrupadas en un solo path por color
          ctx.beginPath();
          ctx.fillStyle = `rgba(${tint},${Math.min(1, baseA * 0.98).toFixed(3)})`;
          for (let i = 0; i < s.particles.length; i++) {
            if (narrow && i % 2 === 1) continue;
            const p = s.particles[i];
            if (p.color !== colorIdx || age > p.life) continue;
            const [fx, fy] = shapePos(x, y, r, p, age, staticMode);
            const d = p.thick * sizeScale;
            ctx.moveTo(fx + d, fy);
            ctx.arc(fx, fy, d, 0, TWO_PI);
          }
          ctx.fill();
        }

        // Destellos suaves con sprite cacheado (sin crear gradientes) + centro blanco brillante
        if (baseA > 0.12) {
          const sparkGlow = baseA * 0.24;
          for (let i = 0; i < s.particles.length; i += 9) {
            const p = s.particles[i];
            if (age > p.life) continue;
            const [fx, fy] = shapePos(x, y, r, p, age, staticMode);
            haze(fx, fy, p.thick * sizeScale * 5.2, cols[p.color], sparkGlow);
          }
        }

        ctx.beginPath();
        ctx.fillStyle = `rgba(${cols[2]},${(baseA * 0.9).toFixed(3)})`;
        for (let i = 0; i < s.particles.length; i++) {
          if (narrow && i % 2 === 1) continue;
          const p = s.particles[i];
          if (age > p.life) continue;
          if (!staticMode && p.glitter && Math.sin(age * 19 + p.tw) < -0.25) continue;
          const [fx, fy] = shapePos(x, y, r, p, age, staticMode);
          const d = p.thick * sizeScale * 0.52;
          ctx.moveTo(fx + d, fy);
          ctx.arc(fx, fy, d, 0, TWO_PI);
        }
        ctx.fill();
        return;
      }

      const dragCoef = s.style === "willow" ? 1.85 : 2.3;
      const drag = (v: number) => 1 - Math.exp(-dragCoef * Math.max(v, 0));
      const trailSteps = s.style === "willow" ? 7 : s.style === "ring" ? 4 : 5;

      for (let i = 0; i < s.particles.length; i++) {
        if (narrow && i % 3 === 1) continue;
        const p = s.particles[i];
        if (age > p.life) continue;

        const fraction = age / p.life;
        const fadeOut = Math.max(0, 1 - fraction ** 2.15);
        const a = p.opacity * Math.min(1, age * 8) * fadeOut;
        const distance = drag(age);
        const fx = x + r * p.x * distance;
        const fy = y + r * (p.y * distance + p.gravity * age * age);
        const tint = cols[p.color];
        const phase = staticMode
          ? 0.92
          : p.glitter && fraction > 0.42
            ? 0.5 + 0.5 * Math.sin(age * 22 + p.tw * 3)
            : 0.78 + 0.22 * Math.cos(age * 7 + p.tw);

        for (let k = 0; k < trailSteps; k++) {
          const step = (s.style === "willow" ? 0.115 : 0.098) + 0.022 * age;
          const ta = Math.max(0, age - step * k);
          const tb = Math.max(0, ta - step * 1.04);
          if (!ta) break;
          const xa = x + r * p.x * drag(ta);
          const ya = y + r * (p.y * drag(ta) + p.gravity * ta * ta);
          const xb = x + r * p.x * drag(tb);
          const yb = y + r * (p.y * drag(tb) + p.gravity * tb * tb);
          ctx.lineWidth = p.thick * (1 - k * 0.12) * (narrow ? 0.88 : 1.14);
          ctx.strokeStyle = `rgba(${tint},${a * (1 - k * (0.85 / trailSteps)) * (0.58 + 0.2 * phase)})`;
          ctx.beginPath();
          ctx.moveTo(xa, ya);
          ctx.lineTo(xb, yb);
          ctx.stroke();

          if (p.glitter && (k + i) % 4 === 0 && fraction > 0.2) {
            ctx.fillStyle = `rgba(${cols[2]},${a * phase * 0.92})`;
            ctx.fillRect(xb + Math.sin(i + age * 2) * 1.8, yb + 1.1, 1.35, 1.35);
          }
        }

        const d = p.thick * (narrow ? 1.24 : 1.66);
        ctx.fillStyle = `rgba(${cols[2]},${a * phase})`;
        ctx.beginPath();
        ctx.arc(fx, fy, d * 0.7, 0, TWO_PI);
        ctx.fill();
        if (i % 5 === 0 && fraction < 0.78) {
          haze(fx, fy, d * 5.8, tint, 0.28 * a);
        }
      }
    }

    function draw(t: number) {
      if (!ctx || !width || !height) return;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.globalCompositeOperation = "lighter";

      if (prefs.matches || still) {
        for (const item of STATIC_SHELLS) {
          drawShell(item.index, pattern[item.index], item.age, true);
        }
        return;
      }

      const shifted = t + 0.55;
      for (const [idx, s] of (finale?finalePattern:pattern).entries()) {
        const age = (shifted + s.delay + CYCLE) % CYCLE;
        drawShell(idx, s, age, false);
      }
    }

    function loop(now: number) {
      if (document.hidden || prefs.matches || still) return;
      if (now - last > (narrow ? 38 : 30)) {
        draw((now - start) / 1000);
        last = now;
      }
      frame = requestAnimationFrame(loop);
    }

    function restart() {
      cancelAnimationFrame(frame);
      if (!el || !ctx || document.hidden) return;
      const box = el.getBoundingClientRect();
      width = box.width;
      height = box.height;
      narrow = width < 700;
      scale = Math.min(
        narrow ? 1.45 : 1.7,
        window.devicePixelRatio || 1,
        2250 / Math.max(1, width),
      );
      el.width = Math.max(1, Math.round(width * scale));
      el.height = Math.max(1, Math.round(height * scale));
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      start = performance.now();
      draw(0.2);
      if (!prefs.matches && !still) frame = requestAnimationFrame(loop);
    }

    const obs = new ResizeObserver(restart);
    obs.observe(el);
    prefs.addEventListener("change", restart);
    document.addEventListener("visibilitychange", restart);
    restart();

    return () => {
      cancelAnimationFrame(frame);
      prefs.removeEventListener("change", restart);
      document.removeEventListener("visibilitychange", restart);
      obs.disconnect();
    };
  }, [active, fading, finale, still]);

  if (!active && !fading) return null;
  return (
    <canvas
      className={"pyro" + (fading ? " fading" : "")}
      ref={canvas}
      aria-hidden="true"
    />
  );
}
