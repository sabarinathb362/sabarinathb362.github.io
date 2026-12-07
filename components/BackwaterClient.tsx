"use client";
import dynamic from "next/dynamic";
// three.js only runs in the browser; keep it out of the static HTML
export default dynamic(() => import("./Backwater"), { ssr: false });
