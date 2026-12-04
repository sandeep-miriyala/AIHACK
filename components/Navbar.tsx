"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Navbar — dropdown groups on desktop, a drawer on phones.
// All styles live in app/globals.css (section "NAVBAR", classes at-*).
// navGroups is exported: the home page builds its tool cards from it.
// ─────────────────────────────────────────────────────────────────────────────

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import { CloseIcon } from "@yuktishaalaa/yuktai";
import { GlobeIcon } from "@yuktishaalaa/yuktai/icons";
import { YuktaiPreferences, useUiText } from "@yuktishaalaa/yuktai/experience";
import ModeToggle from "@/components/home/ModeToggle";
import ThemeToggle from "@/components/ThemeToggle";
import { GROUP_KEY, SITE_TEXT } from "@/lib/home/uiText";
import { GUIDES } from "@/src/yuktai-docs/data/site";
import { GuideIcon } from "@/src/yuktai-docs/components/ui/Icon";
import { CodeRounded as CodeRoundedIcon } from "../src/lib/yuktai-icons";
import { ListAltRounded as ListAltRoundedIcon } from "../src/lib/yuktai-icons";
import { BugReport as BugReportIcon } from "../src/lib/yuktai-icons";
import { AdminPanelSettings as AdminPanelSettingsIcon } from "../src/lib/yuktai-icons";
import { GridViewRounded as GridViewRoundedIcon } from "../src/lib/yuktai-icons";
import { BoltRounded as BoltRoundedIcon } from "../src/lib/yuktai-icons";
import { StorageRounded as StorageRoundedIcon } from "../src/lib/yuktai-icons";
import { Groups as GroupsIcon } from "../src/lib/yuktai-icons";

// Yuktai
import { HubRounded as HubRoundedIcon } from "../src/lib/yuktai-icons";
import { InfoRounded as InfoRoundedIcon } from "../src/lib/yuktai-icons";
// OCR
import { ImageSearchRounded as ImageSearchRoundedIcon } from "../src/lib/yuktai-icons";
import { DocumentScannerRounded as DocumentScannerRoundedIcon } from "../src/lib/yuktai-icons";
import { DrawRounded as DrawRoundedIcon } from "../src/lib/yuktai-icons";
import { UploadFileRounded as UploadFileRoundedIcon } from "../src/lib/yuktai-icons";
// Language AI
import { RecordVoiceOverRounded as RecordVoiceOverRoundedIcon } from "../src/lib/yuktai-icons";
import { MenuBookRounded as MenuBookRoundedIcon } from "../src/lib/yuktai-icons";
import { AutoStoriesRounded as AutoStoriesRoundedIcon } from "../src/lib/yuktai-icons";
import { TranslateRounded as TranslateRoundedIcon } from "../src/lib/yuktai-icons";
// Create
import { DashboardCustomizeRounded as DashboardCustomizeRoundedIcon } from "../src/lib/yuktai-icons";
import { MilitaryTechRounded as MilitaryTechRoundedIcon } from "../src/lib/yuktai-icons";
import { LocalLibraryRounded as LocalLibraryRoundedIcon } from "../src/lib/yuktai-icons";
import { CalendarMonthRounded as CalendarMonthRoundedIcon } from "../src/lib/yuktai-icons";
import { CollectionsRounded as CollectionsRoundedIcon } from "../src/lib/yuktai-icons";
// Chrome
import { MenuRounded as MenuRoundedIcon } from "../src/lib/yuktai-icons";
import { KeyboardArrowDownRounded as KeyboardArrowDownRoundedIcon } from "../src/lib/yuktai-icons";
import { InstallMobileRounded as InstallMobileRoundedIcon } from "../src/lib/yuktai-icons";
import { IosShareRounded as IosShareRoundedIcon } from "../src/lib/yuktai-icons";
import { FactCheckRounded as FactCheckRoundedIcon } from "../src/lib/yuktai-icons";
// ── Menu: AI-first groups. The logo links to Home. ──
// Grouped by what the AI does: Yuktai (agents), OCR (every way to read text from images, PDFs, handwriting),
// Language AI (speaks and understands Indic text), Create (makes things).
export type NavItem  = { href: string; label: string; icon: React.ElementType };
export type NavGroup = { group: string; items: NavItem[] };

// A YuktAI guide's icon, in the same shape as the other menu icons
function guideIcon(name: (typeof GUIDES)[number]["icon"]) {
  function Icon({ className }: { className?: string }) {
    return <span className={className} aria-hidden="true"><GuideIcon name={name} size={20} /></span>;
  }
  return Icon;
}

export const navGroups: NavGroup[] = [
  {
    group: "Yuktai",
    items: [
      { href: "/staffdirectory", label: "Agentic Grid",  icon: HubRoundedIcon },
      { href: "/about",         label: "About Yuktai",  icon: InfoRoundedIcon },
      { href: "/yuktai",        label: "YuktAI Guides", icon: MenuBookRoundedIcon },
    ],
  },
  {
    group: "Web Testing",
    items: [
      { href: "/test-your-website", label: "Test Your Website", icon: FactCheckRoundedIcon },
    ],
  },
  {
    // Every OCR tool in ONE menu — pick the option that fits what you have
    group: "OCR",
    items: [
      { href: "/Ocrwork",        label: "PDF to PDF (RajaTantra)", icon: DocumentScannerRoundedIcon },
      { href: "/OCR",            label: "Text Reader",             icon: ImageSearchRoundedIcon },
      { href: "/aksharadrishti", label: "Multilingual OCR",        icon: TranslateRoundedIcon },
      { href: "/ocreng",         label: "Handwriting Reader",      icon: DrawRoundedIcon },
      { href: "/Sanskrit",       label: "Sanskrit Reader",         icon: MenuBookRoundedIcon },
      { href: "/vedha",          label: "Vedic Digitizer",         icon: AutoStoriesRoundedIcon },
      { href: "/upload",         label: "Book Digitizer",          icon: UploadFileRoundedIcon },
      { href: "/onecrdb",        label: "Saved OCR results",       icon: StorageRoundedIcon },
    ],
  },
  {
    group: "Language AI",
    items: [
      { href: "/voice",    label: "Text to Speech",   icon: RecordVoiceOverRoundedIcon },
      { href: "/kosha",    label: "Kosha Dictionary", icon: TranslateRoundedIcon },
    ],
  },
  {
    group: "Create",
    items: [
      { href: "/posters",      label: "Poster Maker",  icon: DashboardCustomizeRoundedIcon },
      { href: "/badge",        label: "Certificates",  icon: MilitaryTechRoundedIcon },
      { href: "/ebook",        label: "E-Book Maker",  icon: LocalLibraryRoundedIcon },
      { href: "/calendarpage", label: "Panchanga Calendar", icon: CalendarMonthRoundedIcon },
      { href: "/Media",        label: "Photo Gallery", icon: CollectionsRoundedIcon },
    ],
  },
  {
    group: "More",
    items: [
      { href: "/rupantarcode", label: "RupantarCode",     icon: CodeRoundedIcon },
      { href: "/smsparser",    label: "SMS Parser",       icon: ListAltRoundedIcon },
      { href: "/codeagent",    label: ".NET Code Review", icon: BugReportIcon },
      { href: "/kyc",          label: "AksharaKYC",       icon: AdminPanelSettingsIcon },
      { href: "/user",         label: "User Directory",   icon: GroupsIcon },
      { href: "/chess",        label: "Chess",            icon: GridViewRoundedIcon },
      { href: "/ipl",          label: "IPL Cricket",      icon: BoltRoundedIcon },
    ],
  },
  {
    // Every YuktAI guide (src/app/yuktai/(guides)/*), from the same list as the guides menu
    group: "Guides",
    items: GUIDES.map((g) => ({
      href: g.href.replace(/\/$/, ""),
      label: g.title.replace(/\s*\((?:new|new in [\d.]+)\)\s*$/i, ""),
      icon: guideIcon(g.icon),
    })),
  },
];

// "/OCR" must not light up on "/Ocrwork": match the whole path segment
const isActivePath = (pathname: string, href: string) => {
  if (href === "/") return pathname === "/";
  const p = pathname.toLowerCase();
  const h = href.toLowerCase();
  return p === h || p.startsWith(h + "/");
};

const groupIsActive = (pathname: string, g: NavGroup) => g.items.some((i) => isActivePath(pathname, i.href));

// ── PWA install button ───────────────────────────────────────
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type InstallState = "checking" | "installed" | "promptable" | "ios" | "unsupported";

function useInstallState() {
  const [state, setState] = useState<InstallState>("checking");
  const promptRef = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) { setState("installed"); return; }

    const ua = navigator.userAgent;
    if (/iphone|ipad|ipod/i.test(ua) && /safari/i.test(ua) && !/chrome|crios|fxios/i.test(ua)) {
      setState("ios");
      return;
    }

    const onPrompt = (e: Event) => {
      e.preventDefault();
      promptRef.current = e as BeforeInstallPromptEvent;
      setState("promptable");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const triggerPrompt = async () => {
    if (!promptRef.current) return;
    await promptRef.current.prompt();
    const { outcome } = await promptRef.current.userChoice;
    if (outcome === "accepted") setState("installed");
    promptRef.current = null;
  };

  return { state, triggerPrompt };
}

function InstallFab() {
  const { state, triggerPrompt } = useInstallState();
  if (state !== "promptable" && state !== "ios") return null;
  return (
    <button type="button" className="at-install" onClick={triggerPrompt}>
      {state === "ios" ? <IosShareRoundedIcon className="ico-20" /> : <InstallMobileRoundedIcon className="ico-20" />}
      <span>{state === "ios" ? "Add to Home" : "Install App"}</span>
    </button>
  );
}

function Brand({ name }: { name: string }) {
  return name === "AksharaTantra" ? <>Akshara<span className="at-brand__accent">Tantra</span></> : <>{name}</>;
}

// ── Navbar ───────────────────────────────────────────────────
export default function Navbar({ brand = "AksharaTantra" }: { brand?: string }) {
  const pathname = usePathname() || "/";
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  // yuktai 6: menu words in the visitor's language (English + 6 Indian languages)
  const { t, lang } = useUiText(SITE_TEXT);
  const groupName = (g: string) => (GROUP_KEY[g] ? t(GROUP_KEY[g]) : g);

  useEffect(() => {
    setMounted(true);
    // 7 menu groups need about 1200px; below that the drawer (☰) holds them all
    const onResize = () => setIsMobile(window.innerWidth < 1200);
    const onScroll = () => setScrolled(window.scrollY > 10);
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenGroup(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpenGroup(null); setDrawerOpen(false); }
    };

    onResize();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // Close menus whenever the route changes
  useEffect(() => {
    setOpenGroup(null);
    setDrawerOpen(false);
  }, [pathname]);

  if (!mounted) return null;

  return (
    <>
      {/* ─── Desktop ─── */}
      {!isMobile && (
        <nav className={`at-nav${scrolled ? " is-scrolled" : ""}`} ref={navRef} aria-label="Main">
          <Link href="/" className="at-brand">
            <Image src="/icon-512.png" alt="" width={22} height={22} />
            <span className="at-brand__name"><Brand name={brand} /></span>
          </Link>

          <div className="at-menu">
            {navGroups.map((group) => {
              const open = openGroup === group.group;
              return (
                <div key={group.group} className="at-menu__item">
                  <button
                    type="button"
                    className={`at-menu__btn${open ? " is-open" : ""}${groupIsActive(pathname, group) ? " is-current" : ""}`}
                    onClick={() => setOpenGroup(open ? null : group.group)}
                    aria-expanded={open}
                    aria-haspopup="menu"
                  >
                    <span lang={lang}>{groupName(group.group)}</span>
                    <KeyboardArrowDownRoundedIcon className="at-menu__caret" />
                  </button>
                  <div className={`at-dd${open ? " is-open" : ""}${group.items.length > 8 ? " is-wide" : ""}`} role="menu">
                    {group.items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        role="menuitem"
                        className={`at-dd__item${isActivePath(pathname, item.href) ? " is-current" : ""}`}
                        onClick={() => setOpenGroup(null)}
                      >
                        <item.icon className="at-dd__icon" />
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Home page style and the site language / animations (yuktai 6) */}
          <div className="at-nav__tools">
            <ModeToggle />
            <YuktaiPreferences icon={<GlobeIcon size={18} aria-hidden="true" />} text={SITE_TEXT} />
            <ThemeToggle />
          </div>
        </nav>
      )}

      {/* ─── Phone ─── */}
      {isMobile && (
        <>
          <div className="at-mbar">
            <button type="button" className="at-mbar__menu" onClick={() => setDrawerOpen(true)} aria-label="Open menu">
              <MenuRoundedIcon />
            </button>
            <Link href="/" className="at-mbar__brand"><Brand name={brand} /></Link>
            <div className="at-mbar__tools">
              <ModeToggle compact />
              <ThemeToggle />
            </div>
          </div>

          {drawerOpen && <div className="at-overlay" onClick={() => setDrawerOpen(false)} aria-hidden="true" />}

          <div className={`at-drawer${drawerOpen ? " is-open" : ""}`} aria-hidden={!drawerOpen}>
            <div className="at-drawer__head">
              <span className="at-drawer__title">Navigation</span>
              {/* site language and animations (yuktai 6): in the drawer on phones, where the bar is short */}
              <YuktaiPreferences icon={<GlobeIcon size={18} aria-hidden="true" />} text={SITE_TEXT} />
              <button type="button" className="at-drawer__close" onClick={() => setDrawerOpen(false)} aria-label="Close menu">
                <CloseIcon size={22} />
              </button>
            </div>

            <div className="at-drawer__body">
              {navGroups.map((g) => (
                <div key={g.group} className="at-drawer__group">
                  <div className="at-drawer__label" lang={lang}>{groupName(g.group)}</div>
                  {g.items.map((i) => (
                    <Link
                      key={i.href}
                      href={i.href}
                      className={`at-drawer__link${isActivePath(pathname, i.href) ? " is-current" : ""}`}
                      onClick={() => setDrawerOpen(false)}
                    >
                      <i.icon className="at-drawer__icon" />
                      {i.label}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <InstallFab />
    </>
  );
}