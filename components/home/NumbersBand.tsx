"use client";
// Big numbers that count up once, when the band scrolls into view. With
// reduced motion (device setting or the 🌐 menu's "Off") they show at once.
// Styles: Styles/globals.css "LANDING: NUMBERS" (classes lp-count*).
import { useEffect, useRef, useState } from "react";
import type { IconName } from "@yuktishaalaa/yuktai/icons";
import YIcon from "./YIcon";

export type Stat = { value: number; suffix?: string; label: string; icon: IconName };

function useCountUp(target: number, run: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    const still =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.getAttribute("data-motion") === "off";
    if (still || target === 0) {
      setN(target);
      return;
    }
    const start = performance.now();
    const ms = 1100;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      setN(Math.round(target * (1 - Math.pow(1 - k, 3)))); // ease-out
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run]);
  return n;
}

function Count({ s, run }: { s: Stat; run: boolean }) {
  const n = useCountUp(s.value, run);
  return (
    <li className="lp-count">
      <span className="lp-count__icon"><YIcon name={s.icon} size={22} /></span>
      {/* the final number is what screen readers and search engines get */}
      <b className="lp-count__n" aria-hidden="true">{run ? n.toLocaleString("en-IN") : s.value.toLocaleString("en-IN")}{s.suffix}</b>
      <span className="sr-only">{s.value.toLocaleString("en-IN")}{s.suffix}</span>
      <span className="lp-count__label">{s.label}</span>
    </li>
  );
}

export default function NumbersBand({ stats }: { stats: Stat[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [run, setRun] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setRun(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setRun(true);
        io.disconnect();
      }
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <ul ref={ref} className="lp-counts" aria-label="AksharaTantra in numbers">
      {stats.map((s) => <Count key={s.label} s={s} run={run} />)}
    </ul>
  );
}
