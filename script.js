// Type Sprint SWC - Typing trainer game
// No external libs required

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const startBtn = $("#startBtn");
const restartBtn = $("#restartBtn");
const wordsEl = $("#words");
const caretEl = $("#caret");
const timerEl = $("#timer");
const wpmEl = $("#wpm");
const accEl = $("#acc");
const streakEl = $("#streak");
const bestEl = $("#best");
const soundToggle = $("#soundToggle");
const hiddenInput = $("#hiddenInput");

const tabs = $$(".tab");

let mode = "time"; // "time" or "zen"

tabs.forEach((t) => {
  t.addEventListener("click", () => {
    tabs.forEach((b) => b.classList.remove("active"));
    t.classList.add("active");
    mode = t.dataset.mode;
    resetGame();
  });
});

const WORDS =
  `time water day year people way art world school state family student group country problem hand part place case week company system program question work night point home room mother area money story fact month lot right study book eye job word business issue side kind head house service friend father power hour game line end member law car city community name president team minute idea kid body information back parent face others level office door health person art war history party result change morning reason research girl guy moment air teacher force education foot boy age policy process music market sense nation plan college interest death experience effect use class control care field development role effort rate heart drug show leader light voice wife police mind price report decision son view relationship town road arm difference value building action model season society tax director position player record paper space ground form event official matter centre couple site project activity star table need court oil situation cost industry figure street image phone data practice piece land product doctor wall patient worker news test movie north love support technology step baby computer type attention film tree source organisation hair look century evidence window culture chance brother energy period course summer plant opportunity term letter condition choice rule daughter administration south husband congress floor campaign material population economy hospital church bank winner scene meeting conference unit future customer leader`
    .split(/\s+/)
    .filter(Boolean);

// Provide some additional randomish words to reduce repetition
const COMMON = [
  "focus",
  "swift",
  "zebra",
  "jazz",
  "oxygen",
  "whisper",
  "brisk",
  "vivid",
  "sprint",
  "calm",
  "smile",
  "spark",
  "clear",
  "rapid",
  "curve",
  "quantum",
  "laptop",
  "email",
  "coffee",
  "keyboard",
  "screen",
  "mouse",
  "wallet",
  "pencil",
  "paper",
  "phone",
  "charger",
  "cable",
  "router",
  "packet",
  "server",
  "cookie",
  "cache",
  "array",
  "object",
  "string",
  "boolean",
  "number",
  "function",
  "promise",
  "render",
  "frame",
  "paint",
  "layout",
];
WORDS.push(...COMMON);

let state;

function pickWords(n = 300) {
  const res = [];
  for (let i = 0; i < n; i++) {
    res.push(WORDS[Math.floor(Math.random() * WORDS.length)]);
  }
  return res;
}

function renderWords(list) {
  wordsEl.innerHTML = "";
  list.forEach((w, wi) => {
    const word = document.createElement("span");
    word.className = "word";
    if (wi === 0) word.classList.add("active");
    for (let i = 0; i < w.length; i++) {
      const ch = document.createElement("span");
      ch.className = "char";
      ch.textContent = w[i];
      word.appendChild(ch);
    }
    wordsEl.appendChild(word);
  });
  positionCaret();
}

function resetGame() {
  const sequence = pickWords(100);
  state = {
    started: false,
    finished: false,
    sequence,
    currentIndex: 0,
    charIndex: 0,
    timeLeft: mode === "time" ? 60 : null,
    startTime: null,
    typed: 0,
    correct: 0,
    wrong: 0,
    streak: 0,
    bestStreak: 0,
    wordsDone: 0,
    zenTarget: 50,
  };
  renderWords(sequence);
  updateStats();
  stopTimer();
  if (mode === "time") timerEl.textContent = 60;
  else timerEl.textContent = "∞";
  bestEl.textContent = getBest(mode) || 0;
  hiddenInput.value = "";
  hiddenInput.blur();
}

function startGame() {
  if (state.started) return;
  state.started = true;
  state.finished = false;
  state.startTime = performance.now();
  if (mode === "time") startTimer();
  hiddenInput.focus();
}

function endGame() {
  state.finished = true;
  stopTimer();
  saveBest(mode, Math.round(calcWPM()));
  updateStats();
}

let timerHandle = null;
function startTimer() {
  stopTimer();
  const deadline = performance.now() + state.timeLeft * 1000;
  const tick = () => {
    if (!state.started || state.finished) return;
    state.timeLeft = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
    timerEl.textContent = state.timeLeft;
    if (state.timeLeft <= 0) {
      endGame();
      return;
    }
    timerHandle = setTimeout(tick, 1000);
  };
  timerHandle = setTimeout(tick, 1000);
}
function stopTimer() {
  if (timerHandle) {
    clearTimeout(timerHandle);
    timerHandle = null;
  }
}

function calcTimeMinutes() {
  const elapsed = (performance.now() - state.startTime) / 1000;
  return Math.max(elapsed, 1) / 60;
}

function calcWPM() {
  const minutes = state.started ? calcTimeMinutes() : 1;
  const netChars = Math.max(state.correct - Math.max(0, state.wrong), 0);
  return netChars / 5 / minutes;
}

function accuracy() {
  const total = state.correct + state.wrong;
  if (total === 0) return 100;
  return (state.correct / total) * 100;
}

function updateStats() {
  const wpm = Math.round(calcWPM());
  wpmEl.textContent = wpm;
  accEl.textContent = Math.max(0, Math.min(100, accuracy())).toFixed(0) + "%";
  streakEl.textContent = state.streak;
  if (mode === "zen") {
    timerEl.textContent = `${state.wordsDone}/${state.zenTarget}`;
  }
}

function playGood() {
  if (!soundToggle.checked) return;
  $("#snd-good").currentTime = 0;
  $("#snd-good")
    .play()
    .catch(() => {});
}
function playBad() {
  if (!soundToggle.checked) return;
  $("#snd-bad").currentTime = 0;
  $("#snd-bad")
    .play()
    .catch(() => {});
}

function getActiveWordEl() {
  return $$(".word")[state.currentIndex];
}

function positionCaret() {
  const word = getActiveWordEl();
  if (!word) return;
  const chars = word.querySelectorAll(".char");
  const idx = Math.min(state.charIndex, chars.length - 1);
  const target = chars[idx] || word;
  const rect = target.getBoundingClientRect();
  const containerRect = wordsEl.getBoundingClientRect();
  caretEl.style.left = rect.left - containerRect.left + "px";
  caretEl.style.top = rect.top - containerRect.top + "px";
}

function submitWord() {
  const wordText = state.sequence[state.currentIndex];
  const wordEl = getActiveWordEl();
  const chars = wordEl.querySelectorAll(".char");
  // Fill remaining as wrong if unfinished
  for (let i = state.charIndex; i < wordText.length; i++) {
    chars[i].classList.add("wrong");
    state.wrong += 1;
  }
  if (state.charIndex === wordText.length) {
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    playGood();
  } else {
    state.streak = 0;
    playBad();
  }

  state.currentIndex += 1;
  state.charIndex = 0;
  state.wordsDone += 1;

  // Move active class
  wordEl.classList.remove("active");
  const nextWord = getActiveWordEl();
  if (nextWord) nextWord.classList.add("active");

  // Scroll into view
  if (nextWord) {
    const y =
      nextWord.getBoundingClientRect().top -
      wordsEl.getBoundingClientRect().top;
    if (y > wordsEl.clientHeight - 80) {
      wordsEl.scrollTop += 60;
    }
  }

  // Win conditions
  if (mode === "zen" && state.wordsDone >= state.zenTarget) {
    endGame();
  } else if (state.currentIndex >= state.sequence.length) {
    endGame();
  } else {
    updateStats();
    positionCaret();
  }
}

function typeChar(ch) {
  if (state.finished) return;
  if (!state.started) startGame();

  const wordText = state.sequence[state.currentIndex];
  const wordEl = getActiveWordEl();
  if (!wordEl) return;
  const chars = wordEl.querySelectorAll(".char");

  // Backspace
  if (ch === "Backspace") {
    if (state.charIndex > 0) {
      state.charIndex -= 1;
      const el = chars[state.charIndex];
      if (el.classList.contains("correct")) {
        state.correct -= 1;
      }
      if (el.classList.contains("wrong")) {
        state.wrong -= 1;
      }
      el.classList.remove("correct", "wrong");
      positionCaret();
      updateStats();
    }
    return;
  }

  // Space submits the current word
  if (ch === " ") {
    submitWord();
    return;
  }

  // Regular character
  const expected = wordText[state.charIndex];
  if (expected == null) {
    // Over-typed
    state.wrong += 1;
    state.streak = 0;
    playBad();
    updateStats();
    return;
  }

  if (ch === expected) {
    chars[state.charIndex].classList.add("correct");
    state.correct += 1;
    state.charIndex += 1;
    positionCaret();
  } else {
    chars[state.charIndex].classList.add("wrong");
    state.wrong += 1;
    state.streak = 0;
    playBad();
  }
  updateStats();
}

function saveBest(mode, score) {
  const key = `tswc_best_${mode}`;
  const current = Number(localStorage.getItem(key) || 0);
  if (score > current) localStorage.setItem(key, String(score));
  bestEl.textContent = Math.max(score, current);
}

function getBest(mode) {
  return Number(localStorage.getItem(`tswc_best_${mode}`) || 0);
}

// Input handling
window.addEventListener("keydown", (e) => {
  // Ignore if modifier keys
  if (e.isComposing || e.keyCode === 229 || e.metaKey || e.ctrlKey || e.altKey) return;
  if (["Tab"].includes(e.key)) return;
  if (!document.hasFocus()) return;

  // Allow letters, numbers, space, punctuation, backspace
  const printable = e.key.length === 1;
  if (printable || e.key === "Backspace" || e.key === " ") {
    e.preventDefault();
    typeChar(e.key);
  }
});

// Click to focus for mobile
$("#playfield").addEventListener("click", () => {
  hiddenInput.focus();
});

startBtn.addEventListener("click", () => {
  if (state.started && !state.finished) return;
  startGame();
});

restartBtn.addEventListener("click", () => {
  resetGame();
});

// Initialise
resetGame();
positionCaret();
updateStats();
