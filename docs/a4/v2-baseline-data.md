# V2 baseline data (raw, for section 7 of quality-requirement.md)

Measured by Yuting on 2026-12-01 with `docs/a4/tools/playwright-baseline.js` (headless Chromium, 1024 × 768, devicePixelRatio 1) against a local production build of the `v2` source (`main` differs from `v2` only in `package-lock.json`). Ethan's numbers on the deployed V2 are in `tools/README.md`. Once the team selects a request and section 3 is final, the matching rows below move into section 7, and any criterion V2 already passes gets revised.

## CR-1: kitchen display legibility

Screenshot: `tools/v2-kitchen-1024.png` (one ticket in each status).

| Measure | V2 value |
| --- | --- |
| Allergen line (and severity, traces, seat, cross-contact) | 16 px, weight 400, `rgb(29, 29, 27)` on white, 16.88:1 |
| Dish name | 16 px, weight 600, 16.88:1 |
| Status word (Sent, Acknowledged, Confirmed, Cannot confirm) | 16 px, weight 700, same ink and background for all four |
| Status pairs with identical style (`auditStatusStyles`) | 6 of 6 |
| Signed-off item | status still reads "Confirmed"; sign-off only in the record line |
| Record lines (confirmed by, reason, signed off) | 13.6 px, `#5f5f5a` on white, 6.42:1 |
| "ALLERGY – NOT ACKNOWLEDGED" label | 16 px, weight 700, white on `rgb(179, 38, 30)` |
| Visual angle of 16 px text, assumed 24-inch 1080p screen | 15.1 arcmin at 1 m, 10.1 at 1.5 m, 7.5 at 2 m |
| Visual angle of 13.6 px records, same screen | 12.8 at 1 m, 8.6 at 1.5 m, 6.4 at 2 m |
| For comparison: 24 px / 32 px text at 2 m | 11.3 / 15.1 arcmin |

Not yet measured (needs people): the read-aloud test from the station distance (misreads and seconds per item), with and without the warm-filter approximation of heat lamps.

## CR-2: status latency

| Measure | V2 value |
| --- | --- |
| Kitchen Acknowledge → tablet shows "Kitchen: Acknowledged", two tabs of one browser, 20 trials | median 27.5 ms, worst 45 ms (13, 19, 20, 20, 21, 21, 22, 25, 25, 27, 28, 28, 29, 29, 30, 30, 31, 32, 32, 45) |
| Same, separate devices (two browser profiles) | never: the kitchen profile does not receive the order at all, even after a reload |

## CR-3: role attribution

| Measure | V2 value |
| --- | --- |
| Reach the kitchen as station lead from a fresh tab | yes, one tap on the role menu, no sign-in |
| Switch role on the kitchen display | yes, one tap ("Station lead" / "Expediter" in the header) |
| What the records save | role and time only: "Confirmed by station lead at 10:32:20 PM", "Signed off by expediter at 10:32:20 PM" |

## CR-4: giving a "Cannot confirm" reason

| Measure | V2 value |
| --- | --- |
| Input | free-text field; Save ignored while blank |
| Taps per reason (5 test reasons, on-screen keyboard) | 37–43 (34–40 characters + Cannot confirm, field, Save) |

Not yet measured (needs people): stopwatch seconds per reason (median, worst) and garbled reasons judged by a second teammate.
