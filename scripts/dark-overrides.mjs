#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// dark-overrides.mjs · AksharaTantra
//
// Many older rules in Styles/globals.css (and the 900+ classes moved out of
// inline styles) use fixed colours like #fff or #0f172a. This writes
// Styles/dark-overrides.css: the same selectors under :root[data-theme="dark"],
// with each fixed colour swapped for a dark-theme one that keeps its hue:
//
//   light backgrounds  → the theme's surfaces (tinted ones keep a hint of colour)
//   dark / grey text   → --foreground / --muted-text
//   coloured dark text → a lighter shade of the same colour (readable on dark)
//   light borders      → --border
//
// Rules that already use var(--…) follow the theme by themselves and are skipped.
// It also reads the CSS that pages keep in their own <style>{`…`} blocks.
// Run after changing globals.css:   node scripts/dark-overrides.mjs
// ─────────────────────────────────────────────────────────────────────────────
import fs from "node:fs"
import postcss from "postcss"

const SRC = "Styles/globals.css"
const OUT = "Styles/dark-overrides.css"
const DARK = ':root[data-theme="dark"]'

const COLOR_RE = /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b|rgba?\([^)]*\)|\b(?:white|black)\b/g

function parse(c) {
  c = c.toLowerCase()
  if (c === "white") return [255, 255, 255, 1]
  if (c === "black") return [0, 0, 0, 1]
  if (c.startsWith("#")) {
    let h = c.slice(1)
    if (h.length <= 4) h = [...h].map((x) => x + x).join("")
    const n = (i) => parseInt(h.slice(i, i + 2), 16)
    return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1]
  }
  const p = c.replace(/rgba?\(|\)/g, "").split(/[ ,/]+/).filter(Boolean).map(Number)
  return [p[0], p[1], p[2], p[3] ?? 1]
}

const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
const sat = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx === 0 ? 0 : (mx - mn) / mx }

function mapColor(c, kind) {
  const rgb = parse(c)
  if (rgb.some((x) => Number.isNaN(x))) return c
  const a = rgb[3]
  if (a === 0) return c
  const L = lum(rgb), S = sat(rgb)
  if (kind === "bg") {
    if (L > 0.9) return S > 0.04 ? `color-mix(in srgb, ${c} 10%, var(--surface-elevated))` : "var(--surface-elevated)"
    if (L > 0.6) return S > 0.12 ? `color-mix(in srgb, ${c} 16%, var(--surface))` : "var(--surface)"
    return c // dark or strong colours (buttons, badges) stay
  }
  if (kind === "text") {
    if (L > 0.6) return c // light text (on coloured buttons) stays
    if (S < 0.15) return L < 0.08 ? "var(--foreground)" : "var(--muted-text)"
    return `color-mix(in srgb, ${c} 38%, #ffffff)` // same hue, light enough to read
  }
  if (kind === "border") {
    if (L > 0.5) return S > 0.12 ? `color-mix(in srgb, ${c} 30%, var(--border))` : "var(--border)"
    return c
  }
  return c
}

const KIND = {
  background: "bg", "background-color": "bg", "background-image": "bg", fill: "bg",
  color: "text", "-webkit-text-fill-color": "text", "caret-color": "text",
  border: "border", "border-color": "border", "border-top": "border", "border-bottom": "border",
  "border-left": "border", "border-right": "border", "border-top-color": "border",
  "border-bottom-color": "border", "border-left-color": "border", "border-right-color": "border",
  outline: "border", "outline-color": "border",
}

// CSS inside pages: <style>{`…`}</style> and <style jsx>{`…`}</style>
function pageCss() {
  const found = []
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = `${dir}/${e.name}`
      if (e.isDirectory()) walk(p)
      else if (p.endsWith(".tsx")) {
        const src = fs.readFileSync(p, "utf8")
        for (const m of src.matchAll(/<style[^>]*>\{`([\s\S]*?)`\}<\/style>/g)) {
          // ${…} inside: replace with a harmless value so the CSS still parses
          found.push([p, m[1].replace(/\$\{[^}]*\}/g, "0")])
        }
      }
    }
  }
  ;["src/app", "components"].forEach(walk)
  return found
}

const out = postcss.root()
let rules = 0, decls = 0
const sources = [[SRC, fs.readFileSync(SRC, "utf8")], ...pageCss()]

for (const [file, css] of sources) {
  let root
  try {
    root = postcss.parse(css)
  } catch (err) {
    console.warn(`skipped ${file}: ${err.message}`)
    continue
  }
  if (file !== SRC) out.append(postcss.comment({ text: ` ${file} ` }))
  root.walkRules((rule) => convert(rule))
}

function convert(rule) {
  if (rule.parent.type === "atrule" && /keyframes/i.test(rule.parent.name)) return
  const changed = []
  rule.walkDecls((d) => {
    const kind = KIND[d.prop.toLowerCase()]
    if (!kind || /var\(--/.test(d.value)) return
    COLOR_RE.lastIndex = 0
    if (!COLOR_RE.test(d.value)) return
    const value = d.value.replace(COLOR_RE, (c) => mapColor(c, kind))
    if (value !== d.value) changed.push(postcss.decl({ prop: d.prop, value, important: d.important }))
  })
  if (!changed.length) return
  const selectors = rule.selectors
    .filter((s) => !s.includes('data-theme'))
    .map((s) => {
      const t = s.trim()
      if (t === ":root" || t === "html") return DARK
      if (/^html\b/.test(t)) return t.replace(/^html/, `html${DARK.slice(5)}`)
      return `${DARK} ${t}`
    })
  if (!selectors.length) return
  const r = postcss.rule({ selectors })
  changed.forEach((d) => r.append(d))
  // keep @media around rules that had one
  let target = out
  const chain = []
  for (let p = rule.parent; p && p.type === "atrule"; p = p.parent) chain.unshift(p)
  for (const at of chain) {
    const wrap = postcss.atRule({ name: at.name, params: at.params })
    target.append(wrap)
    target = wrap
  }
  target.append(r)
  rules++
  decls += changed.length
}

const header = `/* Generated by scripts/dark-overrides.mjs from ${SRC} and the pages' own <style> blocks: do not edit by hand.
   Fixed colours in older rules, swapped for dark-theme ones (${rules} rules, ${decls} colours). */\n`
fs.writeFileSync(OUT, header + out.toString() + "\n")
console.log(`${OUT}: ${rules} rules, ${decls} colours`)
