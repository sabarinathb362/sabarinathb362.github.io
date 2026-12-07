"use client";
import { useEffect, useRef } from "react";

/*
  A tactical-shooter crosshair. The hotspot is the centre dot, so it
  points exactly where you click.
  - Moving fast opens the gap (movement error) and it closes when you stop.
  - Clicking kicks it: the gap blooms and the crosshair recoils upward,
    then recovers on a spring.
  - Over anything clickable it locks on: lines turn red and tighten,
    corner brackets close in on the element.
  - Clicking something clickable flashes a hit marker.
*/
export default function Cursor() {
  const c = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const cv = c.current!;
    const g = cv.getContext("2d")!;
    const root = document.documentElement;
    root.classList.add("has-cursor");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0, H = 0, dpr = 1;
    const size = () => { dpr = Math.min(devicePixelRatio, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; };
    size();
    addEventListener("resize", size);

    const p = { x: -100, y: -100, px: -100, py: -100 };
    let seen = false, speed = 0, gap = 5, gapV = 0, recoil = 0, recoilV = 0, lock = 0, hit = 0, pressed = false;
    let target: DOMRect | null = null;
    const box = { x: 0, y: 0, w: 0, h: 0 };
    const CLICKABLE = "a, button, [role=button], input, .dot, .gf-wrap, .island canvas, .playground canvas, .pin";

    const onMove = (e: PointerEvent) => {
      p.x = e.clientX; p.y = e.clientY;
      if (!seen) { seen = true; p.px = p.x; p.py = p.y; }
      const el = (e.target as Element | null)?.closest?.(CLICKABLE) as HTMLElement | null;
      // canvases are big; only bracket real controls
      target = el && el.tagName !== "CANVAS" && !el.classList.contains("gf-wrap") ? el.getBoundingClientRect() : null;
      lock = el ? 1 : 0;
    };
    const onDown = () => {
      pressed = true;
      if (reduced) return;
      gapV += 160; recoilV -= 140;
      if (lock) hit = 1;
    };
    const onUp = () => (pressed = false);
    const onLeave = () => (seen = false);
    addEventListener("pointermove", onMove);
    addEventListener("pointerdown", onDown);
    addEventListener("pointerup", onUp);
    document.addEventListener("pointerleave", onLeave);
    // brackets follow the element even while the page scrolls under a still pointer
    const onScroll = () => { if (target) { const el = document.elementFromPoint(p.x, p.y)?.closest(CLICKABLE) as HTMLElement | null; target = el && el.tagName !== "CANVAS" ? el.getBoundingClientRect() : null; lock = el ? 1 : 0; } };
    addEventListener("scroll", onScroll, { passive: true });


    let raf = 0, last = performance.now(), lockAnim = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      if (!seen) return;

      const v = Math.hypot(p.x - p.px, p.y - p.py) / Math.max(dt, 1e-3);
      p.px = p.x; p.py = p.y;
      speed += (v - speed) * (1 - Math.exp(-12 * dt));
      lockAnim += (lock - lockAnim) * (1 - Math.exp(-18 * dt));

      // gap is a spring toward: resting size + movement error, tighter when locked on
      const rest = 5 + (reduced ? 0 : Math.min(speed / 140, 9)) - lockAnim * 2.5 + (pressed ? 2 : 0);
      gapV += ((rest - gap) * 420 - gapV * 26) * dt;
      gap += gapV * dt;
      recoilV += (-recoil * 300 - recoilV * 22) * dt;
      recoil += recoilV * dt;
      hit = Math.max(0, hit - dt * 3.2);

      const x = Math.round(p.x), y = Math.round(p.y + recoil * 0.15);
      const col = lockAnim > 0.5 ? "#ff4655" : "#3ef2c6";
      const len = 6 + lockAnim * 2;
      const G = Math.max(1, gap);

      // corner brackets snap onto the hovered control
      if (target) {
        const pad = 6;
        const tx = target.left - pad, ty = target.top - pad, tw = target.width + pad * 2, th = target.height + pad * 2;
        const k = 1 - Math.exp(-20 * dt);
        if (box.w === 0) { box.x = x - 20; box.y = y - 20; box.w = 40; box.h = 40; }
        box.x += (tx - box.x) * k; box.y += (ty - box.y) * k; box.w += (tw - box.w) * k; box.h += (th - box.h) * k;
        const cl = Math.min(10, box.w / 3, box.h / 3);
        g.strokeStyle = col; g.lineWidth = 1.5; g.globalAlpha = 0.9 * lockAnim;
        g.beginPath();
        for (const [cx, cy, sx, sy] of [[box.x, box.y, 1, 1], [box.x + box.w, box.y, -1, 1], [box.x, box.y + box.h, 1, -1], [box.x + box.w, box.y + box.h, -1, -1]]) {
          g.moveTo(cx, cy + sy * cl); g.lineTo(cx, cy); g.lineTo(cx + sx * cl, cy);
        }
        g.stroke();
        g.globalAlpha = 1;
      } else box.w = 0;

      // crosshair: outlined lines so it reads on light and dark
      const lines: [number, number, number, number][] = [
        [x - G - len, y, x - G, y], [x + G, y, x + G + len, y],
        [x, y - G - len, x, y - G], [x, y + G, x, y + G + len],
      ];
      g.lineCap = "butt";
      g.strokeStyle = "rgba(0,0,0,.75)"; g.lineWidth = 4;
      g.beginPath(); for (const [a, b, c2, d] of lines) { g.moveTo(a, b); g.lineTo(c2, d); } g.stroke();
      g.strokeStyle = col; g.lineWidth = 2;
      g.beginPath(); for (const [a, b, c2, d] of lines) { g.moveTo(a, b); g.lineTo(c2, d); } g.stroke();
      // centre dot
      g.fillStyle = "rgba(0,0,0,.75)"; g.fillRect(x - 2, y - 2, 4, 4);
      g.fillStyle = col; g.fillRect(x - 1, y - 1, 2, 2);

      // hit marker: four diagonal ticks that pop outward
      if (hit > 0) {
        const r0 = 9 + (1 - hit) * 6, r1 = r0 + 6;
        g.strokeStyle = "#ffffff"; g.globalAlpha = hit; g.lineWidth = 2;
        g.beginPath();
        for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.moveTo(x + sx * r0 * 0.7, y + sy * r0 * 0.7); g.lineTo(x + sx * r1 * 0.7, y + sy * r1 * 0.7); }
        g.stroke(); g.globalAlpha = 1;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-cursor");
      removeEventListener("resize", size);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return <canvas ref={c} aria-hidden="true" style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", pointerEvents: "none", zIndex: 1000 }} />;
}
