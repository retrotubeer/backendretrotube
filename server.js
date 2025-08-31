const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

const DB_FILE = './db.json';

// load or init DB
let db = { videos: [], comments: {}, ratings: {}, subscriptions: {}, playlists: [], history: [] };
if (fs.existsSync(DB_FILE)) {
  db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function saveDB() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// ---- Routes ----

// initial load
app.get('/init', (req, res) => {
  res.json(db);
});

// add video
app.post('/videos', (req, res) => {
  const v = req.body;
  db.videos.unshift(v);
  saveDB();
  res.json({ ok: true });
});

// comments
app.post('/videos/:id/comments', (req, res) => {
  const id = req.params.id;
  if (!db.comments[id]) db.comments[id] = [];
  db.comments[id].unshift(req.body);
  saveDB();
  res.json({ ok: true });
});

// ratings
app.post('/videos/:id/ratings', (req, res) => {
  const id = req.params.id;
  const val = req.body.value;
  if (!db.ratings[id]) db.ratings[id] = { sum: 0, count: 0 };
  db.ratings[id].sum += val;
  db.ratings[id].count++;
  saveDB();
  res.json({ ok: true });
});

// subscriptions
app.post('/users/:user/subscriptions', (req, res) => {
  const { channel, on } = req.body;
  db.subscriptions[channel] = on;
  saveDB();
  res.json({ ok: true });
});

// playlists
app.post('/users/:user/playlists', (req, res) => {
  db.playlists = req.body.playlists;
  saveDB();
  res.json({ ok: true });
});

// history
app.post('/users/:user/history', (req, res) => {
  db.history.unshift(req.body);
  db.history = db.history.slice(0, 500);
  saveDB();
  res.json({ ok: true });
});

app.listen(PORT, () => console.log(`RetroTube backend running on http://localhost:${PORT}`));
