const http = require('http');
const fs = require('fs').promises;

const port = process.argv[2];

const server = http.createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== '/error-handling') {
    res.writeHead(404);
    return res.end();
  }

  let body = '';

  req.on('data', chunk => {
    body += chunk;
  });

  req.on('end', async () => {
    let files;

    try {
      files = JSON.parse(body);

      if (!Array.isArray(files)) {
        throw new Error();
      }
    } catch {
      res.writeHead(400);
      return res.end();
    }

    const results = await Promise.allSettled(
      files.map(file => fs.readFile(file, 'utf8'))
    );

    const successes = [];
    const failures = [];

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        successes.push(files[index]);
      } else {
        failures.push(files[index]);
      }
    });

    res.writeHead(200, {
      'Content-Type': 'application/json'
    });

    res.end(JSON.stringify({
      successes,
      failures,
      total: files.length
    }));
  });
});

server.listen(port);