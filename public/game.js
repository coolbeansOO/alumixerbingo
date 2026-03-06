(function () {
  'use strict';

  // ── State ──────────────────────────────────────────────────────────────────

  const playerName = sessionStorage.getItem('playerName');
  if (!playerName) {
    window.location.href = 'index.html';
    return;
  }

  const GRID_SIZE = 5;
  const FREE_INDEX = 12; // center square

  let cardQuestions = [];  // 25 items; index 12 is FREE
  let markedCells = new Array(25).fill(false);
  let completedLines = new Set();
  let activeCell = null;
  let timerInterval = null;
  let elapsedSeconds = 0;
  let gameOver = false;

  // ── DOM refs ───────────────────────────────────────────────────────────────

  const gridEl         = document.getElementById('bingoGrid');
  const timerEl        = document.getElementById('timer');
  const lineCounterEl  = document.getElementById('linesCompleted');
  const playerNameEl   = document.getElementById('playerNameDisplay');
  const modalOverlay   = document.getElementById('modalOverlay');
  const modalClose     = document.getElementById('modalClose');
  const modalQuestion  = document.getElementById('modalQuestion');
  const answerForm     = document.getElementById('answerForm');
  const answerInput    = document.getElementById('answerInput');
  const answerFeedback = document.getElementById('answerFeedback');
  const winOverlay     = document.getElementById('winOverlay');
  const winNameEl      = document.getElementById('winName');
  const winTimeEl      = document.getElementById('winTime');
  const winRankEl      = document.getElementById('winRank');

  // ── How to Play ────────────────────────────────────────────────────────────

  const htpOverlay  = document.getElementById('htpOverlay');
  const htpDismiss  = document.getElementById('htpDismiss');

  function showHowToPlay() {
    htpOverlay.classList.add('active');
  }

  function dismissHowToPlay() {
    htpOverlay.classList.remove('active');
    startTimer();
  }

  htpDismiss.addEventListener('click', dismissHowToPlay);

  // ── Init ───────────────────────────────────────────────────────────────────

  function init() {
    playerNameEl.textContent = playerName;

    const pool = getShuffledQuestions(); // from questions.js — returns 24 items
    cardQuestions = [];
    for (let i = 0; i < 25; i++) {
      if (i === FREE_INDEX) {
        cardQuestions.push({ question: 'FREE', answer: null });
      } else {
        const poolIdx = i < FREE_INDEX ? i : i - 1;
        cardQuestions.push(pool[poolIdx]);
      }
    }

    markedCells[FREE_INDEX] = true; // FREE square starts marked

    renderGrid();
    showHowToPlay(); // timer starts only after dismissal
  }

  // ── Grid rendering ─────────────────────────────────────────────────────────

  function renderGrid() {
    gridEl.innerHTML = '';
    cardQuestions.forEach((item, idx) => {
      const cell = document.createElement('button');
      cell.className = 'bingo-cell';
      cell.setAttribute('role', 'gridcell');
      cell.dataset.idx = idx;

      if (idx === FREE_INDEX) {
        cell.classList.add('free', 'marked');
        cell.innerHTML = '<span class="cell-text">FREE</span>';
        cell.disabled = true;
      } else {
        cell.innerHTML = `<span class="cell-text">${item.question}</span>`;
        cell.addEventListener('click', () => openModal(idx));
      }

      gridEl.appendChild(cell);
    });
  }

  function updateCellUI(idx) {
    const cell = gridEl.querySelector(`[data-idx="${idx}"]`);
    if (!cell) return;
    if (markedCells[idx]) {
      cell.classList.add('marked');
      cell.disabled = true;
      cell.innerHTML = `<span class="cell-text check">&#10003;</span>`;
    }
  }

  // ── Timer ──────────────────────────────────────────────────────────────────

  function startTimer() {
    timerInterval = setInterval(() => {
      elapsedSeconds++;
      timerEl.textContent = formatTime(elapsedSeconds);
    }, 1000);
  }

  function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
  }

  function formatTime(secs) {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  // ── Modal ──────────────────────────────────────────────────────────────────

  function openModal(idx) {
    if (gameOver || markedCells[idx]) return;
    activeCell = idx;
    modalQuestion.textContent = cardQuestions[idx].question;
    answerInput.value = '';
    answerFeedback.textContent = '';
    answerFeedback.className = 'answer-feedback';
    modalOverlay.classList.add('active');
    // slight delay so the keyboard doesn't interrupt the open animation
    setTimeout(() => answerInput.focus(), 100);
  }

  function closeModal() {
    modalOverlay.classList.remove('active');
    activeCell = null;
    answerInput.value = '';
    answerFeedback.textContent = '';
    answerFeedback.className = 'answer-feedback';
  }

  modalClose.addEventListener('click', closeModal);

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  // Close modal on back button (mobile)
  window.addEventListener('popstate', closeModal);

  // ── Answer handling ────────────────────────────────────────────────────────

  answerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (activeCell === null) return;

    const userAnswer = answerInput.value.trim().toLowerCase();
    const correctAnswer = cardQuestions[activeCell].answer.toLowerCase();

    if (userAnswer === correctAnswer) {
      answerFeedback.textContent = 'Correct!';
      answerFeedback.className = 'answer-feedback correct';
      markedCells[activeCell] = true;
      updateCellUI(activeCell);

      setTimeout(() => {
        closeModal();
        checkBingo();
      }, 600);
    } else {
      answerFeedback.textContent = 'Not quite — try again!';
      answerFeedback.className = 'answer-feedback wrong';
      answerInput.value = '';
      answerInput.focus();
    }
  });

  // ── Bingo detection ────────────────────────────────────────────────────────

  function getLines() {
    const lines = [];
    // 5 rows
    for (let r = 0; r < 5; r++) {
      lines.push([r*5, r*5+1, r*5+2, r*5+3, r*5+4]);
    }
    // 5 columns
    for (let c = 0; c < 5; c++) {
      lines.push([c, c+5, c+10, c+15, c+20]);
    }
    // 2 diagonals
    lines.push([0, 6, 12, 18, 24]);
    lines.push([4, 8, 12, 16, 20]);
    return lines;
  }

  function checkBingo() {
    const lines = getLines();
    let newLinesFound = false;

    lines.forEach((line, lineIdx) => {
      if (!completedLines.has(lineIdx) && line.every(i => markedCells[i])) {
        completedLines.add(lineIdx);
        highlightLine(line);
        newLinesFound = true;
      }
    });

    if (newLinesFound) {
      lineCounterEl.textContent = completedLines.size;
    }

    if (completedLines.size >= 1 && !gameOver) {
      gameOver = true;
      stopTimer();
      setTimeout(showWin, 400);
    }
  }

  function highlightLine(line) {
    line.forEach(idx => {
      const cell = gridEl.querySelector(`[data-idx="${idx}"]`);
      if (cell) cell.classList.add('line-complete');
    });
  }

  // ── Win screen ─────────────────────────────────────────────────────────────

  async function showWin() {
    winNameEl.textContent = playerName;
    winTimeEl.textContent = formatTime(elapsedSeconds);
    winOverlay.classList.add('active');

    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: playerName,
          timeSeconds: elapsedSeconds,
          date: new Date().toISOString()
        })
      });
      const data = await res.json();
      if (data.rank) {
        winRankEl.textContent = `You ranked #${data.rank} on the leaderboard!`;
      }
    } catch {
      winRankEl.textContent = 'Score saved!';
    }
  }

  // ── Start ──────────────────────────────────────────────────────────────────

  init();

})();
