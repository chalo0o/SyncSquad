# SyncSquad — frontend UI prototype

**This is a UI prototype with dummy data.** It is an interactive mock-up of the SyncSquad screens
built for layout and usability review. It is **not** the final product declared in the STACK 2026
proposal (Flutter Web + Firebase) — the Flutter SDK is not installed in this environment, and no
backend, database, authentication or file upload exists in this folder.

- Project: *SyncSquad: Group Schedule Matcher and Contribution Tracker*
- Team: *Jagang Mas? HIHUUU* · Case 1: Smarter Campus and Learning
- Stack used here: **React + Vite + TypeScript + plain CSS** (no Tailwind, no UI kit, no external APIs)

## AI assistance (disclosure)

An AI writing assistant was used to draft and organise the semifinal proposal, and an
**AI coding assistant** was used to help build this React UI prototype — the four screens, their
interactions and the local dummy-data state. The team specified the requirements and reviewed,
tested and corrected all output, and remains fully responsible for the content and implementation.
No AI is used in the product logic itself: schedule matching is a deterministic busy-interval
intersection, and no AI-generated statement is presented as survey or test evidence.

## What is in it

| Screen | What it shows |
| --- | --- |
| **Room** | Step 1 of the journey: mock campus-email sign-in (email + Continue, no password, nothing sent), then join a room with an invite code or create one to get a fake local code. Shows team room *Jagang Mas? HIHUUU* with 4 members and their proposal roles, plus “Continue to schedule”. |
| **Schedule** | Weekly Mon–Sun grid, 08:00–20:00 rows, busy blocks for 4 members (Ichlasul, Raditya, Faiz, Reisyal). Tap a member, then tap a cell to toggle their busy hour. “Show shared free slots” highlights the deterministic intersection of all four busy lists. “Pick this slot” confirms a chosen slot. “Save as weekly template” is a prototype action that keeps the current busy grid in local React state only — confirmation: *Template saved for this week (local only)*. |
| **Tasks** | Micro-task board for one assignment (“Week 3 prototype”): To Do → Claimed → Proof submitted → Done, six dummy tasks each under 2h, with owner, deadline and a mock proof-link field. Claim / submit-proof / mark-done work locally in React state. |
| **Summary** | Per-member counts (claimed, proof submitted, done, hours), a compact table and a “Copy verification link” button that copies a fake `example.com` URL. |

All data is hard-coded in `src/data.ts` or held in React state in the browser tab. Nothing is
saved, uploaded or requested from a server.

**Look and feel:** bright “modern” palette — very light lavender page `#faf8ff`, white surfaces,
dark violet-ink text `#241a3a`, deep purple primary `#6b4fd8`, warm orange secondary `#e08a2e`,
and four distinct muted member colours (purple, orange, teal, magenta) used in the grid bars,
chips and legend. Structured and readable: no gradients, no glow, no images.

**Interactions:** hover/press feedback on tabs, buttons, chips, cards, table rows and grid cells;
drag a member chip onto a schedule cell to mark them busy (click still toggles for keyboard
users); drag task cards between board columns to change status (buttons remain as the accessible
fallback); animated tab and stepper transitions; short auto-dismissing toasts for picked slot,
saved template, joined/created room, task changes and demo reset; Summary numbers count up and
pulse when a task changes.

**One connected flow:** shared demo state (sign-in, room code, busy grid, picked slot, task list)
lives in `App.tsx`, so Room → Schedule → Tasks → Summary read as one journey. The header’s
*Reset demo* control clears it all and returns to the Room tab. Everything stays local to the
browser tab — no persistence.

## Run it

```bash
npm install
npm run dev -- --host 127.0.0.1
```

Then open **http://127.0.0.1:5173/**.

Other commands:

```bash
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build locally
```

## Honest status

- Prototype only: no Firebase, no API contract integration, no real verification service.
- Step 1 (sign in and join a team room) is **mocked**: no campus SSO, no password, no room is
  created or looked up anywhere — the invite code and roster live in tab memory.
- The weekly template action is a prototype feature held in React state; it is not persisted after
  the tab is closed.
- The link shown on the Summary screen is a placeholder on `example.com`.
- In the proposal, authentication and the timetable grid had just started, and the task board and
  contribution summary were still in development — treat this folder as the design/dummy-data
  stage, not as completed features.
- Final integration (schedule-matching logic, APIs, auth, proof storage) belongs to the backend
  teammates; this code is meant to be re-wired against that API contract later.
