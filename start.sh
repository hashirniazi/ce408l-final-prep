#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
PORT="${1:-8080}"

if command -v python3 >/dev/null 2>&1; then
  PY=python3
elif command -v python >/dev/null 2>&1; then
  PY=python
else
  echo "Error: Python 3 is required to run the local server." >&2
  exit 1
fi

URL="http://localhost:${PORT}"
echo "CE408L Final Prep running at ${URL}"
echo "Press Ctrl+C to stop."

if command -v xdg-open >/dev/null 2>&1; then
  (sleep 1 && xdg-open "$URL" >/dev/null 2>&1) &
elif command -v open >/dev/null 2>&1; then
  (sleep 1 && open "$URL" >/dev/null 2>&1) &
fi

exec "$PY" -m http.server "$PORT" --bind 127.0.0.1
