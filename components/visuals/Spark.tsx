"use client";
import { useEffect, useRef, useState } from "react";
import { animate } from "animejs";

// Why columnar wins: run "average fare" and watch which cells each format has to read.
const COLS = ["pickup", "dropoff", "pax", "dist", "fare", "tip", "zone"];
const ROWS = 9;
const sizes = [["CSV", 1160, "1.16 GB"], ["Avro", null, "row-based binary"], ["Parquet", 219.3, "219.3 MB"]] as const;

export default function Spark() {
  const [fmt, setFmt] = useState<"CSV" | "Avro" | "Parquet">("CSV");
  const grid = useRef<HTMLDivElement>(null);
  const [read, setRead] = useState(0);
  const run = () => {
    const cells = Array.from(grid.current!.querySelectorAll<HTMLElement>(".cell"));
    cells.forEach((c) => c.classList.remove("read"));
    const want = (i: number) => fmt !== "Parquet" || i % COLS.length === 4;
    const order = cells.map((c, i) => ({ c, i })).filter(({ i }) => want(i));
    if (fmt === "Parquet") order.sort((a, b) => a.i - b.i);
    setRead(0);
    order.forEach(({ c }, k) => setTimeout(() => { c.classList.add("read"); setRead(k + 1); }, k * (fmt === "Parquet" ? 60 : 14)));
  };
  useEffect(() => { run(); }, [fmt]); // eslint-disable-line react-hooks/exhaustive-deps
  const bars = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      bars.current!.querySelectorAll<HTMLElement>("[data-w]").forEach((b, i) => animate(b, { width: [0, b.dataset.w + "%"], duration: 1100, delay: i * 120, ease: "outExpo" }));
      io.disconnect();
    });
    io.observe(bars.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div className="vis vis-spark">
      <div className="seg">
        {(["CSV", "Avro", "Parquet"] as const).map((f) => <button key={f} className={fmt === f ? "chip on" : "chip"} onClick={() => setFmt(f)}>{f}</button>)}
        <button className="chip" onClick={run}>Run SELECT avg(fare)</button>
      </div>
      <div className="grid" ref={grid} style={{ gridTemplateColumns: `repeat(${COLS.length}, 1fr)` }}>
        {COLS.map((c) => <span key={c} className="mono colh">{c}</span>)}
        {Array.from({ length: ROWS * COLS.length }, (_, i) => <span key={i} className="cell" />)}
      </div>
      <p className="mono">{read} of {ROWS * COLS.length} cells read · {fmt === "Parquet" ? "columnar: only the fare column" : "row-oriented: every field of every row"}</p>
      <div className="sizes" ref={bars}>
        {sizes.map(([n, v, l]) => (
          <div key={n} className="size">
            <span className="mono">{n}</span>
            <span className="sbar">{v !== null && <i data-w={(v / 1160) * 100} />}</span>
            <span className="mono">{l}</span>
          </div>
        ))}
        <p className="mono">Single-table queries: Parquet 0.35–0.40 s, CSV 2.8–3.3 s</p>
      </div>
    </div>
  );
}
