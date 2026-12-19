# Folio

**A student study-planning and collaboration prototype** developed for a Human–Computer Interaction (HCI) project.

Folio brings university schedules, course materials, tasks, study sessions and simulated student collaboration into one responsive interface. It is a self-contained, client-side application built with TypeScript, HTML and CSS.

## Quick start

1. Clone or download the repository.
2. Open [`dist/index.html`](dist/index.html) in a modern browser (Chrome recommended).
3. Explore the dashboard or import the example timetable in [`examples/University_Timetable.csv`](examples/University_Timetable.csv).

The prebuilt HTML is self-contained; installation and a backend are not required.

## Features

- Dashboard, timetable and study planner with scheduling and conflict handling.
- CSV and supported text-layer PDF timetable import.
- Course workspaces with personal, official and student-created resources.
- Community discussions, replies, reputation and saved materials.
- Simulated private messages and study invitations.
- Focus timer with session logging.
- Three languages, light/dark themes and responsive layouts.
- Local browser persistence (subject to browser storage permissions).

## Project structure

| Path | Purpose |
| --- | --- |
| `src/` | TypeScript application, HTML shell and CSS |
| `dist/` | Ready-to-run, self-contained HTML build and compiled JavaScript |
| `examples/` | Example timetable CSV |
| `tests/` | Unit, regression and browser QA scripts |
| `build.cjs` | TypeScript compilation and HTML bundling |
| `package.json` | Development dependencies and commands |
| `index.html` | GitHub Pages entry point forwarding to the supplied build |

## Development

Requires Node.js, npm and the TypeScript development dependency.

```sh
npm install
npm run build
npm test
npm run lint
```

For browser regression tests, install Python, Playwright and Chromium. The supplied Python scripts expect Chromium at `/usr/bin/chromium`.

```sh
python -m pip install playwright
python tests/qa12.py
python tests/theme_layout11.py
python tests/dashboard13.py
```

The PDF integration tests require the original matching timetable PDFs as arguments; these PDFs are **not included** in this repository. For example:

```sh
node tests/v5.cjs path/to/matching-timetable.pdf
python tests/final_browser.py path/to/matching-timetable.pdf
```

Each PDF test expects the corresponding original timetable layout, not an arbitrary PDF. The dashboard QA script writes screenshots to `/mnt/data/`; create that directory or adjust its output path for your system.

### Publication QA

The supplied build passed `node tests/unit.cjs` (11 groups) and `node tests/v4.cjs`. The inline CSS and JavaScript in the distributed HTML match the source stylesheet and bundled JavaScript exactly. The PDF regression tests could not be verified without the missing fixtures. Recompilation and Chromium QA require the appropriate compiler and working browser installation.

## Deployment

GitHub Pages can serve the repository's `main` branch from `/ (root)`. Its root HTML forwards to `dist/index.html`, so the original build and source layout remain intact.

## Prototype walkthrough and limitations

Open `dist/index.html` directly in Chrome or another modern browser. No installation or server is required for this demonstration. For local persistence, open the actual downloaded HTML in a browser rather than an embedded preview; some environments disable local storage.

## Demo path
1. Home → Import timetable. Choose a supported university PDF, faculty and TD/TP group, then review and confirm.
2. Community → Algorithms and Programming languages (the timetable label is preserved; the example discussion subject is Machine Learning). See visible replies, open a conversation, or reply to a specific student.
3. Study Materials → student-created or official-source section. Open a resource, review comments and reputation, and use Study now or Add to study plan.
4. Messages → choose a contact, write a local message or add a study invitation.
5. Focus Room → choose a subject, start a 25/50-minute work session or a 5-minute break. Pause, resume, finish and log actual elapsed focus time. Friend activity is illustrative.

All example people, conversations, material content, votes and friend activity are fictional. User actions are local; no messages or invitations are transmitted. No authentication or live multi-user backend is implemented. Official-source uploads require declared provenance but are not automatically verified. Unknown courses receive general discussion examples. PDF support is layout-specific and requires a text layer; inspect the import preview before confirming. The planner and existing import implementation are retained from v7.

## Original QA and integration coverage
`npm run build` uses TypeScript to generate a self-contained HTML and JavaScript in `dist`. `npm test` runs the original scheduling/model and render tests. `tests/final_browser.py` runs the final Chromium integration test with the matching university PDF (requires Playwright and Chromium). The browser test covers faculty/group import, visible Machine Learning replies, reply-to-specific-comment, local messaging, timer countdown/pause/logging, dark theme, material discussion replies and mobile overflow.

## Final 8.1 — course workspace
My Courses opens a dedicated workspace with personal documents, professor/official materials, and student/additional materials. Course uploads are private to the local workspace, not posted to Community. Community materials are shown directly with existing reputation and save controls. Up to 10 files per upload, 25 MB per file. Blob storage uses IndexedDB, with small-file localStorage and session-memory fallbacks; persistent access depends on browser permissions. Text/image previews and original-file downloads are available. No server or verification of official sources is provided.

## QA 12
Shared theme tokens, calendar and navigation surfaces, form contrast, responsive task and chat layouts, reduced motion and focus states. Automated Chromium checks cover ten destinations at five widths in both themes; no page-level horizontal overflow or JavaScript errors in those checks. Existing unit and theme regression tests pass. This is not exhaustive visual or multi-user testing.

## Update 8.2 — Calendar sessions and message attachments
- **Calendar → Add calendar session** creates a dated, one-off session with subject, title, type, location, lecturer and start/end times. The session appears in day/week/month views, can be edited or deleted, and reserves time for the workload conflict planner. Imported weekly lessons remain unchanged.
- **Messages → paperclip** attaches one local file (up to 10 MB) with optional message text. The chat shows a clickable file card; supported images and text files offer an inline preview, and all files can be downloaded. Attachments are stored in browser IndexedDB when permitted, with small-file local storage or session-only fallback.
- **Privacy:** Chat files are not uploaded to a server and cannot be received by another student; conversations remain local simulations. Browser storage may be unavailable in restricted previews.
- `tests/features_browser.py` checks manual session create/edit/delete, imported timetable separation, workload integration and file selection/preview/download in light and dark modes (requires Playwright and Chromium).
