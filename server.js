'use strict';

const express = require('express');
const path = require('path');
const cors = require('cors');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // In-memory store for MVP purposes
  const todos = [];
  let nextId = 1;

  // API routes
  app.get('/api/todos', (req, res) => {
    res.json(todos);
  });

  app.post('/api/todos', (req, res) => {
    const { text } = req.body || {};
    if (typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ error: 'text is required' });
    }
    const todo = {
      id: nextId++,
      text: text.trim(),
      done: false,
      createdAt: new Date().toISOString(),
    };
    todos.push(todo);
    res.status(201).json(todo);
  });

  app.patch('/api/todos/:id/toggle', (req, res) => {
    const id = Number(req.params.id);
    const todo = todos.find((t) => t.id === id);
    if (!todo) return res.status(404).json({ error: 'not found' });
    todo.done = !todo.done;
    res.json(todo);
  });

  app.delete('/api/todos/:id', (req, res) => {
    const id = Number(req.params.id);
    const idx = todos.findIndex((t) => t.id === id);
    if (idx === -1) return res.status(404).json({ error: 'not found' });
    const [removed] = todos.splice(idx, 1);
    res.json(removed);
  });

  app.get('/health', (req, res) => {
    res.json({ ok: true });
  });

  // Serve static files for the simple UI
  const publicDir = path.join(__dirname, 'public');
  app.use(express.static(publicDir));

  app.get('/', (req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
  });

  return app;
}

function start(port = process.env.PORT || 3000) {
  const app = createApp();
  const server = app.listen(port, () => {
    const address = server.address();
    const actualPort = typeof address === 'object' && address ? address.port : port;
    console.log(`MVP server listening on http://localhost:${actualPort}`);
  });
  return server;
}

if (require.main === module) {
  start();
}

module.exports = { createApp, start };
