# Feature Specification: Kitchen Display Legibility from the Station

**Feature Branch**: `a4-accumulated-ytw-wyt` (feature dir `002-kitchen-legibility`)

**Created**: 2026-12-02

**Status**: Draft

**Builds on**: [001 Allergy Order Round Trip (V2)](../001-allergy-order-round-trip/spec.md). Every
requirement, assumption and decision in 001 still holds. This spec states only what changes and
what must not change. It does not restate 001.

**Input**: Change request A4-CR-1 from Antoine, head chef: "From the line, my cooks can't make out
the allergy details on the kitchen display. The writing is small and pale, and under the heat
lamps the status words and their colours all look alike from the station."

## Change Request

| Field | Value |
| --- | --- |
| ID | A4-CR-1 |
| From | Antoine, head chef |
| Request | "From the line, my cooks can't make out the allergy details on the kitchen display. The writing is small and pale, and under the heat lamps the status words and their colours all look alike from the station." |
| Stated reason | A cook who cannot read the allergen from the station starts the plate before checking the ticket, and that is exactly how an allergen reaches a guest. |

Refinement:

1. **Request**: "my cooks can't make out the allergy details on the kitchen display", and "the
   status words and their colours all look alike from the station".
2. **Softgoal**: G-90 Maximize[AllergyDetailsReadableFromStation].
3. **Behavior**: a cook at the station reads the allergen and the status of each allergy item
   without walking to the screen, and can tell each status apart.
4. **Testable requirement**: REQ-23 below.

## Goals

- **G-90** (new softgoal): Maximize[AllergyDetailsReadableFromStation]. It helps G-2 (never serve
  an allergen to an allergic guest) through G-30 (allergen, severity, traces and seat named
  plainly on the ticket item): text that is plain but cannot be read from the station does not
  reach the cook.
- **G-86** Reduce[NonCriticalAlertNoise] must not get worse (C-3).

## Glossary (additions only)

- **Station**: a cook's working place on the line, 2 m from the kitchen display (A-12).
- **Kitchen display status**: the status word shown on an allergy item on the kitchen display.
  It is the item's kitchen status (001 Glossary), except that a "Confirmed" item that the
  expediter signed off shows "Signed off". So there are five words: Sent, Acknowledged,
  Confirmed, Cannot confirm, Signed off. The kitchen status itself (four values) and the tablet do
  not change.
- **Arcmin**: one sixtieth of a degree of visual angle. 16 arcmin seen from 2 m is about 9.3 mm,
  or about 34 px on the assumed screen (A-11). 20 arcmin is about 11.6 mm, or about 42 px.
- **Non-colour sign**: anything other than colour that makes a status word look different: a
  symbol, the border style or width, the corner shape, a filled or an outlined background, the
  font weight, slant, size, letter case or decoration.
- **Standard order**: Table 12, seat 3, Tree nuts, severe allergy, Traces: yes, with three
  dishes: Pear & walnut salad with the chef-approved change "Without walnuts", Steak frites and
  Roast chicken. No other items are on the ticket.

## Clarifications

### Session 2026-12-02

- Q: What is "font size" in REQ-23 and SC-009? → A: The computed font size of the text, in CSS
  pixels, at 100 % zoom (A-15). The minimum is about 34 px (16 arcmin); the target is about
  42 px (20 arcmin).
- Q: Which ticket must still fit on the screen without scrolling? → A: The standard order
  (Glossary), on its own ticket, in a Chrome viewport of a 1920 × 1080 window. We size it against
  a viewport about 950 px tall to be safe (A-11).
- Q: How does the kitchen display show a signed-off item? → A: Its status word becomes "Signed
  off", with its own sign. The record line "Signed off by <role> at <time>" stays.
- Q: Where must the non-colour sign be? → A: On the status word itself, not on the item around
  it. Two statuses count as the same style when the status words match in every non-colour sign
  (Glossary); colours are ignored.
- Q: What does "red is used only for ALLERGY – NOT ACKNOWLEDGED" mean? → A: No status word uses
  red text, red fill or a red border (red means r ≥ 150, g ≤ 110, b ≤ 110), and nothing new on the
  kitchen display is red (C-13). The red that 001 already shows stays as it is: the "ALLERGY – NOT
  ACKNOWLEDGED" label and the red left edge of every allergy ticket, acknowledged or not.
- Q (team review of the first build): May the red left edge be removed from acknowledged allergy
  tickets? → A: No. The AC-2 boundary is only about the status words, and the ticket edge was not
  part of the change request. The edge stays as in 001 (B-6). The draft change CH-4 was dropped.

## User Scenarios & Testing *(mandatory)*

Both stories are P1: REQ-23 is one MUST requirement, and each story tests one of its two
sentences.

### User Story 1 - A cook reads the allergen and the status from the station (Priority: P1)

A cook at the grill station, 2 m from the kitchen display, looks up while plating. Without
walking to the screen, they read "Tree nuts" and "Acknowledged" on the steak frites of Table 12,
and check the ticket before starting the plate.

**Requirements**: REQ-23 (first sentence)

**Why this priority**: this is the failure Antoine reported. If the allergen cannot be read from
the station, the cook starts the plate without it (G-2).

**Independent Test**: put the standard order and one allergy item in each status on the kitchen
display, then measure the font size of every allergen name and status word (SC-009), and have a
teammate read them aloud from 2 m (SC-011).

**Acceptance Scenarios**:

1. **Given** an allergy item in any kitchen display status, **When** it is on the kitchen display,
   **Then** its allergen name and its status word have a font size of at least 16 arcmin seen from
   2 m (about 34 px); the target is 20 arcmin (about 42 px). (REQ-23)
2. **Given** a seat with two or more allergens, **When** its allergy item is on the kitchen display,
   **Then** every allergen name has that size, not only the first one. (REQ-23)
3. **Given** the standard order is sent, **When** its ticket is on the kitchen display as the station
   lead or the expediter, in each state from "ALLERGY – NOT ACKNOWLEDGED" to signed off, **Then** the
   whole ticket fits in the viewport without scrolling. (REQ-23 boundary)
4. **Given** any allergy item, **When** it is on the kitchen display, **Then** it still shows the
   allergen, severity, traces and seat as text, with the same words as before. (REQ-06 unchanged)

### User Story 2 - A cook tells the five statuses apart (Priority: P1)

Under the heat lamps, every colour looks warm and alike. A cook glances at Table 12 and tells,
from the status word and its sign alone, which item is only "Sent", which is "Confirmed", and
which is already "Signed off".

**Requirements**: REQ-23 (second sentence)

**Why this priority**: a cook who mistakes "Confirmed" for "Signed off", or "Acknowledged" for
"Confirmed", acts on a check that has not happened.

**Independent Test**: put one allergy item in each of the five statuses on the kitchen display,
compare the five status words pair by pair, and look at a grayscale screenshot (SC-010).

**Acceptance Scenarios**:

1. **Given** one allergy item in each of the five statuses, **When** they are on the kitchen display,
   **Then** each status word is its own word with at least one non-colour sign, and none of the 10
   pairs of status words has the same style. (REQ-23)
2. **Given** a grayscale screenshot of those five items, **When** a teammate looks at it, **Then**
   they can tell all five statuses apart. (REQ-23, WCAG 1.4.1)
3. **Given** a "Confirmed" allergy item, **When** the expediter taps "Sign off", **Then** its status
   word on the kitchen display changes from "Confirmed" to "Signed off" with a different sign, and
   the line "Signed off by expediter at <time>" is still shown. (REQ-23, REQ-14 unchanged)
4. **Given** a signed-off allergy item, **When** the server views it on the tablet, **Then** the
   tablet still shows "Confirmed" and "OK to serve", as before. (REQ-15 unchanged)
5. **Given** an allergy item in any status, **When** it is on the kitchen display, **Then** its status
   word is not red, and its allergy ticket keeps the red left edge from 001, before and after
   "Acknowledge". (C-3, C-13, B-6)

---

### Edge Cases

- **Several allergens on one item**: each allergen name has the station size. Names wrap inside
  the ticket. They are never cut off, shortened or hidden.
- **Long status word** ("Cannot confirm"): it wraps or moves to its own line. It is never cut off.
- **"Cannot confirm" reason field open**: the field and its buttons still work, and no text gets
  smaller.
- **Label flashes after 60 s** (REQ-21): the flashing does not change. The status signs do not
  flash or move, so they add no alert noise (G-86).
- **Narrower kitchen window than A-11**: the text is never made smaller than the minimum to fit.
  The page may scroll. The no-scroll boundary is checked only on the assumed screen.
- **Several allergy tickets at once**: the no-scroll boundary is per ticket (the standard order).
  Other tickets may be below it.
- **Normal (non-allergy) items**: no status word, no sign and no allergy styling, as before
  (REQ-06, REQ-21).

## Requirements *(mandatory)*

### New requirement

- **REQ-23** [MUST] (G-90): While an allergy ticket is on the kitchen display, the system shall show the allergen name and the kitchen status of each allergy item with a font size of at least 16 arcmin seen from 2 m (about 34 px on the assumed 24-inch 1920 × 1080 screen). The system shall show each kitchen status (Sent, Acknowledged, Confirmed, Cannot confirm, Signed off) with its own word and at least one sign that is not colour, so that no two statuses have the same style.

### What changes on the kitchen display

- **CH-1** (REQ-23): the allergen names and the status word of each allergy item get the station
  size. The other text of an allergy item (severity, traces, seat, cross-contact, chef-approved
  change, records) may get larger, but must stay readable at arm's length and inside the fit
  boundary (B-4).
- **CH-2** (REQ-23): each of the five status words gets its own non-colour sign.
- **CH-3** (REQ-23): a "Confirmed" item that is signed off shows the status word "Signed off"
  instead of "Confirmed" on the kitchen display. The stored kitchen status is still "Confirmed".

No wording of REQ-01 to REQ-22 changes.

### What must not change (boundaries)

- **B-1** (REQ-06, REQ-07, REQ-20): each allergy item shows the allergen, severity, traces and
  seat as text, with the same words; the "Cross-contact: <equipment>" and "Chef-approved change:
  <text>" lines stay.
- **B-2** (REQ-08): the allergy ticket order and the "ALLERGY – NOT ACKNOWLEDGED" label stay as
  they are.
- **B-3** (WCAG 1.4.3): every text on the kitchen display has a contrast of at least 4.5:1 with
  its background.
- **B-4**: the standard order ticket fits on the screen without scrolling (User Story 1,
  scenario 3).
- **B-5** (REQ-09, REQ-10, REQ-11, REQ-14): the status words, the buttons, and when each button
  is offered stay the same.
- **B-6** (C-3, G-86): no status word is red; nothing new is red, flashes or moves. The red from
  001 does not change: the "ALLERGY – NOT ACKNOWLEDGED" label and the red left edge of every
  allergy ticket, acknowledged or not.
- **B-7** (REQ-21): one sound still plays for each new allergy ticket, and the label still
  flashes after 60 s.
- **B-8** (REQ-12, REQ-13, REQ-15): the server tablet does not change, and a kitchen status still
  reaches it within 5 seconds.
- **B-9** (REQ-05, Constitution I): no screen shows "safe", "allergen-free" or an equivalent.
  A sign is a symbol, not a word, and it adds no meaning beyond the status word.
- **B-10** (REQ-06, REQ-21): normal items look as before.

### Key Entities

- **Kitchen display status** (derived, not stored): one of the five words, from the item's
  kitchen status and its sign-off (Glossary). No stored data changes.

## Success Criteria *(mandatory)*

Every criterion starts from the demo data ("Reset demo data"), then adds allergy orders so that
one allergy item is in each of the five statuses (A-16). The kitchen display runs as in A-11.

### Measurable Outcomes

- **SC-009** (AC-1, REQ-23): the smallest allergen name and the smallest status word on the
  kitchen display are at least 16 arcmin seen from 2 m (about 34 px) (minimum); target at least
  20 arcmin (about 42 px). Measured automatically, then turned into arcmin for 3.6 px per mm at
  2 m. Boundaries B-1 to B-4 hold.
- **SC-010** (AC-2, REQ-23): 0 of the 10 pairs of status words have the same style, and a teammate
  can tell all five statuses apart in a grayscale screenshot. The minimum is the same as the
  target. Boundaries B-5 to B-7 hold.
- **SC-011** (AC-3, REQ-23): a teammate who has not seen the screen stands at the station, 2 m away,
  and reads aloud the allergen and status of 5 allergy items, once at normal brightness and once
  at 50 % brightness with a warm night-light setting (A-14). Target: 0 misreads in 10 reads.
  Minimum: 0 allergen misreads and at most 1 status misread. The teammate does not move closer or
  touch the screen. Boundary B-8 holds.
- **SC-012**: every 001 acceptance test still passes (no regression).

## Assumptions

Unchanged from 001: A-1 to A-10. Added for this change:

- **A-11**: the kitchen display is a 24-inch 1920 × 1080 screen (about 3.6 px per mm). The kitchen
  tab runs in Chrome at 100 % zoom in a 1920 × 1080 window, so the viewport is about 950 px tall.
- **A-12**: the station is 2 m from the kitchen display.
- **A-13**: WCAG has no criterion for viewing distance. We use the font size seen from the
  station (visual angle) as a proxy: 16 arcmin is the minimum and 20 arcmin the target.
- **A-14**: the heat lamps are copied with 50 % screen brightness and a warm night-light setting.
- **A-15**: "font size" is the computed font size of the text at 100 % zoom.
- **A-16**: the measurements need no network, because both screens run as two tabs of one
  browser (A-10).

## Conflict Decisions

- **C-13** (new; G-90 vs. G-86 and G-32): larger text and stronger signs could make every ticket
  louder. Decision: only the allergen names and status words get the station size; the signs are
  shapes and borders, not red and not motion; the red from 001 stays as it is and nothing is added
  to it (B-6). The other text stays smaller so the standard order still fits on one
  screen (B-4).

## Out of Scope

The server tablet, the sound, new or renamed statuses, stored data, a user setting for text size,
dark mode, and kitchen screens other than the assumed one.
