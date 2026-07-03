const express = require('express');

function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', uptime: process.uptime() });
  });

  app.get('/', (req, res) => {
    res.status(200).json({ message: 'CI/CD Pipeline Demo API', version: '1.0.0' });
  });

  app.post('/api/add', (req, res) => {
    const { a, b } = req.body;
    if (typeof a !== 'number' || typeof b !== 'number') {
      return res.status(400).json({ error: 'a and b must be numbers' });
    }
    return res.status(200).json({ result: a + b });
  });

  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  return app;
}

module.exports = createApp;
