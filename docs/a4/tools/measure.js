// A4 measurement helpers for the baseline (quality-requirement.md section 7) and the Step 5 reruns.
// Paste this whole file into the browser DevTools console on the prototype page (V2 or V3), then
// call the function for the criterion. Nothing here changes app state; every result is printed
// and returned so it can be copied into the evidence file.
//
// Read docs/a4/tools/README.md for the procedure that goes with each function.

;(() => {
  // ---------- colour and contrast (WCAG 2.2, success criteria 1.4.3 and 1.4.11) ----------
  const parseRgb = (s) => {
    const m = s.match(/rgba?\(([^)]+)\)/)
    if (!m) return null
    const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number)
    return { r, g, b, a }
  }
  const lum = ({ r, g, b }) => {
    const f = (c) => {
      c /= 255
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
  }
  const ratio = (fg, bg) => {
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x)
    return (a + 0.05) / (b + 0.05)
  }
  /** First non-transparent background behind an element. */
  const bgOf = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const c = parseRgb(getComputedStyle(e).backgroundColor)
      if (c && c.a > 0) return c
    }
    return { r: 255, g: 255, b: 255, a: 1 }
  }
  const fmt = (c) => `rgb(${c.r}, ${c.g}, ${c.b})`

  /**
   * Text audit of the kitchen display (CR-1). Open /kitchen with at least one allergy ticket.
   * For each allergy item it reports font size, weight, text colour, background and contrast
   * ratio of: the dish name, each detail line (allergen, severity, traces, seat, cross-contact,
   * change), the kitchen status, and the saved records.
   */
  function auditKitchenText() {
    const parts = [
      ['dish', '.dish-name'],
      ['status', '.status'],
      ['detail', '.item-lines li'],
      ['record', '.record'],
    ]
    const rows = []
    document.querySelectorAll('[data-testid="kitchen-item"][data-kind="allergy"]').forEach((item, i) => {
      for (const [part, sel] of parts) {
        item.querySelectorAll(sel).forEach((el) => {
          const cs = getComputedStyle(el)
          const fg = parseRgb(cs.color)
          const bg = bgOf(el)
          rows.push({
            item: i + 1,
            part,
            text: el.textContent.trim().slice(0, 40),
            px: parseFloat(cs.fontSize),
            weight: cs.fontWeight,
            colour: fmt(fg),
            background: fmt(bg),
            contrast: Math.round(ratio(fg, bg) * 100) / 100,
          })
        })
      }
    })
    console.table(rows)
    const min = (k, part) => Math.min(...rows.filter((r) => !part || r.part === part).map((r) => r[k]))
    const summary = {
      items: new Set(rows.map((r) => r.item)).size,
      smallestDetailPx: min('px', 'detail'),
      smallestStatusPx: min('px', 'status'),
      lowestContrast: min('contrast'),
      viewport: `${innerWidth}x${innerHeight}`,
      devicePixelRatio,
    }
    console.log('summary', summary)
    return { rows, summary }
  }

  /**
   * Status distinctness (CR-1). Lists every kitchen status on the screen with its text colour,
   * background, border and weight, and the contrast between each pair of status colours. Two
   * statuses that differ only in the word itself have identical styles here.
   */
  function auditStatusStyles() {
    const seen = new Map()
    document.querySelectorAll('[data-testid="kitchen-status"]').forEach((el) => {
      const word = el.textContent.trim()
      if (seen.has(word)) return
      const cs = getComputedStyle(el)
      seen.set(word, {
        status: word,
        colour: fmt(parseRgb(cs.color)),
        background: fmt(bgOf(el)),
        border: cs.borderLeftColor + ' ' + cs.borderLeftWidth,
        weight: cs.fontWeight,
        px: parseFloat(cs.fontSize),
        dataStatus: el.getAttribute('data-status') ?? el.closest('[data-status]')?.getAttribute('data-status') ?? null,
      })
    })
    const rows = [...seen.values()]
    console.table(rows)
    const pairs = []
    for (let i = 0; i < rows.length; i++)
      for (let j = i + 1; j < rows.length; j++) {
        const a = rows[i], b = rows[j]
        pairs.push({
          pair: `${a.status} / ${b.status}`,
          sameStyle: a.colour === b.colour && a.background === b.background && a.border === b.border && a.weight === b.weight,
          colourContrast: Math.round(ratio(parseRgb(a.colour), parseRgb(b.colour)) * 100) / 100,
        })
      }
    console.table(pairs)
    return { rows, pairs }
  }

  /**
   * Visual distance check (CR-1): the size text appears at a given viewing distance, as the
   * visual angle in arcminutes. A common legibility floor is about 16-20 arcmin for the x-height
   * of glanceable text; the criteria in quality-requirement.md set the actual target.
   * pxPerMm: physical pixel density of the kitchen screen in CSS px per mm (measure a 100 px box
   * on the real screen with a ruler: pxPerMm = 100 / measured mm).
   */
  function visualAngle({ cssPx, pxPerMm, distanceM }) {
    const mm = cssPx / pxPerMm
    const arcmin = (2 * Math.atan(mm / 2 / (distanceM * 1000)) * 180 * 60) / Math.PI
    const r = { cssPx, mm: Math.round(mm * 10) / 10, distanceM, arcmin: Math.round(arcmin * 10) / 10 }
    console.log(r)
    return r
  }

  /**
   * Status latency between two tabs (CR-2). Run watchStatus() in the SERVER tab first, then
   * markKitchenAction() in the KITCHEN tab immediately before tapping the action. Read the
   * result in the server tab with statusResults(). Both tabs share one clock (Date.now).
   */
  function watchStatus(expected = 'Kitchen: Acknowledged') {
    window.__a4 = { expected, seenAt: null }
    const obs = new MutationObserver(() => {
      if (!window.__a4.seenAt && document.body.innerText.includes(expected)) {
        window.__a4.seenAt = Date.now()
        localStorage.setItem('a4/seenAt', String(window.__a4.seenAt))
        obs.disconnect()
      }
    })
    obs.observe(document.body, { subtree: true, childList: true, characterData: true })
    console.log(`Watching for "${expected}". Now run markKitchenAction() in the kitchen tab and tap.`)
  }
  function markKitchenAction() {
    localStorage.setItem('a4/actedAt', String(Date.now()))
    console.log('Marked. Tap the kitchen action now.')
  }
  function statusResults() {
    const acted = Number(localStorage.getItem('a4/actedAt'))
    const seen = Number(localStorage.getItem('a4/seenAt'))
    const r = { actedAt: acted, seenAt: seen, delayMs: seen && acted ? seen - acted : null }
    console.log(r)
    return r
  }

  /**
   * Time to save a "Cannot confirm" reason (CR-4). Run startReasonTimer() in the kitchen tab,
   * then tap "Cannot confirm" on an acknowledged allergy item and complete the reason. The timer
   * stops when the item's status changes to "Cannot confirm" and prints the time and the saved
   * reason text.
   */
  function startReasonTimer() {
    const t0 = performance.now()
    const before = new Set(
      [...document.querySelectorAll('[data-testid="kitchen-status"]')]
        .filter((e) => e.textContent.trim() === 'Cannot confirm')
        .map((e) => e.closest('[data-testid="kitchen-item"]')),
    )
    const obs = new MutationObserver(() => {
      const done = [...document.querySelectorAll('[data-testid="kitchen-status"]')].find(
        (e) => e.textContent.trim() === 'Cannot confirm' && !before.has(e.closest('[data-testid="kitchen-item"]')),
      )
      if (done) {
        obs.disconnect()
        const item = done.closest('[data-testid="kitchen-item"]')
        const reason = [...item.querySelectorAll('.record')].map((e) => e.textContent.trim()).find((t) => t.startsWith('Reason')) ?? null
        const r = { seconds: Math.round((performance.now() - t0) / 100) / 10, reason }
        console.log(r)
        window.__a4reason = r
      }
    })
    obs.observe(document.body, { subtree: true, childList: true, characterData: true })
    console.log('Timer running. Tap "Cannot confirm" and save a reason.')
  }

  Object.assign(window, {
    auditKitchenText,
    auditStatusStyles,
    visualAngle,
    watchStatus,
    markKitchenAction,
    statusResults,
    startReasonTimer,
  })
  console.log(
    'A4 tools loaded: auditKitchenText, auditStatusStyles, visualAngle, watchStatus, markKitchenAction, statusResults, startReasonTimer',
  )
})()
