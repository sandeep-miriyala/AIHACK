"use client";
// Left side navigation on wide screens (1280px and up): every tool as an icon,
// with its name next to it. Narrow rail by default; it opens to show the names
// on hover or keyboard focus, or stays open when pinned (kept in this browser).
// Same list as the top menu (navGroups in Navbar.tsx), so they never disagree.
// Phones and tablets use the top menu's drawer instead.
// Styles: Styles/globals.css section "SIDE RAIL" (classes at-rail*).
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUiText } from "@yuktishaalaa/yuktai/experience";
import { HomeIcon, MenuIcon, ChevronLeftIcon } from "@yuktishaalaa/yuktai/icons";
import { navGroups } from "@/components/Navbar";
import { GROUP_KEY, SITE_TEXT } from "@/lib/home/uiText";

const PIN_KEY = "at-rail-pinned";

export default function SideRail() {
  const path = usePathname() ?? "/";
  const { t, lang } = useUiText(SITE_TEXT);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    try {
      setPinned(localStorage.getItem(PIN_KEY) === "1");
    } catch {
      /* storage blocked: not pinned */
    }
  }, []);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-rail-pinned", pinned);
  }, [pinned]);

  const togglePin = () => {
    const next = !pinned;
    setPinned(next);
    try {
      localStorage.setItem(PIN_KEY, next ? "1" : "0");
    } catch {
      /* this page still changes */
    }
  };

  const isOn = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));

  return (
    <nav className={`at-rail${pinned ? " is-pinned" : ""}`} aria-label="All tools">
      <button type="button" className="at-rail__pin" onClick={togglePin} aria-pressed={pinned} title={pinned ? "Narrow the side menu" : "Keep the side menu open"}>
        {pinned ? <ChevronLeftIcon size={20} aria-hidden="true" /> : <MenuIcon size={20} aria-hidden="true" />}
        <span className="at-rail__label">{pinned ? "Narrow menu" : "Keep open"}</span>
      </button>
      <ul className="at-rail__list">
        <li>
          <Link href="/" className="at-rail__item" aria-current={isOn("/") ? "page" : undefined}>
            <HomeIcon size={20} aria-hidden="true" />
            <span className="at-rail__label">Home</span>
          </Link>
        </li>
        {navGroups.map((g) => (
          <li key={g.group} className="at-rail__group">
            <span className="at-rail__heading" lang={lang}>{GROUP_KEY[g.group] ? t(GROUP_KEY[g.group]) : g.group}</span>
            <ul>
              {g.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link href={item.href} className="at-rail__item" aria-current={isOn(item.href) ? "page" : undefined} title={item.label}>
                      <Icon className="at-rail__icon" aria-hidden="true" />
                      <span className="at-rail__label">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  );
}
