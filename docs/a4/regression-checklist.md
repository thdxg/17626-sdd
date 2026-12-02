# Regression checklist (Step 5, section 2 of each evidence file)

Every requirement that the A3 matrix (`docs/traceability.md`) marks as fully satisfied in V2. Each member runs this list on their own branch after the change, the same way, and copies the rows into section 2 of `evidence-<mode>.md`.

**Setup for every row:** Chrome, 1024 × 768 window, 100 % zoom. On the role menu tap **Reset demo data**. Tab 1 = **Server**, Tab 2 = **Station lead**, Tab 3 = **Expediter** (open each from the role menu). Run the automated tests first: `cd frontend && npm test`, and record the pass count (V2: all pass).

**Standard order** (used by most rows): Table 12, Seat 3: **Tree nuts**, **severe allergy**, **Traces: yes**, **Save allergy**. Add **Pear & walnut salad** (pick "Without walnuts"), **Steak frites** and **Roast chicken**, then **Send order**.

| Requirement | How to check (manual unless marked) | Expected (V2 result) | Still satisfied? | Evidence |
| --- | --- | --- | --- | --- |
| REQ-01 Allergen, severity, traces from fixed lists; note optional | Record the standard allergy without opening "Add a note" | Saves; seat strip shows "Tree nuts" | | |
| REQ-02 Allergy on the seat and its items only | After the standard order, look at Seat 2 of Table 12 | Seat 2 shows no allergy; Seat 3 items carry it | | |
| REQ-03 Severe / intolerance / unknown → allergy order | Standard order; also record "intolerance" on Seat 4 and add a dish | Both items are allergy orders on the kitchen display | | |
| REQ-04 "Contains <allergen>" iff the dish lists it | Seat 3 menu | "Contains Tree nuts" on Pear & walnut salad and Almond tart only | | |
| REQ-05 "Not confirmed" for no-conflict dishes; never "safe" / "allergen-free" | Seat 3 menu, then search every screen for "safe" | Other dishes "Not confirmed"; no "safe" or "allergen-free" anywhere (also `no-safe-wording.test.tsx`) | | |
| REQ-06 Kitchen item shows allergen, severity, traces, seat as text | Station lead tab, Steak frites | "Tree nuts · severe allergy · Traces: yes · seat 3" (the change may restyle it, but every part must still be there as text) | | |
| REQ-07 "Cross-contact: <equipment>" | Station lead tab, Steak frites | "Cross-contact: fryer" | | |
| REQ-08 Allergy ticket on top until every allergy item is signed off or "Cannot confirm" | Station lead tab before and after Acknowledge, after Confirm, after the last sign-off | On top with "ALLERGY – NOT ACKNOWLEDGED"; stays above normal tickets after Acknowledge and Confirm; drops only after the last item is done | | |
| REQ-09 "Acknowledge" sets items to Acknowledged | Tap Acknowledge | Every allergy item reads Acknowledged | | |
| REQ-10 "Confirm" saves reviewer and time; not offered before Acknowledge, for missing info, or for a dish listing the seat's allergen | Before Acknowledge: no Confirm. After: Confirm Steak frites. Walnut salad and Daily special: only "Cannot confirm" | Record saved with time; no Confirm on the salad or the special | | |
| REQ-11 "Cannot confirm" requires and saves a reason | Cannot confirm on the walnut salad: Save with no reason, then with a reason | Blank does nothing; reason saved | | |
| REQ-12 Status and reason on the tablet within 5 s | `watchStatus()` / `markKitchenAction()` from `tools/measure.js`, 20 trials, median and worst | All under 5 s (V2: median 27.5 ms, worst 45 ms); reason shown with "Cannot confirm" | | |
| REQ-13 "Confirmed" on the tablet only when Confirmed | Tablet before and after Confirm on Steak frites | "Confirmed" only after Confirm | | |
| REQ-14 "Sign off" only for Confirmed items | Expediter tab | Sign off offered on Steak frites after Confirm only | | |
| REQ-15 "OK to serve" iff signed off | Tablet before and after sign-off | "OK to serve" only after sign-off; never on the walnut salad | | |
| REQ-16 Missing / unverified info → "Cannot confirm" | Add Daily special to Seat 3 | Tablet labels it "Cannot confirm"; kitchen offers no Confirm | | |
| REQ-17 One allergen in ≤ 4 taps, no extra screen or typing, ≤ 10 s | Count taps and time the standard allergy with a stopwatch | 4 taps, no typing, under 10 s | | |
| REQ-18 Preference → normal modification | Seat 4: Milk, preference, add a dish | Item is not an allergy order | | |
| REQ-19 Dishes rechecked when an allergy is added later | Seat 2: add Almond tart, then record Tree nuts | Tart now shows "Contains Tree nuts" | | |
| REQ-20 Server picks one chef-approved change; kitchen shows it; Confirm stays off | Standard order | Kitchen shows "Chef-approved change: Without walnuts"; no Confirm on the salad | | |
| REQ-21 One sound per allergy ticket; label flashes after 60 s unacknowledged | Send an order and wait 60 s without acknowledging; listen | One beep on arrival; label flashes after 60 s | | |
| REQ-22 Allergy item cannot be cleared before sign-off | Station lead and Expediter tabs | No clear action on allergy items | | |
| SC-006 Full round trip | Record, check, send, acknowledge, confirm, sign off, "OK to serve" | Completes with mock data and the role menu | | |
| SC-008 No "Confirmed" / "OK to serve" for a dish listing the seat's allergen | Walnut salad through the whole flow | Never "Confirmed" or "OK to serve" | | |

The selected change will deliberately change some of these rows (for example the role menu if CR-3 is selected, or the reason field if CR-4 is). For those rows, check that the **intent** still holds and say what changed in the Evidence column; that is not a regression.
