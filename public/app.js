const CURRENT_USER = 1; 
let currentDoc = null;


document.getElementById('newDocBtn').addEventListener('click', createNewDoc);
document.getElementById('saveBtn').addEventListener('click', saveDoc);
document.getElementById('uploadBtn').addEventListener('click', () => {
  document.getElementById('uploadModal').style.display = 'flex';
});
document.getElementById('processUpload').addEventListener('click', processFileUpload);


loadDocuments();

function loadDocuments() {
  fetch(`/api/documents/user/${CURRENT_USER}`)
    .then(res => res.json())
    .then(docs => {
      const docList = document.getElementById('docList');
      docList.innerHTML = '';
      docs.forEach(doc => {
        const div = document.createElement('div');
        div.className = `doc-item ${doc.access_type}`;
        div.textContent = `${doc.title} (${doc.access_type})`;
        div.addEventListener('click', () => openDoc(doc.id));
        docList.appendChild(div);
      });
    });
}

function createNewDoc() {
  const title = prompt('Document Title:');
  if (!title) return;
  
  fetch('/api/documents', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, content: '', owner_id: CURRENT_USER })
  })
  .then(res => res.json())
  .then(doc => {
    openDoc(doc.id);
    loadDocuments();
  });
}

function openDoc(id) {
  fetch(`/api/documents/${id}`)
    .then(res => res.json())
    .then(doc => {
      currentDoc = doc;
      document.getElementById('mainArea').style.display = 'block';
      document.getElementById('docTitle').value = doc.title;
      document.getElementById('editor').innerHTML = doc.content;
    });
}

function saveDoc() {
  if (!currentDoc) return;
  
  fetch(`/api/documents/${currentDoc.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: document.getElementById('docTitle').value,
      content: document.getElementById('editor').innerHTML
    })
  })
  .then(res => res.json())
  .then(() => {
    alert('Saved!');
    loadDocuments();
  });
}

function format(type) {
  const editor = document.getElementById('editor');
  switch(type) {
    case 'bold': editor.execCommand('bold'); break;
    case 'italic': editor.execCommand('italic'); break;
    case 'underline': editor.execCommand('underline'); break;
    case 'h1': editor.innerHTML += '<h1>Heading 1</h1>'; break;
    case 'h2': editor.innerHTML += '<h2>Heading 2</h2>'; break;
    case 'ul': editor.innerHTML += '<ul><li>Item</li></ul>'; break;
  }
}

function processFileUpload() {
  const title = document.getElementById('uploadTitle').value;
  const file = document.getElementById('fileInput').files[0];
  
  if (!title || !file) {
    alert('Please enter title and select file');
    return;
  }
  
  file.text().then(content => {
    fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, title, owner_id: CURRENT_USER })
    })
    .then(res => res.json())
    .then(() => {
      alert('File uploaded!');
      document.getElementById('uploadModal').style.display = 'none';
      loadDocuments();
    });
  });
}