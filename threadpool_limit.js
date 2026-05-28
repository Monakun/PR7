const http = require('http');
const crypto = require('crypto');

const port = process.argv[2];

function heavyTask() {
  return new Promise((resolve, reject) => {
    crypto.pbkdf2('password', 'salt', 100000, 64, 'sha512', err => {
      if (err) reject(err);
      else resolve();
    });
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method !== 'GET' || req.url !== '/threadpool-limit') {
    res.writeHead(404);
    return res.end();
  }

  const start = Date.now();

  try {
    await Promise.all([
      heavyTask(),
      heavyTask(),
      heavyTask(),
      heavyTask(),
      heavyTask(),
      heavyTask(),
      heavyTask(),
      heavyTask()
    ]);

    res.writeHead(200, {
      'Content-Type': 'application/json'
    });

    res.end(JSON.stringify({
      tasks: 8,
      durationMs: Date.now() - start
    }));
  } catch {
    res.writeHead(500);
    res.end();
  }
});

server.listen(port);