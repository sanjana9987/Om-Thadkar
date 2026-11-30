#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

echo "=========================================================="
echo "  OM THADKAR - PROFESSIONAL CHARCOAL ARTIST PORTFOLIO"
echo "=========================================================="
echo ""

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js is not found in PATH!"
  echo "Please install Node.js (v18+) from https://nodejs.org/"
  exit 1
fi

PORT=${PORT:-5001}
echo "🚀 Launching Node.js Server on port $PORT..."
echo ""
echo "  - Public Website : http://localhost:$PORT"
echo "  - Gallery        : http://localhost:$PORT/gallery"
echo "  - Exhibitions    : http://localhost:$PORT/exhibition"
echo "  - About Artist   : http://localhost:$PORT/about"
echo "  - Admin Panel    : http://localhost:$PORT/admin (User: admin / Pass: admin123)"
echo ""
echo "=========================================================="
echo "Press Ctrl + C to stop the server."
echo "=========================================================="

# Automatically open in default browser on macOS if available
if [[ "$OSTYPE" == "darwin"* ]]; then
  (sleep 1 && open "http://localhost:$PORT") &
fi

npm start

