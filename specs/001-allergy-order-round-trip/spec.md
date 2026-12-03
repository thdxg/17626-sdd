# Feature Specification: Allergy Order Round Trip

**Feature Branch**: `add-spec-and-constitution`

**Created**: 2026-11-16

**Status**: V2 + A4-CR-1 (living spec)

**Input**: User description: "Create the feature spec for "Allergy Order Round Trip" from
docs/initial-spec.md."

**Change requests applied**: A4-CR-1 (2026-12-02, Antoine, head chef) — allergy details readable
from the station. Adds REQ-23 (G-90), SC-009 to SC-011, A-11 to A-14 and C-13.

## Problem

At a 90-seat bistro, a guest's food allergy has to travel from the table to the kitchen and back.
Today this depends on notes and verbal checks. So an allergy can be attached to the wrong guest,
missed on a busy kitchen line, or described to the guest as "safe" before anyone in the kitchen
has checked the dish. This affects the server (Kayla), the kitchen line led by the head chef
(Antoine), and guests with severe allergies (Sofia).

This sprint builds one allergy order from the table to the kitchen and back. It has two screens:
the **server tablet** and the **kitchen display**. Both read the same mock dish data. The dish data
is mock data, so this sprint does not edit dish records.

Each requirement has an ID (REQ-xx), a priority, and the goal it comes from in our team goal model
(G-xx). MUST requirements are built in V1. SHOULD requirements are built only if time allows.

## Goals

- **G-2**: Never serve an allergen to an allergic guest. This is the main goal in all three of our
  models.
- **G-3**: Serve an allergy-safe plate when the allergy is known before the order is sent. This
  sprint builds its steps, from recording the allergy to releasing the plate.
- **G-90** (soft goal, A4-CR-1): Maximize[AllergyDetailsReadableFromStation]. A cook who cannot
  read the allergen from the station starts the plate before checking the ticket, and that is how
  an allergen reaches a guest (G-2).

Each requirement below names the goal it comes from (G-xx). The full list of goals is in the team
goal model.

## Glossary

- **Allergy order**: an item for a seat whose severity is severe allergy, intolerance, or unknown.
- **Acknowledged**: someone in the kitchen has seen the allergy ticket. It does not mean the dish
  is safe.
- **Confirmed**: the station lead checked the ingredients and preparation for this order. The
  system saved the reviewer's role name and the time.
- **Cannot confirm**: the kitchen cannot say the dish is safe, because the dish information is
  missing or unverified, or because the kitchen rejected it.
- **Not confirmed**: the label for a dish with no known conflict that the kitchen has not confirmed
  yet.
- **OK to serve**: the expediter signed off the allergy item at the pass.
- **Kitchen status**: one of Sent, Acknowledged, Confirmed, or Cannot confirm.
- **Kitchen display status**: the status word shown on an allergy item on the kitchen display. It
  is the item's kitchen status, or "Signed off" once the expediter has signed the item off
  (REQ-14). So there are five: Sent, Acknowledged, Confirmed, Cannot confirm, Signed off.
- **Station**: the cook's working position on the line, 2 m from the kitchen display (A-12).
- **arcmin**: minute of arc (1/60 of a degree). The size of text as seen from the station is
  given as the visual angle of its font size (A-11, A-12).

## Clarifications

### Session 2026-11-16

- Q: C-5 — must the kitchen review the dish before ordering? → A: No change for V1. V1 reviews
  after the order is sent; a check before ordering stays out of scope as a follow-up. C-5 stays
  unresolved until the stakeholders answer.
- Q: May the station lead confirm a dish whose allergen information is missing or unverified? →
  A: No. A sentence was added to the end of REQ-10 (ID kept; now traces to G-38 and G-70), in
  this spec and in `docs/initial-spec.md`.
- Q: Should the tablet block, warn, or allow sending a dish that shows "Contains <allergen>"? →
  A: Allow it. The kitchen review is the safeguard, and the guest decides. No requirement added.
- Q: Does "Not confirmed" (REQ-05) apply to seats with no allergy? → A: No. The kitchen never
  reviews normal orders, so the label would never go away and the server would learn to ignore
  it (C-1). REQ-05 now starts with "When the server views a dish for a seat with an allergy", in
  this spec and in `docs/initial-spec.md`. The ban on "safe" and "allergen-free" still applies
  to every screen.

### Session 2026-11-17 (V2, from the V1 evaluation)

- Q: Should the kitchen see whether traces matter? → A: Yes. The server records it (REQ-01), but
  V1 never showed it to the kitchen, and the kitchen is the one that handles cross-contact. REQ-06
  now includes "whether traces matter", in this spec and in `docs/initial-spec.md`. This revisits
  C-2: we recorded traces for the guest but did not carry them to the kitchen.
- Q: May the kitchen confirm a dish that lists the seat's allergen? → A: No. In V1 a walnut salad
  for a tree-nut seat could be confirmed and reach "OK to serve". A sentence was added to the end
  of REQ-10 (ID kept; now traces to G-38, G-70 and G-89), in this spec and in
  `docs/initial-spec.md`. This revisits the 2026-11-16 answer that the kitchen review is the
  safeguard for a "Contains" dish: V1 showed the review alone did not stop it.
- Q: Can the server use a chef-approved change for a "Contains" dish? → A: Yes, in a small way.
  REQ-20 is now MUST (ID kept): the server picks one chef-approved change, and the kitchen display
  shows it on the allergy item. REQ-10 does not change, so the kitchen still cannot confirm the
  dish. The mock dish record does not say that a change removes the allergen, and no stakeholder
  told us that it does. Safety wins over the quick change (Constitution I). This is kept as
  conflict C-12.
- Q: Should an allergy ticket keep its place after "Acknowledge"? → A: Yes. It stays above normal
  tickets until every allergy item is signed off or marked "Cannot confirm". Antoine asked to keep
  it prominent until the expediter acts on it (Antoine L73), and the expediter acts at sign-off,
  so V1 read this too narrowly. REQ-08 has a second sentence now (ID kept), in this spec and in
  `docs/initial-spec.md`. This revisits C-3.

### Session 2026-12-02 (A4-CR-1, living spec)

- Q: Antoine: "From the line, my cooks can't make out the allergy details on the kitchen display.
  The writing is small and pale, and under the heat lamps the status words and their colours all
  look alike from the station." What do we change? → A: New soft goal G-90
  Maximize[AllergyDetailsReadableFromStation], made testable as REQ-23 [MUST]: the allergen name
  and the kitchen display status of each allergy item are at least 16 arcmin seen from 2 m (about
  34 px on the assumed screen, A-11), and each of the five kitchen display statuses has its own
  word and at least one sign that is not colour. It is MUST because Antoine ties it to G-2: a cook
  who cannot read the allergen starts the plate without checking.
- Q: WCAG has no criterion for viewing distance. How do we measure "readable from the station"?
  → A: We use the font size as a visual angle from the station as a proxy (A-11, A-12), with a
  target of 20 arcmin (about 42 px) and a minimum of 16 arcmin (about 34 px). We also keep WCAG
  1.4.3 (contrast at least 4.5:1) and 1.4.1 (colour is not the only sign) as boundaries, and add a
  read-aloud check from 2 m (SC-011).
- Q: Is "Signed off" a kitchen status? → A: No; the kitchen status (REQ-12, REQ-13) still has four
  values, and the tablet still shows "OK to serve" (REQ-15). But on the kitchen display a
  signed-off item now shows the status word "Signed off" instead of "Confirmed", so that Confirmed
  and Signed off do not look alike (new glossary term "Kitchen display status").
- Q: Do bigger words and more visible statuses make the kitchen noisier? → A: They must not. Red
  stays only for "ALLERGY – NOT ACKNOWLEDGED", the sound still plays once per new allergy ticket
  (REQ-21), and an allergy ticket with three dishes still fits on the screen without scrolling
  (C-13).

## User Scenarios & Testing *(mandatory)*

The five stories follow the order of the round trip: table → tablet → kitchen → tablet → pass.
Each story contains MUST requirements, so all five are P1 for V1. SHOULD requirements inside a
story are built only after every MUST requirement in every story passes (Constitution IV). Each
acceptance scenario names the REQ ID it tests.

### User Story 1 - Server records a guest's allergy on a seat (Priority: P1)

Kayla is taking an order. A guest at seat 3 says they have a severe tree-nut allergy and traces
matter. From the seat view, Kayla picks the allergen, the severity, and the trace setting with a
few taps, optionally types a note, and the allergy is attached to seat 3 and every item ordered
for seat 3, and to no other seat.

**Requirements**: REQ-01, REQ-02, REQ-03, REQ-17 (MUST); REQ-18 (SHOULD)

**Why this priority**: Every later step depends on the allergy being recorded on the right seat.
A wrong-seat allergy defeats G-2 before the kitchen ever sees the order.

**Independent Test**: On the tablet alone, record allergies on seats and check which seats and
items carry them and which items become allergy orders.

**Acceptance Scenarios**:

1. **Given** the server is on the seat view for seat 3, **When** they open allergy recording,
   **Then** they can choose allergens from a fixed list, a severity (severe allergy, intolerance,
   preference, or unknown), and traces (yes or no), and may add a free-text note. (REQ-01)
2. **Given** the server records an allergy and leaves the note empty, **When** they save it,
   **Then** the allergy is saved without a note. (REQ-01)
3. **Given** seat 3 has a recorded allergy and two items, **When** the server views seats 2, 3 and
   4, **Then** the allergy appears on seat 3 and both of its items, and on no item of seat 2 or 4.
   (REQ-02)
4. **Given** seat 3's severity is severe allergy, intolerance, or unknown, **When** the server
   adds any item for seat 3, **Then** that item is an allergy order. (REQ-03)
5. **Given** the server is on the seat view, **When** they record one allergen with its severity
   and trace setting, **Then** it takes 4 taps or fewer, no extra screen, no typing, and can be
   done within 10 seconds. (REQ-17)
6. **Given** seat 5's only recorded severity is preference, **When** the server adds an item for
   seat 5, **Then** the item is a normal modification and not an allergy order. (REQ-18, SHOULD)

**Boundary examples (REQ-17, limit: 4 taps)**:

```gherkin
Scenario Outline: Recording one allergen within the tap limit (REQ-17)
  Given the server is on the seat view for seat 3
  When the server records one allergen with its severity and trace setting in <taps> taps
  Then the recording <result> REQ-17

  Examples:
    | taps | result |
    | 3    | passes |
    | 4    | passes |
    | 5    | fails  |
```

---

### User Story 2 - Server checks dishes against the seat's allergy (Priority: P1)

Before sending the order, Kayla looks at dishes for seat 3. Dishes whose record lists tree nuts
show "Contains Tree nuts". Dishes with no known conflict show "Not confirmed", never "safe". The
daily special with missing allergen information shows "Cannot confirm".

**Requirements**: REQ-04, REQ-05, REQ-16, REQ-20 (MUST); REQ-19 (SHOULD)

**Why this priority**: This is where the system is most tempted to reassure the guest. It must
inform the server without ever claiming a dish is safe (Constitution I).

**Independent Test**: With the mock menu (A-2) and a seat with an allergy, view each dish and
check its label; no kitchen display is needed, except for scenario 9.

**Acceptance Scenarios**:

1. **Given** seat 3 has a tree-nut allergy, **When** the server views or adds a dish whose record
   lists tree nuts, **Then** the dish shows "Contains Tree nuts". (REQ-04)
2. **Given** seat 3 has a tree-nut allergy, **When** the server views a dish whose record lists
   none of seat 3's allergens, **Then** "Contains" is not shown on it. (REQ-04)
3. **Given** seat 3 has an allergy and a dish has no conflict and the kitchen has not confirmed
   it, **When** the server views it for seat 3, **Then** it is labelled "Not confirmed". (REQ-05)
4. **Given** any screen in any state of the round trip, **When** it is displayed, **Then** the
   words "safe" and "allergen-free" do not appear. (REQ-05)
5. **Given** a dish record marks its allergen information as missing or unverified (the daily
   special), **When** it is viewed for any seat with an allergy, **Then** it is labelled "Cannot
   confirm". (REQ-16)
6. **Given** seat 3 already has dishes, **When** the server records a new allergy for seat 3,
   **Then** those dishes are checked again and their labels follow REQ-04, REQ-05 and REQ-16.
   (REQ-19, SHOULD)
7. **Given** a dish shows "Contains <allergen>", **When** the server looks for changes, **Then**
   only the changes the dish record lists as chef-approved for that allergen are offered. (REQ-20)
8. **Given** seat 1 has no allergy, **When** the server views a dish for seat 1, **Then** "Not
   confirmed" is not shown. (REQ-05)
9. **Given** a dish shows "Contains Tree nuts" and its record lists a chef-approved change for tree
   nuts, **When** the server picks that change and sends the order, **Then** the kitchen display
   shows the picked change on that allergy item, and "Confirm" is still not offered for it.
   (REQ-20, REQ-10)

---

### User Story 3 - Kitchen notices and acknowledges the allergy ticket (Priority: P1)

Kayla sends the order. On the kitchen display, the ticket jumps to the top labelled "ALLERGY – NOT
ACKNOWLEDGED". Each allergy item shows the allergen, severity, traces, and seat number as text, and the
fried dish shows "Cross-contact: fryer". The station lead taps "Acknowledge".

From the station, 2 m away and under the heat lamps, a cook reads the allergen and the status of
each allergy item without walking to the screen, and can tell every status apart even without
colour.

**Requirements**: REQ-06, REQ-07, REQ-08, REQ-09, REQ-23 (MUST); REQ-21, REQ-22 (SHOULD)

**Why this priority**: An allergy that is missed on a busy line defeats G-2 even if it was
recorded correctly. An allergy that is shown but cannot be read from the station is missed too
(G-90).

**Independent Test**: Send an allergy order (or load one into the kitchen display) and check the
ticket's position, labels, and status after "Acknowledge". For REQ-23, start from the demo data,
send more allergy orders so there is one allergy item in each kitchen display status, and measure
the text on the kitchen display (A-11).

**Acceptance Scenarios**:

1. **Given** an allergy order for seat 3 (tree nuts, severe allergy) is sent, **When** it appears
   on the kitchen display, **Then** each allergy item shows "Tree nuts", "severe allergy", and
   "seat 3" as text. (REQ-06)
2. **Given** a dish record lists the shared fryer, **When** that dish appears as an allergy item,
   **Then** it shows "Cross-contact: fryer". (REQ-07)
3. **Given** an allergy ticket and several normal tickets, **When** the allergy ticket is not
   acknowledged, **Then** it stays at the top with the label "ALLERGY – NOT ACKNOWLEDGED", even as
   newer tickets arrive. (REQ-08)
4. **Given** an unacknowledged allergy ticket, **When** the station lead taps "Acknowledge",
   **Then** the kitchen status of its allergy items becomes "Acknowledged". (REQ-09)
5. **Given** a new allergy ticket arrives, **When** it appears, **Then** one sound plays; **and
   when** it is not acknowledged within 60 seconds, **Then** the "ALLERGY – NOT ACKNOWLEDGED" label
   flashes. (REQ-21, SHOULD)
6. **Given** a non-allergy change arrives, **When** it appears, **Then** the allergy label is not
   used for it. (REQ-21, SHOULD)
7. **Given** an allergy item is not signed off, **When** any user tries to clear it, **Then** it
   stays on the kitchen display. (REQ-22, SHOULD)
8. **Given** seat 3's allergy says traces matter, **When** its allergy item appears on the kitchen
   display, **Then** it shows "Traces: yes" as text. (REQ-06)
9. **Given** an acknowledged allergy ticket has an allergy item that is not signed off and not
   marked "Cannot confirm", **When** newer normal tickets arrive, **Then** the allergy ticket stays
   above all normal tickets. (REQ-08)
10. **Given** allergy items in each of the five kitchen display statuses are on the kitchen display
    (A-11), **When** the font size of every allergen name and every status word is measured,
    **Then** the smallest is at least 16 arcmin seen from 2 m (about 34 px); the target is
    20 arcmin (about 42 px). (REQ-23)
11. **Given** the same five allergy items, **When** the style of the five status words is compared
    pair by pair, **Then** each status has its own word and at least one sign that is not colour,
    and 0 of the 10 pairs have the same style. (REQ-23)
12. **Given** a screenshot of the same kitchen display turned to grayscale, **When** a reviewer
    looks at the five status words, **Then** they can tell all five apart. (REQ-23)
13. **Given** a teammate who has not seen the screen stands at the station, 2 m from the kitchen
    display, **When** they read aloud the allergen and the status of 5 allergy items, first at
    normal brightness and then at 50 % brightness with a warm colour setting (A-13), **Then** they
    misread no allergen, and at most 1 status in the 10 reads (target: 0 misreads), without
    walking closer or touching the screen. (REQ-23)
14. **Given** an allergy item is signed off, **When** it is shown on the kitchen display, **Then**
    its status word is "Signed off", not "Confirmed". (REQ-23, REQ-14)
15. **Given** the kitchen text is made larger for REQ-23, **When** an allergy ticket with three
    dishes is on the kitchen display, **Then** every kitchen text keeps a contrast of at least
    4.5:1, red is used only for "ALLERGY – NOT ACKNOWLEDGED", and the ticket fits on the screen
    without scrolling. (REQ-23, C-13)

**Boundary examples (REQ-21, SHOULD, escalation time: 60 seconds, A-4)**:

```gherkin
Scenario Outline: Unacknowledged allergy label starts flashing at 60 seconds (REQ-21)
  Given a new allergy ticket arrived on the kitchen display
  And the ticket has not been acknowledged
  When <elapsed> seconds have passed since it arrived
  Then the "ALLERGY – NOT ACKNOWLEDGED" label <state>

  Examples:
    | elapsed | state              |
    | 59      | does not flash     |
    | 60      | flashes            |
    | 61      | flashes            |
```

**Boundary examples (REQ-23, limit: 16 arcmin from 2 m, about 34 px at 3.6 px/mm, A-11)**:

```gherkin
Scenario Outline: Allergen and status are large enough from the station (REQ-23)
  Given an allergy item is on the kitchen display
  When the smallest font size of its allergen name or status word is <size> px
  And that is <angle> arcmin seen from 2 m
  Then the kitchen display <result> REQ-23

  Examples:
    | size | angle | result                    |
    | 33   | 15.8  | fails                     |
    | 34   | 16.2  | passes (minimum)          |
    | 42   | 20.1  | passes (target)           |
```

---

### User Story 4 - Station lead reviews; expediter signs off (Priority: P1)

Antoine's station lead checks the ingredients and preparation for the acknowledged item and taps
"Confirm", or taps "Cannot confirm" and enters a reason. At the pass, the expediter taps
"Sign off" on a confirmed item.

**Requirements**: REQ-10, REQ-11, REQ-14 (MUST)

**Why this priority**: This is the only place the system records that a person checked the dish.
Without it the tablet can only ever say "Not confirmed".

**Independent Test**: On the kitchen display alone, move allergy items through Acknowledged →
Confirmed / Cannot confirm → signed off, using the role menu (A-3), and check which buttons are
offered at each step and what is saved.

**Acceptance Scenarios**:

1. **Given** an acknowledged allergy item, **When** the station lead taps "Confirm", **Then** its
   kitchen status becomes "Confirmed" and the reviewer's role name and the time are saved.
   (REQ-10)
2. **Given** an allergy item that is not acknowledged, **When** the station lead views it,
   **Then** "Confirm" is not offered. (REQ-10)
3. **Given** an acknowledged allergy item for the daily special, whose dish record marks its
   allergen information as missing, **When** the station lead views it, **Then** "Confirm" is not
   offered and "Cannot confirm" is. (REQ-10, REQ-11)
4. **Given** an acknowledged allergy item, **When** the station lead taps "Cannot confirm" and
   enters a reason, **Then** its kitchen status becomes "Cannot confirm" and the reason is saved.
   (REQ-11)
5. **Given** the station lead taps "Cannot confirm" and leaves the reason empty, **When** they try
   to save, **Then** "Cannot confirm" is not saved and the status is unchanged. (REQ-11)
6. **Given** a confirmed allergy item, **When** the expediter taps "Sign off", **Then** the
   sign-off and the time are saved. (REQ-14)
7. **Given** an allergy item whose status is Sent, Acknowledged, or Cannot confirm, **When** the
   expediter views it, **Then** "Sign off" is not offered. (REQ-14)
8. **Given** an acknowledged allergy item for seat 3 (tree nuts) whose dish record lists tree nuts,
   **When** the station lead views it, **Then** "Confirm" is not offered and "Cannot confirm" is.
   (REQ-10)

---

### User Story 5 - Server sees the kitchen's answer (Priority: P1)

Back at the table, Kayla's tablet shows each allergy item's kitchen status as it changes, with the
reason if the kitchen cannot confirm. "Confirmed" appears only when the kitchen confirmed, and
"OK to serve" only after the expediter signed off.

**Requirements**: REQ-12, REQ-13, REQ-15 (MUST)

**Why this priority**: This closes the round trip. The server tells the guest only what the
kitchen has actually said.

**Independent Test**: Change kitchen statuses on the kitchen display and watch the tablet, timing
each update.

**Acceptance Scenarios**:

1. **Given** an allergy item on the tablet, **When** its kitchen status changes, **Then** the
   tablet shows the new status within 5 seconds. (REQ-12)
2. **Given** the station lead saves "Cannot confirm" with a reason, **When** the tablet updates,
   **Then** it shows "Cannot confirm" together with the reason. (REQ-12)
3. **Given** an allergy item whose kitchen status is Sent, Acknowledged, or Cannot confirm,
   **When** the server views it, **Then** "Confirmed" is not shown for it. (REQ-13)
4. **Given** an allergy item is signed off, **When** the server views it, **Then** it shows "OK to
   serve". (REQ-15)
5. **Given** an allergy item is Confirmed but not signed off, **When** the server views it,
   **Then** "OK to serve" is not shown. (REQ-15)

**Boundary examples (REQ-12, limit: 5 seconds)**:

```gherkin
Scenario Outline: Kitchen status reaches the tablet within 5 seconds (REQ-12)
  Given an allergy item is shown on the server tablet
  When its kitchen status changes on the kitchen display
  And the new status appears on the tablet after <delay> seconds
  Then the update <result> REQ-12

  Examples:
    | delay | result |
    | 4     | passes |
    | 5     | passes |
    | 6     | fails  |
```

---

### Edge Cases

- **Several allergens and severities on one seat**: if any recorded severity on the seat is
  severe allergy, intolerance, or unknown, every item for the seat is an allergy order (REQ-03),
  even if another allergy on the same seat is a preference (REQ-18).
- **Dish lists an allergen and also has missing/unverified information**: REQ-04 ("Contains
  <allergen>") and REQ-16 ("Cannot confirm") both apply; both labels are shown. Neither may be
  replaced by "Not confirmed".
- **Unknown severity**: handled as an allergy order (REQ-03, A-5), so the item goes through the
  full kitchen review.
- **Trace setting "yes" with a cross-contact dish**: the kitchen display shows "Cross-contact:
  <equipment>" (REQ-07); the tablet's label still follows REQ-04/REQ-05/REQ-16 and never says the
  dish is safe.
- **Ticket mixes allergy and normal items**: "Acknowledge" sets only the allergy items to
  "Acknowledged" (REQ-09); normal items get no allergy label (REQ-21).
- **Kitchen cannot confirm an item**: the tablet shows "Cannot confirm" and the reason (REQ-12);
  the item can never reach "OK to serve" because "Sign off" needs "Confirmed" (REQ-14, REQ-15).
  Changing the order after it is sent is out of scope.
- **Dish record with missing or unverified allergen information is sent anyway**: the tablet
  labels it "Cannot confirm" (REQ-16), and the kitchen display does not offer "Confirm" for it
  (REQ-10). The station lead can only mark it "Cannot confirm" with a reason (REQ-11), so it can
  never reach "OK to serve" (REQ-14, REQ-15).
- **Server sends a dish that shows "Contains <allergen>"**: the system allows it, with no block
  or warning, and the guest decides. But the kitchen cannot confirm it (REQ-10), so it can only
  end as "Cannot confirm" and never reaches "OK to serve" (REQ-14, REQ-15). This is the same when
  the server picked a chef-approved change: the kitchen sees the change (REQ-20), but "Confirm" is
  still not offered (C-12).
- **Acknowledged ticket with one allergy item left**: it stays above normal tickets until that
  item is signed off or marked "Cannot confirm" (REQ-08).
- **Status changes faster than the tablet updates** (e.g., Acknowledged then Confirmed within 5
  seconds): the tablet must end on the latest status and must never show "Confirmed" or "OK to
  serve" before they are true (REQ-13, REQ-15).
- **Long allergen names or several allergens on one item** (REQ-23): the line may wrap, but every
  part of it stays at least 16 arcmin from the station; it is not shortened or cut off, and the
  words stay the same as in REQ-06.
- **Confirmed and Signed off** (REQ-23): both are "good" states, so they are the easiest to mix up
  from the station. They must differ in word and in at least one sign that is not colour.
- **Heat lamps and dimmed screen** (REQ-23, A-13): the status must still be told apart without
  colour, which is why REQ-23 asks for a sign that is not colour.
- **Role picked by mistake**: there is no real login (A-3), so anyone can pick any role. Per
  A-9, kitchen actions appear only for the role each requirement names (station lead for REQ-09,
  REQ-10, REQ-11; expediter for REQ-14). The prototype does not protect against a wrong role pick.

### Dependencies

- D-1: REQ-06 needs REQ-02. The kitchen can show the seat only if the allergy is attached to the
  seat and its items.
- D-2: REQ-10 and REQ-11 need REQ-09. The kitchen confirms or rejects an item only after it is
  acknowledged.
- D-3: REQ-15 needs REQ-14, and REQ-14 needs REQ-10. "OK to serve" needs a sign-off, and a
  sign-off needs a confirmed item.
- D-4: REQ-12, REQ-13 and REQ-15 need the kitchen status changes from REQ-09, REQ-10, REQ-11 and
  REQ-14.
- D-5: REQ-04, REQ-05, REQ-07 and REQ-16 read the mock dish records, so they depend on assumption
  A-1.
- D-6 (SHOULD): REQ-19 needs REQ-04, REQ-05 and REQ-16. REQ-22 needs REQ-14.
- D-7 (V2): REQ-20 needs REQ-04. REQ-08 needs REQ-11 and REQ-14, because an acknowledged ticket stays above normal tickets until its allergy items are signed off or marked "Cannot confirm".
- D-8 (A4-CR-1): REQ-23 needs REQ-06 (the allergen text it enlarges) and the kitchen statuses from
  REQ-09, REQ-10, REQ-11 and REQ-14 (the status words it styles). It must not break REQ-08 (the
  ticket stays on top) or REQ-21 (one sound per ticket).

## Requirements *(mandatory)*

All requirements use the EARS form. "shall" is used for every requirement; the priority tag says
whether it is built in V1. REQ-01 to REQ-22: the IDs, priorities, goal IDs, and wording below are
copied unchanged from `docs/initial-spec.md` (with the clarifications above). REQ-23 was added by
change request A4-CR-1.

### Functional Requirements

#### Server tablet: recording the allergy

- **REQ-01** [MUST] (G-9): When the server records an allergy for a seat, the system shall let the server choose the allergens from a fixed list, the severity (severe allergy, intolerance, preference, or unknown), and whether traces matter (yes or no). The system shall let the server add a free-text note, and shall not require it.
- **REQ-02** [MUST] (G-10): When an allergy is recorded for a seat, the system shall attach it to that seat and to every item ordered for that seat, and shall not attach it to any other seat.
- **REQ-03** [MUST] (G-12): If the severity is severe allergy, intolerance, or unknown, then the system shall handle every item for that seat as an allergy order.
- **REQ-17** [MUST] (G-84): When the server records one allergen with its severity and trace setting, the system shall need 4 taps or fewer, starting from the seat view, with no extra screen and no typing, so that it can be done within 10 seconds.
- **REQ-18** [SHOULD] (G-13): If the severity is preference, then the system shall handle the item as a normal modification and shall not handle it as an allergy order.

#### Server tablet: checking dishes

- **REQ-04** [MUST] (G-22): When the server views or adds a dish for a seat with an allergy, if the dish record lists one of that seat's allergens, then the system shall show "Contains <allergen>" on the dish. If the dish record lists none of that seat's allergens, then the system shall not show "Contains".
- **REQ-05** [MUST] (G-23): When the server views a dish for a seat with an allergy, if the dish has no conflict and the kitchen has not confirmed it, then the system shall label it "Not confirmed". The system shall not show the words "safe" or "allergen-free" on any screen.
- **REQ-16** [MUST] (G-70): If a dish record marks its allergen information as missing or unverified, then the system shall label the dish "Cannot confirm" for any seat with an allergy.
- **REQ-19** [SHOULD] (G-17): When an allergy is recorded for a seat that already has dishes, the system shall check those dishes again under REQ-04, REQ-05 and REQ-16.
- **REQ-20** [MUST] (G-25): When a dish shows "Contains <allergen>", the system shall offer only the changes that the dish record lists as chef-approved for that allergen, and shall let the server pick one. When the order is sent, the system shall show the picked change on that allergy item on the kitchen display.

#### Kitchen display: noticing the ticket

- **REQ-06** [MUST] (G-30): When an allergy order is sent, the system shall show the allergen name, the severity, whether traces matter, and the seat number as text on each allergy item on the kitchen display.
- **REQ-07** [MUST] (G-31): If a dish record lists shared equipment (fryer, base, or utensil), then the system shall show "Cross-contact: <equipment>" on that allergy item on the kitchen display.
- **REQ-08** [MUST] (G-32): While an allergy ticket is not acknowledged, the system shall show it at the top of the kitchen display with the label "ALLERGY – NOT ACKNOWLEDGED". While an acknowledged allergy ticket has an allergy item that is not signed off and not marked "Cannot confirm", the system shall show it above all normal tickets.
- **REQ-09** [MUST] (G-34): When the station lead taps "Acknowledge" on an allergy ticket, the system shall set the kitchen status of its allergy items to "Acknowledged".
- **REQ-21** [SHOULD] (G-33): When a new allergy ticket arrives, the system shall play one sound. If the ticket is not acknowledged within 60 seconds, then the system shall make the "ALLERGY – NOT ACKNOWLEDGED" label flash. The system shall not use the allergy label for non-allergy changes.
- **REQ-22** [SHOULD] (G-53): If an allergy item is not signed off, then the system shall not let any user clear it from the kitchen display.
- **REQ-23** [MUST] (G-90, A4-CR-1): While an allergy ticket is on the kitchen display, the system shall show the allergen name and the kitchen display status of each allergy item with a font size of at least 16 arcmin seen from 2 m (about 34 px on the assumed 24-inch 1920 × 1080 screen). The system shall show each kitchen display status (Sent, Acknowledged, Confirmed, Cannot confirm, Signed off) with its own word and at least one sign that is not colour, so that no two statuses have the same style.

#### Kitchen display: review and sign-off

- **REQ-10** [MUST] (G-38, G-70, G-89): When the station lead taps "Confirm" on an acknowledged allergy item, the system shall set its kitchen status to "Confirmed" and save the reviewer's role name and the time. If the item is not acknowledged, then the system shall not offer "Confirm". If the dish record marks its allergen information as missing or unverified, then the system shall not offer "Confirm". If the dish record lists one of the seat's allergens, then the system shall not offer "Confirm".
- **REQ-11** [MUST] (G-39): When the station lead taps "Cannot confirm" on an acknowledged allergy item and enters a reason, the system shall set its kitchen status to "Cannot confirm" and save the reason. The system shall not save "Cannot confirm" without a reason.
- **REQ-14** [MUST] (G-50): When the expediter taps "Sign off" on a confirmed allergy item, the system shall save the sign-off and the time. If the item is not "Confirmed", then the system shall not offer "Sign off".

#### Server tablet: kitchen status

- **REQ-12** [MUST] (G-41): When the kitchen status of an allergy item changes, the system shall show the new kitchen status on the server tablet within 5 seconds, together with the reason if it is "Cannot confirm".
- **REQ-13** [MUST] (G-43): If the kitchen status of an allergy item is not "Confirmed", then the system shall not show "Confirmed" for it on the tablet.
- **REQ-15** [MUST] (G-51): When an allergy item is signed off, the system shall show "OK to serve" for it on the tablet. If it is not signed off, then the system shall not show "OK to serve".

### Key Entities

- **Seat**: a guest position at a table, identified by seat number. Holds zero or more allergies
  and the items ordered for it.
- **Allergy**: recorded for one seat. Allergens (from the fixed list), severity (severe allergy,
  intolerance, preference, unknown), traces matter (yes/no), optional note.
- **Dish record (mock)**: read-only. Listed allergens, allergen information status (complete,
  missing, or unverified), shared equipment (fryer, base, utensil), and chef-approved changes per
  allergen.
- **Order item**: a dish ordered for a seat. It is an allergy order when REQ-03 applies. It can
  hold one chef-approved change picked by the server (REQ-20).
- **Allergy ticket**: a sent order as shown on the kitchen display, containing one or more
  allergy items. Has an acknowledged / not acknowledged state.
- **Kitchen status**: per allergy item; one of Sent, Acknowledged, Confirmed, Cannot confirm. On
  the kitchen display a signed-off item shows "Signed off" instead (kitchen display status,
  REQ-23).
- **Review record**: per allergy item; reviewer role name and time (Confirmed), or reason
  (Cannot confirm).
- **Sign-off**: per confirmed allergy item; the sign-off and its time. Drives "OK to serve".
- **Role**: server, station lead, or expediter, picked from a menu (A-3).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A server records one allergen with its severity and trace setting in 4 taps or fewer
  and within 10 seconds, starting from the seat view, in every timed trial. (REQ-17)
- **SC-002**: In a full walkthrough of every dish in the mock menu, in every status, the words
  "safe" and "allergen-free" appear on no screen. (REQ-05)
- **SC-003**: In every test order, the allergy appears on the right seat and its items, and on no
  other seat. (REQ-02)
- **SC-004**: Every kitchen status change appears on the server tablet within 5 seconds in every
  timed trial. (REQ-12)
- **SC-005**: No allergy item shows "Confirmed" or "OK to serve" on the tablet before the kitchen
  has confirmed or signed it off, across all acceptance scenarios. (REQ-13, REQ-15)
- **SC-006**: One allergy order completes the full round trip — record, check, send, acknowledge,
  confirm, sign off, "OK to serve" on the tablet — using only the mock data and the role menu.
- **SC-007**: Every acceptance scenario for a MUST requirement passes before work starts on any
  SHOULD requirement.
- **SC-008**: No allergy item whose dish lists the seat's allergen shows "Confirmed" or "OK to
  serve" on the tablet. (REQ-10)
- **SC-009** (A4-CR-1 AC-1): With one allergy item in each kitchen display status on the kitchen
  display (A-11), the smallest allergen name and the smallest status word are each at least
  16 arcmin seen from 2 m (minimum, about 34 px); target at least 20 arcmin (about 42 px).
  Measured automatically from the rendered font sizes. Boundary: REQ-06 text and words unchanged,
  REQ-08 still holds, every kitchen text keeps a contrast of at least 4.5:1 (WCAG 1.4.3), and an
  allergy ticket with three dishes fits on the screen without scrolling. (REQ-23)
- **SC-010** (A4-CR-1 AC-2): Of the 10 pairs of the five kitchen display statuses, 0 have the same
  style, and all five can be told apart in a grayscale screenshot (WCAG 1.4.1). Target and
  minimum are the same. Boundary: the status words of REQ-09, REQ-10, REQ-11 and REQ-14 are
  unchanged, red is used only for "ALLERGY – NOT ACKNOWLEDGED" (C-3, G-86), and one sound still
  plays per new allergy ticket (REQ-21). (REQ-23)
- **SC-011** (A4-CR-1 AC-3): A teammate who has not seen the screen reads aloud the allergen and
  the status of 5 allergy items from 2 m, at normal brightness and again under A-13 (10 reads).
  Minimum: 0 allergen misreads and at most 1 status misread; target: 0 misreads. Each read is
  timed. Boundary: the teammate does not walk closer or touch the screen, the server tablet does
  not change, and the status still reaches it within 5 seconds (REQ-12). (REQ-23)

## Assumptions

From `docs/initial-spec.md` (unchanged):

- A-1: The mock dish records are correct and approved, and both screens read the same record for
  each dish (G-63).
- A-2: The mock menu has about 8 dishes. At least one contains tree nuts, one uses the shared
  fryer, one has a chef-approved change, and one is a daily special with missing allergen
  information.
- A-3: The user picks a role (server, station lead, or expediter) from a simple menu. There is no
  real login.
- A-4: The escalation time in REQ-21 is 60 seconds and can be changed.
- A-5: An intolerance and an unknown severity are handled as allergy orders (REQ-03).
- A-6: The 5-second limit in REQ-12 is our own number. No stakeholder gave a time.

Added while writing this spec (do not change any requirement):

- A-7: An "allergy ticket" is one sent order for a table; "Acknowledge" applies to all allergy
  items on that ticket at once (REQ-09).
- A-8: A newly sent allergy item has kitchen status "Sent" until it is acknowledged.
- A-9: One tablet and one kitchen display are used at a time; the role menu decides which actions
  are offered, following the role named in each requirement.
- A-10: The server tablet and the kitchen display run as two tabs or windows of one browser and
  share state in that browser; there is no server. A "Reset demo data" control restores the mock
  data. (Needed so REQ-12 can be met without external services, Constitution IV.)

Added by A4-CR-1:

- A-11: The kitchen display is a 24-inch 1920 × 1080 screen (about 3.6 px per mm), showing the
  kitchen tab in Chrome at 100 % zoom in a 1920 × 1080 window. Font sizes are turned into visual
  angles with this density.
- A-12: The station is 2 m from the kitchen display. No stakeholder gave a distance.
- A-13: The heat lamps are copied by setting the screen to 50 % brightness with a warm colour
  (Night Shift) setting. No stakeholder measured the light at the station.
- A-14: WCAG has no criterion for viewing distance, so the font size as a visual angle from the
  station is the proxy for "readable from the station" (16 arcmin minimum, 20 arcmin target).
  Source of the two numbers: ANSI/HFES 100 (Human Factors Engineering of Computer Workstations)
  gives 16 arcmin as the smallest character height for reading and 20 arcmin as the preferred
  height (cited by Yuting; see `docs/a4/quality-requirement.md`, sections 4.2 and 5). We apply
  them to the font size, not the capital height, which is about 0.7 of it.

## Conflict Decisions

- C-1: The tablet shows "Not confirmed" instead of "safe" (REQ-05, REQ-13).
- C-2: Fixed-list choices on one screen, with an optional note (REQ-01, REQ-17).
- C-3: The ticket stays at the top until acknowledged, and above normal tickets until every
  allergy item is signed off or marked "Cannot confirm" (REQ-08). The sound limit is SHOULD
  (REQ-21).
- C-4: One tap saves the reviewer's name and the time (REQ-10).
- C-5 (unresolved): The guest wants the kitchen to review the dish before ordering, but the
  kitchen reviews after the order is sent. V1 reviews after the order is sent. We need to ask the
  stakeholders. A kitchen check before ordering stays out of scope for V1 and is a follow-up for
  a later version.
- C-6: "Acknowledged" and "Confirmed" are separate kitchen statuses (Glossary, REQ-09, REQ-10).
- C-7: An intolerance is handled as an allergy order for now (REQ-03). We need to ask the
  stakeholders.
- C-8: Only chef-approved changes are offered, and the picked one is shown to the kitchen (REQ-20).
- C-12 (V2): The kitchen never confirms a dish that lists the seat's allergen (REQ-10), even if
  the server picked a chef-approved change (REQ-20). The kitchen sees the picked change, but the
  dish record does not say the change removes the allergen. Safety wins for now; this can be
  relaxed when the dish record says which change removes which allergen.

- C-13 (A4-CR-1): Readable from the station (G-90) vs. little alert noise (G-86, C-3) and a ticket
  that fits on the screen. We make the allergen and status text larger and give each status a sign
  that is not colour, but red stays only for "ALLERGY – NOT ACKNOWLEDGED", no new sound or flashing
  is added, and an allergy ticket with three dishes still fits on the screen without scrolling.
  Other kitchen text (dish name, records, buttons) is not required to grow.

## Out of Scope

Changes after the order is sent, editing dish records, kitchen questions before ordering, the
guest menu app and privacy, cooking steps at the station, and offline or broken-tablet handling.
