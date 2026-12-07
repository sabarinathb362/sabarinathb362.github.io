"use client";
import { useRef, useState } from "react";
import { useLoop } from "./useLoop";

// A prepaid meter running at 1 simulated hour per second.
const apps = [["Fan", 60], ["Fridge", 150], ["Lights", 40], ["Mixie", 500], ["AC", 1400]] as const;

export default function Meter() {
  const [on, setOn] = useState<string[]>(["Fan", "Fridge"]);
  const [tap, setTap] = useState(false);
  const st = useRef({ kwh: 0, bal: 250 });
  const [, force] = useState(0);
  const load = apps.filter(([n]) => on.includes(n)).reduce((a, [, w]) => a + w, 0);
  const theft = tap ? 900 : 0;
  const host = useLoop<HTMLDivElement>((dt) => {
    const k = (load * dt) / 1000; // kWh per simulated hour-second
    st.current.kwh += k;
    st.current.bal = Math.max(0, st.current.bal - k * 7.5);
    force((x) => (x + 1) % 1000);
  });
  const phase = (load + theft) / 230, neutral = load / 230;
  const cut = st.current.bal <= 0;
  return (
    <div className="vis vis-meter" ref={host}>
      <div className="lcd mono">
        <div><small>LOAD</small><b>{load} W</b></div>
        <div><small>USED</small><b>{st.current.kwh.toFixed(2)} kWh</b></div>
        <div><small>BALANCE</small><b>₹{st.current.bal.toFixed(2)}</b></div>
        <div className={tap ? "alarm" : ""}><small>I phase / neutral</small><b>{phase.toFixed(2)} / {neutral.toFixed(2)} A</b></div>
        <p>{cut ? "Balance empty: relay open" : tap ? "Mismatch: possible theft, reported over MQTT" : "OK"}</p>
      </div>
      <div className="seg wrap">
        {apps.map(([n, w]) => <button key={n} className={on.includes(n) ? "chip on" : "chip"} onClick={() => setOn((o) => (o.includes(n) ? o.filter((x) => x !== n) : [...o, n]))}>{n} <span className="mono">{w}W</span></button>)}
        <button className={tap ? "chip warn" : "chip"} onClick={() => setTap((t) => !t)}>Hook a bypass wire</button>
        <button className="chip" onClick={() => (st.current.bal += 100)}>Recharge ₹100</button>
      </div>
      <p className="mono">1 s here = 1 h on the meter · ₹7.50/kWh · simulation</p>
    </div>
  );
}
