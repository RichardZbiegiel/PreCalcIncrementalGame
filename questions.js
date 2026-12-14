// ===== questions.js =====
// Pure math logic. No DOM, no storage. Easy to test and to reuse later.
// Each question is { text: "7 × 8", answer: 56 }

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Each entry is one difficulty level. Add more levels by adding functions here.
const QUESTION_LEVELS = [
  // Level 1: addition / subtraction under 20
  function () {
    const a = randInt(1, 19), b = randInt(1, 19);
    return Math.random() < 0.5
      ? { text: `${a} + ${b}`, answer: a + b }
      : { text: `${Math.max(a, b)} − ${Math.min(a, b)}`, answer: Math.abs(a - b) };
  },
  // Level 2: multiplication tables
  function () {
    const a = randInt(2, 12), b = randInt(2, 12);
    return { text: `${a} × ${b}`, answer: a * b };
  },
  // Level 3: two-digit arithmetic
  function () {
    const a = randInt(10, 99), b = randInt(10, 99);
    return { text: `${a} + ${b}`, answer: a + b };
  },
  // TODO: Level 4: simple algebra ("x + 7 = 15, x = ?"), division, fractions, etc.
];

function generateQuestion(difficulty) {
  const index = Math.min(difficulty, QUESTION_LEVELS.length) - 1;
  return QUESTION_LEVELS[index]();
}
