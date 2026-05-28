const http = require('http');
const fs = require('fs').promises;

const port = process.argv[2];

const server = http.createServer(async (req, res) => {
  if (req.method !== 'GET' || req.url !== '/parallel') {
    res.writeHead(404);
    return res.end();
  }

  const start = Date.now();

  try {
    const [a, b, c] = await Promise.all([
      fs.readFile('a.txt', 'utf8'),
      fs.readFile('b.txt', 'utf8'),
      fs.readFile('c.txt', 'utf8')
    ]);

    const result = {
      combined: a.trim() + b.trim() + c.trim(),
      elapsedMs: Date.now() - start
    };

    res.writeHead(200, {
      'Content-Type': 'application/json'
    });

    res.end(JSON.stringify(result));
  } catch {
    res.writeHead(500);
    res.end();
  }
});

server.listen(port);