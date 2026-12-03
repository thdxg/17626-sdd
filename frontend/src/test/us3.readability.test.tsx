// A4-CR-1: allergy details readable from the station (REQ-23; US3 scenarios 10, 11, 14; C-13).
import { describe, expect, it } from 'vitest'
import { STATION_TEXT_PX } from '../config'
import { LABEL } from '../domain/labels'
import { renderApp } from './renderApp'
import { FIVE_STATUS_DISHES, withFiveStatusTickets } from './fixtures'
import { kitchenItem, labelsIn, orderItem } from './dom'

const STATUSES = Object.keys(FIVE_STATUS_DISHES) as Array<keyof typeof FIVE_STATUS_DISHES>

function renderKitchen() {
  return renderApp({ path: '/kitchen', role: 'station lead', state: withFiveStatusTickets() })
}

describe('REQ-23: kitchen display readable from the station', () => {
  it('REQ-23 REQ-06: every allergy item has one allergen line at the station text size (US3 scenario 10)', () => {
    const r = renderKitchen()
    for (const status of STATUSES) {
      const item = kitchenItem(r.container, FIVE_STATUS_DISHES[status], 3)
      const lines = item.querySelectorAll<HTMLElement>('.allergen-line')
      expect(lines, status).toHaveLength(1)
      expect(lines[0].textContent).toBe('Tree nuts')
      expect(lines[0].style.fontSize).toBe(`${STATION_TEXT_PX}px`)
    }
  })

  it('REQ-23: every status word is at the station text size, with its own word, glyph and style (US3 scenarios 10, 11, 14)', () => {
    const r = renderKitchen()
    const signs = new Map<string, { glyph: string; style: string }>()
    for (const status of STATUSES) {
      const item = kitchenItem(r.container, FIVE_STATUS_DISHES[status], 3)
      const badges = item.querySelectorAll<HTMLElement>('.status-badge')
      expect(badges, status).toHaveLength(1)
      const badge = badges[0]
      expect(badge.style.fontSize).toBe(`${STATION_TEXT_PX}px`)
      expect(badge.classList.contains('alarm')).toBe(false)
      expect(badge.querySelector('[data-testid="kitchen-status"]')!.textContent).toBe(status)
      const glyph = badge.querySelector<HTMLElement>('.status-glyph')!
      expect(glyph.getAttribute('aria-hidden')).toBe('true')
      signs.set(status, { glyph: glyph.textContent ?? '', style: badge.dataset.statusStyle ?? '' })
    }
    const all = [...signs.values()]
    expect(new Set(all.map((s) => s.glyph)).size).toBe(5)
    expect(new Set(all.map((s) => s.style)).size).toBe(5)
    expect(all.every((s) => s.glyph !== '' && s.style !== '')).toBe(true)
  })

  it('REQ-23 REQ-14: a signed-off item shows "Signed off" and never "Confirmed" as its status (US3 scenario 14)', () => {
    const r = renderKitchen()
    const item = kitchenItem(r.container, FIVE_STATUS_DISHES['Signed off'], 3)
    expect(item.querySelector('[data-testid="kitchen-status"]')!.textContent).toBe(LABEL.signedOff)
  })

  it('REQ-23 REQ-08 (C-13): red stays only on the unacknowledged ticket label', () => {
    const r = renderKitchen()
    const alarms = r.container.querySelectorAll('.alarm')
    expect(alarms).toHaveLength(1)
    expect(alarms[0].textContent).toBe(LABEL.allergyNotAcknowledged)
  })

  it('REQ-23 REQ-15: the tablet does not change — OK to serve only for the signed-off item', async () => {
    const r = renderApp({ path: '/server', role: 'server', state: withFiveStatusTickets() })
    await r.user.click(r.screen.getByRole('button', { name: 'Table 12' }))
    expect(labelsIn(orderItem(r.container, FIVE_STATUS_DISHES['Signed off'], 3))).toContain(LABEL.okToServe)
    expect(labelsIn(orderItem(r.container, FIVE_STATUS_DISHES.Confirmed, 3))).not.toContain(LABEL.okToServe)
    expect(r.container.textContent).not.toContain(LABEL.signedOff)
  })
})
