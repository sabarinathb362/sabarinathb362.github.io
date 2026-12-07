"use client";
import { useMemo, useState, useEffect, useRef } from "react";
import { animate } from "animejs";

// Pick job requirements; the resume lines that back them light up with
// their dense and BM25 retrieval scores, and the ATS score is a plain sum.
const lines = [
  { t: "Built a FastAPI service for document ranking", k: { fastapi: [0.82, 0.9], python: [0.6, 0.4] } },
  { t: "Fine-tuned sentence embeddings for search", k: { embeddings: [0.91, 0.55], python: [0.4, 0.2] } },
  { t: "React dashboard for recruiters", k: { react: [0.88, 0.95] } },
  { t: "Ran local LLMs through Ollama for summaries", k: { llm: [0.86, 0.7] } },
  { t: "Hybrid retrieval: dense vectors with BM25 fusion", k: { embeddings: [0.7, 0.62], llm: [0.35, 0.3] } },
  { t: "Volunteered at a district sports meet", k: {} },
] as { t: string; k: Record<string, [number, number]> }[];
const reqs = [["python", "Python"], ["fastapi", "FastAPI"], ["react", "React"], ["embeddings", "Embeddings"], ["llm", "Local LLMs"], ["kubernetes", "Kubernetes"]];

export default function ResumeX() {
  const [on, setOn] = useState<string[]>(["python", "embeddings", "kubernetes"]);
  const scoreEl = useRef<HTMLSpanElement>(null);
  const shown = useRef({ v: 0 });
  const score = useMemo(() => {
    if (!on.length) return 0;
    const per = on.map((r) => Math.max(0, ...lines.map((l) => (l.k[r] ? 0.5 * l.k[r][0] + 0.5 * l.k[r][1] : 0))));
    return Math.round((per.reduce((a, b) => a + b, 0) / on.length) * 100);
  }, [on]);
  useEffect(() => {
    animate(shown.current, { v: score, duration: 700, ease: "outExpo", onUpdate: () => { if (scoreEl.current) scoreEl.current.textContent = String(Math.round(shown.current.v)); } });
  }, [score]);

  return (
    <div className="vis vis-resume">
      <div className="chips">
        {reqs.map(([id, label]) => (
          <button key={id} className={on.includes(id) ? "chip on" : "chip"} onClick={() => setOn((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]))}>{label}</button>
        ))}
      </div>
      <div className="paper">
        <div className="paper-head"><b>sample_candidate.pdf</b><span className="mono">ATS <span ref={scoreEl}>0</span>/100</span></div>
        {lines.map((l) => {
          const hits = on.filter((r) => l.k[r]);
          const best = hits.length ? Math.max(...hits.map((r) => l.k[r][0])) : 0;
          const bm = hits.length ? Math.max(...hits.map((r) => l.k[r][1])) : 0;
          return (
            <div key={l.t} className={hits.length ? "line hit" : "line"}>
              <span>{l.t}</span>
              <span className="bars" aria-label={`dense ${best}, bm25 ${bm}`}>
                <i style={{ width: `${best * 100}%` }} /><i className="b" style={{ width: `${bm * 100}%` }} />
              </span>
            </div>
          );
        })}
        <p className="mono missing">{on.filter((r) => !lines.some((l) => l.k[r])).map((r) => `No evidence for ${reqs.find((x) => x[0] === r)![1]}`).join(" · ") || "Every requirement has evidence"}</p>
        <p className="mono legend"><i /> dense <i className="b" /> BM25</p>
      </div>
    </div>
  );
}
