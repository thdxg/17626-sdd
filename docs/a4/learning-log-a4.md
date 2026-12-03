# Learning Log, Assignment 4

## 1. Change Impact and Prioritization (group)

We classified each request by comparing the behavior of V2 and the spec. We decided CR-1 (allergy text is unreadable from the station) and CR-3 (the kitchen button should be clicked by the responsible person ) were change of intent, because the spec doesn't address anything about readability and accepts the risk of role-picking on purpose. We decided CR-4 (typing reasons is too slow) was a change of approach, because REQ-11 requires a reason but doesn't necessarily require typing. CR-2 (tablet status is stale) was not a defect because V2 satisfies REQ-12's 5 seconds. We checked the likelihood and seriousness of each request, evaluated the side effects, discussed whether it could be built in the prototype, and measured the scope of code change. We also did pairwise comparison and found out that CR-1 conflicts with CR-3, CR-3 conflicts with CR-4, CR-1 and CR-4 support each other, and CR-3 partially depends on CR-2. We ranked the requests, and the order was CR-1, CR-3, CR-4, and CR-2. We chose CR-1 because it was a change of intent with high likelihood and major criticality, and it was the only request that could be fully built and measured with a one-screen CSS and markup change. The hardest disagreement was deciding whether CR-1 had major or minor criticality. To resolve the disagreement, we looked at the expediter's plate check (REQ-14). The expediter's plate check catches a wrong plate, so counting it would make the worst case a remade plate. We decided to go with major because the expediter's plate check only happens after the plate is cooked, and the cook still can't read the allergen while cooking.

## 2. Quality Requirement and Acceptance Criteria (group)

We took the following steps to turn Antoine's complaint into numbers:

1. We turned his words into the softgoal G-90.
2. We turned the softgoal into the behavior that a cook at the station can read each allergen and status.
3. We came up with 3 criteria.

The criteria were:

- AC-1: The allergen and status should be at least 16 arcmin seen from 2 m, with 20 arcmin as the target.
- AC-2: Each of the 5 statuses should have its own word and a sign that isn't color, so any pair can be distinguished from each other.
- AC-3: A read-aloud test from the station should not result in any allergen misreads.

We needed a viewing angle because WCAG couldn't measure the request. V2 already passed the contrast rule, and WCAG had no rule for viewing distance, so we used ANSI/HFES text sizes as a proxy and checked it with a person reading aloud. The assumptions that mattered most were the 2 m distance, the 24-inch 1080p screen, and measuring font size rather than capital height. However, these came with a trade-off that the screen could fit fewer tickets. We accepted the trade-off because allergy tickets usually stay on top and red was reserved for the unacknowledged allergy alarm. The baseline (V2) failed all 3 criteria, so no criterion was revised.

## 3. Maintenance Mode Observations (each member)

Copy this block for each member.

### Member name, mode

Report every significant challenge or error you observed while the agent worked under your mode. No minimum number applies. For each challenge or error, explain:

- What happened, and at which stage (specify, plan, implement, validate).
- How you detected the problem.
- Whether the problem was an implementation defect, a requirements issue or a maintenance issue, and why you think so.
- What you did in response.

A run with few problems, or with none, is a valid finding. In that case, describe the checks you ran to look for problems and explain why you believe the mode handled this change well.

Then summarize your intervention notes and probe results. State what your mode preserved, and what your mode lost, duplicated or left in contradiction.

## 4. Mode Comparison (group)

| Measure                            | Living spec | Accumulated changes | Discarded spec |
| ---------------------------------- | ----------- | ------------------- | -------------- |
| Acceptance criteria met            |             |                     |                |
| Regressions found                  |             |                     |                |
| Interventions, by knowledge source |             |                     |                |
| Maintenance issues found           |             |                     |                |
| Probe answers correct, out of 5    |             |                     |                |
| Time spent                         |             |                     |                |

State which branch the group selected and why. Argue whether a particular mode was best or whether the modes were equivalent, citing differences in the table and specific observations from Section 3. Each mode was tried once, by a different person. Explain which differences the group attributes to the mode and which differences could come from other causes, such as a member's prompting or run-to-run variation in the agent. A member who disagrees with the group's conclusion records the dissent here.

## 5. Reflection (group)

- Which decisions in this assignment required human judgment rather than the agent's judgment?
- On each branch, where would a new teammate, or a new agent session, find the truth about how the system is supposed to behave?
- What will the next change request cost under each mode? What will the tenth change request cost?
- Under what project conditions would the group choose each mode?
- What evidence from your work would the group show management to argue for or against adopting a single mode across the company?
