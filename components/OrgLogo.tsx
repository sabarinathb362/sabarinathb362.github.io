"use client";
import { useEffect, useState } from "react";

// Shows the monogram until /logos/<file> actually loads, so a missing file never shows a broken image.
export default function OrgLogo({ src, alt, mono }: { src: string; alt: string; mono: string }) {
  const [ok, setOk] = useState(false);
  useEffect(() => { const i = new Image(); i.onload = () => setOk(true); i.src = src; }, [src]);
  return <div className="org-logo">{ok ? <img src={src} alt={alt} /> : <span aria-label={alt}>{mono}</span>}</div>;
}
