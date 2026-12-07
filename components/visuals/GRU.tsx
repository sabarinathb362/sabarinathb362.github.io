"use client";
import { useRef, useState } from "react";
import { useLoop, fitCanvas } from "./useLoop";

// Live sensor feed from a robot joint. Wear it down and watch the model's
// attention gather on the frames that matter, before the failure.
export default function GRU() {
  const c = useRef<HTMLCanvasElement>(null);
  const s = useRef({ wear: 0, hist: [] as number[], att: [] as number[], p: 0, phase: 0 });
  const [p, setP] = useState(0);
  const host = useLoop<HTMLDivElement>((dt, t) => {
    const cv = c.current; if (!cv) return;
    const { g, w, h } = fitCanvas(cv);
    const cs = getComputedStyle(cv);
    const st = s.current;
    st.wear = Math.max(0, st.wear - dt * 0.03);
    st.phase += dt * 9;
    const spike = st.wear > 0.25 && Math.random() < st.wear * 0.12 ? (Math.random() - 0.5) * st.wear * 2.2 : 0;
    st.hist.push(Math.sin(st.phase) * 0.35 + Math.sin(st.phase * 3.7) * 0.1 * (1 + st.wear * 3) + (Math.random() - 0.5) * 0.08 + spike);
    st.att.push(Math.min(1, Math.abs(spike) * 1.5 + st.wear * 0.15));
    const N = Math.floor(w / 3);
    while (st.hist.length > N) { st.hist.shift(); st.att.shift(); }
    const target = Math.min(0.99, st.att.slice(-60).reduce((a, b) => a + b, 0) / 18);
    st.p += (target - st.p) * (1 - Math.exp(-2 * dt));

    g.clearRect(0, 0, w, h);
    const mid = h * 0.42;
    // attention strip
    st.att.forEach((a, i) => { g.fillStyle = `rgba(${cs.getPropertyValue("--accent-rgb")},${a * 0.9})`; g.fillRect(i * 3, h - 26, 3, 18); });
    g.strokeStyle = cs.getPropertyValue("--ink"); g.lineWidth = 1.4; g.beginPath();
    st.hist.forEach((v, i) => (i ? g.lineTo(i * 3, mid - v * h * 0.3) : g.moveTo(0, mid - v * h * 0.3)));
    g.stroke();
    g.fillStyle = cs.getPropertyValue("--ink-3"); g.font = "11px ui-monospace, monospace"; g.fillText("attention", 4, h - 32);
    if (Math.round(t * 10) % 3 === 0) setP(st.p);
  });
  const due = p > 0.5;
  return (
    <div className="vis vis-gru" ref={host}>
      <canvas ref={c} className="fill" />
      <div className="gauge">
        <span className="mono">P(failure)</span>
        <b style={{ color: due ? "#a33b22" : undefined }}>{(p * 100).toFixed(0)}%</b>
        <span className="mono">{due ? "Schedule maintenance" : "Healthy"}</span>
      </div>
      <div className="seg"><button className="chip on" onClick={() => (s.current.wear = Math.min(1, s.current.wear + 0.35))}>Wear the joint</button><span className="mono">Simulated signal</span></div>
    </div>
  );
}
