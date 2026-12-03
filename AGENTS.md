<!-- BEGIN:aksharatantra-module-rules -->
# AksharaTantra: module page rules

Every tool page (a "module") looks and behaves the same way, like the pages in
Ratnalabala and VajasaneyaSandhya. Follow these when adding or changing a page.

## The frame (do not rebuild it in a page)
1. `src/app/layout.tsx` wraps every route in `components/ModuleFrame.tsx`. For any
   route listed in `lib/home/tools.ts` it adds the same header: breadcrumb
   (Home › section › tool), icon, the page's one `<h1>`, tagline, summary, tags
   and "How to use". It also sets the width (1200px) and the side gutters.
2. A page must **not** add its own `<h1>`. Its own big title, if it keeps one, is
   `<h2 className="at-page-title">` (one size on every page).
3. Text for the header comes from `lib/site-content.ts` (title, tagline, summary,
   steps); icon, tags and colour from `lib/home/tools.ts`.

## Adding a page
1. Add it to `lib/site-content.ts` (the test fails if a route is missing).
2. Give it a line in `lib/home/tools.ts` (a yuktai icon name, 2–4 tags, a tone).
3. If it belongs in the menu, add it to `navGroups` in `components/Navbar.tsx`
   (the side menu and the home page read the same lists).

## Look
1. UI comes only from YuktAI: `@yuktishaalaa/yuktai/ui`, yuktai icons
   (`src/lib/yuktai-icons.tsx` or `@yuktishaalaa/yuktai/icons`). No MUI.
2. Colours only from the theme tokens in `Styles/globals.css` (`--primary`,
   `--surface`, `--foreground`, `--muted-text`, `--border`…), so light and dark
   both work. New fixed colours: run `node scripts/dark-overrides.mjs` and
   `node scripts/sx-colors.mjs` afterwards.
3. Icons go first (left of the label) on buttons, menu items and cards.
4. Everything you can press is at least 44px; visible focus ring on everything.
5. Floating buttons: ✨ and ♿ bottom left, ↑ go to top bottom right. Pages do not
   add their own go-to-top button (layout.tsx has one).

## Privacy
Files, photos and questions are processed in the browser. A page that must send
something to a server says so on the page, before it sends.
<!-- END:aksharatantra-module-rules -->

<!-- BEGIN:aksharatantra-yuktai-guides -->
# YuktAI guides (/yuktai/*)
1. The 18 guides come from the YuktAI docs site (sandeep-miriyala.github.io/yuktai). Pages:
   `src/app/yuktai/(guides)/*`; their parts: `src/yuktai-docs/*` (imports `@/src/yuktai-docs/...`).
2. Their CSS is scoped to `.ykd`: edit `src/yuktai-docs/styles/{tokens,globals,guides}.css`, then run
   `node scripts/scope-yuktai-docs.mjs` (writes `docs-scoped.css`). Images: `public/yuktai-docs/`.
3. The live demos use window.yuktai (vanilla build) with `autoInit: false`, so no second ♿ / 🛠 buttons.
4. No left sidebar on desktop: the guides menu is a dropdown at every width.
<!-- END:aksharatantra-yuktai-guides -->
