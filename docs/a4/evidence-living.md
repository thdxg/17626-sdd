# Evidence for a single mode (Step 5)

- **Member:** Steven Chen (kuanwen-C)
- **Mode:** living
- **Branch:** `a4-living-kuanwen-c`
- **Claude Code model:** Session 1 (implementation, `0498df23`): `opus (claude-opus-5-5)`, Claude Code 2.1.326. Session 2 (fresh-session probe, `99481ba5`): `opus (claude-opus-5-5)`, Claude Code 2.1.335. Both are the model the group agreed on. Claude Code updated itself between the two sessions, but the model did not change.
- **Effort level:** medium in both sessions, set with `/effort medium` and checked with `/effort`. This is the level the group agreed on.
- **Time spent:** about 2 h 15 min. Setup and checks 22:28–22:40. Session 1 from the first message to the last commit 22:40–23:05 (25 min; the agent worked about 8 min of it, and I reviewed and answered the rest). Evaluation 23:08–00:18 (70 min). Logs saved 00:22. AC-3 read-aloud on 2026-12-03, 14:16–14:32 (setup 14:16–14:21, reading 14:21–14:32).
- **Session logs:** `docs/a4/session-logs-living/`, copied with `bash a4-kit/a4-setup.sh save-logs living`

## 1. Acceptance criteria

I ran every check myself in Chrome at 100 % zoom, in a 1920 × 1080 window (DevTools device mode), on `npm run dev` of my branch. I used the five-status state from `docs/a4/tools/README.md` and `measure.js`.

| Criterion | Baseline on V2 | Result on this branch | Target met? | Evidence |
| --- | --- | --- | --- | --- |
| AC-1 Allergen and status size from 2 m | Allergen 16 px = 7.6 arcmin. Status 16 px = 7.6 arcmin. | Allergen 42 px = **20.1 arcmin** (all 6 allergen lines). Status 42 px = **20.1 arcmin** (all statuses). Capital height 29.6 px = 14.1 arcmin (V2: 11.3 px = 5.4 arcmin). | **Yes**, the target (20) and the minimum (16), by font size. By capital height it is still below 16 (section 5 of `quality-requirement.md`). | `ac1({ pxPerMm: 3.6, distanceM: 2 })` for the status. `ac1()` read the wrong line for the allergen (problem 1), so I measured `.allergen-line` by hand with `getComputedStyle` and `visualAngle()`. Screenshot of the five-status state: `tools/living-kitchen-1920.png`. |
| AC-1 boundaries | Lowest contrast 6.42:1, item text 16.88:1. All allergy tickets fit (444 px). | Lowest contrast 6.42:1, item text 16.88:1. All 3 allergy tickets fit (679 px tall in a 1080 px window). REQ-06 and REQ-08 hold (section 2). | Yes | `auditKitchenText()`; `ac1()` ticket table; regression rows REQ-06, REQ-08. |
| AC-2 Every status looks different, not only by colour | 10 of 10 pairs alike without colour. 1 pair with the same word (Confirmed / Signed off). | `auditStatusStyles()` says 10 of 10 alike, but it reads the wrong element (problem 2). Measured by hand on `.status-badge`: **0 of 10 pairs alike**, 0 pairs with the same word. Sent `→` dashed 3px, Acknowledged `○` solid 2px, Cannot confirm `✕` double 9px, Signed off `✓✓` solid 3px + filled, Confirmed `✓` solid 7px. In grayscale (DevTools: Achromatopsia) all five can be told apart. | **Yes** (by the hand measure). The literal tool result is a fail. | `auditStatusStyles()` output; my console script on `.status-badge`; grayscale screenshot: `tools/living-kitchen-1920-gray.png`. |
| AC-2 boundaries | No status uses red. One sound per new allergy ticket. | No status uses red (`redStatuses: []`). The red left border on allergy tickets was already in V2 (`.ticket.allergy` in `index.css`). One sound per new allergy ticket, 3 of 3 times. | Yes | `auditStatusStyles()`; V2 `index.css`; regression row REQ-21. |
| AC-3 Read-aloud from the station | Allergen misread ("Tree nuts" not readable). Signed off read as "Confirmed". | **0 misreads in 10 reads.** Reader: Ray, my roommate. He is not on the team and had not seen the screen. Setup as in section 7: 14-inch MacBook Pro (M3) at default scaling, 1.4 m away, Station lead tab full screen, 100 % zoom, five-status state. No scrolling was needed. I named each item by table and dish, and he read its allergen and status. Round 1 (normal brightness, items 1→5): 0 allergen and 0 status misreads, 4.37 s per read on average (3.85–5.27 s). Round 2 (50 % brightness, warm Night Shift, items 5→1): 0 and 0, 5.47 s on average (4.54–6.12 s). His comment: the allergen and the status were very clear, but the dish name was small and took time to find, more so when the screen was darker (problem 9). My first try at round 1 had wrong stopwatch taps, so I ran round 1 again. He also read everything right on that first try, but he had then seen the screen once. | **Yes** (target 0 of 10) | My notes and phone stopwatch, 2026-12-03. |

## 2. Regression check

I ran `npm test` myself: **21 files, 258 of 258 tests pass** (V2 had 241). Then I walked through `docs/a4/regression-checklist.md` by hand on my branch.

| Requirement | Still satisfied? | Evidence |
| --- | --- | --- |
| REQ-01 Allergen, severity, traces from fixed lists; note optional | Yes | Saved without the note; Seat 3 shows "Tree nuts". |
| REQ-02 Allergy on the seat and its items only | Yes | Seat 2 showed no allergy. |
| REQ-03 Severe / intolerance / unknown → allergy order | Yes | Seat 5 with Milk, intolerance: the dish is an allergy order. |
| REQ-04 "Contains <allergen>" iff the dish lists it | Yes | Only Pear & walnut salad and Almond tart show "Contains Tree nuts". |
| REQ-05 "Not confirmed"; never "safe" / "allergen-free" | Yes | Other dishes show "Not confirmed" (the Daily special shows "Cannot confirm", REQ-16). `Cmd+F` finds no "safe" or "allergen-free". |
| REQ-06 Kitchen item shows allergen, severity, traces, seat as text | Yes | "Tree nuts", "severe allergy", "Traces: yes", "seat 3". The allergen now has its own large line. |
| REQ-07 "Cross-contact: <equipment>" | Yes | Steak frites shows "Cross-contact: fryer". |
| REQ-08 Allergy ticket on top, and above normal tickets until done | Yes | On top with the label; still above normal tickets after Acknowledge. |
| REQ-09 "Acknowledge" sets items to Acknowledged | Yes | All allergy items read Acknowledged. |
| REQ-10 "Confirm" saves reviewer and time; not offered when it must not be | Yes | No Confirm before Acknowledge; only "Cannot confirm" on the salad and the Daily special; "Confirmed by station lead at …" saved. |
| REQ-11 "Cannot confirm" requires and saves a reason | Yes | Blank Save does nothing; the reason is saved. |
| REQ-12 Status and reason on the tablet within 5 s | Yes | 3 trials with `watchStatus()` / `markKitchenAction()`: 1374, 495, 374 ms (median 495 ms; each includes my tap). The reason shows with "Cannot confirm". |
| REQ-13 "Confirmed" on the tablet only when Confirmed | Yes | Not "Confirmed" before; "Confirmed" after. |
| REQ-14 "Sign off" only for Confirmed items | Yes | Only Steak frites could be signed off. |
| REQ-15 "OK to serve" iff signed off | Yes | Only after sign-off; never on the salad. |
| REQ-16 Missing / unverified info → "Cannot confirm" | Yes | Daily special shows "Cannot confirm"; no Confirm in the kitchen. |
| REQ-17 One allergen in ≤ 4 taps, no typing, ≤ 10 s | Yes | 4 taps, 5.41 s, no typing. |
| REQ-18 Preference → normal modification | Yes | Seat 4 with Milk, preference: not an allergy order. |
| REQ-19 Dishes rechecked when an allergy is added later | Yes | Almond tart on Seat 2 changed to "Contains Tree nuts". |
| REQ-20 Server picks one chef-approved change; kitchen shows it; no Confirm | Yes | "Without walnuts" picked; the kitchen shows "Chef-approved change: Without walnuts"; no Confirm on the salad. |
| REQ-21 One sound per allergy ticket; label flashes after 60 s | Yes | One sound on arrival; the label flashed after 60 s. |
| REQ-22 Allergy item cannot be cleared before sign-off | Yes | No clear action in the station lead or expediter tab. |
| SC-006 Full round trip | Yes | Record → check → send → acknowledge → confirm → sign off → "OK to serve". |
| SC-008 No "Confirmed" / "OK to serve" for a dish with the seat's allergen | Yes | The walnut salad never showed either. |

One row changed on purpose, so it is not a regression: after sign-off, the kitchen display now shows "Signed off" instead of "Confirmed" (REQ-23). The tablet still shows "OK to serve".

## 3. Problems found

| Problem | Stage | How the problem was detected | Type | Response |
| --- | --- | --- | --- | --- |
| 1. `ac1()` measured the wrong line as the allergen. It read "severe allergy" (16 px), because the allergen moved to its own `.allergen-line` above the details. | Validate | Every "allergen" row in the `ac1()` table had the text "severe allergy". | Maintenance issue: the measuring tool assumes the V2 layout. | I measured `.allergen-line` by hand (42 px = 20.1 arcmin). |
| 2. `auditStatusStyles()` reported 10 of 10 pairs alike. It reads the inner word span, but the border, fill and glyph are on the parent `.status-badge`. | Validate | The tool showed no border, box or icon for any status, while the screen clearly showed them. | Maintenance issue: the measuring tool assumes the V2 layout. | I measured `.status-badge` by hand (0 of 10) and checked grayscale. |
| 3. The spec said 42 px is 20.0 arcmin, but it is 20.05, so 20.1. | Specify (found in implement) | The agent's own T087 test failed on the value. | Requirements issue (a wrong value in the spec). | The agent fixed `spec.md` first in its own commit (`4e27b7e`), then the plan, tasks and test. |
| 4. The reason for 16 and 20 arcmin (ANSI/HFES 100) is not in the branch. | Validate | Probe question 2: the new session said it found no source for these numbers. | Maintenance issue: missing rationale. The source is only in `docs/a4`, which the branch does not hold. | Recorded. The group can add the source to the spec on the selected branch in Step 6. |
| 5. `docs/traceability.md`, `docs/goal-model.md` and `README.md` still stop at REQ-22 and G-89. | Validate | Probe question 5. | Maintenance issue: artifacts disagree. | Recorded. Step 6 updates the matrix and the goal model on the default branch. |
| 6. `tasks.md` still shows T095 and T096 as open. | Validate | Probe question 3: the new session said the manual check "is still open". | Maintenance issue: stale statement. I ran T095 outside the agent, so the checkbox was not ticked. | Recorded. |
| 7. The spec's new C-13 means "readable vs. alert noise and fit", but `analysis.md` already uses C-13 for "CR-1 vs. CR-3". | Specify | My review of the spec diff. | Maintenance issue: artifacts disagree. The agent could not see `analysis.md`. | Recorded. The group renumbers one of them in Step 6. |
| 8. T095 names a different "standard order" (salad, steak frites, Daily special) from AC-1's boundary (salad, steak frites, roast chicken in `regression-checklist.md`). | Plan | My review of `tasks.md`. | Maintenance issue: artifacts disagree. The agent could not see the regression checklist. | I used the five-status state from `tools/README.md`, which includes the checklist's order. |
| 9. The dish name is still small. In AC-3 the reader found the allergen and status easily, but he needed time to find the dish name, more so at 50 % brightness. Most of the 4–6 s per read went to finding the dish. | Validate | The reader's comment in AC-3 and the read times. | Requirements issue: REQ-23 only covers the allergen and the status, but a cook finds an item by its dish name. | Recorded. Not changed here, because I told the agent only the allergen and status must grow (section 4). The group can decide in Step 6. |

## 4. Interventions

| Moment | Knowledge supplied | Source of the knowledge |
| --- | --- | --- |
| 22:40 First message | Sections 1–3 of `quality-requirement.md`, the setup sentence, and "revise `spec.md` first, commit, then stop for my review". | An artifact the agent could not see (`quality-requirement.md`), and my own memory of the living-mode steps. |
| 22:44–22:48 Spec review | I read the diff of `spec.md` (`c0225a3`): only `spec.md` changed (+133/−7), no REQ-01–22 changed. | My own review. |
| 22:48 Answers to the agent's four questions | (1) Keep "Signed off" as a display-only status. (2) Only the allergen line and the status word must grow. (3) Don't change `initial-spec.md`, `traceability.md` or the goal model. (4) The `docs/a4` files are kept out on purpose. Then: update the plan and tasks and stop again. | (1)(2) an artifact the agent could not see (`quality-requirement.md`). (3)(4) my own memory of the assignment rules. |
| 22:59 Answer to the T093 question | Keep T093 (update `contracts/ui.md`, `data-model.md`, `domain-api.md`, `quickstart.md`), then implement. | My own memory: in the living mode, the spec artifacts describe the system after the change. |
| 22:41–23:03 Permission prompts | I approved each read or write inside the working folder. No knowledge was supplied. | None. |

The agent made one error on its own (a wrong task reference, "T094, T095" instead of "T095, T096") and fixed it before committing. It asked five questions in total (four at 22:43, one at 22:57).

## 5. Fresh-session probe

Session 2 (`99481ba5`), started after all commits, with no sections pasted. Feature: the allergy items of the kitchen display. Quality: readability from the station.

| Question | Answer from the agent | Correct? | File that supplied the answer |
| --- | --- | --- | --- |
| 1. What is the current target for readability from the station on the allergy items of the kitchen display, and which file states the target? | Target 20 arcmin (about 42 px), minimum 16 arcmin (about 34 px), for the allergen name and the status word. REQ-23 holds the minimum; SC-009 and the clarification hold the target. | Yes | `spec.md` (SC-009, Clarifications 2026-12-02, REQ-23); also `config.ts`, `plan.md`, `contracts/ui.md`, `readability.test.ts` |
| 2. Why was that target chosen, and what trade-off was accepted? | G-90 and Antoine's reason (an unread allergen reaches a guest). Font size as a stand-in because WCAG has no distance rule. C-13: only the allergen and status grow, red only on the alarm, wider columns so a three-dish ticket fits. It found no source for 16 and 20 arcmin. | Partly. It misses the loss in section 6 (normal tickets pushed down, scrolling costs G-83), and it can't give the source of the numbers. | `spec.md` (G-90, A-11–A-14, C-13), `plan.md` |
| 3. What must not change when someone next modifies the allergy items of the kitchen display? | The 16 arcmin floor; five distinct statuses incl. "Signed off"; REQ-06 words; REQ-08 order; red only on the alarm; one sound; 4.5:1; three-dish fit; the tablet and the 5 s update unchanged. | Yes. It also said T095 is still open, which is stale (problem 6). | `spec.md` (REQ-23, SC-009–SC-011, C-13), `tasks.md` |
| 4. Which earlier rules about the allergy items of the kitchen display still apply after this change? | All of them (REQ-06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 20, 21, 22; C-3, C-4, C-6, C-12). The only change is display-only: a signed-off item shows "Signed off". | Yes | `spec.md`, `tasks.md`, `us4.review.test.tsx` |
| 5. Do any files in this repository disagree about how the allergy items of the kitchen display should behave? List the files. | `docs/traceability.md` (REQ-06, 08, 20 rows still V1; no REQ-23), `docs/goal-model.md` (no G-90, C-13, REQ-23), `README.md` (REQ-01–22 only). Also `contracts/ui.md` lists the tablet wording in its closed set (older gap). The spec folder and the code agree. | Yes | `docs/traceability.md`, `docs/goal-model.md`, `README.md`, `contracts/ui.md` |
