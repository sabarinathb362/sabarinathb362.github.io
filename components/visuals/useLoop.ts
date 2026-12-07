"use client";
import { useEffect, useRef } from "react";

// Runs fn every frame only while the element is on screen.
export function useLoop<T extends HTMLElement>(fn: (dt: number, t: number) => void) {
  const ref = useRef<T>(null);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(() => {
    let raf = 0, on = false, last = 0, t = 0;
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now; t += dt;
      fnRef.current(dt, t);
      if (on) raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { on = true; last = performance.now(); raf = requestAnimationFrame(step); }
      else if (!e.isIntersecting) { on = false; cancelAnimationFrame(raf); }
    });
    if (ref.current) io.observe(ref.current);
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); };
  }, []);
  return ref;
}

export function fitCanvas(c: HTMLCanvasElement) {
  const d = Math.min(devicePixelRatio, 2);
  const w = c.clientWidth, h = c.clientHeight;
  if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
  const g = c.getContext("2d")!;
  g.setTransform(d, 0, 0, d, 0, 0);
  return { g, w, h };
}
