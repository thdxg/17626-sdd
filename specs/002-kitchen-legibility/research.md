# Research: Kitchen Display Legibility from the Station

Phase 0 decisions for [plan.md](./plan.md). Numbering continues from
[001 research](../001-allergy-order-round-trip/research.md) (R-1 to R-18), so R-19 is the first
decision of this feature. Every 001 decision still holds.

## R-19 Station size: 2.75 rem (44 px) for allergen names and status words

- **Decision**: allergen names and the status word of each allergy item use `font-size: 2.75rem`,
  which is 44 px at 100 % zoom with the default 16 px root.
- **Rationale**: visual angle = atan((px / 3.6 px per mm) / 2000 mm), in arcmin (A-11, A-12):

  | Font size | Arcmin at 2 m | SC-009 |
  |---|---|---|
  | 34 px | 16.23 | minimum |
  | 42 px | 20.05 | target, no margin |
  | **44 px** | **21.01** | target, with a margin of about 1 arcmin |

  42 px meets the target by only 0.05 arcmin, so a rounding difference in the measuring tool
  could fail it. 44 px is still small enough for the fit boundary (R-21).
- **Alternatives considered**: 42 px (no margin); 48 px or more (the "Cannot confirm" word gets
  wider than one item column at 1920 px, see R-21); a `vw`-based size (it would shrink below the
  minimum in a narrower window, which the spec forbids).

## R-20 Status signs on the status word itself

- **Decision**: each of the five status words gets its own set of non-colour signs, all on the
  element with `data-testid="kitchen-status"` (team rule: the style audit reads only that
  element). The element carries `data-status="<word>"`, and the CSS selects on it.

  | Status word | `::before` symbol | Border | Fill | Corners | Weight | Slant | Colour (hint only) |
  |---|---|---|---|---|---|---|---|
  | Sent | `○` (empty: nothing done yet) | 4 px dashed | none | pill | 700 | italic | `#3f3f3b` gray ink |
  | Acknowledged | `◐` (half: seen, not checked) | 4 px dotted | none | pill | 700 | normal | `#1d4486` dark blue |
  | Confirmed | `✓` (checked) | 4 px solid | none | 8 px | 800 | normal | `#1b5e20` dark green |
  | Cannot confirm | `✕` (stopped) | 6 px double | none | square (0) | 800 | normal | `#7a4100` dark brown |
  | Signed off | `✓✓` (checked twice) | 4 px solid | filled dark green, white text | 8 px | 800 | normal | white on `#1b5e20` |

  Every pair differs in at least two signs that are not colour: the symbol always differs, and so
  does the border style, the fill, the corners or the slant. Most pairs differ in three or more.
  In grayscale, the borders (dashed, dotted, solid, double), the one filled badge and the symbols
  still tell the five apart (SC-010).
- **Rationale**: Antoine's cooks see "the colours all look alike" under the heat lamps, so colour
  can only be a hint. Shapes and borders survive warm light, low brightness and grayscale. The
  symbols are plain Unicode text symbols with no emoji presentation (U+25CB, U+25D0, U+2713,
  U+2715), so they render as the text colour on every system font.
- **No red** (B-6, C-13): no colour has r ≥ 150 with g ≤ 110 and b ≤ 110. "Cannot confirm" is dark
  brown, not red, so the status words add no red to what 001 already shows (R-25).
- **No motion** (G-86): no sign animates. Only the existing REQ-21 label flashes.
- **Screen readers**: the symbol is decoration. The CSS uses `content: "✓" / ""` (empty alternative
  text) after a plain `content: "✓"` fallback, so the status word is read once and the symbol is
  not read.
- **Alternatives considered**: colour only (the reported problem); an inline `<svg>` child (team
  rule allows it, but it adds markup to every item and the existing tests read the status
  `textContent`, which must stay the word only); `text-transform: uppercase` for one status
  (allowed, but it changes how the word looks to a cook who already knows it, and the spec keeps
  the words the same); a red "Cannot confirm" (forbidden by B-6).

## R-21 Allergy ticket layout: full row, items side by side

- **Decision**: on the kitchen display, an allergy ticket spans the whole row of the ticket grid
  (`grid-column: 1 / -1`). Inside it, the items sit in their own grid of columns at least
  34 rem (544 px) wide. Normal tickets keep the 001 grid. Inside each allergy item, the dish name
  is on top, then the status word, then the item lines (allergen first), the records and the
  buttons.
- **Rationale**: at 44 px, "Cannot confirm" with its symbol, padding and border is about 450 px
  wide. The 001 ticket column is 22 rem (352 px), so the word would overflow. A full-row ticket in
  a 1920 px window is about 1 860 px wide inside, so the three standard-order dishes sit side by
  side in one row. Then the ticket is as tall as one item, not three, which keeps the standard
  order well inside the 950 px viewport (B-4).
- **Height budget** for the standard order, station lead, ticket not acknowledged (largest
  state, with the label and the "Acknowledge" button):

  | Part | Height |
  |---|---|
  | Page padding and kitchen header | about 80 px |
  | Ticket head, label, "Acknowledge", padding | about 150 px |
  | One item column: dish name 32, status 76, allergen line 51, detail lines 2 × 31, records up to 2 × 26, buttons 52, padding 16 | about 340 px |
  | **Total** | **about 570 px of 950 px** |

  An open "Cannot confirm" reason field adds about 55 px. A wrap of the dish name or the detail
  lines adds about 30 px each. The budget has more than 300 px to spare.
- **Alternatives considered**: keep three items stacked in a two-column-wide ticket (about
  1 100 px tall for the standard order, which fails B-4); shrink the details below 16 px (makes
  "small and pale" worse); collapse records or buttons (changes REQ-10, REQ-11, REQ-14 behavior).

## R-22 The other item text: larger and darker, not station size

- **Decision**: on the kitchen display only, the dish name is 1.5 rem (24 px, 11.5 arcmin), the
  severity, traces, seat, cross-contact and chef-approved change lines are 1.375 rem (22 px) at
  weight 600 in the ink colour, and the records ("Confirmed by …", "Reason: …", "Signed off by …")
  are 1.125 rem (18 px) in a darker gray `#3d3d39` (10.9:1) instead of `--muted` `#5f5f5a`
  (6.4:1). The tablet keeps `--muted`.
- **Rationale**: "small and pale" was about all allergy details, but REQ-23 names only the
  allergen and the status. Making the rest larger and darker helps the cook at the station
  without breaking the fit budget (R-21). C-13 keeps them below station size so the allergen and
  the status stand out.
- **Alternatives considered**: everything at 44 px (fails B-4, and nothing stands out); changing
  `--muted` globally (changes the tablet, against B-8).

## R-23 "Signed off" is derived, not stored

- **Decision**: a new pure function `kitchenDisplayStatus(item)` returns the status word for an
  allergy item: the item's `kitchenStatus`, or "Signed off" when the item is "Confirmed" and has a
  `signOff`. `null` for a normal item. `LABEL.signedOff = 'Signed off'` joins the closed text set
  and is also used for the record line "Signed off by <role> at <time>".
- **Rationale**: REQ-23 lists "Signed off" as one of five statuses, but 001 stores four kitchen
  statuses plus a sign-off record, and the tablet's REQ-13 and REQ-15 rules read `kitchenStatus ===
  'Confirmed'`. Deriving the fifth word on the kitchen display changes no stored data, no schema
  version (it stays 2), no reducer and no tablet label.
- **Alternatives considered**: a new stored kitchen status "Signed off" (would change the
  data model, the schema version, the `signOff` guard and REQ-13/REQ-15 logic, all outside this
  change); keeping "Confirmed" with a sign-off badge (the word is not the item's own, against
  REQ-23).

## R-24 Allergen line markup for the measuring tool

- **Decision**: a new pure function `kitchenItemParts(item, dish)` returns `{ allergens, details }`.
  `kitchenItemText` becomes `[...allergens, ...details]`, so its output and order do not change.
  The view renders each allergen as an `<li class="allergen" data-testid="kitchen-allergen">` first
  in `.item-lines`, and each detail as `<li class="detail">`.
- **Rationale**: team rule: the AC-1 tool measures the first `<li>` of `.item-lines`. An allergy
  item always has at least one allergen (an allergy order needs a recorded allergy, 001 REQ-01 and
  REQ-03), so the first `<li>` is always an allergen. Every allergen name, not only the first, gets
  the station size (spec, User Story 1, scenario 2).
- **Alternatives considered**: join all allergens into one `<li>` ("Tree nuts, Milk"; changes the
  `kitchenItemText` lines that 001 tests and contracts rely on); style by position
  (`li:first-child`; misses the second allergen).

## R-25 The red ticket edge stays as in 001 (revised after team review)

- **Decision**: the red left edge of every allergy ticket (`.ticket.allergy`, 6 px `--alarm`)
  does not change: it shows before and after "Acknowledge", as in 001. This feature adds no red
  anywhere.
- **Rationale**: the AC-2 boundary ("red is used only for ALLERGY – NOT ACKNOWLEDGED") is about
  the status words: no status word may be red. The ticket edge was not part of A4-CR-1 (spec
  §Clarifications, team review), so it stays as it is (B-6).
- **Alternatives considered**: red edge only while not acknowledged, ink after "Acknowledge"
  (first build; rejected in team review because it changes 001 behavior that the change request
  did not ask about).

## R-26 How each criterion is checked

- **Decision**:

  | Criterion | Automated (Vitest + jsdom) | In the browser (manual) |
  |---|---|---|
  | SC-009 (AC-1) | `index.css` read with `fs` and put in a `<style>`; `getComputedStyle` of every `[data-testid="kitchen-allergen"]` and `[data-testid="kitchen-status"]` is ≥ 42 px (target) and the arcmin formula gives ≥ 20 | the team's `measure.js` `auditKitchenText()` in Chrome |
  | SC-010 (AC-2) | the 10 pairs of status elements differ in the tuple (font weight, font style, text transform, text decoration, border width, border style, border radius, filled or not, font size, `::before` and `::after` content); no status colour is red | `auditStatusStyles()`; a grayscale screenshot |
  | B-3 contrast | each new kitchen colour pair is ≥ 4.5:1 (WCAG formula in the test) | — |
  | B-4 fit | — (jsdom has no layout) | standard order in a 1920 × 1080 Chrome window (quickstart §3) |
  | SC-011 (AC-3) | — | teammate reads from 2 m (quickstart §4) |
  | SC-012 | all 241 existing tests still pass | — |

- **Rationale**: a probe on 2026-12-02 showed that this project's jsdom 31 applies stylesheet
  rules in `getComputedStyle`, converts `2.75rem` to `44px`, and returns `::before` content. A
  Vite `?raw` import of the CSS file returns an empty string under Vitest, so the test reads the
  file with `node:fs` instead.
- **Alternatives considered**: a headless browser in the test suite (new dependency and download,
  against Constitution IV's simple prototype); only manual checks (no guard against regressions).
