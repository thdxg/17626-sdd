# Change request analysis (Steps 1 and 2)

Packet C1. Prototype V2 is the `v2` tag (`b4cf28d`), deployed at https://17626-sdd-v2.vercel.app/.

Cells marked _TODO (name)_ belong to that teammate (see the work allocation). Code paths are under `frontend/src/`.

## Step 1: Analysis of each request

### A4-CR-1

From Antoine, head chef: the cooks can't make out the allergy details on the kitchen display from the station. The writing is small and pale, and under the heat lamps the status words and their colours look alike.

| Item | Answer |
| --- | --- |
| Quality and softgoal | _TODO (Steven)_ |
| Obstacle | _TODO (Steven)_ |
| Likelihood | **High.** Reproduced on V2 in normal use (local build of the `v2` source, headless Chromium, 1024 × 768, one ticket in each status, `auditKitchenText()` and `auditStatusStyles()` from `docs/a4/tools/measure.js`): (1) all four status words (Sent, Acknowledged, Confirmed, Cannot confirm) have the same style: 16 px bold, the same ink `rgb(29, 29, 27)` on white, no background or border, so `sameStyle` is true for all 6 pairs; (2) a signed-off item still reads "Confirmed", and the sign-off appears only in the 13.6 px grey record line (contrast 6.42:1); (3) the allergen is 16 px normal weight, the same as severity, traces and seat, so nothing marks it as the line to read. From the station the text is small: on an assumed 24-inch 1920 × 1080 kitchen screen, 16 px text subtends about 15 arcmin at 1 m and 7.5 arcmin at 2 m, below the 16 arcmin minimum character height commonly cited from ANSI/HFES 100 (20–22 preferred). The heat-lamp glare can only be approximated, so the "pale" part rests on Antoine's report, not on our measurement. |
| Criticality | **Major.** When the cook cannot read the allergen from the station, G-30 (allergen named plainly to the person cooking) fails at the moment it matters: as Antoine's stated reason says, the cook starts the plate before checking. The expediter's plate check (REQ-14) is a later safeguard that catches a wrong plate after it is cooked; it does not let the cook achieve G-30. _For discussion: if the team counts the pass check as achieving the goal, this becomes Minor (a remade plate)._ |
| Classification | _TODO (Steven)_ |
| Affected artifacts | **Requirements:** REQ-06 (G-30, the allergy item text); REQ-08 (G-32, the "ALLERGY – NOT ACKNOWLEDGED" label and ticket prominence); REQ-21 (G-33, the flashing label; conflict C-3 with G-86 Reduce[NonCriticalAlertNoise]); REQ-09, REQ-10, REQ-11 and REQ-14 (the status word each kitchen action leaves on the display). No requirement or success criterion covers text size, viewing distance, contrast or telling statuses apart, so the change adds a new quality requirement. **Code:** `index.css` (`.kitchen-item`, `.item-lines`, `.status`, `.record`, `.alarm`, the `--muted` colour); `views/kitchen/AllergyItemRow.tsx` (the status is a plain `<span class="status">`, so each status needs its own class or `data-status` before it can get its own colour); `views/kitchen/TicketCard.tsx` (ticket header); possibly `domain/labels.ts` `kitchenItemText` if the allergen should come first or be emphasised. **Tests:** `test/us3.kitchen.test.tsx` and `test/kitchen.test.ts` (`kitchenItemText` wording must not change); new tests for the per-status attribute. jsdom does not lay out text, so size and contrast need a check in a real browser (see the measurement tools). |
| Side effect | **1. Fewer tickets fit on the screen.** Larger text makes each ticket taller, so in a rush normal tickets get pushed below the fold and the line has to scroll. Allergy tickets stay on top (REQ-08), so they are not hidden. Likelihood: Medium (only with many open tickets; Antoine describes rush service). Criticality: Minor (cooks scroll, which costs time). **2. Loud colours lose meaning.** If every status gets a strong colour, the red "ALLERGY – NOT ACKNOWLEDGED" alarm stands out less, which works against C-3 (stand out, but no constant alarms). Likelihood: Medium. Criticality: Minor if the colours keep red only for the alarm and add a word or shape for each status. |
| Feasible in the prototype | **Yes.** It is a CSS and markup change on one screen, with no new data. Viewing distance can be simulated by viewing at a set distance, or by scaling a screenshot to the size of text seen from that distance. Heat lamps can only be approximated (a warm colour filter or lower contrast), so that part stays an assumption. |
| Assumptions | _Draft (Yuting), Steven to review._ (1) The station is 1.5–2 m from the kitchen display; the spec names no distance, so confirm with Antoine. (2) The display is a 24-inch 1920 × 1080 screen at 100 % scaling; the prototype names no hardware. (3) "Status words" means the four kitchen statuses plus the sign-off, and "their colours" includes the red alarm label. (4) "Allergy details" means allergen, severity, traces and seat (REQ-06). (5) Heat lamps mean warm light and glare on the screen, approximated by lower brightness and a warm filter. Points the code check raised: how far the station is from the display, and the screen size (the spec names neither); whether "status words" means the kitchen status (`Sent`, `Acknowledged`, `Confirmed`, `Cannot confirm`) or also the red alarm label. |

**Notes from the code check (for the classification):**
- Measured on V2 (1024 px wide window):
  - The allergen line, the dish name and the status are all 16 px.
  - The allergen line uses normal weight. The status is bold, but every status uses the same near-black ink (`rgb(29, 29, 27)`) on white.
  - The review and sign-off records are 13.6 px (`0.85rem`) in the muted grey `#5f5f5a`.
- So the status words really do look alike: no status has a colour of its own.
- Contrast is not the problem on a normal screen. The dish, status and detail text measure 16.9:1 on white, and the grey records still pass WCAG AA (4.5:1). "Pale" is more likely about size, normal weight and glare under the heat lamps than about the colour values. This matters for the criteria: a contrast criterion alone would already pass on V2.
- The spec says nothing about text size, contrast or viewing distance. The closest is REQ-06 ("as text") and Antoine's quote in the A3 matrix: "with the allergen named plainly—not just a tiny symbol".

### A4-CR-2

From Kayla, server: the cook says they have looked at her allergy order, but her tablet still shows the old status. She only sees the change after she leaves the screen and comes back.

| Item | Answer |
| --- | --- |
| Quality and softgoal | _TODO (Steven)_ |
| Obstacle | _TODO (Steven)_ |
| Likelihood | **Medium.** Not reproducible in the setup V2 specifies (A-10, two tabs of one browser): over 20 trials the tablet showed "Kitchen: Acknowledged" a median 27.5 ms and at worst 45 ms after the tap (local build of the `v2` source, headless Chromium; Ethan measured 5 ms on the deployed V2; the A3 matrix recorded 18–24 ms), far inside REQ-12's 5 s, and leaving and returning to the screen changes nothing. The symptom needs a specific condition: the tablet and the kitchen display are separate devices. In a simulated second device (a second browser profile) V2 shares nothing at all: the kitchen never received the order, even after a reload. So Kayla's "only after I come back" cannot come from V2 as specified, and points to a real setup that A-10 assumes away. Evidence that the condition occurs: Kayla's request itself (she carries her own tablet), and Kayla [01:07:53] (Y): "instead of making me run to the kitchen for every question." |
| Criticality | **Minor.** Kayla still gets the status, at the cost of the trips she describes. Kitchen statuses only move forward (Sent → Acknowledged → Confirmed or Cannot confirm → signed off; `offeredActions` and `reduce`), so a stale tablet always shows an earlier, more cautious status. It can never show "Confirmed" or "OK to serve" too early (REQ-13, REQ-15). The wrong thing Kayla could tell a guest is "not checked yet" when it has been, or "still being checked" when the kitchen has said "Cannot confirm": a delay, not an unsafe promise. |
| Classification | _TODO (Steven)_ |
| Affected artifacts | **Requirements:** REQ-12 (G-41) and SC-004 (the 5-second limit); A-6 (the 5 s is the team's own number) and A-10 (two tabs of one browser); REQ-13 and REQ-15 (tablet labels built from the synced status, which must keep holding); softgoal G-85 Minimize[ServerTripsToKitchen]; C-10 and C-11 (a server would store Sofia's data off the device). **Code:** `store/store.ts` (`createStore`, `browserChannel`: localStorage plus BroadcastChannel notices); `main.tsx` (the `storage` and `visibilitychange` fallbacks passed as `onExternalChange`); `views/server/OrderPanel.tsx` reads the store and would not change. Making it work across devices needs a new transport, such as a shared backend with push or polling, so a new module next to `store.ts`. **Spec and constitution:** A-10 (two tabs of one browser, no server) and Constitution IV ("MUST NOT call external services") would both have to change. **Tests:** `test/store.sync.test.ts` (7 tests, incl. "REQ-12: a confirm in the kitchen store is visible in the tablet store after one notice"), `test/store.persist.test.ts`, `test/us5.status.test.tsx`, `test/round-trip.test.tsx`, and the fakes in `test/fakes.ts`. |
| Side effect | **1. A dropped connection leaves the tablet silently stale.** Once status travels over the network, restaurant Wi-Fi going down leaves the tablet showing an old status with no warning, which is the obstacle the request reports. Likelihood: Medium (needs a network failure; no interview mentions Wi-Fi, but Kayla asks for notes to be kept if the tablet fails, C-11). Criticality: Major (Kayla tells the guest the wrong thing). **2. Guest allergy data leaves the device.** A shared server stores Sofia's allergy record off the device, which works against C-11 (Sofia does not want her data stored without permission). Likelihood: High (every allergy order would be stored). Criticality: Minor (no goal fails, but it reopens a conflict). **3. Two writers race.** Two devices can write at once and overwrite each other. Today the store re-reads before every write (R-3), but only within one browser. Likelihood: Low. Criticality: Major if a "Cannot confirm" is overwritten. |
| Feasible in the prototype | **Partly.** In the V2 setup (two tabs of one browser, A-10) the update already arrives well within 5 s, so there is nothing to show. The setup Kayla describes, a separate tablet and kitchen display, needs a shared server, which Constitution IV and A-10 rule out. The prototype could only demonstrate it after the team changes the constitution and adds a backend. |
| Assumptions | _Draft (Yuting), Steven to review._ (1) Kayla's tablet and the kitchen display are separate devices on the restaurant Wi-Fi, which contradicts A-10. (2) "Leave the screen and come back" means switching table or app on the tablet. (3) "The old status" is always an earlier status in the forward sequence, never a later one. (4) The 5 s in REQ-12 still fits Kayla's need; she asks for the update to arrive by itself, not for a new number. Points the code check raised: whether Kayla's tablet and the kitchen display are separate devices (the request implies yes, A-10 says no); what "leave the screen and come back" means (switching apps or tabs fires `visibilitychange`, which is exactly the fallback that re-reads storage). |

**Notes from the code check (for the classification):**
- **REQ-12 already promises the behaviour:** "the system shall show the new kitchen status on the server tablet within 5 seconds" (spec line 424, SC-004).
- **V2 keeps that promise in its specified setup.** On 2026-12-01 I sent a peanut-allergy order on the deployed V2 and tapped "Acknowledge" in a second tab. The tablet tab showed "Kitchen: Acknowledged" **5 ms** later, and it stayed visible the whole time. The A3 matrix recorded 18–24 ms in three trials.
- **The symptom can't be reproduced in V2.** Even with BroadcastChannel missing, the `storage` event still refreshes another tab of the same browser. Kayla's symptom (an update only after leaving and coming back) matches a setup where only `visibilitychange` re-reads storage, and V2 does not have that setup.
- **So this is likely not a defect within A-10.** It looks like "no defect, works as specified" within A-10. The underlying problem is that A-10 does not hold in a real restaurant.

### A4-CR-3

From Sofia, guest: anyone near the kitchen screen can pick the role and press the button. She wants the check to mean the responsible person actually did it.

| Item | Answer |
| --- | --- |
| Quality and softgoal | _TODO (Steven)_ |
| Obstacle | _TODO (Steven)_ |
| Likelihood | **High.** Reproduced on V2 in normal use: a fresh tab with no sign-in tapped "Station lead" on the role menu, reached `/kitchen`, acknowledged the ticket, confirmed two items and marked one "Cannot confirm"; a third tab tapped "Expediter" and signed off. The kitchen header also shows "Station lead" and "Expediter" buttons, so anyone at the kitchen screen switches role with one tap. The saved records name only the role: "Confirmed by station lead at 10:32:20 PM", "Signed off by expediter at 10:32:20 PM". |
| Criticality | **Major.** Sofia's goal is a record that means the responsible person checked her dish. When the obstacle occurs, the false record looks exactly like a real one, so neither Sofia nor Kayla can tell, and Kayla may promise a dish nobody responsible checked. The spec accepts this risk on purpose (A-3, edge case "Role picked by mistake"). |
| Classification | _TODO (Steven)_ |
| Affected artifacts | **Requirements:** REQ-09, REQ-10, REQ-11 and REQ-14 (who may act, and what the record saves); REQ-13 and REQ-15 (the tablet trusts those records); A-3 (no real login), A-9 (role menu decides actions) and the edge case "Role picked by mistake"; the Review record entity; G-38 and G-50; conflict C-4 (G-38 named review vs. G-83 speed in a rush); softgoal G-4 Increase[GuestTrustInAllergyHandling]. **Code:** `store/role.ts` (role per tab in sessionStorage); `views/RoleMenu.tsx` (role picked from three buttons, no login); `App.tsx` (route guard checks only the picked role); `domain/types.ts` (`review`, `cannotConfirm`, `signOff` store a `role`, not a person); `domain/actions.ts` `reduce` (`confirm`, `cannotConfirm`, `signOff`); `domain/kitchen.ts` `offeredActions`; `views/kitchen/AllergyItemRow.tsx` (the "Confirmed by <role>" and "Signed off by <role>" lines); `data/seed.ts` (would need a mock staff list). **Spec and constitution:** A-3 ("There is no real login"), the "Role picked by mistake" edge case, and Constitution IV ("MUST NOT use real login"). **Tests:** `test/actions.test.ts`, `test/kitchen.test.ts`, `test/us4.review.test.tsx`, `test/app.shell.test.tsx`, `test/round-trip.test.tsx`, and the helpers `test/renderApp.tsx` and `test/fixtures.ts`, which set a role directly. Almost every UI test picks a role, so the blast radius is the widest of the four. |
| Side effect | **1. Slower review in a rush.** A PIN or login at "Confirm" or "Sign off" adds a step to every allergy item, against C-4 (one tap, so the kitchen loses almost nothing) and Antoine's "no extra steps in a rush". Likelihood: High (on every allergy item). Criticality: Minor (time, not failure). **2. Shared PINs make the record false anyway.** Under pressure staff share one PIN, so the record names the wrong person while looking trustworthy. Likelihood: Medium (rush conditions are in the interviews; sharing is not). Criticality: Major (this is the false record Sofia worries about). **3. Lockout.** If the named station lead is away, nobody else can confirm, and allergy items wait. Likelihood: Medium. Criticality: Minor. |
| Feasible in the prototype | **Partly.** A mock staff list with a per-person PIN can show the record naming a person. But it is not real security: the PIN check runs in the browser and anyone can edit localStorage, and Constitution IV forbids real login. The prototype can demonstrate who-did-it attribution, not tamper-proof attribution. |
| Assumptions | _Draft (Yuting), Steven to review._ (1) "The responsible person" means the named person on shift in that role, not anyone in the role. (2) The kitchen display is a shared screen at the pass, not a personal device. (3) A mock staff list can show who-did-it attribution; real tamper-proof security is out of scope (Constitution IV). (4) Sofia needs the record to be trustworthy, not to see the person's name. Points the code check raised: whether "the responsible person" means a named individual or just the right role; whether a sign-in per action or per shift is acceptable. |

**Notes from the code check (for the classification):**
- The spec explicitly accepts this risk. The edge case reads: "there is no real login (A-3), so anyone can pick any role … The prototype does not protect against a wrong role pick."
- The records store only the role (`domain/types.ts:93`).
- Reproduced on V2: a second tab picked "Station lead" from the role menu with no sign-in and acknowledged the allergy ticket.

### A4-CR-4

From Antoine, head chef: when the station lead can't confirm a dish, typing the reason takes too long in a rush and the reasons come out garbled. Let them give the reason without typing.

| Item | Answer |
| --- | --- |
| Quality and softgoal | _TODO (Steven)_ |
| Obstacle | _TODO (Steven)_ |
| Likelihood | **High.** Reproduced on V2 in normal use: every "Cannot confirm" opens a free-text field, and Save does nothing while the field is blank (`CannotConfirmForm.tsx`, and the reducer rejects it too). The five test reasons in `docs/a4/tools/README.md` are 34–40 characters, so one reason takes 37–43 taps on an on-screen keyboard (Cannot confirm, the field, the characters, Save). The "garbled" part needs a rush, and the interviews show rushes occur (C-4 and G-83: Antoine and Kayla want no extra steps in a rush). The time per reason still needs the stopwatch run with a person typing; an automated run cannot measure human typing. |
| Criticality | **Minor.** G-39 (dish rejected with a reason) is still achieved: whatever the reason text says, the item is "Cannot confirm" on both screens and can never reach "OK to serve". The cost is time (the station lead types while Kayla waits at the table) and a reason the guest may not understand. |
| Classification | _TODO (Steven)_ |
| Affected artifacts | **Requirements:** REQ-11 (G-39, the required reason); REQ-12 (the reason shown on the tablet); SC-006 (the round trip still completes); softgoal G-83 Minimize[AllergyHandlingTimeDuringRush] and conflict C-4. REQ-17 / G-84 already rule out required typing on the server side, so the change applies the same principle to the kitchen. **Code:** `views/kitchen/CannotConfirmForm.tsx` (a free-text `<input>` today); `domain/types.ts` (`cannotConfirm.reason: string`, which would become a reason code plus an optional note); `domain/actions.ts` `reduce` → `cannotConfirm` (the blank-reason guard); `domain/labels.ts` (`reasonPrefix`, and `dishLabels` line 112, which shows the reason on the tablet); `views/kitchen/AllergyItemRow.tsx` (the reason line); a new reason list in `data/`. The store schema changes, so `schemaVersion` goes to 3 (as V2 did for `pickedChange`). **Tests:** `test/us4.review.test.tsx` ("REQ-11: cannot-confirms with a required reason", "REQ-11: Cancel closes the reason field"); `test/actions.test.ts` (blank reason rejected); `test/kitchen.test.ts`; `test/us5.status.test.tsx` and `test/round-trip.test.tsx` (the reason reaches the tablet, REQ-12). |
| Side effect | **1. The list doesn't fit the real reason.** A fixed list may not hold the real reason, so the station lead picks the nearest wrong one, and the guest decides on a misleading reason. Likelihood: Medium (dish records and daily specials vary; the daily special already has missing allergen information, A-2). Criticality: Minor (the dish still can't reach "OK to serve", so the guest is not served the allergen; the reason is just less precise). An "Other" choice with an optional note reduces this. **2. Loss of detail Sofia values.** Short coded reasons tell Sofia less than a sentence, against her wish for a plain explanation. Likelihood: Medium. Criticality: Minor. |
| Feasible in the prototype | **Yes.** It touches one form, one record field and the label text, with no external services. Time per reason can be measured in the prototype with a stopwatch or a timed walkthrough. |
| Assumptions | _Draft (Yuting), Steven to review._ (1) Most reasons fall into a short fixed list (unknown ingredient, shared equipment, recipe changed, supplier label missing), taken from the dish record fields; Antoine has not confirmed the list. (2) An optional note stays allowed for a reason outside the list. (3) "Garbled" means typos and abbreviations that a guest cannot understand, not a wrong reason. (4) The station lead uses the touchscreen at the display, with no physical keyboard. Points the code check raised: what the reasons are (no interview lists them; candidate sources are the dish record fields: unknown ingredient, shared equipment, recipe changed, supplier label missing); whether a note stays allowed. |

**Notes from the code check (for the classification):**
- REQ-11 says "enters a reason" and "shall not save 'Cannot confirm' without a reason". It does not say the reason is typed, but V2 builds it as free text (`CannotConfirmForm.tsx`).
- In the V2 code, "Cannot confirm" opens a text field, and Save does nothing while the field is blank (`CannotConfirmForm.tsx`, and the reducer rejects it too).

## Step 1: Comparison of requests

| Pair | Relationship | Reason |
| --- | --- | --- |
| A4-CR-1 and A4-CR-2 | Independent | CR-1 changes how the kitchen display looks and CR-2 changes how status travels to the tablet, so they share no code (`index.css` and kitchen views vs. `store/store.ts`) and either can ship without the other. |
| A4-CR-1 and A4-CR-3 | Conflict | CR-1 wants the cook to read the ticket at a glance from the station, while CR-3 adds a sign-in step at the screen before "Confirm" or "Sign off", so the cook has to walk up and spend time at the display. |
| A4-CR-1 and A4-CR-4 | Reinforcement | Both reduce what the line has to do at the screen in a rush: CR-1 makes the allergen readable from the station and CR-4 removes typing, so together they cut time at the display without touching the same code. |
| A4-CR-2 and A4-CR-3 | Dependency (CR-3 depends on CR-2, weakly) | A real per-person check needs a shared account or staff record that both devices trust, which only exists once status moves off one browser into a shared backend, the change CR-2 needs; without it a PIN can only be checked in the browser that is being tampered with. |
| A4-CR-2 and A4-CR-4 | Reinforcement | CR-2 makes the "Cannot confirm" status reach Kayla sooner and CR-4 makes the reason that comes with it short and readable, so together Kayla gets a clear answer while still at the table, which is the delay both requests describe. |
| A4-CR-3 and A4-CR-4 | Conflict | CR-4 asks for less effort at the kitchen display in a rush, while CR-3 adds a sign-in to the same "Cannot confirm" action, so whatever CR-4 saves, CR-3 spends again. |

## Step 2: Ranking and selection

_TODO (Steven)_

| Rank | Request | Reason for the rank |
| --- | --- | --- |
| 1 | | |
| 2 | | |
| 3 | | |
| 4 | | |

**Selected request:**

**Why the team chose the selected request over each of the other requests:**

**Conflicts between requests, and which request takes priority:**

**Disagreement that remained:**
