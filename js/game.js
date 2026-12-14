// ===== game.js =====
// Game rules + UI wiring. Uses questions.js and storage.js.

// ---------- Config (tweak these to balance the game) ----------
const BASE_REWARD = 1;               // coins per correct answer
const COST_GROWTH = 1.15;            // each purchase costs 15% more
const MAX_OFFLINE_SECONDS = 8 * 3600; // cap offline earnings at 8 hours
const CORRECT_PER_LEVEL = 5;         // streak needed to raise difficulty

const UPGRADES = {
  pencil:     { name: "Sharp Pencil", desc: "+1 coin per correct answer", baseCost: 10,  type: "click", amount: 1 },
  calculator: { name: "Calculator",   desc: "+1 coin per second",          baseCost: 25,  type: "auto",  amount: 1 },
  tutor:      { name: "Tutor",        desc: "+5 coins per second",         baseCost: 150, type: "auto",  amount: 5 },
  // TODO: add more upgrades here. The shop builds itself from this list.
};

// ---------- State ----------
let playerName = "";
let state = null;
let currentQuestion = null;

// ---------- Math helpers ----------
function upgradeCost(id) {
  return Math.ceil(UPGRADES[id].baseCost * Math.pow(COST_GROWTH, state.upgrades[id]));
}

function coinsPerAnswer() {
  let total = BASE_REWARD;
  for (const id in UPGRADES) {
    if (UPGRADES[id].type === "click") total += UPGRADES[id].amount * state.upgrades[id];
  }
  return total;
}

function coinsPerSecond() {
  let total = 0;
  for (const id in UPGRADES) {
    if (UPGRADES[id].type === "auto") total += UPGRADES[id].amount * state.upgrades[id];
  }
  return total;
}

function streakBonus() {
  // TODO: tune this. Currently +10% per streak, capped at +100%.
  return 1 + Math.min(state.correctInRow * 0.1, 1);
}

// ---------- Actions ----------
function nextQuestion() {
  currentQuestion = generateQuestion(state.difficulty);
  document.getElementById("question-text").textContent = currentQuestion.text + " = ?";
  const input = document.getElementById("answer-input");
  input.value = "";
  input.focus();
}

function submitAnswer() {
  const input = document.getElementById("answer-input");
  if (input.value === "") return;
  const guess = Number(input.value);

  if (guess === currentQuestion.answer) {
    const reward = Math.round(coinsPerAnswer() * streakBonus());
    state.coins += reward;
    state.correctInRow++;
    state.totalCorrect++;
    if (state.correctInRow % CORRECT_PER_LEVEL === 0) state.difficulty++; // TODO: decide if/when difficulty should drop
    showFeedback(`Correct! +${reward} coins`, true);
  } else {
    state.correctInRow = 0;
    showFeedback(`Not quite. The answer was ${currentQuestion.answer}.`, false);
  }

  saveGame(playerName, state);
  render();
  nextQuestion();
}

function buyUpgrade(id) {
  const cost = upgradeCost(id);
  if (state.coins < cost) return;
  state.coins -= cost;
  state.upgrades[id]++;
  saveGame(playerName, state);
  render();
}

function applyOfflineIncome() {
  const seconds = Math.min((Date.now() - state.lastSeen) / 1000, MAX_OFFLINE_SECONDS);
  if (seconds > 0) state.coins += coinsPerSecond() * Math.max(seconds, 0);
  state.lastSeen = Date.now();
}

// ---------- UI ----------
function showFeedback(message, isGood) {
  const el = document.getElementById("feedback");
  el.textContent = message;
  el.className = isGood ? "good" : "bad";
}

function render() {
  document.getElementById("coins").textContent = Math.floor(state.coins);
  document.getElementById("cps").textContent = coinsPerSecond();
  document.getElementById("streak").textContent = state.correctInRow;

  const list = document.getElementById("shop-list");
  list.innerHTML = "";
  for (const id in UPGRADES) {
    const u = UPGRADES[id];
    const cost = upgradeCost(id);
    const row = document.createElement("div");
    row.className = "shop-item";
    row.innerHTML = `<div><strong>${u.name}</strong> (owned: ${state.upgrades[id]})<small>${u.desc}</small></div>`;
    const btn = document.createElement("button");
    btn.textContent = `Buy: ${cost}`;
    btn.disabled = state.coins < cost;
    btn.addEventListener("click", () => buyUpgrade(id));
    row.appendChild(btn);
    list.appendChild(row);
  }
}

function startGame(name) {
  playerName = name;
  state = loadGame(name);
  applyOfflineIncome();
  document.getElementById("login-screen").hidden = true;
  document.getElementById("game-screen").hidden = false;
  render();
  nextQuestion();
}

// ---------- Event wiring ----------
document.getElementById("start-btn").addEventListener("click", () => {
  const name = document.getElementById("name-input").value.trim();
  if (name) startGame(name);
});

document.getElementById("submit-btn").addEventListener("click", submitAnswer);
document.getElementById("answer-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") submitAnswer();
});

document.getElementById("export-btn").addEventListener("click", () => {
  const box = document.getElementById("save-box");
  box.hidden = false;
  box.value = exportSave(state);
  box.select();
});

document.getElementById("import-btn").addEventListener("click", () => {
  const box = document.getElementById("save-box");
  if (box.hidden || !box.value.trim()) { box.hidden = false; box.value = ""; box.focus(); return; }
  const imported = importSave(box.value);
  if (imported) {
    state = imported;
    saveGame(playerName, state);
    render();
    box.hidden = true;
    showFeedback("Save imported!", true);
  } else {
    showFeedback("That save code didn't work. Check that you copied all of it.", false);
  }
});

document.getElementById("switch-btn").addEventListener("click", () => {
  saveGame(playerName, state);
  location.reload();
});

// Passive income: tick once per second, autosave every 10 seconds.
let ticks = 0;
setInterval(() => {
  if (!state) return;
  state.coins += coinsPerSecond();
  render();
  if (++ticks % 10 === 0) saveGame(playerName, state);
}, 1000);

// Save when the tab closes or is hidden.
window.addEventListener("beforeunload", () => { if (state) saveGame(playerName, state); });
