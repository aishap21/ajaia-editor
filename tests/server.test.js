const app = require('../server.js');

test('server should start', () => {
  expect(app).toBeDefined();
});

test('POST /api/documents should create document', (done) => {
  const http = require('http');
  const data = JSON.stringify({ title: 'Test', content: 'Hello', owner_id: 1 });
  
  const req = http.request({
    hostname: 'localhost',
    port: 3000,
    method: 'POST',
    path: '/api/documents',
    headers: { 'Content-Type': 'application/json' }
  }, (res) => {
    expect(res.statusCode).toBe(200);
    done();
  });
  
  req.write(data);
  req.end();
});