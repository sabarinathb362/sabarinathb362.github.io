"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects } from "@/app/data";
import ResumeX from "./visuals/ResumeX";
import Wildlife from "./visuals/Wildlife";
import GuidedFilter from "./visuals/GuidedFilter";
import Fruit from "./visuals/Fruit";
import Spark from "./visuals/Spark";
import GRU from "./visuals/GRU";
import Meter from "./visuals/Meter";

const visuals: Record<string, () => React.JSX.Element> = { resumex: ResumeX, wildlife: Wildlife, cmgf: GuidedFilter, fruit: Fruit, spark: Spark, gru: GRU, meter: Meter };

// Desktop: the section pins and the cards slide sideways as you scroll.
// Phones: a plain vertical stack.
export default function Projects() {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1000px) and (prefers-reduced-motion: no-preference)", () => {
      const t = track.current!;
      const dist = () => t.scrollWidth - window.innerWidth;
      gsap.to(t, {
        x: () => -dist(), ease: "none",
        scrollTrigger: {
          trigger: wrap.current, pin: true, scrub: 0.6, start: "top top", end: () => "+=" + dist(),
          invalidateOnRefresh: true,
          onUpdate: (s) => { if (bar.current) bar.current.style.transform = `scaleX(${s.progress})`; },
        },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="work" id="work" ref={wrap}>
      <div className="work-head">
        <h2>Selected work</h2>
        <span className="mono">{projects.length} projects · every card is live, try them</span>
        <span className="progress"><span ref={bar} /></span>
      </div>
      <div className="track" ref={track}>
        {projects.map((p, i) => {
          const V = visuals[p.id];
          return (
            <article className={`card card-${p.id}`} key={p.id}>
              <div className="card-text">
                <span className="mono">{String(i + 1).padStart(2, "0")} · {p.tags.join(" · ")}</span>
                <h3>{p.title}</h3>
                <p className="kind">{p.kind}</p>
                <p className="prose">{p.body}</p>
                {p.figures.length > 0 && (
                  <div className="figures">
                    {p.figures.map((f) => (
                      <div key={f.label}>
                        <b data-count={String(f.value)} data-dec={f.dec ?? 0} data-suffix={f.suffix}>{f.value.toLocaleString("en-IN", { minimumFractionDigits: f.dec ?? 0 })}{f.suffix}</b>
                        <span className="mono">{f.label}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="stack">{p.stack.map((s) => <span className="mono" key={s}>{s}</span>)}</div>
                {p.link && <a className="text-link" href={p.link.href} target="_blank" rel="noreferrer">{p.link.label} ↗</a>}
              </div>
              <div className="card-vis"><V /></div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
