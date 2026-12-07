"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animate } from "animejs";

// GSAP handles scroll-linked entrances; anime.js tweens the figures.
export default function Reveal() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (!reduced) {
        ScrollTrigger.batch("[data-reveal]", {
          start: "top 88%",
          once: true,
          onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.06 }),
        });
      }
      document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        const end = parseFloat(el.dataset.count!);
        const dec = el.dataset.dec ? +el.dataset.dec : el.dataset.count!.includes(".") ? 1 : 0;
        const show = (v: number) => (el.textContent = v.toLocaleString("en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (el.dataset.suffix ?? ""));
        if (reduced) return show(end);
        show(0);
        ScrollTrigger.create({
          trigger: el, start: "top 90%", once: true,
          onEnter: () => {
            const o = { v: 0 };
            animate(o, { v: end, duration: 1400, ease: "outExpo", onUpdate: () => show(o.v) });
          },
        });
      });
    });
    return () => ctx.revert();
  }, []);
  return null;
}
