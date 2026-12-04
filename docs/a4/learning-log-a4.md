# Learning Log, Assignment 4

## 1. Change Impact and Prioritization (group)

For CR-1 (allergy text is unreadable from the station) and CR-3 (the kitchen button should be clicked by the responsible person), we decided that they were change of intent as the spec doesn't address anything about readability and accepts the risk of role-picking on purpose. We decided CR-4 (typing reasons is too slow) was a change of approach, because REQ-11 requires a reason but doesn't necessarily require typing. CR-2 (tablet status is stale) was not a defect because V2 still satisfies REQ-12's 5 seconds.

To rank the requests, we checked the likelihood and seriousness of each request, evaluated the side effects, discussed whether it could be built in the prototype, and measured the scope of code change. We also did pairwise comparison and found out that CR-1 conflicts with CR-3, CR-3 conflicts with CR-4, CR-1 and CR-4 support each other, and CR-3 partially depends on CR-2. The resulting rank was CR-1, CR-3, CR-4, and CR-2, and we chose CR-1. CR-1 had high likelihood and major criticality, and it was the only request that could be fully built and measured with a one-screen CSS and markup change.

We had the hardest disagreement while deciding the criticality of CR-1. We tried to resolve it by discussing and imagining various scenarios. Then we looked at the expediter's plate check (REQ-14). If expediter doesn't sign off the plate but plate was already cooked, that causes significant delay. This specific scenario made us lean towards major criticality.

## 2. Quality Requirement and Acceptance Criteria (group)

We turned Antoine's complaint into G-90 softgoal that the allergy details should be readable from the station and came up with the following acceptance criteria with quantitative metrics:

- AC-1: The allergen and status should be at least 16 arcmin (ideally 20 arcmin) when seen from 2m.
- AC-2: Each of the 5 statuses should have distinctive word and a sign that isn't color, and any pair shouldn't look similar.
- AC-3: Reading the details aloud from the station should not result in any allergen misreads.

The assumptions that mattered most were that the station is at 2m distance, that the display is a 24-inch 1080p screen, and that we measure font size rather than capital height. We were assuming dimensions and constraints of the actual kitchen and station, which is critical for ensuring the UI works in a real environment too. These assumptions came with a trade-off that the screen could fit fewer tickets than V2. We accepted the trade-off because allergy tickets usually stay on top and red was reserved for the unacknowledged allergy alarm. The baseline (V2) failed all 3 criteria, so no criterion had to be revised.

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

### Ethan Lee, discarded

I had one agent run that took about an hour. I experienced no challenge during most stages, but several problems occurred during the validate stage:

- Our `ac1()` tool measured "severe allergy" instead of the allergen. The agent had moved the allergen into its own element. I found this problem from the output of `ac1()`. I think is a maintenance problem because the app or requirement was not the fault, but it was our measuring tool. So instead of using `ac1()`, I measured the allergen element directly by targetting `[data-testid="kitchen-allergen"]`. I also thought other modes might have similar issues as we share the tool, and Steven did hit the same problem and measured `.allergen-line` by hand on his branch.
- The font size criterion passed, but the capital height was 14.8 arcmin, which is below our threshold of 16. I found this problem from the report of `ac1()`. I think this is a requirements problem because the code did satisfy our criteria, but the criteria was measuring font size not character height. So I recorded both font size and capital height measuremtns in my AC-1 result.

I had no intervention. The probe result was this: 1 yes, 1 mostly, 2 partly, 1 no. The probe found the size (44px), the minimum, and 4 boundaries, but couldn't find the real target size, why it was chosen, the trade-offs, and 4 boundaries.
My mode preserved the code, tests, and comments. It removed the specs, constitutionm, and all of docs.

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
