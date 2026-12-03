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

  /** Text of an icon or symbol inside the status: ::before / ::after content and child svg/img. */
  const iconOf = (el) => {
    const pseudo = ['::before', '::after']
      .map((p) => getComputedStyle(el, p).content)
      .filter((c) => c && c !== 'none' && c !== 'normal' && c !== '""')
    const kids = [...el.querySelectorAll('svg, img, [aria-hidden="true"], [data-icon]')].map(
      (k) => k.getAttribute('data-icon') || k.getAttribute('alt') || k.tagName.toLowerCase() + ':' + (k.outerHTML.length % 997),
    )
    return [...pseudo, ...kids].join(' ') || 'none'
  }
  const isRed = (c) => c && c.a > 0 && c.r >= 150 && c.g <= 110 && c.b <= 110

  /**
   * Status distinctness (CR-1, AC-2). Lists every kitchen status on the screen and compares each
   * pair twice:
   * - sameStyle: every visual property is identical, colours included.
   * - sameWithoutColour: identical once every colour is ignored. AC-2 counts these pairs, because
   *   WCAG 1.4.1 asks for a sign that is not colour (weight, style, case, border width or style,
   *   shape, icon). The status word itself is not counted as a sign.
   * A signed-off item is reported as "Signed off" even when its status text still reads
   * "Confirmed" (V2), so the V2 baseline shows that pair as identical.
   */
  function auditStatusStyles() {
    const seen = new Map()
    document.querySelectorAll('[data-testid="kitchen-status"]').forEach((el) => {
      const word = el.textContent.trim()
      const item = el.closest('[data-testid="kitchen-item"]')
      const signedOff = [...(item?.querySelectorAll('.record') ?? [])].some((r) => r.textContent.trim().startsWith('Signed off'))
      const status = signedOff && word !== 'Signed off' ? `Signed off (shows "${word}")` : word
      if (seen.has(status)) return
      const cs = getComputedStyle(el)
      const ownBg = parseRgb(cs.backgroundColor)
      const sides = ['Top', 'Right', 'Bottom', 'Left']
      seen.set(status, {
        status,
        word,
        colour: fmt(parseRgb(cs.color)),
        background: fmt(bgOf(el)),
        borderColour: sides.map((s) => (parseFloat(cs[`border${s}Width`]) > 0 ? cs[`border${s}Color`] : '-')).join(' '),
        // colour-free signs
        weight: cs.fontWeight,
        fontStyle: cs.fontStyle,
        textTransform: cs.textTransform,
        decoration: cs.textDecorationLine,
        border: sides.map((s) => `${cs[`border${s}Width`]} ${cs[`border${s}Style`]}`).join(' / '),
        radius: cs.borderRadius,
        filled: !!(ownBg && ownBg.a > 0),
        icon: iconOf(el),
        px: parseFloat(cs.fontSize),
        red: isRed(parseRgb(cs.color)) || isRed(ownBg) || sides.some((s) => isRed(parseRgb(cs[`border${s}Color`]))),
      })
    })
    const rows = [...seen.values()]
    console.table(rows)
    const shapeKeys = ['weight', 'fontStyle', 'textTransform', 'decoration', 'border', 'radius', 'filled', 'icon', 'px']
    const colourKeys = ['colour', 'background', 'borderColour']
    const same = (a, b, keys) => keys.every((k) => a[k] === b[k])
    const pairs = []
    for (let i = 0; i < rows.length; i++)
      for (let j = i + 1; j < rows.length; j++) {
        const a = rows[i], b = rows[j]
        pairs.push({
          pair: `${a.status} / ${b.status}`,
          sameWord: a.word === b.word,
          sameStyle: same(a, b, [...shapeKeys, ...colourKeys]),
          sameWithoutColour: same(a, b, shapeKeys),
          colourContrast: Math.round(ratio(parseRgb(a.colour), parseRgb(b.colour)) * 100) / 100,
        })
      }
    console.table(pairs)
    const summary = {
      statuses: rows.length,
      pairs: pairs.length,
      pairsSameWithoutColour: pairs.filter((p) => p.sameWithoutColour).length,
      pairsSameWord: pairs.filter((p) => p.sameWord).length,
      redStatuses: rows.filter((r) => r.red).map((r) => r.status),
    }
    if (rows.length < 5) console.warn(`Only ${rows.length} statuses on screen; AC-2 needs all five (README, "Five-status state").`)
    console.log('summary', summary)
    return { rows, pairs, summary }
  }

  /**
   * AC-1 in one call. Measures the allergen line (the first detail line of each allergy item,
   * "<allergen> · <severity> · Traces: … · seat …") and the status word of every allergy item,
   * and converts the smallest of each to arcmin at the station distance. It reports two sizes:
   * - fontArcmin: the CSS font size, as section 3 of quality-requirement.md measures it.
   * - capArcmin: the height of a capital letter in that font, which is what character-height
   *   guidance such as ANSI/HFES 100 refers to. It is about 0.7 of the font size.
   * It also checks that each allergy ticket fits in the window without scrolling (AC-1 boundary).
   */
  function ac1({ pxPerMm = 3.6, distanceM = 2 } = {}) {
    const ctx = document.createElement('canvas').getContext('2d')
    const capPx = (el) => {
      const cs = getComputedStyle(el)
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      return ctx.measureText('H').actualBoundingBoxAscent
    }
    const arc = (px) => visualAngleQuiet({ cssPx: px, pxPerMm, distanceM })
    const rows = []
    document.querySelectorAll('[data-testid="kitchen-item"][data-kind="allergy"]').forEach((item, i) => {
      const parts = [
        ['allergen', item.querySelector('.item-lines li')],
        ['status', item.querySelector('[data-testid="kitchen-status"]')],
      ]
      for (const [part, el] of parts) {
        if (!el) continue
        const px = parseFloat(getComputedStyle(el).fontSize)
        const cap = capPx(el)
        rows.push({ item: i + 1, part, text: el.textContent.trim().slice(0, 40), fontPx: px, fontArcmin: arc(px), capPx: Math.round(cap * 10) / 10, capArcmin: arc(cap) })
      }
    })
    console.table(rows)
    const smallest = (part) => rows.filter((r) => r.part === part).sort((a, b) => a.fontPx - b.fontPx)[0] ?? null
    const tickets = [...document.querySelectorAll('[data-testid="ticket"]')]
      .filter((t) => t.querySelector('[data-kind="allergy"]'))
      .map((t, i) => {
        const h = Math.round(t.getBoundingClientRect().height)
        return { ticket: i + 1, heightPx: h, fitsWindow: h <= innerHeight }
      })
    console.table(tickets)
    const summary = {
      pxPerMm,
      distanceM,
      smallestAllergen: smallest('allergen'),
      smallestStatus: smallest('status'),
      everyTicketFits: tickets.every((t) => t.fitsWindow),
      viewport: `${innerWidth}x${innerHeight}`,
    }
    console.log('summary', summary)
    return { rows, tickets, summary }
  }

  /**
   * Visual distance check (CR-1): the size text appears at a given viewing distance, as the
   * visual angle in arcminutes. A common legibility floor is about 16-20 arcmin for the x-height
   * of glanceable text; the criteria in quality-requirement.md set the actual target.
   * pxPerMm: physical pixel density of the kitchen screen in CSS px per mm (measure a 100 px box
   * on the real screen with a ruler: pxPerMm = 100 / measured mm).
   */
  function visualAngleQuiet({ cssPx, pxPerMm, distanceM }) {
    const mm = cssPx / pxPerMm
    return Math.round(((2 * Math.atan(mm / 2 / (distanceM * 1000)) * 180 * 60) / Math.PI) * 10) / 10
  }
  function visualAngle({ cssPx, pxPerMm, distanceM }) {
    const r = { cssPx, mm: Math.round((cssPx / pxPerMm) * 10) / 10, distanceM, arcmin: visualAngleQuiet({ cssPx, pxPerMm, distanceM }) }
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
    ac1,
    visualAngle,
    watchStatus,
    markKitchenAction,
    statusResults,
    startReasonTimer,
  })
  console.log(
    'A4 tools loaded: auditKitchenText, auditStatusStyles, ac1, visualAngle, watchStatus, markKitchenAction, statusResults, startReasonTimer',
  )
})()
