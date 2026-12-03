# Quality requirement (Step 3)

Save the completed copy as `docs/a4/quality-requirement.md`. Each member pastes sections 1 to 3 of this file as the first message of the Claude Code session.

## 1. Selected change request

| Field | Value |
| --- | --- |
| ID | A4-CR-1 |
| From | Antoine, head chef |
| Request | "From the line, my cooks can't make out the allergy details on the kitchen display. The writing is small and pale, and under the heat lamps the status words and their colours all look alike from the station." |
| Stated reason | A cook who cannot read the allergen from the station starts the plate before checking the ticket, and that is exactly how an allergen reaches a guest. |

## 2. Requirement

We refined Antoine's words step by step:

1. **Request:** "my cooks can't make out the allergy details on the kitchen display", and "the status words and their colours all look alike from the station."
2. **Softgoal:** G-90 Maximize[AllergyDetailsReadableFromStation].
3. **Behavior:** A cook at the station can read the allergen and the status of each allergy item, without walking to the screen. Also, the cook can tell each status apart.
4. **Testable requirement:**

While an allergy ticket is on the kitchen display, the system shall show the allergen name and the kitchen status of each allergy item with a font size of at least 16 arcmin seen from 2 m (about 34 px on the assumed 24-inch 1920 × 1080 screen). The system shall show each kitchen status (Sent, Acknowledged, Confirmed, Cannot confirm, Signed off) with its own word and at least one sign that is not colour, so that no two statuses have the same style.

WCAG has no criterion for viewing distance, so we use the font size seen from the station as a proxy (see section 4). Section 3 sets the target and the minimum, and how to measure them.

## 3. Acceptance criteria

All criteria start from the demo state in `docs/a4/tools/README.md`. Then we send more allergy orders, so that there is one allergy item in each status (Sent, Acknowledged, Confirmed, Cannot confirm, Signed off). The kitchen tab runs in Chrome at 100 % zoom, in a 1920 × 1080 window, on the assumed 24-inch screen (about 3.6 px per mm). We don't need a network, because both screens run as two tabs of one browser (A-10).

### AC-1: The allergen and the status are big enough from the station

While an allergy item is on the kitchen display, the system shall show its allergen name and its kitchen status with a font size of at least 16 arcmin seen from 2 m.

- **What is measured:** the font size of the allergen line and the status word of every allergy item, as a cook sees it from the station, 2 m away.
- **How the criterion is measured:** Automated. Paste `measure.js` into the console and run `auditKitchenText()`. Then take the smallest allergen size and the smallest status size, and turn each one into arcmin with `visualAngle({ cssPx, pxPerMm: 3.6, distanceM: 2 })`.
- **Target:** at least 20 arcmin (about 42 px).
- **Minimum acceptable:** at least 16 arcmin (about 34 px).
- **Boundary:** Each allergy item still shows the allergen, severity, traces and seat as text, with the same words (REQ-06). The allergy ticket still stays on top (REQ-08). Also, the contrast must not get worse, so every kitchen text stays at least 4.5:1 (WCAG 1.4.3). And an allergy ticket with the three dishes of the standard order in `regression-checklist.md` still fits on the screen without scrolling.

### AC-2: Every status looks different, not only by colour

While allergy items are on the kitchen display, the system shall show each kitchen status with its own word and at least one sign that is not colour, so that no two statuses have the same style.

- **What is measured:** the style of the five status words on the kitchen display.
- **How the criterion is measured:** Automated and manual. First, run `auditStatusStyles()` and count the pairs of statuses with the same style. Second, take a screenshot, turn it to grayscale, and check that we can still tell each status apart (WCAG 1.4.1).
- **Target:** 0 of the 10 pairs have the same style, and we can tell all five statuses apart in grayscale.
- **Minimum acceptable:** the same as the target. Because if even one pair looks alike (for example, Confirmed and Signed off), the cook can misread the status.
- **Boundary:** The status words stay the same (REQ-09, REQ-10, REQ-11, REQ-14). Red is used only for "ALLERGY – NOT ACKNOWLEDGED", so the alert noise must not get worse (C-3, G-86). Also, the sound still plays once for each new allergy ticket (REQ-21).

### AC-3: A cook can read the ticket aloud from the station

When a cook stands at the station, 2 m from the kitchen display, the cook shall read the allergen and the status of each allergy item correctly, without walking to the screen.

- **What is measured:** how many allergens and statuses a teammate reads wrong from 2 m.
- **How the criterion is measured:** Manual, with the "Manual check from the station" steps in `docs/a4/tools/README.md`. A teammate who has not seen the screen reads aloud the allergen and the status of 5 allergy items. We do it twice: first at normal brightness, then at 50 % brightness with a warm Night Shift setting, to copy the heat lamps (assumption 5 in `analysis.md`). We count the misreads, and time each read with a stopwatch.
- **Target:** 0 misreads in all 10 reads.
- **Minimum acceptable:** 0 allergen misreads, and at most 1 status misread in the 10 reads. A status misread is less critical than an allergen misread, because REQ-10 and REQ-15 still stop an unsafe dish from reaching "OK to serve".
- **Boundary:** The teammate does not walk closer or touch the screen. Also, the server tablet does not change, and the status still reaches it within 5 seconds (REQ-12).

## 4. Supporting analysis

CR-1 is about usability and accessibility. So we used two methods from the assignment: WCAG success criteria and a task analysis. We also split the obstacle O-8 into smaller obstacles (section 4.4).

### 4.1 WCAG success criteria

| Success criterion | What it asks | V2 | What it means for us |
| --- | --- | --- | --- |
| 1.4.1 Use of Color | Meaning is not shown by colour alone. | Passes, because V2 uses no colour for statuses at all. But this is also why all statuses look alike (6 of 6 pairs have the same style). | Each status needs its own word and one more sign that is not colour. Also, we keep red only for the "ALLERGY – NOT ACKNOWLEDGED" alarm (C-3). |
| 1.4.3 Contrast (Minimum) | Text contrast ≥ 4.5:1; large text ≥ 3:1. | Passes: 16.88:1 for the item text, 6.42:1 for the grey record lines. | It must not get worse, so it is a boundary. But it can't show that the request is met, because V2 already passes it. |

### 4.2 No standard for viewing distance

WCAG's 4.5:1 assumes text on a fixed background, seen at a normal distance. However, the cook reads the screen from the station, about 2 m away, under heat lamps. The lecture shows the same problem with VR (Example B): when the standard does not fit the setting, we define our own measurable proxy and then test it with users. So our proxy is the size of the text seen from the station, in arcmin. On the assumed screen, 16 px text is 7.5 arcmin at 2 m, below the 16 arcmin minimum that Yuting cited from ANSI/HFES 100. Then we test it with people, by reading the ticket aloud from the station.

### 4.3 Task analysis: the cook at the station

1. A new allergy ticket arrives. One sound plays (REQ-21), and the ticket is on top with "ALLERGY – NOT ACKNOWLEDGED" (REQ-08).
2. The cook looks at the kitchen display from the station, about 2 m away.
3. The cook reads the allergen, severity, traces and seat of each allergy item (REQ-06), and the cross-contact line (REQ-07).
4. The cook reads the status of the item: Sent, Acknowledged, Confirmed, Cannot confirm, or Signed off.
5. The cook starts the plate, or waits.

In V2, the task breaks at two steps. First, at step 3, the allergen is 16 px in normal weight, only 7.5 to 10.1 arcmin from 1.5 to 2 m. Second, at step 4, all statuses look the same, and a signed-off item still reads "Confirmed". So the cook either walks to the screen, or starts the plate before checking, which is the stated reason of the request.

### 4.4 Obstacle refinement

O-8 AllergyDetailsUnreadableFromStation blocks G-30 and G-90. We split it into three smaller obstacles:

| Obstacle | Response | How |
| --- | --- | --- |
| O-8a TextTooSmallFromStation | Reduce | Make the allergen and the status big enough from 2 m (section 3). |
| O-8b StatusesLookAlike | Reduce | Give each status its own word and one sign that is not colour (WCAG 1.4.1). |
| O-8c HeatLampGlare | Accept | We can't control the heat lamps in the prototype, so we only approximate them with a warm filter (assumption 5 in analysis.md). |

## 5. Assumptions

| Assumption | Reason | Evidence that would overturn the assumption |
| --- | --- | --- |
| The station is 2 m from the kitchen display (AC-1, AC-3). | The spec names no distance. Our assumption in `analysis.md` is 1.5–2 m, so we use 2 m, the harder case. | Antoine tells us the station is farther than 2 m, or we measure a different distance in a real kitchen. |
| The kitchen display is a 24-inch 1920 × 1080 screen, about 3.6 px per mm (AC-1). | The prototype names no hardware, and this is a common screen size. | The real screen is a different size, so the same px gives a different size from 2 m. Then we measure `pxPerMm` on the real screen. |
| 16 arcmin is the smallest size a cook can read, and 20 arcmin is comfortable (AC-1). | ANSI/HFES 100 gives 16 arcmin as the minimum and 20–22 as preferred. WCAG has no criterion for distance, so we use it as a proxy. | Teammates still misread the allergen at 16 arcmin in AC-3, or they read it fine at a smaller size. |
| There are five statuses, including Signed off (AC-2). | In V2, a signed-off item still reads "Confirmed", so the cook can't tell it apart. Our assumption in `analysis.md` counts the sign-off as a status word. | Antoine says the cook does not need to see the sign-off on the kitchen display. |
| `auditStatusStyles()` can read all five statuses (AC-2). | The tool was written for the four V2 statuses. A new Signed off status may need a small change to the tool. | The tool can't find the new status. Then we check that pair by hand. |
| 4.5:1 is enough contrast in the kitchen (AC-1). | It is the WCAG 1.4.3 minimum, and V2 already passes it, so it is a boundary. | Under the heat lamps, teammates misread text that still passes 4.5:1 in AC-3. |
| An allergy ticket has three dishes (AC-1). | The standard order in our regression checklist has three dishes. | Real allergy tickets often have more items, so a ticket does not fit on the screen. |
| 5 items and 10 reads are enough to find misreads (AC-3). | We read every status at least once, in two light settings, and it is short enough for a teammate to repeat. | Results change a lot between teammates, so we need more reads. |
| 50 % brightness with warm Night Shift is close to heat lamps (AC-3). | We can't test under real heat lamps. Our assumption in `analysis.md` says to copy them this way. | A test under real heat lamps gives different misreads. |
| A teammate who has not seen the screen reads like a cook (AC-3). | We have no real cooks to test with. | A real cook reads faster or slower, or makes different misreads. |

## 6. Trade-off

**What we give up:** how many tickets fit on the kitchen display at once. Bigger text makes each ticket taller. So in a rush, normal tickets can get pushed down, and the cooks have to scroll to see them. This costs a little of G-83 Minimize[AllergyHandlingTimeDuringRush], because scrolling takes time.

**Why the stakeholders can accept it:**
- **Antoine** asked for this change himself. The cooks lose some time on normal tickets, but allergy tickets still stay on top (REQ-08), so they are never pushed down. Also, scrolling is only Minor (extra time), while misreading an allergen is how "an allergen reaches a guest", in Antoine's own words.
- **Kayla** is not affected, because the change only touches the kitchen display, not her tablet.
- **Sofia** is helped, because the cook can read her allergen more clearly before starting her plate.

**What we do not give up:** the "stand out, but no constant alarms" decision (C-3). If every status gets a strong colour, the red alarm would stand out less. So we keep red only for "ALLERGY – NOT ACKNOWLEDGED", and the other statuses get their own word and a sign that is not colour.

## 7. Baseline on Prototype V2

_TODO (Yuting; tools and procedures in `docs/a4/tools/README.md`)_

| Criterion | Result on V2 | Passes? | Evidence |
| --- | --- | --- | --- |
