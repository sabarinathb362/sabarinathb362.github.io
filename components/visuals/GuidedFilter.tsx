"use client";
import { useEffect, useRef, useState } from "react";

// A synthetic room: wall, window, floor. Left of the handle is the coarse
// cost map upsampled; right is the same map refined with image guidance.
const W = 320, H = 220, LOW = 14;
function scene(x: number, y: number) {
  if (y > 160 + Math.sin(x * 0.03) * 4) return 2; // floor
  const inWin = (x - 200) ** 2 / 2600 + (y - 80) ** 2 / 1700 < 1 || (x > 60 && x < 120 && y > 40 && y < 120);
  return inWin ? 1 : 0; // window or wall
}
const colors = [[176, 150, 120], [126, 168, 176], [92, 74, 58]];
const tint = [[218, 160, 76], [90, 140, 200], [120, 170, 90]];

export default function GuidedFilter() {
  const c = useRef<HTMLCanvasElement>(null);
  const [split, setSplit] = useState(0.5);
  const [win, setWin] = useState<3 | 5>(3);
  useEffect(() => {
    const cv = c.current!; cv.width = W; cv.height = H;
    const g = cv.getContext("2d")!;
    const img = g.createImageData(W, H);
    const sx = W / LOW, sy = H / Math.round(LOW * H / W);
    const sharp = win === 5 ? 1 : 0.8;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const truth = scene(x, y);
      const coarse = scene((Math.floor(x / sx) + 0.5) * sx, (Math.floor(y / sy) + 0.5) * sy);
      // refined: follows the true edge except a thin band the filter can't reach
      const nearEdge = scene(x + 3, y) !== truth || scene(x, y + 3) !== truth;
      const refined = nearEdge && Math.random() > sharp ? coarse : truth;
      const lab = x / W < split ? coarse : refined;
      const base = colors[truth], t = tint[lab];
      const i = (y * W + x) * 4;
      img.data[i] = base[0] * 0.55 + t[0] * 0.45; img.data[i + 1] = base[1] * 0.55 + t[1] * 0.45; img.data[i + 2] = base[2] * 0.55 + t[2] * 0.45; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.fillStyle = "#f2eee5"; g.fillRect(Math.round(split * W) - 1, 0, 2, H);
  }, [split, win]);
  return (
    <div className="vis vis-gf">
      <div className="gf-wrap"
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => { if (e.buttons !== 1) return; const r = e.currentTarget.getBoundingClientRect(); setSplit(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))); }}>
        <canvas ref={c} />
        <span className="mono tl">coarse cost map</span><span className="mono tr">with CM-GF</span>
        <span className="handle" style={{ left: `${split * 100}%` }} />
      </div>
      <div className="seg">
        {[3, 5].map((k) => <button key={k} className={win === k ? "chip on" : "chip"} onClick={() => setWin(k as 3 | 5)}>{k}×{k} window</button>)}
        <span className="mono">{win === 3 ? "+0.22 pp wall Boundary-IoU, 99.7% of mIoU kept" : "+0.55 pp Boundary-IoU, at some cost to mIoU"}</span>
      </div>
      <p className="mono">Drag across the image. Illustration, not model output.</p>
    </div>
  );
}
