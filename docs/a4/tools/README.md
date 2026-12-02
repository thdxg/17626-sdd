# A4 measurement tools

`measure.js` holds browser-console helpers for the V2 baseline (section 7 of `quality-requirement.md`) and the Step 5 reruns. Every member runs the same procedure on their own branch, so results compare across modes.

## Loading the helpers

1. Open the prototype: V2 at https://17626-sdd-v2.vercel.app/, or your branch with `npm run dev` in `frontend/`.
2. Open DevTools (Cmd+Option+J in Chrome), paste the whole of `measure.js` into the console and press Enter.
3. Reloading the page clears the helpers, so paste again after a reload.

Use Chrome at 100 % zoom and record the browser version, window size and `devicePixelRatio` (the audits print the last two) with each result.

## Demo state used by every measurement

1. On the role menu, tap **Reset demo data**.
2. Server tab: Table 10, Seat 1. Pick **Peanuts**, **severe allergy**, **Traces: yes**, then **Save allergy**. Add **Roast chicken** and **Pear & walnut salad**, then **Send order**.
3. Kitchen tab: **Station lead**.

## CR-1: kitchen display legibility

| Helper | What it reports | Automated or manual |
| --- | --- | --- |
| `auditKitchenText()` | For each allergy item: font size (CSS px), weight, colour, background and WCAG contrast ratio of the dish name, the status, each detail line and the records, plus the smallest detail size, smallest status size and lowest contrast | Automated |
| `auditStatusStyles()` | Each kitchen status on screen with its colour, background, border and weight, and for each pair of statuses whether the styles are identical | Automated. To see all four statuses at once, leave one item Sent, acknowledge, confirm one item and mark one "Cannot confirm" |
| `visualAngle({ cssPx, pxPerMm, distanceM })` | How large the text looks from a viewing distance, in arcminutes | Calculation. Measure `pxPerMm` on the real screen: draw or find a 100 px box and measure it with a ruler |

**Manual check from the station:**
1. Put the kitchen tab full screen on the display.
2. A teammate stands at the agreed distance, without reading the screen beforehand.
3. For 5 allergy items, they read aloud the allergen and the status.
4. Count the misreads, and time each read with a stopwatch.

To approximate heat-lamp glare, repeat with the screen brightness at 50 % and a warm Night Shift setting. This is an approximation, so record it as an assumption.

V2 values measured on 2026-12-01 (1024 × 768, devicePixelRatio 2):
- Every detail line and status is 16 px.
- Every status uses the same colour, `rgb(29, 29, 27)` on white.
- The lowest contrast is 16.88:1, not counting the records, which are `0.85rem` in `#5f5f5a`.

## CR-2: status latency between tablet and kitchen

Use two tabs of one browser, side by side so both stay visible.

1. In the **server** tab, run `watchStatus('Kitchen: Acknowledged')` (or the status you expect next).
2. In the **kitchen** tab, run `markKitchenAction()`, then tap the action at once.
3. In the server tab, run `statusResults()` and record `delayMs`. Repeat 20 times; report the median and the worst case.

Both tabs read the same clock, so the delay includes the tap. V2 measured 5 ms on 2026-12-01; the A3 matrix recorded 18–24 ms.

For separate devices (the case in the request), this helper does not apply: two devices do not share `localStorage`. Use a stopwatch, or record both screens in one phone video and count frames.

## CR-4: time to give a "Cannot confirm" reason

1. Acknowledge the ticket so "Cannot confirm" is offered.
2. Run `startReasonTimer()` in the kitchen tab.
3. Tap **Cannot confirm** and give the reason the script gives you (below), then save.
4. The console prints the seconds and the saved reason.

Repeat with 5 reasons, read aloud by a teammate so the tester has not memorised them:
- "Supplier label missing for the dressing"
- "Shared fryer, cannot clean in time"
- "Recipe changed today, record not updated"
- "Unknown ingredient in the daily special"
- "Garnish contains walnuts, cannot remove"

Record the median and worst time. Also count the saved reasons that do not match the read-out meaning ("garbled"), judged by a second teammate.

## CR-3: role attribution

There's no helper, because it's a manual check.
1. From a fresh tab with no sign-in, try to reach the kitchen as station lead and expediter.
2. Confirm and sign off an item.
3. Record whether the saved record names a person or only a role.
