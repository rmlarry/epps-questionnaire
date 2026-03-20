# EPPS Questionnaire App

## What This Is

A self-contained, single-HTML-file web application for administering the Edwards Personal Preference Schedule (EPPS) — a 225-question A/B forced-choice psychological assessment. Designed so an admin assistant can email the file to assessment-takers with zero infrastructure.

## Architecture

- **Single file**: `epps-questionnaire.html` contains all HTML, CSS, and JavaScript (~995 lines)
- **No build step, no server, no dependencies to install** — just open in a browser
- **SheetJS (XLSX)** loaded from CDN (with cdnjs fallback) for Excel export
- **localStorage** for persistence — answers survive browser close/reopen

## Key Concepts

### Three-Screen Flow
1. **Welcome** (`#screenWelcome`) — directions, optional name entry, resume indicator
2. **Quiz** (`#screenQuiz`) — one-question-at-a-time card UI with auto-advance
3. **Review** (`#screenReview`) — 225-cell grid showing all answers, click-to-jump, export button

### Data Model
- Answers stored in localStorage under key `epps_answers_v2` as JSON: `{"1":"A","2":"B",...}`
- Name stored under key `epps_name` as JSON: `{"first":"...","last":"..."}`
- All question keys are strings (e.g., `"1"` not `1`) — this is intentional to avoid type mismatch bugs

### Excel Export Grid Layout
The exported `.xlsx` matches the original EPPS answer sheet layout:
- **Question columns** (0-indexed): B=1, E=4, H=7, K=10, N=13, Q=16, T=19, W=22, Z=25, AC=28, AF=31, AI=34, AL=37, AO=40, AR=43
- **Answer columns**: adjacent (C=2, F=5, I=8, ...)
- **Row bands** (1-indexed): 9-13 (Q1-75), 16-20 (Q76-150), 23-27 (Q151-225)
- 15 question columns x 5 rows per band x 3 bands = 225 questions

### Branding
- Essex by Keystone Partners — navy (#1a2744) / gold (#c9a84c) color scheme
- CSS custom properties defined in `:root` for easy theming

## Important Patterns

- Question data is the `Q` array: `[questionNumber, "Statement A", "Statement B"]`
- All localStorage reads are wrapped in try/catch for resilience
- The `clearAll()` function clears both answer and name data, resets UI, returns to welcome screen
- Export builds Excel from scratch using `XLSX.utils.aoa_to_sheet()` — does NOT use an embedded template
- Keyboard shortcuts (A/B to answer, arrow keys to navigate) only fire on the quiz screen and not while typing in inputs

## Common Tasks

- **Change branding**: Edit CSS custom properties in `:root` and the `.brand-header` HTML
- **Modify questions**: Edit the `Q` array (lines ~491-717). Format: `[num, "Statement A", "Statement B"]`
- **Change Excel layout**: Modify `qCols` and `rowBands` in `exportExcel()`
- **Adjust auto-advance delay**: Change the `250` ms timeout in `selectChoice()`

## Testing

See `tests/` directory. Tests use a browser-based approach since this is a single HTML file with no module system. Key areas to test: localStorage persistence, answer counting, Excel export structure, navigation edge cases, and the clear/reset flow.

## Gotchas

- SheetJS CDN may not load when opening via `file://` protocol in some browsers — the cdnjs fallback handles this
- Safari requires `document.body.appendChild(a)` before `a.click()` for download links
- Integer vs string key mismatch in localStorage was a prior bug source — always use `String(num)` for keys
