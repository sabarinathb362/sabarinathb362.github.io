"use client";
import { useRef } from "react";
import { useLoop, fitCanvas } from "./useLoop";

// Night at the forest edge. Move over the field: you are the elephant.
// The PIR only wakes the model when you're inside its cone.
export default function Wildlife() {
  const c = useRef<HTMLCanvasElement>(null);
  const m = useRef({ x: -1, y: -1, tx: -1, ty: -1, frames: 0, inf: 0, alerts: 0, inside: false, flash: 0, auto: 0 });
  const hud = useRef<HTMLDivElement>(null);
  const host = useLoop<HTMLDivElement>((dt, t) => {
    const cv = c.current; if (!cv) return;
    const { g, w, h } = fitCanvas(cv);
    const s = m.current;
    // wander on its own when nobody's pointing
    if (s.tx < 0 || performance.now() - s.auto > 4000) {
      s.tx = w * (0.5 + Math.sin(t * 0.35) * 0.42); s.ty = h * (0.62 + Math.sin(t * 0.6) * 0.15);
    }
    if (s.x < 0) { s.x = s.tx; s.y = s.ty; }
    s.x += (s.tx - s.x) * (1 - Math.exp(-4 * dt)); s.y += (s.ty - s.y) * (1 - Math.exp(-4 * dt));
    s.frames++;
    const cx = w * 0.5, cy = h * 0.12, cone = 0.38;
    const ang = Math.atan2(s.y - cy, s.x - cx) - Math.PI / 2;
    const inside = Math.abs(ang) < cone && s.y > cy;
    if (inside) { s.inf++; if (!s.inside) { s.alerts++; s.flash = 1; } }
    s.inside = inside;
    s.flash = Math.max(0, s.flash - dt * 2);

    g.fillStyle = "#0e1512"; g.fillRect(0, 0, w, h);
    // tree line
    g.fillStyle = "#16211b";
    for (let i = 0; i < w; i += 22) { const th = 40 + Math.abs(Math.sin(i * 0.13)) * 50; g.beginPath(); g.moveTo(i - 18, h * 0.42); g.lineTo(i + 4, h * 0.42 - th); g.lineTo(i + 26, h * 0.42); g.fill(); }
    g.fillStyle = "#121b16"; g.fillRect(0, h * 0.42, w, h);
    // PIR cone
    g.fillStyle = inside ? "rgba(214,170,80,0.16)" : "rgba(214,170,80,0.06)";
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(cone) * h * 2, cy + Math.cos(cone) * h * 2); g.lineTo(cx - Math.sin(cone) * h * 2, cy + Math.cos(cone) * h * 2); g.fill();
    g.fillStyle = "#cfc6b4"; g.fillRect(cx - 9, cy - 8, 18, 12);
    g.fillStyle = inside ? "#e0a93c" : "#4b5048"; g.beginPath(); g.arc(cx, cy + 6, 3, 0, 7); g.fill();
    // elephant silhouette
    const ex = s.x, ey = s.y, sc = 0.7 + (ey / h) * 0.6;
    g.save(); g.translate(ex, ey); g.scale(sc * (s.tx < s.x ? -1 : 1), sc);
    g.fillStyle = inside ? "#3a3f3a" : "#262b27";
    g.beginPath(); g.ellipse(0, 0, 34, 22, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(30, -10, 15, 14, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(40, -4); g.quadraticCurveTo(52, 14, 44, 30); g.lineTo(39, 29); g.quadraticCurveTo(44, 14, 34, 2); g.fill();
    for (const lx of [-22, -8, 10, 22]) g.fillRect(lx, 12, 9, 20 + Math.sin(t * 6 + lx) * 1.5);
    g.beginPath(); g.ellipse(22, -12, 9, 12, 0.3, 0, 7); g.fill();
    g.restore();
    // eyes in the dark, which the camera can't see
    if (inside) {
      const bw = 110 * sc, bh = 72 * sc;
      g.strokeStyle = "#e0a93c"; g.lineWidth = 1.5; g.strokeRect(ex - bw / 2, ey - bh / 2 - 6 * sc, bw, bh);
      g.fillStyle = "#e0a93c"; g.fillRect(ex - bw / 2, ey - bh / 2 - 6 * sc - 18, 112, 18);
      g.fillStyle = "#0e1512"; g.font = "12px ui-monospace, monospace";
      g.fillText(`elephant ${(0.88 + Math.sin(t * 3) * 0.04).toFixed(2)}`, ex - bw / 2 + 6, ey - bh / 2 - 6 * sc - 5);
    }
    if (s.flash > 0) { g.fillStyle = `rgba(240,230,210,${s.flash * 0.18})`; g.fillRect(0, 0, w, h); }
    if (s.frames % 6 === 0 && hud.current) hud.current.innerHTML = `<span>frames ${s.frames}</span><span>YOLO runs ${s.inf} (${Math.round((s.inf / s.frames) * 100)}%)</span><span>alerts ${s.alerts}</span>`;
  });
  return (
    <div className="vis vis-dark" ref={host}>
      <canvas ref={c} className="fill" onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); m.current.tx = e.clientX - r.left; m.current.ty = Math.max(r.height * 0.45, e.clientY - r.top); m.current.auto = performance.now(); }} />
      <div className="hud mono" ref={hud} />
      <p className="hud-hint mono">Move over the field. You are the elephant.</p>
    </div>
  );
}
