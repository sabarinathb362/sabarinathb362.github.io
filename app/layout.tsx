import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Mono, Fraunces } from "next/font/google";
import "./globals.css";
import Cursor from "@/components/Cursor";

const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-sans" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-mono" });
const display = Fraunces({ subsets: ["latin"], weight: ["400"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "Sabarinath B — AI and data science, Kollam",
  description:
    "Sabarinath B builds AI systems for real problems: computer vision for wildlife conflict, RAG for resume screening, IoT for energy. B.Tech AI & Data Science at Amrita, Kollam.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        {/* set the theme before first paint so there is no flash */}
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t}catch(e){}` }} />
      </head>
      <body>{children}<Cursor /></body>
    </html>
  );
}
