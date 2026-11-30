// ====================================================================
// OM THADKAR ARTIST PORTFOLIO - CPANEL ENTRY POINT
// Compatible with cPanel CloudLinux Node.js Selector & Phusion Passenger
// ====================================================================

const path = require('path');

// Explicitly load .env with absolute path from project root
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

// Require server to start listening (supports Passenger and standalone)
const server = require('./backend/server.js');
const app = require('./backend/app.js');

// Export Express app (required by some Passenger / cPanel setups)
module.exports = app;


