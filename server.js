const express = require('express');
const sqlite3 = require('sqlite3');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));


const db = new sqlite3.Database('./documents.db');


db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT DEFAULT '',
    owner_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
  
  db.run(`CREATE TABLE IF NOT EXISTS shared_documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    permission TEXT DEFAULT 'read'
  )`);
});


app.post('/api/documents', (req, res) => {
  const { title, content, owner_id } = req.body;
  db.run(
    'INSERT INTO documents (title, content, owner_id) VALUES (?, ?, ?)',
    [title, content || '', owner_id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, title, content, owner_id });
    }
  );
});


app.get('/api/documents/user/:user_id', (req, res) => {
  const user_id = req.params.user_id;
  db.all(
    `SELECT d.*, 
      CASE WHEN d.owner_id = ? THEN 'owner' ELSE 'shared' END as access_type
      FROM documents d
      LEFT JOIN shared_documents sd ON d.id = sd.document_id
      WHERE d.owner_id = ? OR sd.user_id = ?
      ORDER BY d.created_at DESC`,
    [user_id, user_id, user_id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});


app.get('/api/documents/:id', (req, res) => {
  db.get('SELECT * FROM documents WHERE id = ?', [req.params.id], 
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!row) return res.status(404).json({ error: 'Document not found' });
      res.json(row);
    }
  );
});


app.put('/api/documents/:id', (req, res) => {
  const { title, content } = req.body;
  db.run(
    'UPDATE documents SET title = ?, content = ? WHERE id = ?',
    [title, content, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});


app.post('/api/documents/:id/share', (req, res) => {
  const { user_id, permission } = req.body;
  db.run(
    'INSERT INTO shared_documents (document_id, user_id, permission) VALUES (?, ?, ?)',
    [req.params.id, user_id, permission || 'read'],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});


app.post('/api/upload', express.json({ size: 1024 * 1024 }), (req, res) => {
  const { content, title, owner_id } = req.body;
  db.run(
    'INSERT INTO documents (title, content, owner_id) VALUES (?, ?, ?)',
    [title, content, owner_id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, title });
    }
  );
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

module.exports = app;