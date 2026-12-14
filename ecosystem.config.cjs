/**
 * PM2 configuration for leucaena.earth (Oracle Cloud / Linux VM).
 *
 * IMPORTANT: Keep `instances: 1` and `exec_mode: 'fork'`.
 * Both `sql.js` (in-memory SQLite persisted to disk) and `Socket.IO`
 * (cell locks, heartbeats, active sessions) require a single Node process.
 */
module.exports = {
  apps: [
    {
      name: 'leucaena',
      script: './server.js',
      cwd: __dirname,
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '2G',
      kill_timeout: 10000,
      time: true,
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
};
