// ===== storage.js =====
// Everything that touches localStorage lives here, so game.js never has to.
// Saves are per player name: "mathminers_<name>".

const SAVE_VERSION = 1;

function defaultState() {
  return {
    version: SAVE_VERSION,
    coins: 0,
    upgrades: { pencil: 0, calculator: 0, tutor: 0 }, // how many of each owned
    difficulty: 1,
    correctInRow: 0,  // streak
    totalCorrect: 0,
    lastSeen: Date.now(),
  };
}

function saveKey(name) {
  return "mathminers_" + name.trim().toLowerCase();
}

function saveGame(name, state) {
  try {
    state.lastSeen = Date.now();
    localStorage.setItem(saveKey(name), JSON.stringify(state));
    return true;
  } catch (e) {
    return false; // storage blocked or full
  }
}

function loadGame(name) {
  try {
    const raw = localStorage.getItem(saveKey(name));
    if (!raw) return defaultState();
    return migrate(JSON.parse(raw));
  } catch (e) {
    return defaultState();
  }
}

// Fill in anything missing so old saves keep working when you add features.
function migrate(saved) {
  const fresh = defaultState();
  const merged = { ...fresh, ...saved, upgrades: { ...fresh.upgrades, ...(saved.upgrades || {}) } };
  merged.version = SAVE_VERSION;
  // TODO: when you bump SAVE_VERSION, add "if (saved.version < 2) { ... }" steps here
  return merged;
}

// Export / import: a save becomes a text code students can copy or email.
function exportSave(state) {
  return btoa(JSON.stringify(state));
}

function importSave(code) {
  try {
    const parsed = JSON.parse(atob(code.trim()));
    if (typeof parsed.coins !== "number") return null;
    return migrate(parsed);
  } catch (e) {
    return null; // not a valid code
  }
}
