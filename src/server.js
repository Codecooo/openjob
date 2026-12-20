import 'dotenv/config';
import app from './app.js';
import pool from './db/pool.js';

const port = Number(process.env.PORT);
const host = process.env.HOST;

const server = app.listen(port, host, () => {
  console.log(`OpenJob API listening on http://${host}:${port}`);
});

function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
