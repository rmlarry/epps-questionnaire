# EPPS Questionnaire App — Specification

## Purpose

Provide a zero-infrastructure, email-distributable web application for administering the Edwards Personal Preference Schedule (EPPS). An admin assistant emails the HTML file to an assessment-taker, who completes the 225-question forced-choice questionnaire in their browser and exports a completed answer sheet as an Excel file.

## Users

- **Assessment-taker**: Non-technical person who opens the file in a browser, answers questions, and downloads their completed answer sheet
- **Admin assistant**: Sends the file via email and receives the exported Excel file back
- **Scoring professional**: Uses the exported Excel file for scoring and interpretation

## Functional Requirements

### Welcome Screen
- Display EPPS directions explaining the forced-choice format
- Provide optional first name and last name fields
- Show a resume indicator if the user has prior saved answers (e.g., "You have 142 of 225 answers saved")
- "Begin Assessment" button starts or resumes the quiz
- Display copyright attribution: "Copyright 1953 by The Psychological Corporation. Copyright renewed."
- Credit author: Allen L. Edwards, University of Washington

### Quiz Screen
- Display one question at a time as a card with two choices (A and B)
- Show question number (e.g., "Question 42 of 225")
- Selecting a choice saves the answer immediately and auto-advances to the next question after a brief delay
- Previous/Next navigation buttons (left/right arrows)
- Keyboard shortcuts: `A` and `B` keys to select, left/right arrow keys to navigate
- Keyboard shortcuts must not fire while typing in text inputs
- Progress bar showing answered count and visual fill (e.g., "142 / 225")
- "Review All" button to jump to the review screen
- "Start Over" button to clear all data (with confirmation dialog)
- Previous button disabled on question 1
- Answering the last question auto-navigates to the review screen

### Review Screen
- Display a grid of all 225 questions showing answered (with A/B value) and unanswered status
- Answered cells visually distinct (green) from unanswered cells (red)
- Clicking any cell navigates back to that question in the quiz
- Stats display: "X answered" and "Y remaining" (or "All complete!")
- "Back to Questions" button returns to the quiz
- "Download Completed Answer Sheet (.xlsx)" button — enabled when at least 1 answer exists
- If fewer than 225 answered, a confirmation dialog warns before downloading
- "Start Over" button to clear all data (with confirmation dialog)

### Data Persistence
- All answers persist in browser localStorage
- Name persists in browser localStorage
- Closing and reopening the browser preserves all progress
- On resume, the quiz starts at the first unanswered question

### Clear / Start Over
- Confirmation dialog states how many answers will be lost
- Warns that action cannot be undone
- Clears both answers and name from localStorage
- Resets name input fields to empty
- Returns to the welcome screen

### Excel Export
- Generates an `.xlsx` file matching the standard EPPS answer sheet grid layout
- Grid layout: 15 question columns x 5 rows per band x 3 row bands = 225 positions
- Question numbers in columns B, E, H, K, N, Q, T, W, Z, AC, AF, AI, AL, AO, AR
- Answers in adjacent columns (C, F, I, L, O, R, U, X, AA, AD, AG, AJ, AM, AP, AS)
- Row bands: rows 9-13, 16-20, 23-27
- Header includes title, field labels (Last Name, First Name, MI, Sex, Age, Date), and column headers (Q#, Ans)
- Name values populated from saved data
- Filename includes the person's name if provided (e.g., `edwards-assessment-answer-sheet-jane-doe.xlsx`)
- Download triggered via in-browser blob URL

## Non-Functional Requirements

### Distribution
- Single HTML file — no external files, build steps, or server required
- Works when opened directly from filesystem (`file://` protocol)
- Works when opened from email attachment
- Only external dependency is SheetJS loaded from CDN (with fallback)

### Browser Compatibility
- Must work in Chrome, Firefox, Safari, and Edge (current versions)
- Safari-specific: download links must be appended to DOM before `.click()`

### Branding
- Essex by Keystone Partners branding in header
- Navy/gold color scheme via CSS custom properties
- Link to keystonepartners.com in header

### Accessibility
- Keyboard-navigable (A/B keys, arrow keys)
- Semantic HTML structure
- Sufficient color contrast for text

## Questions (Content)
- 225 forced-choice pairs sourced from the EPPS questionnaire PDF
- Each question has exactly two statements (A and B)
- Questions numbered 1-225 sequentially
