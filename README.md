# 17-626 Spec-Driven Development (Assignments 3 and 4)

**Allergy Order Round Trip.** A prototype for a 90-seat bistro that carries a guest's food allergy from the table to the kitchen and back. It has two screens: a **server tablet** and a **kitchen display**. Both use mock dish data and share state between two tabs of one browser, with no backend.

We built it with [GitHub Spec Kit](https://github.github.io/spec-kit/): goal model → spec → plan → tasks → implementation. Then we evaluated Prototype V1 and revised the spec for V2. In Assignment 4 we implemented one change request three ways (living spec, accumulated changes, discarded spec) and selected the living-spec branch as V3.

## Deliverables

| # | Deliverable | Link |
|---|---|---|
| 1 | GitHub Version 1 (goal model, spec, Spec Kit artifacts, source) | [`v1`](https://github.com/thdxg/17626-sdd/tree/v1) |
| 2 | GitHub Version 2 (revised goal model, spec, Spec Kit artifacts, source) | [`v2`](https://github.com/thdxg/17626-sdd/tree/v2) |
| 3 | Prototype V1 URL | https://17626-sdd-v1.vercel.app/ |
| 4 | Prototype V2 URL | https://17626-sdd-v2.vercel.app/ |
| 5 | Requirements Analysis and Learning Log | [`docs/learning-log.md`](docs/learning-log.md) |

Supporting documents for deliverable 5:
- [`docs/goal-model.md`](docs/goal-model.md): team goal model, sprint scope, goal relationships, conflict decisions, and the V2 and V3 changes
- [`docs/traceability.md`](docs/traceability.md): Requirements Traceability Matrix (interview evidence → goal → REQ → code → status) for V1, V2 and V3
- [`docs/initial-spec.md`](docs/initial-spec.md): the initial requirements (REQ-01 to REQ-22) before Spec Kit

## Assignment 4

We analyzed the change request packet, selected A4-CR-1 (Antoine: the allergy details on the kitchen display can't be read from the station), and implemented it three times, one spec maintenance mode per member. The group selected the living-spec branch as V3. The group analysis is in [`docs/a4/`](docs/a4/).

| # | Deliverable | Link |
|---|---|---|
| 1 | Mode branches | Steven Chen, living spec: [`a4-living-kuanwen-c`](https://github.com/thdxg/17626-sdd/tree/a4-living-kuanwen-c) (selected as V3)<br>Yuting Wang, accumulated changes: [`a4-accumulated-ytw-wyt`](https://github.com/thdxg/17626-sdd/tree/a4-accumulated-ytw-wyt)<br>Ethan Lee, discarded spec: [`a4-discarded-ethan`](https://github.com/thdxg/17626-sdd/tree/a4-discarded-ethan) |
| 2 | Prototype V3 URL | https://17626-sdd-v3.vercel.app/ (source: tag [`v3`](https://github.com/thdxg/17626-sdd/tree/v3)). V2 stays deployed at https://17626-sdd-v2.vercel.app/ |
| 3 | Change Request Analysis | [`docs/a4/analysis.md`](docs/a4/analysis.md) |
| 4 | Quality Requirement and Evidence | [`docs/a4/quality-requirement.md`](docs/a4/quality-requirement.md)<br>Evidence: [living](docs/a4/evidence-living.md), [accumulated](docs/a4/evidence-accumulated.md), [discarded](docs/a4/evidence-discarded.md)<br>Session logs: [living](docs/a4/session-logs-living/), [accumulated](docs/a4/session-logs-accumulated/), [discarded](docs/a4/session-logs-discarded/) |
| 5 | Traceability Matrix | [`docs/traceability.md`](docs/traceability.md), Version 3 section (REQ-23) and the Change Request column |
| 6 | Learning Log | [`docs/a4/learning-log-a4.md`](docs/a4/learning-log-a4.md) |

Supporting documents: [`regression-checklist.md`](docs/a4/regression-checklist.md) (the V2 behaviour each branch must keep), [`v2-baseline-data.md`](docs/a4/v2-baseline-data.md), and [`tools/`](docs/a4/tools/) (measurement scripts and screenshots).

## Trying the prototype

1. Open the prototype URL in **two tabs of the same browser**.
2. In one tab, pick **Server**. In the other, pick **Station lead** or **Expediter**. You can switch roles at any time with "Change role".
3. On the server tablet, record an allergy for a seat, add dishes and send the order. Then acknowledge, confirm or reject, and sign off on the kitchen display, and watch the status change on the tablet.
4. "Reset demo data" restores the mock data in every open tab.

The screens share state only within one browser (spec assumption A-10). A second device or browser won't see the same orders.

## What changed from V1 to V2

We evaluated V1 against every acceptance scenario ([`docs/traceability.md`](docs/traceability.md)). Four findings were requirements issues, not code defects, so we changed the spec first ([Clarifications, Session 2026-11-17](specs/001-allergy-order-round-trip/spec.md#session-2026-11-17-v2-from-the-v1-evaluation)), then the plan and tasks (Phase 11 of [`tasks.md`](specs/001-allergy-order-round-trip/tasks.md)), then the code. The requirement IDs did not change.

| REQ | V1 | V2 |
|---|---|---|
| REQ-10 | A dish that lists the seat's allergen (walnut salad for a tree-nut seat) could be confirmed and reach "OK to serve" | The kitchen gets no "Confirm" for that dish, only "Cannot confirm" with a reason. New success criterion SC-008 |
| REQ-20 | Chef-approved changes were shown as text only (SHOULD) | Now MUST. The server picks one change, and the kitchen ticket shows it. The kitchen still cannot confirm the dish, because the dish record does not say the change removes the allergen (conflict C-12) |
| REQ-06 | The server recorded whether traces matter, but the kitchen never saw it | Each allergy item on the kitchen display shows "Traces: yes" or "Traces: no" |
| REQ-08 | An allergy ticket dropped to its sent-time place once acknowledged | It stays above normal tickets until every allergy item is signed off or marked "Cannot confirm" |

The goal model was updated to match (G-25, G-30, G-32, new G-89; see [`docs/goal-model.md`](docs/goal-model.md)). Compare the two versions: [`v1...v2`](https://github.com/thdxg/17626-sdd/compare/v1...v2). What we learned from these changes is in the learning log, [Section 3](docs/learning-log.md#3-revisions-and-learning).

## What changed from V2 to V3

A4-CR-1 (Antoine): at the station, cooks could not read the allergen from 2 m, and some status words looked alike. On the living-spec branch the spec was revised first ([Clarifications, Session 2026-12-02](specs/001-allergy-order-round-trip/spec.md#session-2026-12-02-a4-cr-1-living-spec)), then the plan and tasks, then the code.

| REQ | V2 | V3 |
|---|---|---|
| REQ-23 (new, MUST) | The allergen and the status word were 16 px (7.6 arcmin from 2 m), and a signed-off item still read "Confirmed" | The allergen and the status word are 42 px (20.1 arcmin from 2 m). Each of the five statuses has its own glyph and border, so no two look alike without colour, and a signed-off item reads "Signed off" on the kitchen display. The tablet is unchanged |

New soft goal G-90, success criteria SC-009 to SC-011, assumptions A-11 to A-14 and conflict C-13 are in the spec. Compare the two versions: [`v2...v3`](https://github.com/thdxg/17626-sdd/compare/v2...v3).

## Repository structure

```
frontend/                              # Prototype source (Vite + React + TypeScript)
specs/001-allergy-order-round-trip/    # Spec Kit artifacts: spec, plan, research, data model, contracts, tasks
.specify/                              # Spec Kit templates, scripts, and the project constitution
docs/
├── goal-model.md                      # Goal model and decisions (diagrams in docs/goal-model/)
├── traceability.md                    # Requirements Traceability Matrix
├── learning-log.md                    # Requirements analysis and reflection
├── initial-spec.md                    # Initial requirements
└── a4/                                # Assignment 4: analysis, requirement, evidence, session logs, tools
README.md
```

Run locally:

```bash
cd frontend
npm install
npm run dev      # development server
npx vitest run   # tests; each test name starts with its REQ ID
```

## Roles and Responsibilities

We split the work into three leads, one per stage of the Spec Kit cycle. Each lead owned one stream of work and reviewed the others' hand-offs. All three of us met to lock the sprint scope and the conflict decisions, and to pick the V2 changes from the V1 observations. Each member wrote their own answers to the reflection questions in the learning log, without AI help.

**Steven Chen, Requirements lead (goal model and spec)**
- Merged the three individual goal models into the team goal model and drafted the sprint scope (core, user-facing, uncertain goals) with its justification.
- Wrote `docs/goal-model.md` and updated the goal model to show the sprint scope.
- Wrote the constitution and the specification: goals, REQ IDs, acceptance scenarios, assumptions, edge cases and conflict decisions.
- Reviewed the plan and tasks for drift from the spec and signed them off. Reviewed the V1 code PR.
- Revised the spec and goal model for V2 from the V1 evaluation (spec first, then behaviour), keeping unresolved conflicts such as C-12.
- Wrote learning log Section 1 and the "goal model changes" part of Section 3.

*Assignment 4, living spec mode*
- Drafted Steps 1–2 of the change request analysis and quality requirement sections 1–6, including the font-size vs. capital-height explanation in section 5.
- Implemented A4-CR-1 on [`a4-living-kuanwen-c`](https://github.com/thdxg/17626-sdd/tree/a4-living-kuanwen-c) (spec first, then plan, tasks and code), ran the AC-3 read-aloud, and wrote `docs/a4/evidence-living.md`. The group selected this branch as V3.
- Added O-8, C-14 and C-15 to the goal model.
- Wrote his part of learning log Section 3 and drafted Section 4 (mode comparison).

**Ethan Lee, Build lead (repository, plan, prototype)**
- Created the repository, added the team, installed Spec Kit, and tested the Spec Kit workflow on a dummy spec.
- Reviewed the spec for buildability (added assumption A-10, shared state between two tabs).
- Ran Spec Kit `plan`, `tasks` and `implement` for V1, then reviewed, fixed and verified the output (build, lint, 202 tests, browser checks). Deployed and tagged V1.
- Updated the plan and tasks from the revised spec, implemented V2 (241 tests), deployed it to a separate URL, walked through it in two tabs, and tagged V2.
- Wrote the "prototype changes" part of learning log Section 3 and the README.

*Assignment 4, discarded spec mode*
- Added the A4 kit, started `docs/a4/analysis.md` (code check, side effects, feasibility, pairwise comparison), and wrote the measurement tools (AC-1 helper, colour-free AC-2 check, five-status setup).
- Implemented A4-CR-1 on [`a4-discarded-ethan`](https://github.com/thdxg/17626-sdd/tree/a4-discarded-ethan), ran the fresh-session probe, and wrote `docs/a4/evidence-discarded.md`.
- Merged the selected branch as V3, deployed it beside V2 (V2 pinned to its own branch), tagged `v3`, and updated the README, the traceability matrix and the goal model for V3.
- Wrote his part of learning log Section 3 and drafted Sections 1 and 2.

**Yuting Wang, Evaluation lead (traceability and evaluation)**
- Compared the conflicts in the three Assignment 2 goal models to inform the sprint scope.
- Built the Requirements Traceability Matrix (`docs/traceability.md`) from the goal model and REQ IDs.
- Reviewed the spec for testability and raised the issues that became the V2 changes.
- Wrote the V1 evaluation checklist from the acceptance scenarios, and learning log Section 2.

*Assignment 4, accumulated changes mode*
- Rated likelihood and criticality and listed affected requirements in Step 1, drafted the assumptions, and wrote the regression checklist and the V2 baseline (quality requirement section 7).
- Implemented A4-CR-1 on [`a4-accumulated-ytw-wyt`](https://github.com/thdxg/17626-sdd/tree/a4-accumulated-ytw-wyt) in a new feature directory, wrote the Playwright regression script, and wrote `docs/a4/evidence-accumulated.md`. Also read the screen for the AC-3 check of the discarded branch.
- Wrote her part of learning log Section 3 and drafted Section 5 (reflection).
