# Quickstart: Kitchen Display Legibility from the Station

How to run and check this change. Setup, the 001 walkthrough and deployment are in
[001 quickstart.md](../001-allergy-order-round-trip/quickstart.md); they do not change. Design:
[plan.md](./plan.md), [research.md](./research.md), [contracts/ui.md](./contracts/ui.md).

## 1. Automated checks

```sh
cd frontend
npm test                          # all 001 tests + the REQ-23 tests (SC-012)
npx vitest run -t "REQ-23"        # only this change
npm run lint
npm run build
```

| Spec item | Test file (`frontend/src/test/`) | What it checks |
|---|---|---|
| US2 scenarios 3, 4; data-model rules | `req23.display-status.test.ts` | `kitchenDisplayStatus` for each status and a normal item; `kitchenItemParts` order equals `kitchenItemText` |
| US1 scenarios 1, 2, 4; US2 scenarios 1, 3, 5 | `req23.legibility.test.tsx` | markup hooks (first `<li>` is an allergen, `data-status`), "Signed off" word + record line; with `index.css` loaded: font sizes ≥ 42 px and ≥ 20 arcmin, 0 of 10 status pairs alike, no red status, red ticket edge unchanged before and after "Acknowledge", contrast ≥ 4.5:1 |
| B-1, B-2, B-5, B-7, B-8, B-9 | existing 001 tests | unchanged behavior |

## 2. Five statuses on the kitchen display (start state for SC-009 to SC-011)

```sh
npm run dev   # open the printed URL in Chrome
```

Use one Chrome window of 1920 × 1080 at 100 % zoom (A-11), with two tabs.

1. **Tab A** → "Reset demo data" → "Server". **Tab B** → "Station lead".
2. Tab A: "Table 12" → "Seat 3" → **Tree nuts → severe allergy → Traces: yes → Save allergy**.
   Add Steak frites, Roast chicken, Green salad and Daily special. "Send order".
3. Tab A: "Table 10" → "Seat 1" → **Milk → severe allergy → Traces: no → Save allergy**. Add Green
   salad. "Send order". Do not acknowledge this ticket.
4. Tab B: on Table 12, "Acknowledge". Steak frites → "Confirm". Roast chicken → "Confirm". Daily
   special → "Cannot confirm" → reason "Supplier sheet missing" → "Save". Leave Green salad.
5. Tab B: switch to "Expediter". Steak frites → "Sign off".

Expected: Table 10 green salad **Sent**; Table 12 green salad **Acknowledged**, roast chicken
**Confirmed**, daily special **Cannot confirm**, steak frites **Signed off** with "Signed off by
expediter at …" still shown. On the tablet, steak frites still shows "Confirmed" and "OK to serve"
(B-8).

- **SC-009 (AC-1)**: in tab B's console, run the team's `measure.js`: `auditKitchenText()`, then
  `visualAngle({ cssPx, pxPerMm: 3.6, distanceM: 2 })` for the smallest allergen and status size.
  Expected: 44 px → about 21.0 arcmin (target ≥ 20, minimum ≥ 16).
- **SC-010 (AC-2)**: `auditStatusStyles()` → 0 of 10 pairs alike. Take a screenshot, turn it to
  grayscale, and check that the five statuses can be told apart (symbol, border, fill).
- **B-6**: no status word is red. Both allergy tickets keep the red left edge, as in 001; only the
  Table 10 ticket (not acknowledged) shows the red "ALLERGY – NOT ACKNOWLEDGED" label.
- **B-7**: each new allergy ticket played one sound when it arrived.

## 3. Standard order fits without scrolling (B-4)

1. "Reset demo data". Tab A: "Table 12" → "Seat 3" → **Tree nuts → severe allergy → Traces: yes
   → Save allergy**. Add Pear & walnut salad, tap "Without walnuts" under it, add Steak frites
   and Roast chicken. "Send order".
2. Tab B, station lead. In each state below, check in the console that
   `document.querySelector('[data-testid="ticket"]').getBoundingClientRect().bottom <= innerHeight`
   (the allergy ticket is first, REQ-08), and that nothing in the ticket is cut off:
   1. not acknowledged (label + "Acknowledge");
   2. after "Acknowledge" (salad: "Cannot confirm" only; steak and chicken: "Confirm" and
      "Cannot confirm");
   3. with the salad's "Cannot confirm" reason field open;
   4. steak and chicken confirmed, salad "Cannot confirm" with a reason;
   5. as expediter, after "Sign off" on steak and chicken.

Expected: `true` in every state (research R-21 budget: about 570 px of about 950 px).

## 4. Reading from the station (SC-011, AC-3)

Start from the state of §2 (five allergy items, one per status).

1. Put the kitchen screen at 2 m from a line marked on the floor. A teammate who has not seen the
   screen stands on the line and does not move closer or touch the screen.
2. Round 1, normal brightness: the teammate reads aloud the allergen and the status of each of
   the 5 allergy items. Record each answer and time each read with a stopwatch.
3. Round 2: set the screen to 50 % brightness and turn on a warm Night Shift setting (A-14).
   Shuffle the order in which you point at the items, then repeat step 2.
4. Count misreads over the 10 reads. Target: 0. Minimum: 0 allergen misreads and at most 1
   status misread.
5. While the teammate reads, change one status in tab B and check that tab A shows it within 5 s
   (B-8, REQ-12).
