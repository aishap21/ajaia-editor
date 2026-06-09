const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));


const DB_PATH = './data/documents.json';
const SHARED_PATH = './data/shared.json';


if (!fs.existsSync('./data')) fs.mkdirSync('./data');
if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify([]));
if (!fs.existsSync(SHARED_PATH)) fs.writeFileSync(SHARED_PATH, JSON.stringify([]));


function getDocuments() { return JSON.parse(fs.readFileSync(DB_PATH)); }
function saveDocuments(docs) { fs.writeFileSync(DB_PATH, JSON.stringify(docs)); }
function getShared() { return JSON.parse(fs.readFileSync(SHARED_PATH)); }
function saveShared(docs) { fs.writeFileSync(SHARED_PATH, JSON.stringify(docs)); }


app.post('/api/documents', (req, res) => {
  const { title, content, owner_id } = req.body;
  const docs = getDocuments();
  const newDoc = {
    id: docs.length + 1,
    title,
    content: content || '',
    owner_id,
    created_at: new Date().toISOString()
  };
  docs.push(newDoc);
  saveDocuments(docs);
  res.json(newDoc);
});


app.get('/api/documents/user/:user_id', (req, res) => {
  const user_id = parseInt(req.params.user_id);
  const docs = getDocuments();
  const shared = getShared();
  
  const result = docs.filter(doc => 
    doc.owner_id === user_id || 
    shared.some(s => s.document_id === doc.id && s.user_id === user_id)
  ).map(doc => {
    doc.access_type = doc.owner_id === user_id ? 'owner' : 'shared';
    return doc;
  });
  
  res.json(result);
});


app.get('/api/documents/:id', (req, res) => {
  const docs = getDocuments();
  const doc = docs.find(d => d.id === parseInt(req.params.id));
  if (!doc) return res.status(404).json({ error: 'Document not found' });
  res.json(doc);
});


app.put('/api/documents/:id', (req, res) => {
  const { title, content } = req.body;
  const docs = getDocuments();
  const idx = docs.findIndex(d => d.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Document not found' });
  docs[idx].title = title;
  docs[idx].content = content;
  saveDocuments(docs);
  res.json({ success: true });
});


app.post('/api/documents/:id/share', (req, res) => {
  const { user_id, permission } = req.body;
  const shared = getShared();
  shared.push({
    document_id: parseInt(req.params.id),
    user_id: parseInt(user_id),
    permission: permission || 'read'
  });
  saveShared(shared);
  res.json({ success: true });
});


app.post('/api/upload', (req, res) => {
  const { content, title, owner_id } = req.body;
  const docs = getDocuments();
  const newDoc = {
    id: docs.length + 1,
    title,
    content: content || '',
    owner_id,
    created_at: new Date().toISOString()
  };
  docs.push(newDoc);
  saveDocuments(docs);
  res.json(newDoc);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

module.exports = app;