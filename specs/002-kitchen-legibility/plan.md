# Implementation Plan: Kitchen Display Legibility from the Station

**Branch**: `a4-accumulated-ytw-wyt` (feature dir `002-kitchen-legibility`) | **Date**: 2026-12-02 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-kitchen-legibility/spec.md`, built on
[001 plan.md](../001-allergy-order-round-trip/plan.md) (V2).

## Summary

Make the allergen and the status of each allergy item readable from the station, 2 m away
(REQ-23, G-90). On the kitchen display only:

1. Allergen names and status words become 2.75 rem (44 px, 21.0 arcmin at 2 m; R-19).
2. Each of the five status words (Sent, Acknowledged, Confirmed, Cannot confirm, Signed off) gets
   its own symbol, border, fill, corners, weight or slant, on the status element itself, and no
   red (R-20).
3. A signed-off item shows "Signed off" through a new derived value, `kitchenDisplayStatus`; no
   stored data changes (R-23).
4. Allergy tickets take a full row with items side by side, so the standard order still fits on
   one 1920 × 1080 screen (R-21). Other item text gets larger and darker (R-22).
5. The red edge of an allergy ticket shows only before "Acknowledge" (R-25).

The tablet, the store, the reducers and the sound do not change.

## Technical Context

**Language/Version**: TypeScript ~7.0, unchanged (001 plan)

**Primary Dependencies**: React 19, Vite 8; unchanged. No new dependency.

**Storage**: unchanged. `localStorage` document stays at `schemaVersion: 2` (data-model.md).

**Testing**: Vitest 5 + jsdom 31 + Testing Library, unchanged. New: the REQ-23 style test reads
`frontend/src/index.css` with `node:fs` and checks `getComputedStyle` results (R-26).

**Target Platform**: Chrome at 100 % zoom in a 1920 × 1080 window on a 24-inch screen for the
kitchen display (A-11); other browsers as in 001.

**Project Type**: Static single-page web app (frontend only), unchanged.

**Performance Goals**: no change; REQ-12 (5 s) still holds because the store is untouched.

**Constraints**: allergen and status ≥ 34 px (minimum), aim 44 px; 0 of 10 status pairs alike;
no red status; contrast ≥ 4.5:1; standard order ticket fits in a ~950 px viewport; text words
unchanged; no "safe" wording (Constitution I).

**Scale/Scope**: 1 domain file, 1 types file, 1 view file and 1 stylesheet change; 2 new test
files.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Pre-research | Post-design |
|---|---|---|---|
| I. Safety Over Speed | No "safe" wording; no false assurance | PASS: only text added is "Signed off", which already appears in the record line | PASS: the closed set gains only "Signed off" (contracts/ui.md); symbols are decoration with empty alternative text; "Signed off" is shown only when the item is "Confirmed" and signed off (data-model.md); the SC-002 sweep still runs on every screen |
| II. Traceability | REQ ID → goal ID; tasks and commits name REQ IDs | PASS: REQ-23 → G-90 (spec) | PASS: every contract row and test names REQ-23 (and the 001 REQ it guards). G-90 is new from A4-CR-1 and not yet drawn in `docs/goal-model/` (spec checklist note) |
| III. Spec First | spec → plan → code | PASS: spec 002 written and clarified before this plan; 001 files untouched | PASS: design choices (R-19 to R-26) only interpret REQ-23 and its boundaries |
| IV. Simple Prototype | Mock data, no login, no external service; MUST before SHOULD | PASS: CSS + one pure function; no dependency, no service | PASS: no headless browser added; browser checks are manual (quickstart §2–§4). REQ-23 is MUST and every SHOULD from 001 is already built |
| V. Testable | Acceptance examples per REQ | PASS: spec has acceptance scenarios and SC-009 to SC-012 | PASS: each automated scenario maps to a test (quickstart §1); B-4 and SC-011 have manual steps |

No violations. Complexity Tracking is empty.

## Project Structure

### Documentation (this feature)

```text
specs/002-kitchen-legibility/
├── spec.md              # The change (REQ-23) and the boundaries (B-1 to B-10)
├── plan.md              # This file
├── research.md          # R-19 to R-26
├── data-model.md        # Derived kitchen display status; no stored change
├── quickstart.md        # Automated checks, five-status setup, fit check, read-aloud check
├── contracts/
│   ├── domain-api.md    # kitchenDisplayStatus, kitchenItemParts, LABEL.signedOff
│   └── ui.md            # Kitchen allergy item markup, sizes, signs, layout
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 (/speckit-tasks)
```

`specs/001-allergy-order-round-trip/` is not modified.

### Source Code (repository root)

```text
frontend/src/
├── domain/
│   ├── types.ts                 # + KitchenDisplayStatus, KITCHEN_DISPLAY_STATUSES (REQ-23)
│   └── labels.ts                # + LABEL.signedOff, kitchenDisplayStatus, kitchenItemParts (REQ-23, REQ-06)
├── views/kitchen/
│   └── AllergyItemRow.tsx       # data-status, allergen/detail <li>s, LABEL.signedOff in the record (REQ-23)
├── index.css                    # kitchen sizes, status signs, allergy ticket layout, red edge (REQ-23)
└── test/
    ├── req23.display-status.test.ts   # unit: kitchenDisplayStatus, kitchenItemParts
    └── req23.legibility.test.tsx      # RTL + computed styles: sizes, signs, red, contrast, markup
```

**Structure Decision**: the existing single frontend project. The rule for the fifth status word
lives in `domain/labels.ts` with the other display text, so the view stays thin and the rule is
unit-tested. All visual signs live in `index.css`, selected by `data-status`, so the status
element's text stays the word only and the 001 tests that read it keep working.

## Implementation Order (input for /speckit-tasks)

1. **Tests first** (REQ-23): unit tests for `kitchenDisplayStatus` and `kitchenItemParts`; RTL and
   style tests for the markup, sizes, signs, red rule and contrast. They fail before the change.
2. **Domain**: types and labels (R-23, R-24).
3. **View**: `AllergyItemRow` markup (contracts/ui.md).
4. **Style**: sizes (R-19, R-22), status signs (R-20), layout (R-21), red edge (R-25).
5. **Gate**: all tests (001 + REQ-23), lint and build pass (SC-012).
6. **Browser checks** (manual, quickstart §2–§4): measure.js audits, grayscale, fit, read-aloud.

## Complexity Tracking

No Constitution Check violations; nothing to justify.
