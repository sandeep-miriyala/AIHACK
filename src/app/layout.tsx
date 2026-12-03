import type { Metadata, Viewport } from "next";
import "@/Styles/globals.css";
import "@/Styles/dark-overrides.css";
import "@/Styles/sx-colors.css";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Suspense } from "react";

import Footer from "@/components/Footer";
import NetworkStatusIndicator from "@/components/NetworkStatusIndicator";
import { GAListenerInner } from "@/components/GAListenerInner";
import YuktaiClient from "@/components/YuktaiClient";
import YuktaiStyleRegistry from "@/components/YuktaiStyleRegistry";
import { MOTION_SCRIPT, SPLASH_SCRIPT } from "@yuktishaalaa/yuktai/head";
import { YuktaiSplash } from "@yuktishaalaa/yuktai/experience";
import { THEME_SCRIPT } from "@/lib/theme";
import GoToTopButton from "@/components/GoToTopButton";
import SideRail from "@/components/SideRail";
import ModuleFrame from "@/components/ModuleFrame";

const SITE_URL = "https://aksharatantra.miriyala.in";
const GA_ID = "G-5VRRWW655G";

// Loading screen (yuktai 6): once per tab, short, Skip / Esc / click end it sooner
const SPLASH_TIPS = [
  "OCR for 34+ languages, right in your browser.",
  "Ask the home page in Chat or Voice mode: answers come from this site only.",
  "Yuktai Grid searches lakhs of rows in Rust, on your device.",
  "Menus in English, తెలుగు, हिन्दी, தமிழ், ಕನ್ನಡ, മലയാളം and বাংলা.",
];

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "AksharaTantra",
    template: "%s · AksharaTantra",
  },
  description:
    "Yuktai Grid demo with an agentic AI assistant, plus OCR for 34 languages including Sanskrit, Telugu and other Indic scripts.",
  applicationName: "AksharaTantra",
  authors: [{ name: "Sandeep Miriyala" }],
  keywords: ["Yuktai", "Yuktai Grid", "agentic AI", "OCR", "Sanskrit", "Telugu", "Indic scripts", "accessibility"],
  manifest: "/manifest.json",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "AksharaTantra",
    title: "AksharaTantra",
    description: "Yuktai Grid with an agentic AI assistant, and OCR for 34 languages.",
    images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "AksharaTantra" }],
  },
  twitter: {
    card: "summary",
    title: "AksharaTantra",
    description: "Yuktai Grid with an agentic AI assistant, and OCR for 34 languages.",
    images: ["/icon-512.png"],
  },
  robots: { index: true, follow: true },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AksharaTantra",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192" },
      { url: "/icon-512.png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    other: [{ rel: "mask-icon", url: "/icon-512.png" }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf7" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0d1a" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* before the first paint: light / dark theme, the visitor's animation choice, the splash state */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + MOTION_SCRIPT + SPLASH_SCRIPT }} />
      </head>
      <body>
        <YuktaiSplash
          title="AksharaTantra"
          minMs={1200}
          tips={SPLASH_TIPS}
          // eslint-disable-next-line @next/next/no-img-element
          logo={<img src="/icon-192.png" alt="" width={96} height={96} />}
        />
        {/* Keyboard users can jump past the navbar */}
        <a href="#main-content" className="skipLink">
          Skip to main content
        </a>

        {/* yuktai UI component styles go out with the server HTML */}
        <YuktaiStyleRegistry>
          <YuktaiClient>
            {/* every tool as an icon on the left (wide screens) */}
            <SideRail />
            <div id="main-content" tabIndex={-1}>
              {/* the same header, width and gutters on every tool page */}
              <ModuleFrame>{children}</ModuleFrame>
            </div>
            <NetworkStatusIndicator />
            <Footer />
            <GoToTopButton />
          </YuktaiClient>
        </YuktaiStyleRegistry>

        <GoogleAnalytics gaId={GA_ID} />
        <Suspense fallback={null}>
          <GAListenerInner gaId={GA_ID} />
        </Suspense>
      </body>
    </html>
  );
}