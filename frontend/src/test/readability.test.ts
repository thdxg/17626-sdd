// A4-CR-1: allergen and status readable from the station (REQ-23, SC-009, A-11, A-12, A-14).
import { describe, expect, it } from 'vitest'
import { SCREEN_PX_PER_MM, STATION_DISTANCE_M, STATION_TEXT_PX } from '../config'
import { visualAngleArcmin } from '../domain/readability'

const angle = (cssPx: number) => visualAngleArcmin({ cssPx, pxPerMm: 3.6, distanceM: 2 })

describe('REQ-23: font size as a visual angle from the station', () => {
  // spec.md US3 boundary examples (REQ-23, limit: 16 arcmin from 2 m).
  it.each([
    { px: 33, arcmin: 15.8, passes: false },
    { px: 34, arcmin: 16.2, passes: true },
    { px: 42, arcmin: 20.0, passes: true },
  ])('REQ-23: $px px is $arcmin arcmin from 2 m → passes: $passes', ({ px, arcmin, passes }) => {
    expect(Number(angle(px).toFixed(1))).toBe(arcmin)
    expect(angle(px) >= 16).toBe(passes)
  })

  it('REQ-23: the built station text size meets the 20 arcmin target (so also the 16 arcmin minimum)', () => {
    expect(SCREEN_PX_PER_MM).toBe(3.6)
    expect(STATION_DISTANCE_M).toBe(2)
    const a = visualAngleArcmin({ cssPx: STATION_TEXT_PX, pxPerMm: SCREEN_PX_PER_MM, distanceM: STATION_DISTANCE_M })
    expect(a).toBeGreaterThanOrEqual(20)
    expect(a).toBeGreaterThanOrEqual(16)
  })
})
