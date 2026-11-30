"use client";

import { useEffect, useRef, type JSX } from "react";
import land from "@/content/land.json";
import cfg from "@/content/globe.json";
import { useReducedMotion } from "@/lib/hooks";

const DEG = Math.PI / cfg.degreesPerHalfTurn;
const HALF = 0.5;
const FULL_CIRCLE = Math.PI + Math.PI;
const PAIR = 2;

type Vec3 = readonly [number, number, number];

interface View {
  readonly lon: number;
  readonly tilt: number;
}

interface Drag {
  readonly x: number;
  readonly y: number;
  readonly lon: number;
  readonly tilt: number;
}

const toVec = (lat: number, lon: number): Vec3 => [
  Math.cos(lat * DEG) * Math.cos(lon * DEG),
  Math.cos(lat * DEG) * Math.sin(lon * DEG),
  Math.sin(lat * DEG),
];

const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

const LAND = land as readonly number[];
const POINTS: readonly Vec3[] = Array.from({ length: LAND.length / PAIR }, (_, i) =>
  toVec(LAND[i * PAIR], LAND[i * PAIR + 1]),
);
const HOME_V = toVec(cfg.home.lat, cfg.home.lon);
const WARM_COS = Math.cos(cfg.dots.warmRangeDeg * DEG);

/** Great-circle path from home to a city, lifted above the surface. */
const arcPath = (lat: number, lon: number): readonly Vec3[] => {
  const b = toVec(lat, lon);
  const omega = Math.acos(clamp(dot(HOME_V, b), -1, 1));
  const n = cfg.arcs.samples;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const s0 = Math.sin((1 - t) * omega) / Math.sin(omega);
    const s1 = Math.sin(t * omega) / Math.sin(omega);
    const lift = 1 + cfg.arcs.lift * (omega / Math.PI) * Math.sin(Math.PI * t);
    return [
      (s0 * HOME_V[0] + s1 * b[0]) * lift,
      (s0 * HOME_V[1] + s1 * b[1]) * lift,
      (s0 * HOME_V[2] + s1 * b[2]) * lift,
    ] as const;
  });
};
const ARCS = cfg.cities.map((city) => arcPath(city.lat, city.lon));

/** Rotates a point by the view: screen x, screen y, depth (positive = facing us). */
const project = (p: Vec3, v: View): Vec3 => {
  const cl = Math.cos(-v.lon * DEG);
  const sl = Math.sin(-v.lon * DEG);
  const x1 = p[0] * cl - p[1] * sl;
  const y1 = p[0] * sl + p[1] * cl;
  const ct = Math.cos(v.tilt * DEG);
  const st = Math.sin(v.tilt * DEG);
  return [y1, -(-x1 * st + p[2] * ct), x1 * ct + p[2] * st];
};

export function Globe({ label }: { readonly label: string }): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let view: View = { lon: cfg.view.startLon, tilt: cfg.view.tilt };
    let size = 0;
    let frame = 0;
    let visible = true;
    let drag: Drag | null = null;
    const started = performance.now();
    const s = cfg.shape;

    const disc = (x: number, y: number, r: number, fill: string): void => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, FULL_CIRCLE);
      ctx.fill();
    };

    const resize = (): void => {
      const dpr = Math.min(window.devicePixelRatio || 1, cfg.maxDpr);
      size = canvas.clientWidth;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawBody = (c: number, r: number): void => {
      const atmo = ctx.createRadialGradient(c, c, r * s.atmoInner, c, c, r * s.atmoOuter);
      atmo.addColorStop(0, "rgba(140,52,67,0.45)");
      atmo.addColorStop(1, "rgba(110,39,51,0)");
      ctx.fillStyle = atmo;
      ctx.fillRect(0, 0, size, size);
      const sphere = ctx.createRadialGradient(
        c - r * s.lightX,
        c - r * s.lightY,
        r * s.lightR,
        c,
        c,
        r,
      );
      sphere.addColorStop(0, "#2a1218");
      sphere.addColorStop(1, "#110a0c");
      disc(c, c, r, "#110a0c");
      ctx.fillStyle = sphere;
      ctx.beginPath();
      ctx.arc(c, c, r, 0, FULL_CIRCLE);
      ctx.fill();
    };

    const drawDots = (c: number, r: number): void => {
      const d = cfg.dots;
      POINTS.forEach((p) => {
        const [x, y, z] = project(p, view);
        if (z <= 0) return;
        const warm = dot(p, HOME_V) > WARM_COS;
        const sz = d.min + d.gain * z;
        ctx.fillStyle = warm
          ? `rgba(236,195,148,${d.warmAlpha + d.warmAlphaGain * z})`
          : `rgba(210,110,128,${d.coolAlpha + d.coolAlphaGain * z})`;
        ctx.fillRect(c + x * r - sz * HALF, c + y * r - sz * HALF, sz, sz);
      });
    };

    const drawArcs = (c: number, r: number, now: number): void => {
      const a = cfg.arcs;
      const phase = ((now - started) % a.periodMs) / a.periodMs;
      ARCS.forEach((arc, i) => {
        const pts = arc.map((p) => project(p, view));
        ctx.strokeStyle = "rgba(216,187,139,0.35)";
        ctx.lineWidth = a.width;
        ctx.beginPath();
        pts.forEach(([x, y, z], k) => {
          if (k === 0 || z < a.hideBelow) ctx.moveTo(c + x * r, c + y * r);
          else ctx.lineTo(c + x * r, c + y * r);
        });
        ctx.stroke();
        const head = pts[Math.floor(((phase + i / ARCS.length) % 1) * a.samples)];
        if (head[2] > 0) disc(c + head[0] * r, c + head[1] * r, a.headRadius, "#fff1d6");
        const end = pts[pts.length - 1];
        if (end[2] > 0) disc(c + end[0] * r, c + end[1] * r, a.endRadius, "#d8bb8b");
      });
    };

    const drawHome = (c: number, r: number, now: number): void => {
      const m = cfg.home_marker;
      const [hx, hy, hz] = project(HOME_V, view);
      if (hz <= 0) return;
      const pulse = ((now - started) % m.periodMs) / m.periodMs;
      ctx.strokeStyle = `rgba(216,187,139,${1 - pulse})`;
      ctx.lineWidth = m.ringWidth;
      ctx.beginPath();
      ctx.arc(c + hx * r, c + hy * r, m.ringStart + pulse * m.ringGrow, 0, FULL_CIRCLE);
      ctx.stroke();
      disc(c + hx * r, c + hy * r, m.dotRadius, "#fff4dc");
    };

    const draw = (now: number): void => {
      const c = size * HALF;
      const r = size * s.radius;
      ctx.clearRect(0, 0, size, size);
      drawBody(c, r);
      drawDots(c, r);
      drawArcs(c, r, now);
      drawHome(c, r, now);
    };

    const loop = (now: number): void => {
      if (!drag) view = { ...view, lon: view.lon + cfg.view.autoSpeed };
      draw(now);
      if (visible) frame = requestAnimationFrame(loop);
    };

    const start = (): void => {
      cancelAnimationFrame(frame);
      if (visible && !reduced) frame = requestAnimationFrame(loop);
    };

    const onDown = (e: PointerEvent): void => {
      drag = { x: e.clientX, y: e.clientY, lon: view.lon, tilt: view.tilt };
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent): void => {
      if (!drag) return;
      const g = cfg.view.dragGain;
      view = {
        lon: drag.lon - (e.clientX - drag.x) * g,
        tilt: clamp(drag.tilt + (e.clientY - drag.y) * g, -cfg.view.maxTilt, cfg.view.maxTilt),
      };
      if (reduced) draw(performance.now());
    };
    const onUp = (): void => {
      drag = null;
    };

    resize();
    draw(performance.now());
    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    io.observe(canvas);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className="aspect-square w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
    />
  );
}
