// TypeGame — a minimal typing speed test.
// No dependencies, no build step. Just open index.html.

const WORD_POOL = [
  "the", "quick", "brown", "fox", "jumps", "over", "lazy", "dog", "time", "year",
  "people", "way", "day", "man", "thing", "woman", "life", "child", "world", "school",
  "state", "family", "student", "group", "country", "problem", "hand", "part", "place", "case",
  "week", "company", "system", "program", "question", "work", "government", "number", "night", "point",
  "home", "water", "room", "mother", "area", "money", "story", "fact", "month", "lot",
  "right", "study", "book", "eye", "job", "word", "business", "issue", "side", "kind",
  "head", "house", "service", "friend", "father", "power", "hour", "game", "line", "end",
  "member", "law", "car", "city", "community", "name", "president", "team", "minute", "idea",
  "body", "information", "back", "parent", "face", "level", "office", "door", "health", "person",
  "art", "war", "history", "party", "result", "change", "morning", "reason", "moment", "air",
  "make", "know", "take", "come", "think", "look", "want", "give", "use", "find",
  "tell", "ask", "seem", "feel", "try", "leave", "call", "good", "new", "first",
  "last", "long", "great", "little", "own", "other", "old", "high", "small", "large",
  "next", "early", "young", "important", "few", "public", "bad", "same", "able", "story",
];

const els = {
  words: document.getElementById("words"),
  input: document.getElementById("input"),
  overlay: document.getElementById("overlay"),
  wpm: document.getElementById("wpm"),
  accuracy: document.getElementById("accuracy"),
  timer: document.getElementById("timer"),
  restart: document.getElementById("restart"),
  result: document.getElementById("result"),
  resultWpm: document.getElementById("result-wpm"),
  resultAcc: document.getElementById("result-acc"),
  resultChars: document.getElementById("result-chars"),
  board: document.querySelector(".board"),
  modeButtons: document.querySelectorAll(".mode-btn"),
};

const state = {
  words: [],          // array of word strings
  wordEls: [],        // array of word DOM elements
  wordIndex: 0,       // current word being typed
  charIndex: 0,       // caret position within current word
  typed: [],          // per word: array of typed chars (for accuracy)
  duration: 15,       // seconds
  timeLeft: 15,
  started: false,
  finished: false,
  intervalId: null,
  correctChars: 0,
  incorrectChars: 0,
};

function randomWords(count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push(WORD_POOL[Math.floor(Math.random() * WORD_POOL.length)]);
  }
  return out;
}

function renderWords() {
  els.words.innerHTML = "";
  state.wordEls = [];
  state.words.forEach((word) => {
    const wordEl = document.createElement("span");
    wordEl.className = "word";
    for (const ch of word) {
      const charEl = document.createElement("span");
      charEl.className = "char";
      charEl.textContent = ch;
      wordEl.appendChild(charEl);
    }
    els.words.appendChild(wordEl);
    state.wordEls.push(wordEl);
  });
  updateCaret();
}

function updateCaret() {
  document.querySelectorAll(".char.current").forEach((el) =>
    el.classList.remove("current")
  );
  const wordEl = state.wordEls[state.wordIndex];
  if (!wordEl) return;
  const charEl = wordEl.children[state.charIndex];
  if (charEl) {
    charEl.classList.add("current");
  } else {
    // caret sits after the last char of the word
    const last = wordEl.children[wordEl.children.length - 1];
    if (last) last.classList.add("current");
  }
  scrollToActiveLine();
}

function scrollToActiveLine() {
  const wordEl = state.wordEls[state.wordIndex];
  if (!wordEl) return;
  const wordsBox = els.words;
  const offset = wordEl.offsetTop - wordsBox.offsetTop;
  const lineHeight = parseFloat(getComputedStyle(wordsBox).lineHeight);
  // Keep the active word on the top visible line.
  if (offset > lineHeight) {
    wordsBox.scrollTop = offset - lineHeight;
  }
}

function reset() {
  clearInterval(state.intervalId);
  state.intervalId = null;
  state.words = randomWords(120);
  state.wordIndex = 0;
  state.charIndex = 0;
  state.typed = [];
  state.timeLeft = state.duration;
  state.started = false;
  state.finished = false;
  state.correctChars = 0;
  state.incorrectChars = 0;

  els.words.scrollTop = 0;
  els.result.hidden = true;
  els.overlay.classList.remove("hidden");
  els.timer.textContent = state.duration;
  els.wpm.textContent = "0";
  els.accuracy.textContent = "100%";
  els.input.value = "";

  renderWords();
}

function startTimer() {
  state.started = true;
  els.overlay.classList.add("hidden");
  state.intervalId = setInterval(() => {
    state.timeLeft -= 1;
    els.timer.textContent = state.timeLeft;
    updateLiveWpm();
    if (state.timeLeft <= 0) finish();
  }, 1000);
}

function elapsedSeconds() {
  return state.duration - state.timeLeft;
}

function updateLiveWpm() {
  const elapsed = elapsedSeconds();
  if (elapsed <= 0) return;
  const wpm = Math.round((state.correctChars / 5) / (elapsed / 60));
  els.wpm.textContent = isFinite(wpm) ? wpm : 0;
  const total = state.correctChars + state.incorrectChars;
  const acc = total === 0 ? 100 : Math.round((state.correctChars / total) * 100);
  els.accuracy.textContent = acc + "%";
}

function finish() {
  clearInterval(state.intervalId);
  state.intervalId = null;
  state.finished = true;

  const minutes = state.duration / 60;
  const wpm = Math.round((state.correctChars / 5) / minutes);
  const total = state.correctChars + state.incorrectChars;
  const acc = total === 0 ? 100 : Math.round((state.correctChars / total) * 100);

  els.resultWpm.textContent = wpm;
  els.resultAcc.textContent = acc + "%";
  els.resultChars.textContent =
    `${state.correctChars} correct · ${state.incorrectChars} incorrect characters`;
  els.result.hidden = false;
  els.wpm.textContent = wpm;
  els.accuracy.textContent = acc + "%";
  els.timer.textContent = 0;
}

function markChar(wordEl, charIndex, correct) {
  const charEl = wordEl.children[charIndex];
  if (!charEl) return;
  charEl.classList.remove("correct", "incorrect");
  charEl.classList.add(correct ? "correct" : "incorrect");
}

function handleKey(e) {
  if (state.finished) return;

  const key = e.key;

  // Ignore modifier combos and non-typing keys.
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  if (key === "Backspace") {
    e.preventDefault();
    handleBackspace();
    return;
  }

  if (key === " ") {
    e.preventDefault();
    handleSpace();
    return;
  }

  // Only accept single printable characters.
  if (key.length !== 1) return;
  e.preventDefault();

  if (!state.started) startTimer();
  handleChar(key);
}

function handleChar(ch) {
  const word = state.words[state.wordIndex];
  const wordEl = state.wordEls[state.wordIndex];

  if (state.charIndex < word.length) {
    const correct = ch === word[state.charIndex];
    markChar(wordEl, state.charIndex, correct);
    if (correct) state.correctChars += 1;
    else state.incorrectChars += 1;
  } else {
    // Extra character typed beyond word length — count as incorrect.
    state.incorrectChars += 1;
  }
  state.charIndex += 1;
  updateCaret();
  updateLiveWpm();
}

function handleSpace() {
  if (!state.started) startTimer();
  // Don't allow advancing on an empty word start.
  if (state.charIndex === 0 && state.wordIndex === 0) return;

  state.wordIndex += 1;
  state.charIndex = 0;

  // Extend the word list if the player is racing ahead.
  if (state.wordIndex > state.words.length - 20) {
    const more = randomWords(60);
    state.words.push(...more);
    more.forEach((word) => {
      const wordEl = document.createElement("span");
      wordEl.className = "word";
      for (const c of word) {
        const charEl = document.createElement("span");
        charEl.className = "char";
        charEl.textContent = c;
        wordEl.appendChild(charEl);
      }
      els.words.appendChild(wordEl);
      state.wordEls.push(wordEl);
    });
  }
  updateCaret();
}

function handleBackspace() {
  if (state.charIndex === 0) {
    if (state.wordIndex === 0) return;
    state.wordIndex -= 1;
    const prevWord = state.words[state.wordIndex];
    state.charIndex = prevWord.length;
    updateCaret();
    return;
  }
  state.charIndex -= 1;
  const wordEl = state.wordEls[state.wordIndex];
  const charEl = wordEl.children[state.charIndex];
  if (charEl) {
    if (charEl.classList.contains("correct")) state.correctChars = Math.max(0, state.correctChars - 1);
    if (charEl.classList.contains("incorrect")) state.incorrectChars = Math.max(0, state.incorrectChars - 1);
    charEl.classList.remove("correct", "incorrect");
  }
  updateCaret();
}

// --- Event wiring ---

function focusInput() {
  els.input.focus();
}

els.board.addEventListener("click", focusInput);

// Use a hidden input to keep mobile keyboards working, but drive logic from keydown.
document.addEventListener("keydown", (e) => {
  // Global shortcuts.
  if (e.key === "Tab") {
    e.preventDefault();
    reset();
    focusInput();
    return;
  }
  if (e.key === "Enter" && state.finished) {
    e.preventDefault();
    reset();
    focusInput();
    return;
  }
  handleKey(e);
});

els.restart.addEventListener("click", () => {
  reset();
  focusInput();
});

els.modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    els.modeButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.duration = parseInt(btn.dataset.duration, 10);
    reset();
    focusInput();
  });
});

// Kick things off.
reset();
focusInput();
