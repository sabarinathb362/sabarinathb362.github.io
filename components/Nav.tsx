"use client";

import { motion, useScroll, useMotionValueEvent } from "motion/react";
import { useEffect, useState } from "react";

const items = [
  ["Work", "#work"],
  ["Experience", "#experience"],
  ["Background", "#background"],
  ["Contact", "#contact"],
];

export default function Nav() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 400);
  });
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.dataset.theme === "dark"), []);
  const toggle = () => {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
    setDark(!dark);
  };
  return (
    <motion.nav
      className="nav"
      animate={{ y: hidden ? -80 : 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <a href="#top" className="name">Sabarinath B</a>
      <ul>
        {items.map(([l, h]) => (
          <li key={h}><a href={h}>{l}</a></li>
        ))}
        <li>
          <button className="theme" onClick={toggle} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <motion.circle cx="12" cy="12" animate={{ r: dark ? 5 : 4 }} transition={{ type: "spring", stiffness: 300, damping: 18 }} fill={dark ? "currentColor" : "none"} />
              <motion.g animate={{ rotate: dark ? 90 : 0, opacity: dark ? 0 : 1, scale: dark ? 0.5 : 1 }} style={{ originX: "12px", originY: "12px" }} transition={{ duration: 0.35 }}>
                {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1="12" y1="2.5" x2="12" y2="5" transform={`rotate(${a} 12 12)`} />)}
              </motion.g>
            </svg>
          </button>
        </li>
      </ul>
    </motion.nav>
  );
}
