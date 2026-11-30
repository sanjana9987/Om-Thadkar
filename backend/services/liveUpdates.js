// ====================================================================
// OM THADKAR ARTIST PORTFOLIO - SERVER-SENT EVENTS (SSE) ENGINE
// Dispatches instant real-time notifications to all active frontend pages
// Protected with resource caps and error guards for cPanel hosting
// ====================================================================

const clients = new Set();
const MAX_CONCURRENT_CLIENTS = 100;

/**
 * Handle new client connection for Server-Sent Events
 */
function subscribe(req, res) {
  // Guard against client buildup exhausting cPanel worker limits
  if (clients.size >= MAX_CONCURRENT_CLIENTS) {
    res.status(503).json({ success: false, message: 'Max concurrent live streams reached' });
    return;
  }

  // Set SSE HTTP response headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',
    'Access-Control-Allow-Origin': '*'
  });

  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  // Send initial handshake confirmation
  res.write(`data: ${JSON.stringify({ type: 'connected', timestamp: Date.now() })}\n\n`);

  clients.add(res);

  const cleanup = () => {
    clearInterval(keepAliveInterval);
    clients.delete(res);
  };

  // Send keepalive comment every 25 seconds to prevent cPanel/Passenger timeouts
  const keepAliveInterval = setInterval(() => {
    if (res.writableEnded || res.destroyed) {
      cleanup();
      return;
    }
    try {
      res.write(':keepalive\n\n');
    } catch (e) {
      cleanup();
    }
  }, 25000);

  // Clean up when client disconnects or connection resets
  req.on('close', cleanup);
  req.on('end', cleanup);
  req.on('error', cleanup);
  res.on('error', cleanup);
  res.on('finish', cleanup);
}

/**
 * Broadcast an update event to all connected clients
 * @param {string} type - 'settings' | 'artworks' | 'exhibitions' | 'enquiries'
 * @param {object} [data] - Optional metadata
 */
function broadcast(type, data = {}) {
  const payload = JSON.stringify({
    type,
    data,
    timestamp: Date.now()
  });

  const message = `data: ${payload}\n\n`;

  for (const client of Array.from(clients)) {
    if (client.writableEnded || client.destroyed) {
      clients.delete(client);
      continue;
    }
    try {
      client.write(message);
    } catch (err) {
      clients.delete(client);
    }
  }
}

/**
 * Get active connection count
 */
function getClientCount() {
  return clients.size;
}

module.exports = {
  subscribe,
  broadcast,
  getClientCount
};

