/// <reference types="node" />
// Computed-style helpers for the REQ-23 tests (specs/002-kitchen-legibility research R-26).
// jsdom applies these rules in getComputedStyle (cascade, rem → px, var(), ::before content), but
// has no layout, so the no-scroll boundary (B-4) stays a browser check.
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * Put the app stylesheet into the test document. A Vite `?raw` import of a CSS file is empty under
 * Vitest, so the file is read from disk. (Not `new URL('…', import.meta.url)`: Vite rewrites that
 * pattern to a served asset URL.) Returns a function that removes it again.
 */
export function loadAppCss(): () => void {
  const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../index.css'), 'utf8')
  const style = document.createElement('style')
  style.dataset.appCss = 'true'
  style.textContent = css
  document.head.appendChild(style)
  return () => style.remove()
}

/** "44px" → 44 */
export function px(value: string): number {
  const n = Number.parseFloat(value)
  if (!value.endsWith('px') || Number.isNaN(n)) throw new Error(`not a px value: ${value}`)
  return n
}

/** Visual angle in arcmin of `cssPx` seen from `distanceM` on a screen with `pxPerMm` (A-11, A-12). */
export function arcmin(cssPx: number, pxPerMm = 3.6, distanceM = 2): number {
  return ((Math.atan(cssPx / pxPerMm / (distanceM * 1000)) * 180) / Math.PI) * 60
}

export interface Rgba {
  r: number
  g: number
  b: number
  a: number
}

/** Parses the computed `rgb(…)` / `rgba(…)` form that getComputedStyle returns. */
export function parseRgb(color: string): Rgba {
  const m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?\s*\)$/.exec(color.trim())
  if (!m) throw new Error(`not an rgb colour: ${color}`)
  return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] === undefined ? 1 : Number(m[4]) }
}

/** The team's red rule (spec B-6): r ≥ 150, g ≤ 110, b ≤ 110, and not fully transparent. */
export function isRed(c: Rgba): boolean {
  return c.a > 0 && c.r >= 150 && c.g <= 110 && c.b <= 110
}

export function isTransparent(color: string): boolean {
  return parseRgb(color).a === 0
}

function luminance(c: Rgba): number {
  const lin = (v: number) => {
    const s = v / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b)
}

/** WCAG 2 contrast ratio (1.4.3). */
export function contrastRatio(fg: Rgba, bg: Rgba): number {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a)
  return (hi + 0.05) / (lo + 0.05)
}

/** The nearest non-transparent background at or above `el` (white if none, like the ticket panel). */
export function effectiveBackground(el: Element): Rgba {
  for (let cur: Element | null = el; cur; cur = cur.parentElement) {
    const bg = getComputedStyle(cur).backgroundColor
    if (bg && !isTransparent(bg)) return parseRgb(bg)
  }
  return { r: 255, g: 255, b: 255, a: 1 }
}
