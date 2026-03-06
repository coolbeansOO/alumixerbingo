(function () {
  'use strict';

  const listEl    = document.getElementById('leaderboardList');
  const loadingEl = document.getElementById('loadingMsg');
  const emptyEl   = document.getElementById('emptyMsg');

  function formatTime(secs) {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        month: 'short', day: 'numeric', year: 'numeric'
      });
    } catch {
      return '';
    }
  }

  function medalIcon(rank) {
    if (rank === 1) return '<span class="medal gold">&#127947;</span>';
    if (rank === 2) return '<span class="medal silver">&#127947;</span>';
    if (rank === 3) return '<span class="medal bronze">&#127947;</span>';
    return `<span class="rank-num">#${rank}</span>`;
  }

  async function loadLeaderboard() {
    try {
      const res = await fetch('/api/leaderboard');
      if (!res.ok) throw new Error('Network error');
      const records = await res.json();

      loadingEl.style.display = 'none';

      if (records.length === 0) {
        emptyEl.style.display = 'block';
        return;
      }

      listEl.style.display = 'block';
      listEl.innerHTML = records.map((record, idx) => {
        const rank = idx + 1;
        return `
          <li class="leaderboard-item rank-${rank <= 3 ? rank : 'other'}">
            <div class="rank-col">${medalIcon(rank)}</div>
            <div class="player-col">
              <span class="player-name">${escapeHtml(record.name)}</span>
              <span class="player-date">${formatDate(record.date)}</span>
            </div>
            <div class="time-col">${formatTime(record.timeSeconds)}</div>
          </li>
        `;
      }).join('');
    } catch {
      loadingEl.textContent = 'Could not load leaderboard. Try again later.';
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  loadLeaderboard();
})();
