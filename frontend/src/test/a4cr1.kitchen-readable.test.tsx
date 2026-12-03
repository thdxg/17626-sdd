// A4-CR-1: allergen and status readable from the station; every status has its own word and style.
import { describe, expect, it } from 'vitest'
import type { KitchenStatus } from '../domain/types'
import { renderApp } from './renderApp'
import { seed, withAllergy, withSentAllergyTicket } from './fixtures'
import type { FixtureItem } from './fixtures'
import { kitchenItem } from './dom'

const STATES: Array<{ word: string; item: Omit<FixtureItem, 'seat' | 'dishId'> }> = [
  { word: 'Sent', item: { kitchenStatus: 'Sent' } },
  { word: 'Acknowledged', item: { kitchenStatus: 'Acknowledged' } },
  { word: 'Confirmed', item: { kitchenStatus: 'Confirmed' } },
  { word: 'Cannot confirm', item: { kitchenStatus: 'Cannot confirm' as KitchenStatus, cannotConfirm: 'Supplier sheet missing' } },
  { word: 'Signed off', item: { kitchenStatus: 'Confirmed', signOff: true } },
]

function ticketState(item: Omit<FixtureItem, 'seat' | 'dishId'> = {}) {
  return withSentAllergyTicket(withAllergy(seed(), 'T12', 3, { severity: 'severe', allergens: ['tree-nuts'] }), {
    tableId: 'T12',
    items: [{ seat: 3, dishId: 'steak-frites', ...item }],
  }).state
}

describe('A4-CR-1 kitchen display readable from the station', () => {
  for (const s of STATES) {
    it(`AC-2: shows "${s.word}" as its own word with its own style hook (data-status)`, () => {
      const r = renderApp({ path: '/kitchen', role: 'expediter', state: ticketState(s.item) })
      const el = kitchenItem(r.container, 'steak-frites', 3).querySelector('[data-testid="kitchen-status"]')!
      expect(el.textContent).toBe(s.word)
      expect(el.getAttribute('data-status')).toBe(s.word)
    })
  }

  it('AC-1 / REQ-06: the allergen names get their own large line; the other lines keep their words', () => {
    const r = renderApp({ path: '/kitchen', role: 'station lead', state: ticketState() })
    const item = kitchenItem(r.container, 'steak-frites', 3)
    const allergens = [...item.querySelectorAll('[data-testid="kitchen-allergen"]')].map((e) => e.textContent)
    expect(allergens).toEqual(['Tree nuts'])
    const lines = item.querySelector('.item-lines')!.textContent
    expect(lines).toContain('Traces: yes')
    expect(lines).toContain('seat 3')
  })
})
