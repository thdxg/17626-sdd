// Font size as a visual angle from the station (A-11, A-12, A-14). REQ-23
/** The visual angle, in minutes of arc, of text `cssPx` tall on a screen with `pxPerMm`, seen from `distanceM`. */
export function visualAngleArcmin({ cssPx, pxPerMm, distanceM }: { cssPx: number; pxPerMm: number; distanceM: number }): number {
  const heightMm = cssPx / pxPerMm
  const radians = 2 * Math.atan(heightMm / (2 * distanceM * 1000))
  return (radians * 180 * 60) / Math.PI
}
