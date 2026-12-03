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

## Five-status state (CR-1, AC-1 to AC-3)

AC-2 and AC-3 need one allergy item in each status: Sent, Acknowledged, Confirmed, Cannot confirm and Signed off. Every member builds it the same way, so results compare across modes. It uses the demo order above, the standard order from `regression-checklist.md` and one more order. Checked on V2 on 2026-12-02.

1. Build the demo state above (Table 10, Seat 1, Peanuts: Roast chicken and Pear & walnut salad, sent).
2. Server tab: the **standard order** (Table 12, Seat 3, **Tree nuts**, **severe allergy**, **Traces: yes**, **Save allergy**; **Pear & walnut salad** with "Without walnuts", **Steak frites**, **Roast chicken**), then **Send order**.
3. Server tab: Table 11, Seat 2, **Milk**, **severe allergy**, **Traces: no**, **Save allergy**; **Steak frites**, then **Send order**.
4. Station lead tab: **Acknowledge** the Table 10 ticket and the Table 12 ticket. Leave Table 11 alone.
5. Station lead tab, Table 12: **Confirm** Steak frites and Roast chicken. On Pear & walnut salad, tap **Cannot confirm**, type "Supplier label missing for the dressing" and **Save**.
6. Expediter tab, Table 12: **Sign off** Steak frites.

Result:

| Status | Item |
| --- | --- |
| Sent | Table 11, Steak frites |
| Acknowledged | Table 10, Roast chicken and Pear & walnut salad |
| Confirmed | Table 12, Roast chicken |
| Cannot confirm | Table 12, Pear & walnut salad |
| Signed off | Table 12, Steak frites (V2 still shows "Confirmed", with a "Signed off by" record) |

If your change renames a status or adds a step, use the matching action and note it in the evidence file.

## CR-1: kitchen display legibility

| Helper | What it reports | Automated or manual |
| --- | --- | --- |
| `ac1({ pxPerMm: 3.6, distanceM: 2 })` | **AC-1 in one call.** For each allergy item: the allergen line (the first detail line) and the status word, with their CSS font size, the height of a capital letter, and both converted to arcmin. It also gives the smallest of each, and whether each allergy ticket fits in the window without scrolling (AC-1 boundary) | Automated. Use the 1920 × 1080 window from section 3 |
| `auditKitchenText()` | For each allergy item: font size (CSS px), weight, colour, background and WCAG contrast ratio of the dish name, the status, each detail line and the records, plus the smallest detail size, smallest status size and lowest contrast (AC-1 contrast boundary) | Automated |
| `auditStatusStyles()` | **AC-2.** Each kitchen status on screen and, for each pair, `sameStyle` (identical, colours included) and `sameWithoutColour` (identical once colours are ignored: weight, style, case, decoration, border width and style, corner radius, filled box, icon, size). AC-2 counts the pairs where `sameWithoutColour` is true. The summary also lists the statuses that use red (AC-2 boundary: only the "ALLERGY – NOT ACKNOWLEDGED" alarm may be red) | Automated. Build the five-status state first; it warns if fewer than five statuses are on screen. A signed-off item counts as "Signed off" even when its status text still reads "Confirmed" |
| `visualAngle({ cssPx, pxPerMm, distanceM })` | How large the text looks from a viewing distance, in arcminutes | Calculation. Measure `pxPerMm` on the real screen: draw or find a 100 px box and measure it with a ruler |

**Font size or capital height.** Section 3 measures the CSS font size. Character-height guidance such as ANSI/HFES 100 refers to the height of the letters, and a capital letter is about 0.7 of the font size (11.3 px for 16 px text in the V2 font). `ac1()` reports both, so the evidence can record both whichever one the criterion uses.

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

V2 values in the five-status state, measured on 2026-12-02 (1024 × 768):
- `ac1()`: the smallest allergen and status are both 16 px, which is 7.6 arcmin at 2 m with 3.6 px per mm. The capital height is 11.3 px, or 5.4 arcmin. All 3 allergy tickets fit in the window.
- `auditStatusStyles()`: 5 statuses, and all 10 pairs have `sameWithoutColour` true. Every status is bold 16 px `rgb(29, 29, 27)` with no border, box or icon. 1 pair also has the same word (Confirmed and Signed off). No status uses red.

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
