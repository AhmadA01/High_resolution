'use strict';

const { start } = require('../server');

async function run() {
  const server = start(0);
  const address = server.address();
  const port = address.port;

  try {
    const res = await fetch(`http://127.0.0.1:${port}/health`);
    if (!res.ok) {
      console.error('Health check failed:', res.status);
      process.exitCode = 2;
    } else {
      const json = await res.json().catch(() => ({}));
      console.log('Health OK', json);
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
