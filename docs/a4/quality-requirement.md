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

_TODO (Yuting)_

Write up to five criteria. Copy this block for each criterion.

### AC-n

- **What is measured:** asset or feature, actor, allowed behavior, conditions
- **How the criterion is measured:** repeatable procedure, and whether the check is automated or manual
- **Target:**
- **Minimum acceptable:**
- **Boundary:** what must not change, including another quality that must not get worse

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

_TODO (Ethan, after the selection and section 3)_

| Assumption | Reason | Evidence that would overturn the assumption |
| --- | --- | --- |

## 6. Trade-off

**What we give up:** how many tickets fit on the kitchen display at once. Bigger text makes each ticket taller. So in a rush, normal tickets can get pushed down, and the cooks have to scroll to see them. This costs a little of G-83 Minimize[AllergyHandlingTimeDuringRush], because scrolling takes time.

**Why the stakeholders can accept it:**
- **Antoine** asked for this change himself. The cooks lose some time on normal tickets, but allergy tickets still stay on top (REQ-08), so they are never pushed down. Also, scrolling is only Minor (extra time), while misreading an allergen is how "an allergen reaches a guest", in Antoine's own words.
- **Kayla** is not affected, because the change only touches the kitchen display, not her tablet.
- **Sofia** is helped, because the cook can read her allergen before starting her plate more clearly.

**What we do not give up:** the "stand out, but no constant alarms" decision (C-3). If every status gets a strong colour, the red alarm would stand out less. So we keep red only for "ALLERGY – NOT ACKNOWLEDGED", and the other statuses get their own word and a sign that is not colour.

## 7. Baseline on Prototype V2

_TODO (Yuting; tools and procedures in `docs/a4/tools/README.md`)_

| Criterion | Result on V2 | Passes? | Evidence |
| --- | --- | --- | --- |
