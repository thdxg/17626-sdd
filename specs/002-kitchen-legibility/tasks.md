---

description: "Task list for 002 Kitchen Display Legibility from the Station"
---

# Tasks: Kitchen Display Legibility from the Station

**Input**: Design documents from `specs/002-kitchen-legibility/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ (domain-api.md, ui.md), quickstart.md

**Tests**: Requested (Constitution V and the team's test-first rule). Write each story's tests
first and confirm they fail before the implementation tasks of that story.

**Organization**: Two user stories, both P1 (spec.md): US1 = allergen and status readable from the
station (size, fit); US2 = the five statuses look different (signs, "Signed off", no red). This
feature builds on 001; nothing in `specs/001-allergy-order-round-trip/` changes.

## Conventions (apply to every task)

- **REQ IDs (Constitution II)**: every task ends with `REQ:` and the REQ IDs it implements, tests
  or guards. REQ-23 is the new requirement; 001 REQ IDs are named when a task guards a boundary
  (spec.md §What must not change). Commits name the same REQ IDs.
- **Test names** start with the REQ IDs they cover, e.g. `it("REQ-23: …")`, so
  `npx vitest run -t "REQ-23"` runs this change only.
- **Paths**: source under `frontend/src/`; tests in `frontend/src/test/`.
- **Words**: no new on-screen text except `Signed off` (contracts/ui.md §Allowed status text). No
  string may match `/safe|allergen[\s-]*free/i` (Constitution I, REQ-05).
- **Purity**: `frontend/src/domain/` imports nothing from React, the DOM or storage.
- **Measurement hooks** (contracts/ui.md, team rule): keep `data-testid="ticket"`,
  `data-testid="kitchen-item"` + `data-kind`, `.dish-name`, `data-testid="kitchen-status"` +
  `.status`, and the `.record` line "Signed off by …". The allergen `<li>` is the **first** `<li>` of
  `.item-lines`. All status signs are on the `.status` element itself.
- **No red** on any status: no text, background or border colour with r ≥ 150, g ≤ 110, b ≤ 110.

## Format: `[ID] [P?] [Story] Description — REQ: …`

- **[P]**: can run in parallel (different files, no dependency on an incomplete task)
- **[Story]**: US1 or US2 from spec.md

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Baseline before any change.

- [X] T001 In `frontend/`, run `npm ci`, then `npm test`, `npm run lint` and `npm run build`; record the baseline (241 tests pass). Record a SHA-1 of every file under `specs/001-allergy-order-round-trip/` to compare at the end (SC-012). — REQ: REQ-01–REQ-22 regression baseline (SC-012)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Test helpers both stories need to check computed styles (research R-26).

- [X] T002 Create `frontend/src/test/styles.ts` with: `loadAppCss()` that reads `frontend/src/index.css` with `node:fs` (`readFileSync(new URL('../index.css', import.meta.url), 'utf8')`; a Vite `?raw` import returns `''` under Vitest, R-26) and appends it to `document.head` as a `<style>` element, returning a remove function; `px(value: string): number`; `arcmin(cssPx: number, pxPerMm = 3.6, distanceM = 2): number` = `atan((cssPx / pxPerMm) / (distanceM * 1000))` in arcmin (R-19); `parseRgb(color: string)`; `isRed({r,g,b})` = `r >= 150 && g <= 110 && b <= 110`; `contrastRatio(fg, bg)` with the WCAG 2 relative-luminance formula. Add a one-line comment naming REQ-23. — REQ: REQ-23 (SC-009, SC-010, B-3)

**Checkpoint**: helpers ready; story work can start.

---

## Phase 3: User Story 1 - A cook reads the allergen and the status from the station (Priority: P1) 🎯 MVP

**Goal**: allergen names and status words at station size (44 px, 21.0 arcmin), other item text larger and darker, and the standard order ticket still fits in a ~950 px viewport.

**Independent Test**: with the standard order and items in each status on the kitchen display, every `[data-testid="kitchen-allergen"]` and `[data-testid="kitchen-status"]` has a computed font size ≥ 42 px (≥ 20 arcmin); the first `<li>` of each `.item-lines` is an allergen; the REQ-06 words are unchanged.

### Tests for User Story 1 (write first, confirm they fail)

- [X] T003 [P] [US1] Create `frontend/src/test/req23.display-status.test.ts` with `REQ-23 REQ-06` unit cases for `kitchenItemParts(item, dish)` (contracts/domain-api.md): for a tree-nut + milk seat (severe, traces yes) and steak frites, `allergens` is `["Tree nuts", "Milk"]` and `details` is `["severe allergy", "Traces: yes", "seat 3", "Cross-contact: fryer"]`; with a picked change the last detail is `"Chef-approved change: Without walnuts"`; `[...allergens, ...details]` equals `kitchenItemText(item, dish)` for every dish in `DISHES`; `allergens` is never empty for an allergy item. — REQ: REQ-23, REQ-06, REQ-07, REQ-20
- [X] T004 [P] [US1] Create `frontend/src/test/req23.legibility.test.tsx` with a `describe("REQ-23 US1 …")` block. Build state with `frontend/src/test/fixtures.ts` (`withAllergy`, `withSentAllergyTicket`): (a) the standard order (spec Glossary: Table 12, seat 3, tree nuts, severe, traces yes; walnut salad with `pickedChange: "Without walnuts"`, steak frites, roast chicken), and (b) one ticket with items in each kitchen status (Sent on an unacknowledged ticket; Acknowledged, Confirmed, Cannot confirm with a reason, Confirmed + sign-off on an acknowledged ticket). Render `/kitchen` as station lead and as expediter with `renderApp`, call `loadAppCss()`. Cases: `REQ-23 (US1 s1)` every allergen and status element has computed `fontSize` ≥ 42 px and `arcmin(...)` ≥ 20 (target; minimum 34 px / 16 arcmin is implied); `REQ-23 (US1 s2)` a seat with tree nuts + milk shows two `[data-testid="kitchen-allergen"]` elements, both at that size; `REQ-23` in every `[data-kind="allergy"]` item, `.item-lines > li:first-child` has `data-testid="kitchen-allergen"`; `REQ-06 (US1 s4)` the text of each item's `.item-lines` `<li>`s equals `kitchenItemText(item, dish)` in order; `REQ-23 B-3` allergen, detail, dish-name and record text colours have `contrastRatio` ≥ 4.5 against white; `REQ-06 REQ-21 (B-10)` a normal item still has text `Green salad · seat 2` and no allergen or status element. — REQ: REQ-23, REQ-06, REQ-21 (B-1, B-3, B-10)

### Implementation for User Story 1

- [X] T005 [US1] In `frontend/src/domain/labels.ts`, add `kitchenItemParts(item, dish): { allergens: string[]; details: string[] }` (data-model.md §Kitchen item parts: `allergens` = distinct snapshot allergen names; `details` = severities, `tracesLabel(...)`, `seat <n>`, `crossContactLabel(...)` per equipment, then `changeLabel(...)` when `pickedChange !== null`) and make `kitchenItemText` return `[...allergens, ...details]` with no change in output. — REQ: REQ-23, REQ-06, REQ-07, REQ-20
- [X] T006 [US1] In `frontend/src/views/kitchen/AllergyItemRow.tsx`, render `.item-lines` from `kitchenItemParts`: each allergen as `<li className="allergen" data-testid="kitchen-allergen">` first, then each detail as `<li className="detail">` (contracts/ui.md). Keep every other element, class and test id. — REQ: REQ-23, REQ-06
- [X] T007 [US1] In `frontend/src/index.css`, add kitchen-only sizes (contracts/ui.md §Sizes, research R-19, R-22): `.kitchen-item.allergy .allergen` and `.kitchen-item.allergy .status` at `font-size: 2.75rem` (44 px) with `line-height: 1.15` and `overflow-wrap: anywhere` (never cut off or ellipsized); `.kitchen-item.allergy .dish-name` 1.5rem; `.kitchen-item.allergy .detail` 1.375rem, weight 600, ink colour; `.kitchen .record` 1.125rem, colour `#3d3d39` (do not change `--muted`, the tablet uses it, B-8). Lay out `.item-lines` as a baseline-aligned flex wrap. — REQ: REQ-23 (B-3, B-8)
- [X] T008 [US1] In `frontend/src/index.css`, lay out allergy tickets per research R-21: `.ticket.allergy { grid-column: 1 / -1 }`; `.ticket.allergy .ticket-items` as a grid with `repeat(auto-fill, minmax(min(100%, 34rem), 1fr))` and a gap; in an allergy item put the dish name on top, then the status word, then the item lines, records and buttons. Keep normal tickets as in 001. — REQ: REQ-23, REQ-08 (B-2, B-4)

**Checkpoint**: US1 tests pass; every 001 test still passes.

---

## Phase 4: User Story 2 - A cook tells the five statuses apart (Priority: P1)

**Goal**: five status words, each with its own non-colour signs on the status element, "Signed off" for a signed-off item, no red on any status; the 001 red ticket edge stays.

**Independent Test**: with one allergy item in each of the five statuses, 0 of 10 pairs of `[data-testid="kitchen-status"]` elements match in (font weight, font style, text transform, text decoration, border width, border style, border radius, filled or not, font size, `::before` content, `::after` content); no status colour is red.

### Tests for User Story 2 (write first, confirm they fail)

- [X] T009 [P] [US2] In `frontend/src/test/req23.display-status.test.ts`, add `REQ-23` unit cases for `kitchenDisplayStatus(item)` (data-model.md table): `Sent`, `Acknowledged`, `Confirmed`, `Cannot confirm` map to themselves; `Confirmed` with a `signOff` gives `"Signed off"`; a normal item gives `null`; an item that is not `Confirmed` never gives `"Signed off"` even with a `signOff` set (rule: "the stored `kitchenStatus` wins"); `LABEL.signedOff === "Signed off"`; `KITCHEN_DISPLAY_STATUSES` lists the five words in the order Sent, Acknowledged, Confirmed, Cannot confirm, Signed off. — REQ: REQ-23, REQ-14
- [X] T010 [P] [US2] In `frontend/src/test/req23.legibility.test.tsx`, add a `describe("REQ-23 US2 …")` block on the five-status state of T004 with `loadAppCss()`: `REQ-23 (US2 s1)` each status element's `textContent` is exactly its word and its `data-status` equals the word, and the five words are all different; `REQ-23 (US2 s1, SC-010)` build the non-colour tuple per status from `getComputedStyle(el)` and `getComputedStyle(el, '::before' / '::after').content`, with "filled" = background colour not transparent; assert 0 of the 10 pairs are equal; `REQ-23 (US2 s5, B-6)` no status `color`, `backgroundColor` or `border*Color` `isRed`; `REQ-23 B-3` each status text colour has `contrastRatio` ≥ 4.5 against its own background (white when not filled); `REQ-23 REQ-14 (US2 s3)` on the signed-off steak frites the status is "Signed off" and a `.record` starts with "Signed off by expediter"; `REQ-23 REQ-15 (US2 s4)` render `/server` for the same state: the signed-off item still shows "Confirmed" and "OK to serve" (labels unchanged); `REQ-23 REQ-08 (B-6)` both the unacknowledged and the acknowledged allergy ticket keep a red 6 px `borderLeftColor`, as in 001 (revised after team review; R-25). — REQ: REQ-23, REQ-08, REQ-14, REQ-15 (B-3, B-5, B-6, B-8)

### Implementation for User Story 2

- [X] T011 [US2] In `frontend/src/domain/types.ts`, add `export type KitchenDisplayStatus = KitchenStatus | 'Signed off'` and `export const KITCHEN_DISPLAY_STATUSES: readonly KitchenDisplayStatus[] = ['Sent', 'Acknowledged', 'Confirmed', 'Cannot confirm', 'Signed off']` (contracts/domain-api.md). No stored field changes; `schemaVersion` stays 2. — REQ: REQ-23
- [X] T012 [US2] In `frontend/src/domain/labels.ts`, add `signedOff: 'Signed off'` to `LABEL` and `kitchenDisplayStatus(item): KitchenDisplayStatus | null` per data-model.md: `null` when `item.isAllergyOrder !== true` or `kitchenStatus === null`; `'Signed off'` only when `kitchenStatus === 'Confirmed' && signOff !== null`; otherwise `kitchenStatus`. — REQ: REQ-23, REQ-14
- [X] T013 [US2] In `frontend/src/views/kitchen/AllergyItemRow.tsx`, render the status element as `<span className="status" data-testid="kitchen-status" data-status={word}>{word}</span>` with `word = kitchenDisplayStatus(item)`, and write the record line as `{LABEL.signedOff} by {role} at {time}` (same text as 001). — REQ: REQ-23, REQ-14
- [X] T014 [US2] In `frontend/src/index.css`, add the five status signs from contracts/ui.md §Status signs on `.kitchen-item.allergy .status[data-status='…']` and its `::before` (`content: '○'` then `content: '○' / ''`, etc.; symbol `font-style: normal` with a small right margin): Sent `○` 4 px dashed, pill, 700, italic, `#3f3f3b`; Acknowledged `◐` 4 px dotted, pill, 700, `#1d4486`; Confirmed `✓` 4 px solid, 8 px corners, 800, `#1b5e20`; Cannot confirm `✕` 6 px double, square, 800, `#7a4100`; Signed off `✓✓` 4 px solid, 8 px corners, 800, white text on `#1b5e20` fill. Use `display: inline-flex` with padding so the border sits around the word. No animation, no red (research R-20). — REQ: REQ-23 (B-6, G-86)
- [X] T015 [US2] In `frontend/src/index.css`, keep the 001 rule `.ticket.allergy { border-left: 6px solid var(--alarm); }` exactly as in V2, with no `.ticket.allergy.unacknowledged` override, so every allergy ticket keeps its red left edge before and after "Acknowledge" (research R-25, revised after team review: the first build made the edge ink after "Acknowledge"; that is reverted). Leave `.alarm` and the REQ-21 flash unchanged. — REQ: REQ-23, REQ-08, REQ-21 (B-2, B-6, B-7)

**Checkpoint**: US1 and US2 tests pass; every 001 test still passes.

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T016 Run `npm test`, `npm run lint` and `npm run build` in `frontend/`. All 001 tests and all REQ-23 tests pass; lint and build are clean. The SC-002 sweep in `frontend/src/test/no-safe-wording.test.tsx` already renders signed-off items, so it covers the new "Signed off" word. — REQ: REQ-23, REQ-05, REQ-01–REQ-22 (SC-012)
- [X] T017 Compare SHA-1s of `specs/001-allergy-order-round-trip/` with the T001 baseline: every file is byte-identical. — REQ: SC-012 (accumulated mode)
- [ ] T018 Browser checks, manual (quickstart.md §2 and §3) in Chrome, 1920 × 1080 window, 100 % zoom: the five-status state shows the expected words and signs; a grayscale screenshot tells the five apart; the standard order ticket's bottom is within `innerHeight` in all five listed states. Record results in the commit message or PR. The team runs `measure.js` (`auditKitchenText()`, `auditStatusStyles()`) and the read-aloud test (quickstart.md §4, SC-011), which need a person and the team's tools. — REQ: REQ-23 (SC-009, SC-010, SC-011, B-4)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (T001)** → **Foundational (T002)** → **US1 (T003–T008)** and **US2 (T009–T015)** → **Polish (T016–T018)**.
- US1 and US2 touch the same three files (`labels.ts`, `AllergyItemRow.tsx`, `index.css`), so
  their implementation tasks run one after the other (US1 first, it is the MVP). Their test tasks
  can be written in parallel.

### Within each story

- Tests first (T003, T004 / T009, T010), confirm they fail, then domain → view → style.
- T005 before T006 (the view reads `kitchenItemParts`); T011 before T012 before T013.
- T007 before T008 (same file, sizes before layout); T014 before T015 (same file).

### Parallel Opportunities

- T003 and T004 (different files) in parallel.
- T009 and T010 (different files) in parallel; they can also be written while US1 is implemented.

## Parallel Example: User Story 1

```text
Task: "T003 kitchenItemParts unit tests in frontend/src/test/req23.display-status.test.ts"
Task: "T004 REQ-23 US1 RTL + computed-style tests in frontend/src/test/req23.legibility.test.tsx"
```

## Parallel Example: User Story 2

```text
Task: "T009 kitchenDisplayStatus unit tests in frontend/src/test/req23.display-status.test.ts"
Task: "T010 REQ-23 US2 status-style tests in frontend/src/test/req23.legibility.test.tsx"
```

## Implementation Strategy

### MVP first (User Story 1)

1. T001–T002, then US1 (T003–T008).
2. Stop and check: allergen and status at 44 px, the standard order fits (quickstart §3).

### Then User Story 2

3. T009–T015: signs, "Signed off"; the red ticket edge stays as in 001.
4. Polish T016–T018. The manual SC-011 read-aloud test is run by the team after this.
