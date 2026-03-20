# EPPS Questionnaire App

A self-contained web application for administering the [Edwards Personal Preference Schedule](https://en.wikipedia.org/wiki/Edwards_Personal_Preference_Schedule) (EPPS), a 225-question forced-choice psychological assessment.

Built for **Essex by Keystone Partners** ([keystonepartners.com](https://www.keystonepartners.com/)).

## How It Works

1. Email `epps-questionnaire.html` to the assessment-taker
2. They open it in any modern browser — no install, no account, no server
3. They answer all 225 A/B questions at their own pace (progress saves automatically)
4. They download their completed answer sheet as an Excel file
5. They email the `.xlsx` file back for scoring

## Features

- **One question at a time** — clean card interface, no overwhelming scrolling
- **Keyboard shortcuts** — press `A` or `B` to answer, arrow keys to navigate
- **Auto-save** — close the browser, come back later, pick up where you left off
- **Review grid** — see all 225 answers at a glance, click any to revisit
- **Excel export** — generates a `.xlsx` matching the standard EPPS answer sheet layout
- **Zero infrastructure** — single HTML file, works offline (except for initial library load)

## Usage

Just open `epps-questionnaire.html` in a web browser. That's it.

The file can be:
- Opened directly from your filesystem
- Sent as an email attachment
- Hosted on any web server or file share

### Browser Support

Chrome, Firefox, Safari, and Edge (current versions).

### Note on SheetJS

The Excel export uses [SheetJS](https://sheetjs.com/), loaded from CDN when you first open the file. If the CDN is unavailable, a fallback CDN is tried automatically. An internet connection is only needed for this initial library load — after that, everything works locally.

## For Developers

See [CLAUDE.md](CLAUDE.md) for architecture details and coding guidance. See [SPEC.md](SPEC.md) for the full functional specification.

### Project Structure

```
app/
  epps-questionnaire.html   # The entire application (single file)
  tests/
    test-runner.html         # Browser-based test suite
    tests.js                 # Test cases
  CLAUDE.md                  # Developer/AI coding guide
  SPEC.md                    # Functional specification
  README.md                  # This file
```

### Running Tests

Open `tests/test-runner.html` in a browser. Tests run automatically and results display on the page.

## Copyright

Edwards Personal Preference Schedule. Copyright (c) 1953 by The Psychological Corporation. Copyright renewed. All rights reserved. Designed by Allen L. Edwards, University of Washington.
