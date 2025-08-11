const express = require('express');
const fileUpload = require('express-fileupload');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.static(path.join(__dirname, 'public')));
app.use(fileUpload());
app.use(express.urlencoded({ extended: true }));

// Database setup
const db = new sqlite3.Database('./data.db');
db.run("CREATE TABLE IF NOT EXISTS videos (id INTEGER PRIMARY KEY, filename TEXT)");
db.run("CREATE TABLE IF NOT EXISTS users (ip TEXT PRIMARY KEY, name TEXT, avatar TEXT)");

// Routes
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'views/index.html')));
app.get('/upload', (req, res) => res.sendFile(path.join(__dirname, 'views/upload.html')));
app.get('/profile', (req, res) => res.sendFile(path.join(__dirname, 'views/profile.html')));

app.post('/upload', (req, res) => {
  if (!req.files || !req.files.video) return res.status(400).send('No video uploaded.');
  let videoFile = req.files.video;
  let filename = Date.now() + '_' + videoFile.name;
  videoFile.mv('./public/uploads/' + filename, err => {
    if (err) return res.status(500).send(err);
    db.run("INSERT INTO videos (filename) VALUES (?)", [filename]);
    res.redirect('/');
  });
});

app.get('/videos', (req, res) => {
  db.all("SELECT * FROM videos", (err, rows) => {
    res.json(rows);
  });
});

app.post('/profile', (req, res) => {
  let ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  let name = req.body.name || 'User';
  let avatarPath = null;
  if (req.files && req.files.avatar) {
    let avatarFile = req.files.avatar;
    avatarPath = Date.now() + '_' + avatarFile.name;
    avatarFile.mv('./public/uploads/' + avatarPath);
  }
  db.run("INSERT OR REPLACE INTO users (ip, name, avatar) VALUES (?, ?, ?)", [ip, name, avatarPath]);
  res.redirect('/profile');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
