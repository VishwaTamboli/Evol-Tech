# Mini Lead Follow-Up Tracker

A small single-page dashboard for tracking sales leads and their follow-ups.
Built as the TrueValue Developer Intern Test project. **There is no backend** —
all data is stored locally in the browser (see [LocalStorage persistence](#localstorage-persistence)).

## Project overview

The app lets a user keep a list of leads, each with contact details, a status,
and an optional follow-up date. A summary dashboard shows totals at a glance,
and leads whose follow-up date has passed are highlighted as overdue.

## Features

- **Lead CRUD**
  - Add leads via a modal form (Name, Email, Phone, Status, Follow-up Date).
    Name is required, and at least one of Email/Phone is required. Status
    defaults to `New`.
  - Edit any lead with the form pre-filled, using the same validation as Add.
  - Delete a lead after an explicit confirmation dialog naming the lead.
- **Lead fields:** name, email, phone, status (`New`, `Contacted`, `Won`,
  `Lost`), and an optional follow-up date (`YYYY-MM-DD`, stored as `null` when
  unset), plus auto-generated `id`, `createdAt`, and `updatedAt`.
- **Search & filtering**
  - Case-insensitive search by lead name; leading/trailing spaces are ignored.
  - Status filter pills: `All`, `New`, `Contacted`, `Won`, `Lost`.
  - Search and status filter work together (both are applied).
  - "Clear filters" action, a "Showing X of Y leads" result count, and a
    dedicated empty state when no leads match.
- **Dashboard statistics** — Total Leads, New, Overdue Follow-Ups, and Won.
  Statistics are always computed from **all** leads, not the filtered view.
- **Overdue highlighting** — open (`New`/`Contacted`) leads with a follow-up
  date before today are highlighted and counted as overdue. `Won` and `Lost`
  leads are never overdue. "Today" is computed from local date components, not
  UTC, so it matches the user's calendar day.
- **Persistence** — every add, edit, and delete is saved to LocalStorage and
  survives page refreshes.

## Tech stack

| Area      | Technology                                      |
| --------- | ----------------------------------------------- |
| Framework | React 19 + React DOM (`react`, `react-dom`)      |
| Language  | TypeScript (strict, via `tsc -b` in the build)   |
| Build     | Vite 8 with `@vitejs/plugin-react`               |
| Styling   | Tailwind CSS v4 via `@tailwindcss/vite`          |
| Linting   | Oxlint (`npm run lint`)                          |
| Storage   | Browser LocalStorage (no backend/database)       |

Exact versions are pinned in `package.json` / `package-lock.json`.

## Prerequisites

- **Node.js 20.19 or later** (required by Vite 8) — verified working with Node 24.
- **npm** (comes with Node.js).

## Installation

```bash
git clone <repository-url>   # or copy the project folder
cd Evol                      # folder containing package.json
npm install
```

## Commands

| Command           | What it does                                                                 |
| ----------------- | ---------------------------------------------------------------------------- |
| `npm run dev`     | Start the Vite dev server (default: http://localhost:5173)                 |
| `npm run build`   | Type-check (`tsc -b`) and production-build into `dist/`                      |
| `npm run lint`    | Run Oxlint over the project                                                  |
| `npm run preview` | Serve the production build locally (run `npm run build` first)             |

## LocalStorage persistence

- Leads are stored as a JSON array under the key **`mini-lead-tracker:leads`**
  (`STORAGE_KEY` in `src/lib/leads.ts`).
- On startup, `loadLeads()` reads and parses that key; it returns an empty
  array if nothing is stored or the data is invalid, so the app never crashes
  on corrupted storage.
- Every mutation goes through a single `updateLeads()` helper in
  `src/App.tsx`, which updates React state and immediately calls
  `saveLeads()` — so additions, edits, and deletions are persisted right away
  and survive a page refresh.
- Because storage is per-browser and per-origin, data saved on
  `http://localhost:5173` is not shared with other browsers, devices, or ports.
  Clearing site data (or that key) in browser DevTools removes all leads.

## Project structure

```
├── index.html                  # Page entry, title "Mini Lead Follow-Up Tracker"
├── package.json                # Scripts and dependencies
├── vite.config.ts              # React + Tailwind CSS Vite plugins
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
└── src/
    ├── main.tsx                # React root mount
    ├── App.tsx                 # Dashboard layout, stats, search/filter state, CRUD wiring
    ├── index.css               # Tailwind CSS import
    ├── types/
    │   └── lead.ts             # Lead, LeadStatus, LeadInput, StatusFilter types
    ├── lib/
    │   └── leads.ts            # LocalStorage load/save, createLead, isOverdue, local-date helper
    └── components/
        ├── StatCard.tsx        # Dashboard statistic card
        ├── LeadList.tsx        # Leads table (status badges, overdue highlight, actions)
        └── LeadFormModal.tsx   # Shared Add/Edit modal with validation
```

## Known limitations

- **No backend, accounts, or sync** — data lives only in one browser's
  LocalStorage; it is not shared across devices/browsers and is lost if site
  data is cleared. There is no export/import.
- **Search matches name only** — email, phone, and dates are not searchable.
- **Light validation** — name is required and at least one of email/phone must
  be present; email format and phone format are not strictly validated (phone
  is free text, and the form disables native browser validation).
- **No pagination/sorting controls** — all leads render in a single list
  (newest first); this is fine for a small tracker but not a large CRM.
- **Single-page, no routing/auth** — intended as a focused intern-test scope,
  not a multi-user product.
- **No automated tests** — the project ships `build` and `lint` scripts only;
  behaviour was verified manually (add/edit/delete, refresh persistence,
  combined search + filter, stats based on all leads).

## License

Private project (`"private": true` in `package.json`); no license specified.
