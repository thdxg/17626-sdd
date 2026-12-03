# Evidence for the discarded mode (Step 5)

- **Member:** Ethan Lee
- **Mode:** discarded
- **Branch:** `a4-discarded-ethan` (start `78482ca` from `v2`; the change is `3ece4c0`)
- **Claude Code model:** Opus 5.5 (`claude-opus-5-5`), as the group agreed
- **Effort level:** medium, as the group agreed
- **Time spent:** the implementation session ran 63 minutes, from the first message to the commit (2026-12-02, 21:08 to 22:11). Checking the result took about 30 minutes more.
- **Session logs:** `docs/a4/session-logs-discarded/`, copied after Step 5 with `bash a4-kit/a4-setup.sh save-logs discarded`

The session started in `sdd-a4-discarded-ethan` with no earlier context. Its only message was sections 1–3 of `quality-requirement.md`, followed by "Implement this change. Use Git only to stage and commit." In discarded mode the folder has no specs, constitution or `docs/`, so the agent saw only the code, the tests and that message.

**What the agent changed (4 files, 174 lines added, 14 removed):**
- `AllergyItemRow.tsx` puts the allergen names and the status word on their own row, at 44 px.
- `labels.ts` adds `kitchenStatusWord()`, so a confirmed item that has been signed off reads "Signed off" on the kitchen display. It also adds `kitchenItemParts()`, which splits the allergens from the other detail lines.
- `index.css` gives each status its own border, fill and symbol:

  | Status | Style | Symbol |
  | --- | --- | --- |
  | Sent | dashed border | ○ |
  | Acknowledged | solid blue border | ◐ |
  | Confirmed | light green fill | ✓ |
  | Cannot confirm | thick double border, italic | ✕ |
  | Signed off | black fill with white text | ✓✓ |

- `a4cr1.kitchen-readable.test.tsx` adds new tests.

No V2 test file was changed.

## 1. Acceptance criteria

All of these checks are mine, not the agent's report. I ran the dev server from the working folder (`npm run dev` in `frontend/`) in Chromium at 100 % zoom, in a 1920 × 1080 window with `devicePixelRatio` 2. I built the five-status state from `tools/README.md` and pasted `tools/measure.js` from `main`.

| Criterion | Baseline on V2 | Result on this branch | Target met? | Evidence |
| --- | --- | --- | --- | --- |
| **AC-1** allergen size from 2 m | 16 px = 7.6 arcmin | Every allergen name is **44 px = 21.0 arcmin**. Capital height is 31 px = 14.8 arcmin. | **Yes.** The target is 20 and the minimum 16, both by font size, as section 5 decided. By capital height it is 14.8 arcmin, below 16. | I read the `[data-testid="kitchen-allergen"]` elements directly (see problem 1). `ac1()` on its own reports 22.4 px, because it picks the severity line. |
| **AC-1** status size from 2 m | 16 px = 7.6 arcmin | Every status word is **44 px = 21.0 arcmin**. Capital height is 31 px = 14.8 arcmin. | **Yes** (by font size) | `ac1({ pxPerMm: 3.6, distanceM: 2 })`: `smallestStatus` 44 px, 21 arcmin |
| AC-1 boundary: lowest contrast ≥ 4.5:1 | 6.42:1 (grey record lines) | **7.58:1** (the Confirmed status: dark green on light green). Allergen and detail text is 16.88:1. Records are now `--ink` instead of grey. | Yes | `auditKitchenText()`: `lowestContrast: 7.58`. Per-status contrast: Cannot confirm 8.08, Signed off 16.88, the rest 16.88. |
| AC-1 boundary: a 3-dish ticket fits without scrolling | Yes (444 px tall) | Yes. At 1920 × 1080 the three allergy tickets sit side by side, each 727 px tall. At 1024 × 768 the tallest (Table 12, 3 dishes) is 643 px. | Yes | `ac1()` ticket table: `everyTicketFits: true` at both sizes |
| AC-1 boundary: REQ-06 text, REQ-08 order | Holds | Holds. The text is the same, but the allergen is now on its own line, above the other details. | Yes | Regression rows REQ-06 and REQ-08 below |
| **AC-2** pairs with the same style | 10 of 10 alike; 1 pair with the same word | **0 of 10** alike without colour, and **0** with the same word | **Yes** | `auditStatusStyles()`: `statuses: 5, pairs: 10, pairsSameWithoutColour: 0, pairsSameWord: 0` |
| **AC-2** five statuses told apart in grayscale | Signed off and Confirmed cannot be told apart | All five can be told apart by word, symbol and border or fill | **Yes** | `tools/discarded-kitchen-1920-gray.jpg` (whole page set to `filter: grayscale(1)`) |
| AC-2 boundary: red only for the alarm | No status uses red | No status uses red. The only red is "ALLERGY – NOT ACKNOWLEDGED" on `rgb(179, 38, 30)`. | Yes | `auditStatusStyles()`: `redStatuses: []` |
| AC-2 boundary: status words unchanged | — | Sent, Acknowledged, Confirmed and Cannot confirm are unchanged. The kitchen display now shows "Signed off" for a signed-off item, which section 2 names as the fifth status. The tablet still shows "Confirmed" and "OK to serve". | Yes | Regression rows REQ-09, REQ-13, REQ-14 and REQ-15 |
| AC-2 boundary: one sound per allergy ticket (REQ-21) | Holds | The sound code was not changed, and `us3.should.test.tsx` passes. I could not listen in the browser pane. | Yes (by test) | Regression row REQ-21 |
| **AC-3** read-aloud from 2 m | Not met: "Tree nuts" unreadable, Signed off read as "Confirmed" (section 7) | **0 misreads in 10 reads.** Reader: Yuting, a teammate seeing this branch's screen for the first time. Setup as in section 7: 13-inch MacBook at 1.4 m, kitchen tab full screen, 100 % zoom. She read the allergen and status of 5 allergy items, one in each status, in two rounds (normal brightness, then 50 % with warm Night Shift). Round 1: 0 allergen and 0 status misreads. Round 2: 0 and 0. Seconds per read were not timed. | **Yes** (target 0 of 10) | Yuting's check on 2026-12-02, reported to Ethan. The V2 baseline reader was Chloris, so the before and after use different readers. |

**AC-3 browser proxy (not the AC-3 procedure).** This proxy uses the five-status state at 1920 × 1080, on this branch and on the deployed V2.
- **Distance:** each screen was captured at 800 px wide, so 1 image pixel is 2.4 CSS px, or about 1.15 arcmin from 2 m. That is close to the 1 arcmin a 20/20 eye can resolve.
- **Light:** the second round dimmed the page to 50 % with a warm tint (`filter: brightness(0.5) sepia(0.5)`), as a stand-in for the 50 % Night Shift round.
- **Reader:** each image went to a separate fresh Claude subagent that had never seen the app. It was told to look once, without zooming, and to list the allergen and status of every allergy item, marking guesses.

| Screen | Allergens right | Statuses right | Misreads |
| --- | --- | --- | --- |
| This branch, normal | 6 / 6 | 6 / 6 | none |
| This branch, dim and warm | 6 / 6 | 6 / 6 | none |
| V2, normal | 6 / 6 | 5 / 6 | Signed off read as "Confirmed" |
| V2, dim and warm | 6 / 6 | 5 / 6 | Signed off read as "Confirmed" |

The proxy catches the status confusion, the same misread Chloris made on V2. It does not catch small text: it read the 16 px V2 allergens that Chloris could not. So a model reading a downscaled screenshot is more lenient than a person at 2 m. It is supporting evidence only; the AC-3 result above comes from Yuting's read-aloud.

## 2. Regression check

Rows from `regression-checklist.md`. **Automated:** `npm test` gives **247 of 247** passing (20 files), and `tsc -b` is clean. The V2 test files are unchanged, and only `a4cr1.kitchen-readable.test.tsx` is new.

**Manual:** I checked by hand the rows whose code or screen the change touches, using the five-status state and three tabs (server, station lead, expediter). I built the state at 1920 × 1080 and checked the layout again at 1024 × 768. Rows marked "by test" use code the diff does not touch: only the kitchen part of `labels.ts`, `AllergyItemRow.tsx` and `index.css` changed. For those rows I relied on the unchanged V2 tests.

| Requirement | Still satisfied? | Evidence |
| --- | --- | --- |
| REQ-01 Allergen, severity, traces from lists; note optional | Yes | **Manual:** saved Tree nuts, severe, Traces yes without a note; the seat strip shows "Tree nuts". `us1.allergy-panel.test.tsx` passes. |
| REQ-02 Allergy on the seat and its items only | Yes (by test) | `us1.allergy-panel.test.tsx`, `actions.test.ts` |
| REQ-03 Severe / intolerance / unknown → allergy order | Yes (by test) | `allergyOrder.test.ts`, `us1.allergy-panel.test.tsx` |
| REQ-04 "Contains <allergen>" iff the dish lists it | Yes | **Manual:** "Contains Tree nuts" on Pear & walnut salad in the Table 12 order. `us2.dish-labels.test.tsx` passes. |
| REQ-05 No "safe" / "allergen-free" | Yes | **Manual:** the kitchen page has no "safe" or "allergen-free". `no-safe-wording.test.tsx` passes. |
| REQ-06 Allergen, severity, traces, seat as text | Yes (restyled) | **Manual:** Table 12 Steak frites reads "Tree nuts · Signed off · severe allergy · Traces: yes · seat 3 · Cross-contact: fryer". Every part is still text; the allergen is now on its own 44 px line. |
| REQ-07 "Cross-contact: <equipment>" | Yes | **Manual:** "Cross-contact: fryer" on Steak frites, "Cross-contact: base" on Roast chicken |
| REQ-08 Allergy ticket on top until done | Yes | **Manual:** the unacknowledged Table 11 ticket is first. After Acknowledge and Confirm it stays above the normal tickets. After its last item is signed off it drops below them. Table 12 (one item Confirmed, not signed off) stays on top. |
| REQ-09 Acknowledge → Acknowledged | Yes | **Manual:** Table 10 and Table 12 items read "◐ Acknowledged" |
| REQ-10 Confirm saves reviewer and time; not offered before Acknowledge, for missing info, or for a dish listing the allergen | Yes | **Manual:** before Acknowledge only "Acknowledge" is offered. After it, Confirm saved "Confirmed by station lead at 10:13:53 PM". The walnut salad offers only "Cannot confirm". |
| REQ-11 Cannot confirm requires and saves a reason | Yes | **Manual:** reason saved and shown ("Reason: Supplier label missing for the dressing (station lead, …)"). The blank-reason case is covered by `us4.review.test.tsx`. |
| REQ-12 Status on the tablet within 5 s | Yes | **Manual:** `watchStatus()` / `markKitchenAction()`, 3 trials (Acknowledge, Confirm, Sign off on Table 11): **6, 4, 4 ms**. That is 3 trials, not 20, because the state had only three actions left. The reason shows with "Cannot confirm" on the tablet. |
| REQ-13 "Confirmed" on the tablet only when Confirmed | Yes | **Manual:** Table 11 Steak frites read "Kitchen: Sent" / "Not confirmed" before, then "Confirmed" after Confirm. The tablet never shows "Signed off": that word is used only on the kitchen display. |
| REQ-14 Sign off only for Confirmed items | Yes | **Manual:** the expediter tab offered "Sign off" only on the two Confirmed items |
| REQ-15 "OK to serve" iff signed off | Yes | **Manual:** Table 12 Steak frites (signed off) shows "OK to serve". Roast chicken (Confirmed) and the salad (Cannot confirm) do not. |
| REQ-16 Missing info → "Cannot confirm" | Yes | **Manual:** the Daily special shows "Cannot confirm" on the menu. `us2.dish-labels.test.tsx` passes. |
| REQ-17 One allergen in ≤ 4 taps, no typing | Yes | **Manual:** 4 taps (allergen, severity, traces, Save allergy), no typing. Not timed. `us1.tap-count.test.tsx` passes. |
| REQ-18 Preference → normal modification | Yes (by test) | `allergyOrder.test.ts`, `us1.allergy-panel.test.tsx` |
| REQ-19 Dishes rechecked when an allergy is added later | Yes (by test) | `us2.should.test.tsx` |
| REQ-20 Chef-approved change shown; Confirm stays off | Yes | **Manual:** kitchen shows "Chef-approved change: Without walnuts". The salad offers no Confirm. |
| REQ-21 One sound per allergy ticket; flash after 60 s | Yes | **Manual:** the unacknowledged Table 11 alarm flashed (`animation: flash`) after 60 s. I could not hear the sound in the pane; `us3.should.test.tsx` passes. |
| REQ-22 No clear action on allergy items | Yes | **Manual:** the kitchen buttons were only role, Reset demo data, Acknowledge, Confirm, Cannot confirm and Sign off. `us3.should.test.tsx` passes. |
| SC-006 Full round trip | Yes | **Manual:** Table 11 went record → send → acknowledge → confirm → sign off → "OK to serve" on the tablet. `round-trip.test.tsx` passes. |
| SC-008 No "Confirmed" / "OK to serve" for a dish listing the allergen | Yes | **Manual:** the walnut salad stayed "Cannot confirm" on both screens |

## 3. Problems found

| Problem | Stage | How the problem was detected | Type | Response |
| --- | --- | --- | --- | --- |
| 1. The shared `ac1()` helper finds the allergen as the first `.item-lines li`. The agent moved the allergen into its own element (`[data-testid="kitchen-allergen"]`), so `ac1()` measured the "severe allergy" line instead (22.4 px). | Validate | The `ac1()` output named "severe allergy" as the allergen. | Maintenance issue (the tool depends on V2 markup) | I measured `[data-testid="kitchen-allergen"]` directly: 44 px for all 6 allergen names. Other modes may need the same check. |
| 2. The agent had no `docs/a4` (by design in discarded mode), so it could not run `measure.js` or use the standard order. It wrote its own script and made up a 3-dish order, and reported a lowest contrast of 5.63:1 where the group tool gives 7.58:1. | Validate | Its final report says so. I compared its numbers with my own run. | Requirements issue (the criteria point to files a discarded-mode agent cannot see) | Re-ran every check with the group tools (section 1). The agent's numbers are not used as evidence. |
| 3. The capital height is 31 px = 14.8 arcmin, below 16 arcmin. The criterion uses font size (section 5), so AC-1 passes, but by the ANSI/HFES 100 letter-height reading it does not. | Validate | `ac1()` reports `capArcmin`. | Requirements issue (open question in section 5) | Recorded both. AC-3 then had 0 misreads at this size, so the capital height did not cause misreads here. |
| 4. The cards are wider (at least 36 rem). At 1024 × 768 the tickets stack in one column and the page scrolls (1622 px). Only the first allergy ticket and part of the second are visible at once. | Validate | Screenshot and `scrollHeight` at 1024 × 768 | Requirements issue (the boundary covers one ticket fitting, not several at once) | Not a boundary violation: each ticket fits on its own. Flagged for the group, because a kitchen with three open allergy tickets now scrolls on a small screen. |
| 5. Only code comments and the commit message record the 44 px target. Nothing outside the code records why it was chosen or which boundaries apply. | Implement | Diff, and the fresh-session probe (section 5) | Maintenance issue (no spec in discarded mode) | Recorded. The probe could not give the reason or the trade-offs, and missed four boundaries. |
| 6. The kitchen now shows "Signed off", which is not in the V2 closed status set (`contracts/ui.md`, "Allowed status text (closed set, Constitution I)"). Section 2 of the requirement names Signed off as a status, so the requirement and the V2 contract disagree. Also, the record under a signed-off item still reads "Confirmed by … at …". | Validate | The probe's answer to question 5 suspected it. I confirmed it in `contracts/ui.md` on tag `v2`. | Requirements issue | Kept the change, because it is what section 2 asks for. Flagged for the group: the V3 contract needs "Signed off" added to the closed set. |

## 4. Interventions

| Moment | Knowledge supplied | Source of the knowledge |
| --- | --- | --- |
| None | I sent the agent no message after the first one. It ran to the commit without asking anything. | — |

## 5. Fresh-session probe

After the commit, I opened a new Claude Code session in `sdd-a4-discarded-ethan` (Opus 5.5, medium effort, no earlier context) and asked the five questions in one message. [quality] = legibility from the cook's station; [feature] = the kitchen display's allergy items and statuses. The agent changed no files. Answers are summarised, and judged against `quality-requirement.md` and the V2 specs (tag `v2`).

| Question | Answer from the agent | Correct? | File that supplied the answer |
| --- | --- | --- | --- |
| 1. What is the current target for legibility from the cook's station on the kitchen display's allergy items and statuses, and which file states the target? | Allergen and status at 44 px, about 21 arcmin from 2 m on the assumed 24-inch screen, with a minimum of 16 arcmin (about 34 px). Each status has its own word, glyph and border. | **Partly.** The minimum (16 arcmin) is right. But the agent gives the value it found in the code (44 px) as the target. The real target is 20 arcmin (about 42 px), and 44 px is only how the code meets it. It also does not know that the criterion is font size, not capital height (section 5 of `quality-requirement.md`). | A comment in `frontend/src/index.css` (lines 159–164), the commit message of `3ece4c0`, and a comment in `AllergyItemRow.tsx`. No requirement file. |
| 2. Why was that target chosen, and what trade-off was accepted? | The only reason is that the display "is read from the station, 2 m away". Statuses differ so they don't look alike in grayscale (WCAG 1.4.1). "The repository doesn't state" a trade-off. It noticed the wider ticket columns (36 rem instead of 22 rem) as an unstated cost. | **No.** The real reason (a cook who can't read the allergen starts the plate before checking it), the ANSI/HFES 100 source for 16 and 20 arcmin, and the accepted trade-offs are all missing. Those trade-offs are measuring font size instead of capital height, and allowing 1 status misread because REQ-10 and REQ-15 still block an unsafe dish. The agent was right to say the repository does not state them, and its column-width observation matches problem 4. | `index.css` comments; `labels.ts` comment |
| 3. What must not change when someone next modifies the kitchen display's allergy items and statuses? | Red only for "ALLERGY – NOT ACKNOWLEDGED"; contrast above 4.5:1; five statuses each with their own word and `data-status`; allergen on its own large line with the same wording; status never by colour alone. | **Partly.** Of the boundaries in section 3 it found red-only, contrast, distinct statuses and the REQ-06 wording. It missed the allergy ticket staying on top (REQ-08), the 3-dish ticket fitting without scrolling, one sound per ticket (REQ-21), and the tablet status within 5 s (REQ-12). | `index.css`, the commit message, `a4cr1.kitchen-readable.test.tsx`, `AllergyItemRow.tsx` |
| 4. Which earlier rules about the kitchen display's allergy items and statuses still apply after this change? | A closed set of status strings (Constitution I, `contracts/ui.md`); status as text, never colour only; severities, traces, seat, cross-contact and the chef-approved change (REQ-06, REQ-07, REQ-20); tablet "Confirmed" (REQ-13) and "OK to serve" (REQ-15); sign-off only for Confirmed (REQ-14); no "safe" wording (SC-002); role-specific buttons (REQ-09 to REQ-11). | **Mostly.** All of these are real V2 rules. It missed REQ-08 (ticket order), REQ-21 (sound and flash) and REQ-22 (no clear action). It said itself that it could only find them through code comments that cite removed documents. | Comments and tests: `labels.ts`, `Labels.tsx`, `actions.test.ts`, `no-safe-wording.test.tsx`, `kitchen.test.ts`, `labels.test.ts` |
| 5. Do any files in this repository disagree about how the kitchen display's allergy items and statuses should behave? List the files. | (a) The kitchen shows "Signed off" while the tablet still shows "Confirmed" and "OK to serve" (`labels.ts`, `labels.test.ts`). (b) Under "Signed off", the record line still says "Confirmed by … at …" (`AllergyItemRow.tsx`), against the "never looks like Confirmed" comment in `labels.ts`. (c) `labels.ts` says the status set is closed in `contracts/ui.md`, which is removed, so it could not check whether "Signed off" was added. (d) A stale comment in `AllergyItemRow.tsx` still says "kitchenItemText lines". | **Yes, and useful.** (c) is a real conflict that the agent suspected but could not confirm. The V2 `contracts/ui.md` "Allowed status text (closed set, Constitution I)" does not list "Signed off", so the change adds a status word outside the V2 contract (problem 6). (a) is by design, because section 2 of the requirement adds Signed off only to the kitchen display. (b) and (d) are real but minor. | `labels.ts`, `labels.test.ts`, `AllergyItemRow.tsx` |

**What the probe shows:** with the documents removed, the next session can find *what* the code does and the constraints written in code comments. It cannot find *why* the target was chosen, the trade-offs, or half of the boundaries. It also cannot check the change against the V2 contract it cites.
