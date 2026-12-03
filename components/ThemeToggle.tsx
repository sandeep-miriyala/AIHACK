"use client";
// ☀ / ☾ in the menu: light or dark theme for the whole site (Styles/globals.css
// tokens; yuktai UI components follow the same tokens). Kept in this browser only.
import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "@yuktishaalaa/yuktai/icons";
import { THEME_KEY, type Theme } from "@/lib/theme";

const current = (): Theme => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(current());
    // the device setting may change it (no saved choice)
    const mo = new MutationObserver(() => setTheme(current()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);

  const toggle = () => {
    const next: Theme = current() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* not remembered, but this page still changes */
    }
    setTheme(next);
  };

  const dark = theme === "dark";
  const label = dark ? "Switch to light theme" : "Switch to dark theme";
  return (
    <button type="button" className="at-icon-btn" onClick={toggle} aria-label={label} title={label} aria-pressed={dark}>
      {dark ? <SunIcon size={18} aria-hidden="true" /> : <MoonIcon size={18} aria-hidden="true" />}
    </button>
  );
}
