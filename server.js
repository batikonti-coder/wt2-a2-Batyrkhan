const app = require('./app');
const pool = require('./db/pool');

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}`);
});

function stop() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', stop);
process.on('SIGTERM', stop);