const path = require('path');
// Preload .env from root directory with absolute path
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const http = require('http');
const app = require('./app');
const pool = require('./config/db');

// Determine listening target:
// Under cPanel with Phusion Passenger, 'passenger' is used.
let listenTarget;
if (typeof PhusionPassenger !== 'undefined') {
  PhusionPassenger.configure({ autoInstall: false });
  listenTarget = 'passenger';
} else {
  listenTarget = process.env.PORT || 5001;
}

const server = http.createServer(app);

function printBanner(port) {
  console.log('================================================================');
  console.log(`🎨 OM THADKAR ARTIST PORTFOLIO SERVER RUNNING`);
  console.log(`🚀 Environment:  ${process.env.NODE_ENV || 'production'}`);
  console.log(`📡 Listening on: ${typeof port === 'string' ? port : `http://localhost:${port}`}`);
  console.log(`🌐 Public Web:   http://localhost:${port}/`);
  console.log(`🖼️  Gallery:      http://localhost:${port}/gallery`);
  console.log(`🏛️  Exhibitions:  http://localhost:${port}/exhibition`);
  console.log(`✉️  Contact:      http://localhost:${port}/contact`);
  console.log(`🔐 Admin Panel:  http://localhost:${port}/admin (User: admin / Pass: admin123)`);
  console.log(`⚡ API Health:   http://localhost:${port}/api/health`);
  console.log('================================================================');
}

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE' && typeof listenTarget === 'number') {
    const nextPort = listenTarget + 1;
    console.warn(`[Port Notice] Port ${listenTarget} is in use. Retrying on port ${nextPort}...`);
    listenTarget = nextPort;
    server.listen(listenTarget, () => printBanner(listenTarget));
  } else {
    console.error('[Server Error]', err);
  }
});

server.listen(listenTarget, () => {
  printBanner(listenTarget);
});

// Verify database connection asynchronously on boot
(async function checkDatabaseOnBoot() {
  try {
    const connection = await pool.getConnection();
    console.log(`[Database] Database connection verified successfully (Driver: ${pool.driver}).`);
    connection.release();
  } catch (err) {
    console.error('----------------------------------------------------------------');
    console.error(`[Database Warning] Database connection could not be established: ${err.message}`);
    console.error('----------------------------------------------------------------');
  }
})();

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    pool.end().then(() => process.exit(0));
  });
});

module.exports = server;
