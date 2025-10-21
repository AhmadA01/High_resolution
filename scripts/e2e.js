'use strict';

const { start } = require('../server');

async function run() {
  const server = start(0);
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;

  try {
    let res = await fetch(`${base}/api/todos`);
    let list = await res.json();
    console.log('Initial todos:', list);

    res = await fetch(`${base}/api/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'First task' }),
    });
    const created = await res.json();
    console.log('Created:', created);

    res = await fetch(`${base}/api/todos/${created.id}/toggle`, { method: 'PATCH' });
    const toggled = await res.json();
    console.log('Toggled:', toggled);

    res = await fetch(`${base}/api/todos`);
    list = await res.json();
    console.log('Todos:', list);

    if (!Array.isArray(list) || list.length !== 1 || !list[0].done) {
      console.error('E2E assertion failed');
      process.exitCode = 3;
    }
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

if (require.main === module) {
  run();
}

module.exports = run;
