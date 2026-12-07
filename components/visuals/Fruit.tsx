"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { animate } from "animejs";

// Embedding space before and after contrastive training. Each fruit appears
// twice (two augmented views). Training pulls the pair together and fresh/rotten apart.
// Fling any point: it carries its momentum and springs back to where training put it.
const fruits = [
  { n: "mango", c: "#e0a032" }, { n: "banana", c: "#e4cf52" }, { n: "apple", c: "#c4483a" },
  { n: "orange", c: "#e07b2a" }, { n: "guava", c: "#93b24a" }, { n: "tomato", c: "#d0503c" },
];
type P = { id: string; fruit: number; view: number; rotten: boolean; x: number; y: number };
const rand = (s: number) => { const x = Math.sin(s * 99.13) * 43758.5; return x - Math.floor(x); };
function layout(trained: boolean): P[] {
  const out: P[] = [];
  fruits.forEach((_, f) => [false, true].forEach((rotten) => [0, 1].forEach((view) => {
    const k = f * 4 + (rotten ? 2 : 0) + view;
    const x = trained ? (rotten ? 0.72 : 0.28) + Math.cos(f * 1.05) * 0.14 + view * 0.025 : 0.1 + rand(k) * 0.8;
    const y = trained ? 0.5 + Math.sin(f * 1.05) * 0.28 + view * 0.025 : 0.1 + rand(k + 50) * 0.8;
    out.push({ id: `${f}-${rotten}-${view}`, fruit: f, view, rotten, x, y });
  })));
  return out;
}

export default function Fruit() {
  const [trained, setTrained] = useState(false);
  const pts = layout(trained);
  const box = useRef<HTMLDivElement>(null);
  const epoch = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const o = { e: trained ? 0 : 100 };
    animate(o, { e: trained ? 100 : 0, duration: 1200, ease: "outQuad", onUpdate: () => { if (epoch.current) epoch.current.textContent = String(Math.round(o.e)); } });
  }, [trained]);
  return (
    <div className="vis vis-fruit">
      <div className="emb" ref={box}>
        <span className="mono q tl">fresh</span><span className="mono q tr">rotten</span>
        {pts.map((p) => (
          <motion.div key={p.id} className="dot" drag dragConstraints={box} dragSnapToOrigin dragElastic={0.4}
            dragTransition={{ bounceStiffness: 180, bounceDamping: 9 }}
            whileDrag={{ scale: 1.3 }}
            animate={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
            transition={{ type: "spring", stiffness: 70, damping: 12, delay: p.fruit * 0.03 }}
            style={{ background: fruits[p.fruit].c, filter: p.rotten ? "saturate(.35) brightness(.6)" : "none", borderRadius: p.view ? "30%" : "50%" }}
            title={`${p.rotten ? "rotten" : "fresh"} ${fruits[p.fruit].n}, view ${p.view + 1}`} />
        ))}
      </div>
      <div className="seg">
        <button className="chip on" onClick={() => setTrained((t) => !t)}>{trained ? "Reset weights" : "Train with SimCLR"}</button>
        <span className="mono">epoch <span ref={epoch}>0</span>/100 · circle and square are two views of one image</span>
      </div>
    </div>
  );
}
