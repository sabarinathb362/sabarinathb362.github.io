"use client";
import { useRef } from "react";
import { useLoop, fitCanvas } from "./visuals/useLoop";

// A courtyard of things from a Kerala kitchen. Grab one and throw it.
type B = { x: number; y: number; vx: number; vy: number; r: number; a: number; va: number; kind: string };
const kinds = ["coconut", "coconut", "mango", "mango", "jackfruit", "appam", "appam", "banana", "chenda"];
const radius: Record<string, number> = { coconut: 36, mango: 28, jackfruit: 56, appam: 34, banana: 30, chenda: 44 };

function draw(g: CanvasRenderingContext2D, b: B) {
  g.save(); g.translate(b.x, b.y); g.rotate(b.a);
  const r = b.r;
  const circle = (rr: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, rr, 0, 7); g.fill(); };
  switch (b.kind) {
    case "coconut":
      circle(r, "#6b4a2e"); g.fillStyle = "#3a2618";
      for (const [x, y] of [[-6, -5], [6, -5], [0, 5]]) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); }
      break;
    case "mango":
      g.fillStyle = "#e3a12f"; g.beginPath(); g.ellipse(0, 0, r, r * 0.78, 0.4, 0, 7); g.fill();
      g.fillStyle = "#7e9b3a"; g.beginPath(); g.ellipse(r * 0.55, -r * 0.6, 7, 3, -0.6, 0, 7); g.fill();
      break;
    case "jackfruit":
      circle(r, "#8ea43c"); g.fillStyle = "#6f8a2c";
      for (let i = 0; i < 26; i++) { const a = i * 2.4, d = (i % 7) / 7 * r * 0.85; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, 3, 0, 7); g.fill(); }
      break;
    case "appam":
      circle(r, "#efe3c4"); circle(r * 0.55, "#d9b780");
      g.strokeStyle = "#e3d3ac"; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(Math.cos(i) * r * 0.78, Math.sin(i) * r * 0.78, 2, 0, 7); g.stroke(); }
      break;
    case "banana":
      g.strokeStyle = "#e2c33e"; g.lineWidth = 15; g.lineCap = "round"; g.beginPath(); g.arc(0, -r * 0.6, r, 0.5, 2.6); g.stroke();
      break;
    case "chenda":
      g.fillStyle = "#8c4a2f"; g.fillRect(-r * 0.8, -r, r * 1.6, r * 2);
      g.fillStyle = "#e9dfc8"; g.fillRect(-r * 0.9, -r - 3, r * 1.8, 6); g.fillRect(-r * 0.9, r - 3, r * 1.8, 6);
      g.strokeStyle = "#e9dfc8"; g.lineWidth = 1; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 6, -r); g.lineTo(-i * 6, r); g.stroke(); }
      break;
  }
  g.restore();
}

export default function Playground() {
  const c = useRef<HTMLCanvasElement>(null);
  const bodies = useRef<B[]>([]);
  const grab = useRef<{ b: B; dx: number; dy: number; hist: { x: number; y: number; t: number }[] } | null>(null);
  const host = useLoop<HTMLDivElement>((dt) => {
    const cv = c.current; if (!cv) return;
    const { g, w, h } = fitCanvas(cv);
    const bs = bodies.current;
    if (!bs.length) kinds.forEach((k, i) => bs.push({ x: 80 + ((i * 0.618) % 1) * (w - 160), y: -80 - (i % 3) * 120, vx: 0, vy: 0, r: radius[k], a: 0, va: 0, kind: k }));
    const sub = 3, sdt = dt / sub;
    for (let s = 0; s < sub; s++) {
      for (const b of bs) {
        if (grab.current?.b === b) continue;
        b.vy += 1400 * sdt;
        b.x += b.vx * sdt; b.y += b.vy * sdt; b.a += b.va * sdt;
        if (b.y > h - b.r) { b.y = h - b.r; b.vy *= -0.45; b.vx *= 0.985; b.va = b.vx / b.r; }
        if (b.x < b.r) { b.x = b.r; b.vx *= -0.6; }
        if (b.x > w - b.r) { b.x = w - b.r; b.vx *= -0.6; }
      }
      for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
        const a = bs[i], b = bs[j];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = a.r + b.r;
        if (d > 0 && d < min) {
          const nx = dx / d, ny = dy / d, o = (min - d) / 2;
          const ga = grab.current?.b === a, gb = grab.current?.b === b;
          if (!ga) { a.x -= nx * o * (gb ? 2 : 1); a.y -= ny * o * (gb ? 2 : 1); }
          if (!gb) { b.x += nx * o * (ga ? 2 : 1); b.y += ny * o * (ga ? 2 : 1); }
          const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rv < 0) {
            const ma = a.r * a.r, mb = b.r * b.r, jimp = (-(1 + 0.5) * rv) / (1 / ma + 1 / mb);
            if (!ga) { a.vx -= (jimp / ma) * nx; a.vy -= (jimp / ma) * ny; a.va -= (jimp / ma) * 0.02; }
            if (!gb) { b.vx += (jimp / mb) * nx; b.vy += (jimp / mb) * ny; b.va += (jimp / mb) * 0.02; }
          }
        }
      }
    }
    g.clearRect(0, 0, w, h);
    for (const b of bs) draw(g, b);
  });

  const local = (e: React.PointerEvent) => { const r = c.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  return (
    <div className="playground" ref={host}>
      <canvas ref={c}
        onPointerDown={(e) => {
          const p = local(e);
          const b = [...bodies.current].reverse().find((b) => Math.hypot(b.x - p.x, b.y - p.y) < b.r + 6);
          if (!b) {
            // tap empty space: a gust that shoves everything away from the pointer
            for (const o of bodies.current) { const dx = o.x - p.x, dy = o.y - p.y, d = Math.max(30, Math.hypot(dx, dy)); o.vx += (dx / d) * 90000 / d; o.vy += (dy / d) * 90000 / d - 200; o.va += (Math.random() - 0.5) * 10; }
            return;
          }
          e.currentTarget.setPointerCapture(e.pointerId);
          grab.current = { b, dx: b.x - p.x, dy: b.y - p.y, hist: [{ ...p, t: performance.now() }] };
          b.vx = b.vy = 0;
        }}
        onPointerMove={(e) => {
          const p = local(e);
          const gr = grab.current;
          e.currentTarget.style.cursor = gr ? "grabbing" : bodies.current.some((b) => Math.hypot(b.x - p.x, b.y - p.y) < b.r) ? "grab" : "default";
          if (!gr) return;
          gr.b.x = p.x + gr.dx; gr.b.y = p.y + gr.dy;
          gr.hist.push({ ...p, t: performance.now() });
          while (gr.hist.length > 2 && performance.now() - gr.hist[0].t > 80) gr.hist.shift();
        }}
        onPointerUp={() => {
          const gr = grab.current; if (!gr) return;
          const a = gr.hist[0], z = gr.hist[gr.hist.length - 1], dt = Math.max(16, z.t - a.t) / 1000;
          gr.b.vx = (z.x - a.x) / dt; gr.b.vy = (z.y - a.y) / dt; gr.b.va = gr.b.vx / gr.b.r;
          grab.current = null;
        }}
      />
    </div>
  );
}
