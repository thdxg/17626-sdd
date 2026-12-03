// Unit tests for the REQ-23 domain additions (specs/002-kitchen-legibility contracts/domain-api.md).
import { describe, expect, it } from 'vitest'
import { DISHES, dishById } from '../data/dishes'
import { LABEL, kitchenDisplayStatus, kitchenItemParts, kitchenItemText } from '../domain/labels'
import type { KitchenStatus, OrderItem } from '../domain/types'
import { KITCHEN_DISPLAY_STATUSES } from '../domain/types'
import { seed, withAllergy, withSentAllergyTicket } from './fixtures'

const dish = (id: string) => dishById(id)!

function sentItem(dishId: string, opts: { allergens?: Array<'tree-nuts' | 'milk'>; pickedChange?: string } = {}): OrderItem {
  const s = withAllergy(seed(), 'T12', 3, { allergens: opts.allergens ?? ['tree-nuts'], severity: 'severe', traces: true })
  return withSentAllergyTicket(s, { tableId: 'T12', items: [{ seat: 3, dishId, pickedChange: opts.pickedChange }] }).items[0]
}

describe('REQ-23 kitchenItemParts (R-24)', () => {
  it('REQ-23 REQ-06 REQ-07: allergen names first, then severity, traces, seat and cross-contact', () => {
    const parts = kitchenItemParts(sentItem('steak-frites', { allergens: ['tree-nuts', 'milk'] }), dish('steak-frites'))
    expect(parts.allergens).toEqual(['Tree nuts', 'Milk'])
    expect(parts.details).toEqual(['severe allergy', 'Traces: yes', 'seat 3', 'Cross-contact: fryer'])
  })

  it('REQ-23 REQ-20: a picked chef-approved change is the last detail', () => {
    const parts = kitchenItemParts(sentItem('walnut-salad', { pickedChange: 'Without walnuts' }), dish('walnut-salad'))
    expect(parts.allergens).toEqual(['Tree nuts'])
    expect(parts.details.at(-1)).toBe('Chef-approved change: Without walnuts')
  })

  it('REQ-23 REQ-06: allergens + details equals kitchenItemText for every dish (no change in words or order)', () => {
    for (const d of DISHES) {
      const item = sentItem(d.id, { allergens: ['tree-nuts', 'milk'] })
      const parts = kitchenItemParts(item, d)
      expect([...parts.allergens, ...parts.details], d.id).toEqual(kitchenItemText(item, d))
      expect(parts.allergens.length, d.id).toBeGreaterThan(0)
    }
  })
})

describe('REQ-23 kitchenDisplayStatus (R-23, data-model.md)', () => {
  const withStatus = (kitchenStatus: KitchenStatus, signOff = false): OrderItem => ({
    ...sentItem('steak-frites'),
    kitchenStatus,
    signOff: signOff ? { role: 'expediter', at: '2026-11-16T12:03:00.000Z' } : null,
  })

  it('REQ-23: Sent, Acknowledged, Confirmed and Cannot confirm show their own word', () => {
    for (const s of ['Sent', 'Acknowledged', 'Confirmed', 'Cannot confirm'] as const) {
      expect(kitchenDisplayStatus(withStatus(s))).toBe(s)
    }
  })

  it('REQ-23 REQ-14: a confirmed item that is signed off shows "Signed off"', () => {
    expect(kitchenDisplayStatus(withStatus('Confirmed', true))).toBe('Signed off')
    expect(LABEL.signedOff).toBe('Signed off')
  })

  it('REQ-23: the stored status wins; an item that is not "Confirmed" never shows "Signed off"', () => {
    for (const s of ['Sent', 'Acknowledged', 'Cannot confirm'] as const) {
      expect(kitchenDisplayStatus(withStatus(s, true))).toBe(s)
    }
  })

  it('REQ-23 REQ-06: a normal item has no kitchen display status', () => {
    const s = withSentAllergyTicket(seed(), { tableId: 'T11', items: [{ seat: 1, dishId: 'risotto' }] })
    expect(s.items[0].isAllergyOrder).toBe(false)
    expect(kitchenDisplayStatus(s.items[0])).toBeNull()
  })

  it('REQ-23: there are exactly five kitchen display statuses, in round-trip order', () => {
    expect(KITCHEN_DISPLAY_STATUSES).toEqual(['Sent', 'Acknowledged', 'Confirmed', 'Cannot confirm', 'Signed off'])
  })
})
