const express = require("express");
const fs = require("fs");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = process.env.PORT || 3000;

const dataDir = path.join(__dirname, "data");
const dbPath = path.join(dataDir, "artists.db");

fs.mkdirSync(dataDir, { recursive: true });

const db = new sqlite3.Database(dbPath);

// Creem la taula i ens assegurem que hi hagi dades inicials.
db.serialize(() => {
  // Activem claus foranes per a SQLite
  db.run("PRAGMA foreign_keys = ON;");

  db.run(`
    CREATE TABLE IF NOT EXISTS artists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    )
  `);

  // Noves taules
  db.run(`
    CREATE TABLE IF NOT EXISTS albums (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      artist_id INTEGER NOT NULL,
      FOREIGN KEY (artist_id) REFERENCES artists(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS songs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      album_id INTEGER NOT NULL,
      FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE CASCADE
    )
  `);

  db.get("SELECT id FROM artists WHERE name = ?", ["Txarango"], (error, row) => {
    if (error) {
      console.log("Error comprovant dades inicials:", error.message);
      return;
    }
    if (!row) {
      db.run("INSERT INTO artists (name) VALUES (?)", ["Txarango"]);
    }
  });

  db.get("SELECT id FROM artists WHERE name = ?", ["Oques Grasses"], (error, row) => {
    if (error) {
      console.log("Error comprovant dades inicials:", error.message);
      return;
    }
    if (!row) {
      db.run("INSERT INTO artists (name) VALUES (?)", ["Oques Grasses"]);
    }
  });
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));


app.post("/api/AddArtist", (req, res) => {
  const name = req.body.data;
  db.run("INSERT INTO artists (name) VALUES (?)", [name], (error) => {
    if (error) {
      res.status(500).type("text").send(`Error: ${error.message}`);
      return;
    }
    res.status(201).type("text").send(`Artista desat: ${name}`);
  });
});

//  l'endpoint original que es fa servir per consultar qualsevol taula
app.post("/api/artists", (req, res) => {
  const table = req.body.data;
  db.all(`SELECT * FROM ${table} ORDER BY id DESC`, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    console.log(rows);
    res.json({ result: rows });
  });
});

// --- RUTES NOVES (Modificar/Esborrar Artistes) ---
app.post("/api/ModifyArtist", (req, res) => {
  const { id, name } = req.body;
  db.run("UPDATE artists SET name = ? WHERE id = ?", [name, id], (error) => {
    if (error) return res.status(500).type("text").send(`Error: ${error.message}`);
    res.type("text").send(`Artista modificat: ${name}`);
  });
});

app.post("/api/DeleteArtist", (req, res) => {
  const { id } = req.body;
  db.run("DELETE FROM artists WHERE id = ?", [id], (error) => {
    if (error) return res.status(500).type("text").send(`Error: ${error.message}`);
    res.type("text").send(`Artista eliminat: ID ${id}`);
  });
});

app.post("/api/AddAlbum", (req, res) => {
  const { artist_id, name } = req.body;
  db.run("INSERT INTO albums (artist_id, name) VALUES (?, ?)", [artist_id, name], (error) => {
    if (error) return res.status(500).type("text").send(`Error: ${error.message}`);
    res.status(201).type("text").send(`Àlbum desat: ${name}`);
  });
});

app.post("/api/DeleteAlbum", (req, res) => {
  const { id } = req.body;
  db.run("DELETE FROM albums WHERE id = ?", [id], (error) => {
    if (error) return res.status(500).type("text").send(`Error: ${error.message}`);
    res.type("text").send(`Àlbum eliminat: ID ${id}`);
  });
});

// --- RUTES NOVES (Cançons) ---
app.post("/api/AddSong", (req, res) => {
  const { album_id, name } = req.body;
  db.run("INSERT INTO songs (album_id, name) VALUES (?, ?)", [album_id, name], (error) => {
    if (error) return res.status(500).type("text").send(`Error: ${error.message}`);
    res.status(201).type("text").send(`Cançó desada: ${name}`);
  });
});

app.post("/api/DeleteSong", (req, res) => {
  const { id } = req.body;
  db.run("DELETE FROM songs WHERE id = ?", [id], (error) => {
    if (error) return res.status(500).type("text").send(`Error: ${error.message}`);
    res.type("text").send(`Cançó eliminada: ID ${id}`);
  });
});

app.listen(PORT, () => {
  console.log(`Servidor a http://localhost:${PORT}`);
  console.log(`Base de dades SQLite: ${dbPath}`);
});
