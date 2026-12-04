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


### Yuting Wang, accumulated

I kept `specs/001-allergy-order-round-trip/` completely frozen and writing only the new changes and invariants into `specs/002-kitchen-legibility/`. The run had several bumps during implementation and validation:

- The agent removed the red ticket edge unprompted and guessed the wrong "standard order." Caught during live diff review. These are implementation defects guessing domain rules instead of checking `specs/001`. I corrected the order and required a spec-first restore of the red edge.
- The agent asked whether "34 / 42 px" meant CSS font size or glyph height and how to mark elements for `measure.js`. `severity`, `traces`, and `seat` stayed too small despite `AC-1`–`AC-3` passing. Caught via Step 4 questions and Step 5 visual checks. These are requirements issues because `specs/002-kitchen-legibility/` omitted metric definitions. I clarified the metric/hooks in Step 4 and logged the `AC-1` gap in Step 5.
- `specs/002-kitchen-legibility/` included `REQ-23` and a display-only "Signed off" label, but `G-90` and `REQ-23` never reached the goal model or traceability matrix. In Step 5, the allowed-text list was stale, the 16/20 arcmin trade-off rationale never reached the branch, `C-13` had two meanings across files, and `B-5` contradicted `CH-3`. Caught via Step 4 review and Step 5 audits. These are maintenance issues from isolating deltas without syncing shared docs. I declined goal-model edits in Step 4 and logged the drift in Step 5.

I intervened to enforce boundaries and clarify underspecified rules. My mode preserved the frozen specs/001 baseline, passing AC-1–AC-3 targets, and isolated delta specs. It lost the arcmin trade-off rationale and secondary field sizing. It duplicated or left in contradiction cross-file IDs, conflicting rules, unlinked traceability docs, and stale fixtures.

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
  Human judgment was needed anywhere domain risk, operational trade-offs, or scope boundaries were involved:
  - There are tasks that require understanding for how an actual kitchen operates. For example, deciding that CR-1 and CR-3 were changes of intent and mapping out how the CRs conflicted or depended on one another.
  - There are decisions agents cannot make on it own. For example, picking the 2m viewing distance, 24-inch 1080p screen, and 16/20 arcmin thresholds.
  - We had to step in when the agent tried to run out-of-scope directory listings, Chrome checks, and goal-model edits. For example, it deleted the red ticket edge unprompted, guessed the wrong "standard order".

- On each branch, where would a new teammate, or a new agent session, find the truth about how the system is supposed to behave?
  - Living spec: In the updated `spec.md` alongside the code and tests, since existing requirements were edited in place.
  - Accumulated changes: Only by reading both `specs/001-allergy-order-round-trip/` and `specs/002-kitchen-legibility/` together with the code. Tracking docs alone are unreliable because some never reached the goal model or traceability matrix and the 16/20 arcmin rationale was omitted.
  - Discarded spec: Only in the code, tests, and inline comments, since all specs, the constitution, and `docs/` were deleted. Ethan's probe (1 yes, 1 mostly, 2 partly, 1 no) showed that concrete values like `44px` and the minimum size remain visible, while half the boundary rules are lost.

- What will the next change request cost under each mode? What will the tenth change request cost?
  *(These are projections from our CR-1 run rather than measured results.)*
  - Living spec: The next CR should have low-to-moderate cost—updating one `spec.md` without breaking existing rules or test selectors. By the tenth CR, cost would likely stay moderate if reviewed carefully, though silent drift or internal contradictions remain a risk.
  - Accumulated changes: The next CR would likely have moderate cost since someone has to read the old delta folders, write a new one, restate key rules, and update tracking docs by hand. By the tenth CR, cost would likely be high from piecing together ten separate folders with growing ID collisions and conflicting rules.
  - Discarded spec: The next CR has low upfront spec effort, though a human must re-explain domain rules and verify test selectors. By the tenth CR, risk and cost would likely be very high because institutional memory disappears and new edits can silently undo past trade-offs.

- Under what project conditions would the group choose each mode?
  - Living spec: Active, long-lived products where requirements evolve continuously and the team needs a single source of truth.
  - Accumulated changes: Regulated, audited, or contract-driven projects where original baselines must stay untouched.
  - Discarded spec: Short-lived prototypes or urgent exploratory work where speed is the main focus.

- What evidence from your work would the group show management to argue for or against adopting a single mode across the company?
  - Against forcing one mode everywhere: Every mode traded one failure mode for another, and our runs also used different agent reasoning effort. Still, clear structural trade-offs showed up:
    - Discarded spec took ~63 minutes for implementation plus ~30 minutes for checking with zero interventions, but only 1 of 5 probe answers was completely right. It loses half the boundary rules.
    - Accumulated changes kept `specs/001` byte-identical and met `AC-1`–`AC-3`, yet demanded heavy boundary-gating. It left duplicate IDs, a stale allowed-text list, and missing rationale.
    - Living spec kept one unified spec, yet still hit shared tool and metric problems.
  - Our biggest issues—missed fields came from underspecified acceptance criteria and unmaintained measurement scripts. Management should match the mode to project lifecycle while enforcing shared guardrails such as versioned rationale records and metric contracts between specs and test tools.