const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const LEADERBOARD_FILE = path.join(__dirname, 'leaderboard.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function readLeaderboard() {
  if (!fs.existsSync(LEADERBOARD_FILE)) {
    fs.writeFileSync(LEADERBOARD_FILE, JSON.stringify([]));
    return [];
  }
  try {
    const data = fs.readFileSync(LEADERBOARD_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeLeaderboard(data) {
  fs.writeFileSync(LEADERBOARD_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/leaderboard', (req, res) => {
  const records = readLeaderboard();
  records.sort((a, b) => a.timeSeconds - b.timeSeconds);
  res.json(records);
});

app.post('/api/submit', (req, res) => {
  const { name, timeSeconds, date } = req.body;

  if (!name || typeof timeSeconds !== 'number') {
    return res.status(400).json({ error: 'Invalid submission data' });
  }

  const records = readLeaderboard();
  records.push({
    name: name.trim(),
    timeSeconds,
    date: date || new Date().toISOString()
  });
  writeLeaderboard(records);

  records.sort((a, b) => a.timeSeconds - b.timeSeconds);
  const rank = records.findIndex(r => r.name === name.trim() && r.timeSeconds === timeSeconds) + 1;

  res.json({ success: true, rank });
});

app.post('/api/reset', (req, res) => {
  const { password } = req.body;
  if (password !== 'Apple1100') {
    return res.status(401).json({ error: 'Incorrect password' });
  }
  writeLeaderboard([]);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Bingo game server running at http://localhost:${PORT}`);
});
