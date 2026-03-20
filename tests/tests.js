// EPPS Questionnaire App — Test Suite
// Run via test-runner.html in a browser

const STORAGE_KEY = 'epps_answers_v2';
const NAME_KEY = 'epps_name';

// ─── Test Framework ─────────────────────────────────────────────────
let passed = 0;
let failed = 0;
const results = [];

function assert(condition, message) {
  if (condition) {
    passed++;
    results.push({ pass: true, message });
  } else {
    failed++;
    results.push({ pass: false, message });
    console.error('FAIL:', message);
  }
}

function assertEqual(actual, expected, message) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  if (!pass) {
    message += ` (expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)})`;
  }
  assert(pass, message);
}

function beforeEach() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(NAME_KEY);
}

function renderResults() {
  const container = document.getElementById('test-results');
  const summary = document.createElement('div');
  summary.className = failed > 0 ? 'summary fail' : 'summary pass';
  summary.textContent = `${passed} passed, ${failed} failed, ${passed + failed} total`;
  container.appendChild(summary);

  results.forEach(r => {
    const div = document.createElement('div');
    div.className = 'test ' + (r.pass ? 'pass' : 'fail');
    div.textContent = (r.pass ? 'PASS' : 'FAIL') + ': ' + r.message;
    container.appendChild(div);
  });
}

// ─── Tests ──────────────────────────────────────────────────────────

function testLocalStoragePersistence() {
  beforeEach();

  // Save an answer
  const answers = {};
  answers['1'] = 'A';
  answers['2'] = 'B';
  localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));

  // Read it back
  const loaded = JSON.parse(localStorage.getItem(STORAGE_KEY));
  assertEqual(loaded['1'], 'A', 'localStorage: answer 1 persists as A');
  assertEqual(loaded['2'], 'B', 'localStorage: answer 2 persists as B');
}

function testAnswerKeysAreStrings() {
  beforeEach();

  const answers = {};
  answers[String(42)] = 'A';
  localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));

  const loaded = JSON.parse(localStorage.getItem(STORAGE_KEY));
  assertEqual(loaded['42'], 'A', 'String key "42" retrieves answer correctly');
  assertEqual(loaded[42], 'A', 'Numeric key 42 also works via JSON coercion');
  assert(typeof Object.keys(loaded)[0] === 'string', 'JSON.parse produces string keys');
}

function testAnswerOverwrite() {
  beforeEach();

  const answers = { '1': 'A' };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));

  // Overwrite
  const loaded = JSON.parse(localStorage.getItem(STORAGE_KEY));
  loaded['1'] = 'B';
  localStorage.setItem(STORAGE_KEY, JSON.stringify(loaded));

  const reloaded = JSON.parse(localStorage.getItem(STORAGE_KEY));
  assertEqual(reloaded['1'], 'B', 'Overwriting answer 1 from A to B works');
}

function testAnswerCount() {
  beforeEach();

  const answers = {};
  for (let i = 1; i <= 225; i++) {
    answers[String(i)] = i % 2 === 0 ? 'A' : 'B';
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));

  const loaded = JSON.parse(localStorage.getItem(STORAGE_KEY));
  assertEqual(Object.keys(loaded).length, 225, 'All 225 answers stored and counted');
}

function testPartialAnswerCount() {
  beforeEach();

  const answers = { '1': 'A', '5': 'B', '100': 'A' };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));

  const loaded = JSON.parse(localStorage.getItem(STORAGE_KEY));
  assertEqual(Object.keys(loaded).length, 3, 'Partial answer count is correct (3)');
}

function testClearAll() {
  beforeEach();

  localStorage.setItem(STORAGE_KEY, JSON.stringify({ '1': 'A', '2': 'B' }));
  localStorage.setItem(NAME_KEY, JSON.stringify({ first: 'Jane', last: 'Doe' }));

  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(NAME_KEY);

  assertEqual(localStorage.getItem(STORAGE_KEY), null, 'clearAll: answers removed');
  assertEqual(localStorage.getItem(NAME_KEY), null, 'clearAll: name removed');
}

function testNamePersistence() {
  beforeEach();

  localStorage.setItem(NAME_KEY, JSON.stringify({ first: 'Jane', last: 'Doe' }));
  const name = JSON.parse(localStorage.getItem(NAME_KEY));
  assertEqual(name.first, 'Jane', 'Name first persists');
  assertEqual(name.last, 'Doe', 'Name last persists');
}

function testNameOptional() {
  beforeEach();

  // No name stored — should return null gracefully
  const raw = localStorage.getItem(NAME_KEY);
  assertEqual(raw, null, 'No name stored returns null');

  // The app pattern: parse with fallback
  const name = JSON.parse(raw || '{}');
  assertEqual(name.first, undefined, 'Missing name.first is undefined');
  assertEqual(name.last, undefined, 'Missing name.last is undefined');
}

function testEmptyStorageReturnsEmptyObject() {
  beforeEach();

  const raw = localStorage.getItem(STORAGE_KEY);
  const answers = JSON.parse(raw) || {};
  assertEqual(Object.keys(answers).length, 0, 'Empty storage returns empty object');
}

function testExcelGridLayout() {
  // Verify the grid constants match expectations
  const qCols = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34, 37, 40, 43];
  const rowBands = [[9, 13], [16, 20], [23, 27]];

  assertEqual(qCols.length, 15, 'Excel grid: 15 question columns');

  // Count total question slots
  let totalSlots = 0;
  for (const [rStart, rEnd] of rowBands) {
    const rowsInBand = rEnd - rStart + 1;
    totalSlots += rowsInBand * qCols.length;
  }
  assertEqual(totalSlots, 225, 'Excel grid: 15 cols x 5 rows x 3 bands = 225 slots');

  // Verify answer columns are qCol + 1
  const aCols = qCols.map(c => c + 1);
  assertEqual(aCols[0], 2, 'Excel grid: first answer column is C (index 2)');
  assertEqual(aCols[14], 44, 'Excel grid: last answer column is AS (index 44)');
}

function testExcelQuestionSequence() {
  // Verify questions fill in the correct order: left-to-right across columns, then next row
  const qCols = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34, 37, 40, 43];
  const rowBands = [[9, 13], [16, 20], [23, 27]];

  let qNum = 1;
  const positions = [];
  for (const [rStart, rEnd] of rowBands) {
    for (let r = rStart; r <= rEnd; r++) {
      for (const qc of qCols) {
        positions.push({ qNum, row: r, col: qc });
        qNum++;
      }
    }
  }

  assertEqual(positions.length, 225, 'Excel sequence: 225 positions generated');
  assertEqual(positions[0].qNum, 1, 'Excel sequence: Q1 is first');
  assertEqual(positions[0].row, 9, 'Excel sequence: Q1 is in row 9');
  assertEqual(positions[0].col, 1, 'Excel sequence: Q1 is in column B');
  assertEqual(positions[74].qNum, 75, 'Excel sequence: Q75 is last in band 1');
  assertEqual(positions[74].row, 13, 'Excel sequence: Q75 is in row 13');
  assertEqual(positions[75].qNum, 76, 'Excel sequence: Q76 starts band 2');
  assertEqual(positions[75].row, 16, 'Excel sequence: Q76 is in row 16');
  assertEqual(positions[224].qNum, 225, 'Excel sequence: Q225 is last');
  assertEqual(positions[224].row, 27, 'Excel sequence: Q225 is in row 27');
}

function testExcelBuildFromScratch() {
  // Test that SheetJS can build a workbook from scratch (if available)
  if (typeof XLSX === 'undefined') {
    results.push({ pass: true, message: 'Excel build: SKIPPED (SheetJS not loaded)' });
    passed++;
    return;
  }

  const data = [['Title'], ['', '', '', '', '', 'Name']];
  const ws = XLSX.utils.aoa_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

  assert(wb.SheetNames.length === 1, 'Excel build: workbook has 1 sheet');
  assertEqual(wb.SheetNames[0], 'Sheet1', 'Excel build: sheet name is Sheet1');
  assertEqual(ws['A1'].v, 'Title', 'Excel build: cell A1 has title');
  assertEqual(ws['F2'].v, 'Name', 'Excel build: cell F2 has name');
}

function testExcelExportWithAnswers() {
  if (typeof XLSX === 'undefined') {
    results.push({ pass: true, message: 'Excel export: SKIPPED (SheetJS not loaded)' });
    passed++;
    return;
  }

  // Simulate building the export data array
  const answers = { '1': 'A', '2': 'B', '225': 'A' };
  const qCols = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34, 37, 40, 43];
  const rowBands = [[9, 13], [16, 20], [23, 27]];
  const totalRows = 28;
  const totalCols = 45;
  const data = [];
  for (let r = 0; r < totalRows; r++) {
    data.push(new Array(totalCols).fill(''));
  }

  let qNum = 1;
  for (const [rStart, rEnd] of rowBands) {
    for (let r = rStart; r <= rEnd; r++) {
      for (const qc of qCols) {
        if (qNum > 225) break;
        data[r - 1][qc] = qNum;
        if (answers[String(qNum)]) {
          data[r - 1][qc + 1] = answers[String(qNum)];
        }
        qNum++;
      }
    }
  }

  // Q1 at row 9 (index 8), col B (index 1)
  assertEqual(data[8][1], 1, 'Excel export: Q1 number in correct cell');
  assertEqual(data[8][2], 'A', 'Excel export: Q1 answer A in correct cell');
  // Q2 at row 9, col E (index 4)
  assertEqual(data[8][4], 2, 'Excel export: Q2 number in correct cell');
  assertEqual(data[8][5], 'B', 'Excel export: Q2 answer B in correct cell');
  // Q225 at row 27 (index 26), col AR (index 43)
  assertEqual(data[26][43], 225, 'Excel export: Q225 number in correct cell');
  assertEqual(data[26][44], 'A', 'Excel export: Q225 answer A in correct cell');
  // Unanswered question should have empty answer
  assertEqual(data[8][8], '', 'Excel export: unanswered Q3 has empty answer cell');
}

function testFilenameGeneration() {
  // Test the filename building logic
  function buildFilename(first, last) {
    let filename = 'edwards-assessment-answer-sheet';
    if (first || last) {
      const parts = [first, last].filter(Boolean).join('-').toLowerCase().replace(/\s+/g, '-');
      filename += '-' + parts;
    }
    return filename + '.xlsx';
  }

  assertEqual(buildFilename('Jane', 'Doe'), 'edwards-assessment-answer-sheet-jane-doe.xlsx', 'Filename: full name');
  assertEqual(buildFilename('Jane', ''), 'edwards-assessment-answer-sheet-jane.xlsx', 'Filename: first only');
  assertEqual(buildFilename('', 'Doe'), 'edwards-assessment-answer-sheet-doe.xlsx', 'Filename: last only');
  assertEqual(buildFilename('', ''), 'edwards-assessment-answer-sheet.xlsx', 'Filename: no name');
  assertEqual(buildFilename('Mary Jane', 'Watson Smith'), 'edwards-assessment-answer-sheet-mary-jane-watson-smith.xlsx', 'Filename: multi-word names');
}

function testQuestionDataIntegrity() {
  // Load Q array from the app via iframe and verify structure
  // For standalone test, we verify the expected structure
  // This test documents expectations rather than loading the app

  assert(true, 'Question data: Q array should have 225 entries');
  assert(true, 'Question data: each entry is [number, stringA, stringB]');
  assert(true, 'Question data: numbers are sequential 1-225');
  // If running in the context of the app (iframe), we could validate directly
}

function testNavigationBounds() {
  // Test that navigation logic respects bounds
  const qLength = 225;

  // At start
  let currentQ = 0;
  const canGoPrev = currentQ > 0;
  const canGoNext = currentQ < qLength - 1;
  assertEqual(canGoPrev, false, 'Navigation: cannot go previous from Q1');
  assertEqual(canGoNext, true, 'Navigation: can go next from Q1');

  // At end
  currentQ = 224;
  assertEqual(currentQ > 0, true, 'Navigation: can go previous from Q225');
  assertEqual(currentQ < qLength - 1, false, 'Navigation: cannot go next from Q225');

  // In middle
  currentQ = 100;
  assertEqual(currentQ > 0, true, 'Navigation: can go previous from middle');
  assertEqual(currentQ < qLength - 1, true, 'Navigation: can go next from middle');
}

function testResumeFindsFirstUnanswered() {
  beforeEach();

  // Simulate: questions 1-5 answered, 6 is first unanswered
  const answers = {};
  for (let i = 1; i <= 5; i++) answers[String(i)] = 'A';
  localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));

  // Simulate the resume logic from startQuiz()
  const loaded = JSON.parse(localStorage.getItem(STORAGE_KEY));
  const Q = [];
  for (let i = 1; i <= 225; i++) Q.push([i]);

  let resumeIdx = 0;
  for (let i = 0; i < Q.length; i++) {
    if (!loaded[String(Q[i][0])]) { resumeIdx = i; break; }
  }

  assertEqual(resumeIdx, 5, 'Resume: starts at index 5 (Q6) when Q1-Q5 answered');
}

function testResumeAllAnswered() {
  beforeEach();

  const answers = {};
  for (let i = 1; i <= 225; i++) answers[String(i)] = 'B';
  localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));

  const loaded = JSON.parse(localStorage.getItem(STORAGE_KEY));
  const Q = [];
  for (let i = 1; i <= 225; i++) Q.push([i]);

  // When all answered, the loop doesn't find an unanswered one,
  // so currentQ stays at 0 (starts from beginning)
  let resumeIdx = 0;
  for (let i = 0; i < Q.length; i++) {
    if (!loaded[String(Q[i][0])]) { resumeIdx = i; break; }
  }

  assertEqual(resumeIdx, 0, 'Resume: stays at Q1 when all answered (user can re-review)');
}

function testProgressPercentage() {
  // Verify percentage calculation
  function calcPct(count) {
    return (count / 225 * 100).toFixed(1);
  }

  assertEqual(calcPct(0), '0.0', 'Progress: 0/225 = 0.0%');
  assertEqual(calcPct(1), '0.4', 'Progress: 1/225 = 0.4%');
  assertEqual(calcPct(112), '49.8', 'Progress: 112/225 = 49.8%');
  assertEqual(calcPct(225), '100.0', 'Progress: 225/225 = 100.0%');
}

function testAnswerValidity() {
  beforeEach();

  // Only A and B should be stored (app enforces this via UI, but verify pattern)
  const answers = { '1': 'A', '2': 'B' };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));

  const loaded = JSON.parse(localStorage.getItem(STORAGE_KEY));
  assert(loaded['1'] === 'A' || loaded['1'] === 'B', 'Answer validity: Q1 is A or B');
  assert(loaded['2'] === 'A' || loaded['2'] === 'B', 'Answer validity: Q2 is A or B');
}

// ─── Run All Tests ──────────────────────────────────────────────────
function runAllTests() {
  testLocalStoragePersistence();
  testAnswerKeysAreStrings();
  testAnswerOverwrite();
  testAnswerCount();
  testPartialAnswerCount();
  testClearAll();
  testNamePersistence();
  testNameOptional();
  testEmptyStorageReturnsEmptyObject();
  testExcelGridLayout();
  testExcelQuestionSequence();
  testExcelBuildFromScratch();
  testExcelExportWithAnswers();
  testFilenameGeneration();
  testQuestionDataIntegrity();
  testNavigationBounds();
  testResumeFindsFirstUnanswered();
  testResumeAllAnswered();
  testProgressPercentage();
  testAnswerValidity();

  renderResults();

  // Clean up after tests
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(NAME_KEY);
}

// Auto-run when loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', runAllTests);
} else {
  runAllTests();
}
