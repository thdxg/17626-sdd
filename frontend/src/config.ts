/** REQ-21 (SHOULD): unacknowledged allergy label flashes after this long (A-4: 60 s, changeable). */
export const ESCALATION_MS = 60_000

// REQ-23 (A4-CR-1): allergy details readable from the station.
/** A-11: assumed 24-inch 1920 × 1080 kitchen display, about 3.6 CSS px per mm at 100 % zoom. */
export const SCREEN_PX_PER_MM = 3.6
/** A-12: the station is 2 m from the kitchen display. */
export const STATION_DISTANCE_M = 2
/**
 * Font size of the allergen line and the status word on the kitchen display. 42 px = 20 arcmin
 * from 2 m (target, SC-009); the minimum is 34 px = 16 arcmin (A-14).
 */
export const STATION_TEXT_PX = 42
