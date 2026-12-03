// REQ-23 kitchen display legibility (specs/002-kitchen-legibility): markup hooks for the team's
// measure.js, station-size text, status signs and the red rule, checked on computed styles with the
// real stylesheet loaded (research R-26). Layout fit (B-4) needs a browser; see quickstart §3.
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { dishById } from '../data/dishes'
import { LABEL, kitchenItemText } from '../domain/labels'
import type { AppState, Role } from '../domain/types'
import { KITCHEN_DISPLAY_STATUSES } from '../domain/types'
import { kitchenItem, labelsIn, orderItem } from './dom'
import { T0, seed, withAllergy, withSentAllergyTicket } from './fixtures'
import { renderApp } from './renderApp'
import { arcmin, contrastRatio, effectiveBackground, isRed, isTransparent, loadAppCss, parseRgb, px } from './styles'

const TARGET_PX = 42 // 20 arcmin at 2 m on the assumed screen (SC-009 target)
const KITCHEN_ROLES: Role[] = ['station lead', 'expediter']

/** Spec Glossary "standard order": Table 12, seat 3, tree nuts, severe, traces yes; three dishes. */
function standardOrder() {
  const s = withAllergy(seed(), 'T12', 3, { allergens: ['tree-nuts'], severity: 'severe', traces: true })
  return withSentAllergyTicket(s, {
    tableId: 'T12',
    items: [
      { seat: 3, dishId: 'walnut-salad', pickedChange: 'Without walnuts' },
      { seat: 3, dishId: 'steak-frites' },
      { seat: 3, dishId: 'roast-chicken' },
    ],
  })
}

/** One allergy item in each of the five kitchen display statuses (quickstart §2). */
function fiveStatuses() {
  let s = withAllergy(seed(), 'T12', 3, { allergens: ['tree-nuts'], severity: 'severe', traces: true })
  s = withAllergy(s, 'T10', 1, { allergens: ['milk'], severity: 'severe', traces: false })
  const sent = withSentAllergyTicket(s, {
    tableId: 'T10',
    sentAt: '2026-11-16T12:05:00.000Z',
    items: [{ seat: 1, dishId: 'green-salad' }],
  })
  const acked = withSentAllergyTicket(sent.state, {
    tableId: 'T12',
    sentAt: T0,
    items: [
      { seat: 3, dishId: 'green-salad', kitchenStatus: 'Acknowledged' },
      { seat: 3, dishId: 'roast-chicken', kitchenStatus: 'Confirmed' },
      { seat: 3, dishId: 'daily-special', kitchenStatus: 'Cannot confirm', cannotConfirm: 'Supplier sheet missing' },
      { seat: 3, dishId: 'steak-frites', kitchenStatus: 'Confirmed', signOff: true },
    ],
  })
  return { state: acked.state, sentTicket: sent.ticket, ackTicket: acked.ticket }
}

const STATES: Array<{ name: string; state: () => AppState }> = [
  { name: 'standard order', state: () => standardOrder().state },
  { name: 'five statuses', state: () => fiveStatuses().state },
]

const all = (root: ParentNode, sel: string) => [...root.querySelectorAll<HTMLElement>(sel)]
const fontPx = (el: Element) => px(getComputedStyle(el).fontSize)

let removeCss: () => void
beforeEach(() => {
  removeCss = loadAppCss()
})
afterEach(() => {
  removeCss()
})

describe('REQ-23 US1: allergen and status readable from the station', () => {
  it('REQ-23 (US1 s1, SC-009): every allergen name and status word is at least 42 px, i.e. at least 20 arcmin at 2 m', () => {
    let smallest = Infinity
    for (const st of STATES) {
      for (const role of KITCHEN_ROLES) {
        const r = renderApp({ path: '/kitchen', role, state: st.state() })
        const items = all(r.container, '[data-kind="allergy"]')
        const allergens = all(r.container, '[data-testid="kitchen-allergen"]')
        const statuses = all(r.container, '[data-kind="allergy"] [data-testid="kitchen-status"]')
        expect(items.length, st.name).toBeGreaterThan(0)
        expect(allergens.length, `${st.name}: one allergen element per allergen`).toBeGreaterThanOrEqual(items.length)
        expect(statuses.length, `${st.name}: one status per allergy item`).toBe(items.length)
        for (const el of [...allergens, ...statuses]) {
          const size = fontPx(el)
          smallest = Math.min(smallest, size)
          expect(size, `${st.name} / ${role}: "${el.textContent}"`).toBeGreaterThanOrEqual(TARGET_PX)
          expect(arcmin(size), `${st.name} / ${role}: "${el.textContent}"`).toBeGreaterThanOrEqual(20)
        }
        cleanup()
      }
    }
    // Minimum acceptable (16 arcmin, about 34 px) follows from the target.
    expect(arcmin(smallest)).toBeGreaterThanOrEqual(16)
  })

  it('REQ-23 (US1 s2): a seat with two allergens shows both names at station size', () => {
    const s = withAllergy(seed(), 'T12', 3, { allergens: ['tree-nuts', 'milk'], severity: 'severe' })
    const { state } = withSentAllergyTicket(s, { tableId: 'T12', items: [{ seat: 3, dishId: 'steak-frites' }] })
    const r = renderApp({ path: '/kitchen', role: 'station lead', state })
    const allergens = all(kitchenItem(r.container, 'steak-frites', 3), '[data-testid="kitchen-allergen"]')
    expect(allergens.map((a) => a.textContent)).toEqual(['Tree nuts', 'Milk'])
    for (const a of allergens) expect(fontPx(a)).toBeGreaterThanOrEqual(TARGET_PX)
  })

  it('REQ-23: in every allergy item, the first <li> of .item-lines is the allergen (measure.js hook)', () => {
    for (const st of STATES) {
      const r = renderApp({ path: '/kitchen', role: 'station lead', state: st.state() })
      for (const item of all(r.container, '[data-testid="kitchen-item"][data-kind="allergy"]')) {
        const first = item.querySelector('.item-lines > li')
        expect(first?.getAttribute('data-testid'), st.name).toBe('kitchen-allergen')
        expect(item.querySelector('.dish-name'), st.name).not.toBeNull()
        expect(item.closest('[data-testid="ticket"]'), st.name).not.toBeNull()
      }
      cleanup()
    }
  })

  it('REQ-06 (US1 s4, B-1): the item lines keep the same words in the same order', () => {
    const { state, items } = standardOrder()
    const r = renderApp({ path: '/kitchen', role: 'station lead', state })
    for (const item of items) {
      const el = kitchenItem(r.container, item.dishId, item.seatNumber)
      const lines = all(el, '.item-lines > li').map((li) => li.textContent)
      expect(lines).toEqual(kitchenItemText(item, dishById(item.dishId)!))
    }
  })

  it('REQ-23 (B-3): every text on the kitchen display has a contrast of at least 4.5:1', () => {
    for (const st of STATES) {
      for (const role of KITCHEN_ROLES) {
        const r = renderApp({ path: '/kitchen', role, state: st.state() })
        const texts = all(r.container, '*').filter((el) =>
          [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? '').trim() !== ''),
        )
        expect(texts.length).toBeGreaterThan(0)
        for (const el of texts) {
          const ratio = contrastRatio(parseRgb(getComputedStyle(el).color), effectiveBackground(el))
          expect(ratio, `${st.name} / ${role}: "${el.textContent}"`).toBeGreaterThanOrEqual(4.5)
        }
        cleanup()
      }
    }
  })

  it('REQ-06 REQ-21 (B-10): a normal item still shows only the dish name and seat, with no status or allergen', () => {
    const { state } = fiveStatuses()
    const r = renderApp({ path: '/kitchen', role: 'station lead', state })
    const normal = kitchenItem(r.container, 'green-salad', 2)
    expect(normal.dataset.kind).toBe('normal')
    expect(normal.textContent).toBe('Green salad · seat 2')
    expect(normal.querySelector('[data-testid="kitchen-status"], [data-testid="kitchen-allergen"]')).toBeNull()
  })
})

/**
 * The non-colour style of one status element, as the team's audit compares it (colours ignored):
 * weight, slant, case, decoration, border width and style, corners, filled or not, size, and the
 * ::before / ::after content. Each entry is one "sign".
 */
function signs(el: HTMLElement): Record<string, string> {
  const cs = getComputedStyle(el)
  return {
    fontWeight: cs.fontWeight,
    fontStyle: cs.fontStyle,
    textTransform: cs.textTransform,
    textDecoration: cs.textDecorationLine || cs.textDecoration,
    borderWidth: cs.borderTopWidth,
    borderStyle: cs.borderTopStyle,
    borderRadius: cs.borderTopLeftRadius || cs.borderRadius,
    filled: isTransparent(cs.backgroundColor) ? 'outline' : 'filled',
    fontSize: cs.fontSize,
    before: getComputedStyle(el, '::before').content,
    after: getComputedStyle(el, '::after').content,
  }
}

function statusElements(root: HTMLElement): Map<string, HTMLElement> {
  const out = new Map<string, HTMLElement>()
  for (const el of all(root, '[data-kind="allergy"] [data-testid="kitchen-status"]')) out.set(el.dataset.status ?? '', el)
  return out
}

describe('REQ-23 US2: the five statuses look different, not only by colour', () => {
  it('REQ-23 (US2 s1): each status shows its own word, and data-status holds the same word', () => {
    const r = renderApp({ path: '/kitchen', role: 'station lead', state: fiveStatuses().state })
    const statuses = statusElements(r.container)
    expect([...statuses.keys()].sort()).toEqual([...KITCHEN_DISPLAY_STATUSES].sort())
    for (const [word, el] of statuses) expect(el.textContent).toBe(word)
  })

  it('REQ-23 (US2 s1, SC-010): 0 of the 10 pairs of status words have the same non-colour style', () => {
    const r = renderApp({ path: '/kitchen', role: 'station lead', state: fiveStatuses().state })
    const entries = [...statusElements(r.container)].map(([word, el]) => [word, signs(el)] as const)
    expect(entries).toHaveLength(5)
    let pairs = 0
    let alike = 0
    for (let i = 0; i < entries.length; i++) {
      for (let j = i + 1; j < entries.length; j++) {
        pairs++
        const [a, sa] = entries[i]
        const [b, sb] = entries[j]
        const differing = Object.keys(sa).filter((k) => sa[k] !== sb[k])
        if (differing.length === 0) alike++
        // research R-20: every pair differs in at least two signs, so one lost sign is not enough to confuse them.
        expect(differing.length, `${a} vs ${b}: ${JSON.stringify(sa)} / ${JSON.stringify(sb)}`).toBeGreaterThanOrEqual(2)
      }
    }
    expect(pairs).toBe(10)
    expect(alike).toBe(0)
  })

  it('REQ-23 (US2 s1): every status has a symbol that is not part of its text', () => {
    const r = renderApp({ path: '/kitchen', role: 'station lead', state: fiveStatuses().state })
    for (const [word, el] of statusElements(r.container)) {
      const content = getComputedStyle(el, '::before').content
      expect(content, word).not.toMatch(/^(none|normal|)$/)
      expect(content, word).not.toMatch(/[A-Za-z]/) // a symbol, not a word (B-9)
    }
  })

  it('REQ-23 (US2 s5, B-6): no status uses red, and no status moves', () => {
    for (const role of KITCHEN_ROLES) {
      const r = renderApp({ path: '/kitchen', role, state: fiveStatuses().state })
      for (const [word, el] of statusElements(r.container)) {
        for (const target of [getComputedStyle(el), getComputedStyle(el, '::before')]) {
          for (const prop of ['color', 'backgroundColor', 'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor'] as const) {
            const value = target[prop]
            if (value) expect(isRed(parseRgb(value)), `${word} ${prop} ${value}`).toBe(false)
          }
        }
        expect(getComputedStyle(el).animationName || 'none', word).toBe('none')
      }
      cleanup()
    }
  })

  it('REQ-23 REQ-14 (US2 s3): a signed-off item shows "Signed off" and keeps its "Signed off by" record line', () => {
    const r = renderApp({ path: '/kitchen', role: 'expediter', state: fiveStatuses().state })
    const steak = kitchenItem(r.container, 'steak-frites', 3)
    expect(steak.querySelector('[data-testid="kitchen-status"]')!.textContent).toBe(LABEL.signedOff)
    const records = all(steak, '.record').map((p) => p.textContent ?? '')
    expect(records.some((t) => t.startsWith('Signed off by expediter at '))).toBe(true)
    expect(records.some((t) => t.startsWith('Confirmed by station lead at '))).toBe(true)
    // A confirmed item that is not signed off still says "Confirmed".
    const chicken = kitchenItem(r.container, 'roast-chicken', 3)
    expect(chicken.querySelector('[data-testid="kitchen-status"]')!.textContent).toBe('Confirmed')
  })

  it('REQ-23 REQ-15 (US2 s4, B-8): the tablet still shows "Confirmed" and "OK to serve" for the signed-off item', async () => {
    const r = renderApp({ path: '/server', role: 'server', state: fiveStatuses().state })
    await r.user.click(r.screen.getByRole('button', { name: 'Table 12' }))
    const steak = labelsIn(orderItem(r.container, 'steak-frites', 3))
    expect(steak).toContain(LABEL.confirmed)
    expect(steak).toContain(LABEL.okToServe)
    expect(steak).not.toContain(LABEL.signedOff)
  })

  it('REQ-23 REQ-08 (B-6): every allergy ticket keeps the 001 red left edge, before and after "Acknowledge"', () => {
    const { state, sentTicket, ackTicket } = fiveStatuses()
    const r = renderApp({ path: '/kitchen', role: 'station lead', state })
    const card = (id: string) => r.container.querySelector<HTMLElement>(`[data-testid="ticket"][data-ticket="${id}"]`)!
    expect(card(sentTicket.id).textContent).toContain(LABEL.allergyNotAcknowledged)
    expect(card(ackTicket.id).textContent).not.toContain(LABEL.allergyNotAcknowledged)
    for (const id of [sentTicket.id, ackTicket.id]) {
      const cs = getComputedStyle(card(id))
      expect(isRed(parseRgb(cs.borderLeftColor)), id).toBe(true)
      expect(px(cs.borderLeftWidth), id).toBe(6)
    }
    // A normal ticket still has no red edge.
    expect(isRed(parseRgb(getComputedStyle(card('seed-ticket-1')).borderLeftColor))).toBe(false)
  })
})
