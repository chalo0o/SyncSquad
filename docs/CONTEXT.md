# SyncSquad Frontend — role context (Ichlasul Amal, Frontend & UI/UX)

Source: STACK 2026 semifinal proposal v4 + team jobdesk.

## What this folder is
An interactive **UI prototype** with dummy data, built with React + Vite + TypeScript. It is explicitly NOT the final Flutter Web product declared in the proposal. Label simulated data clearly in the UI.

## Owner's responsibilities (from the proposal)
- Flutter Web interface, mobile-first responsive design
- Timetable grid & heatmap (weekly busy-hours grid, reusable template, shared free-slot highlight)
- Micro-task board and contribution-summary screens
- Usability testing / usability passes

## Dependencies (do not re-implement here)
- Raditya: database schema + API contract, schedule-matching (busy-interval intersection) logic
- Reisyal: Firebase Auth, deployment, verification-link service, access control
- Faiz: task board, proof-upload, summary APIs
- Start from design + dummy data; integrate with the API contract later.

## Prototype status (updated 2026-11-28, palette C applied)
Visual direction chosen by iChal from browser mockups: bright modern — light lavender page, violet ink, purple `#6b4fd8` primary, orange `#e08a2e` secondary, four muted member colours. Interactions include hover/press feedback, drag member onto schedule cells, drag task cards between columns, animated tab/stepper transitions, and auto-dismissing toasts. Still a dummy-data prototype; no backend.

## Prototype status (earlier slice)
Screens in the local prototype: Room (mock sign-in + invite-code team room), Schedule (grid + shared-free highlight + local "Save as weekly template"), Tasks (claim/proof board), Summary (contribution table + mock verification link). All are dummy-data UI review artifacts, not completed proposal features.

## Milestones
- Week 1: timetable grid + heatmap (grid visual, reusable template, shared free-slot overlay)
- Week 2: micro-task board + proof upload (create, claim, deadline, proof link/screenshot)
- Week 3: contribution summary + fixes from the two-week trial

## Progress honesty (must be reflected anywhere progress is described)
At proposal submission: authentication and timetable-grid foundations had just begun; schedule-matching logic specified and partially implemented; micro-task board and contribution summary still in development. Planned features must not be presented as completed.

## Final Day work likely owned by this role
Resolve usability issues found in the pilot; help integrate the end-to-end flow (schedule matching → proof submission) from the UI side.

## Definition of done (from jobdesk)
Feature works against the API contract, reviewed by at least one teammate before merge, tested, documented; branch `feature/<nama-fitur>`; no secrets in repo; synthetic/authorised data only.
