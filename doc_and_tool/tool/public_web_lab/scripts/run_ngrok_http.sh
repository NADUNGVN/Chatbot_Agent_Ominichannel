#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-8080}"

if ! command -v ngrok >/dev/null 2>&1; then
  cat <<EOF >&2
Khong tim thay 'ngrok'.

Huong dan chinh thuc:
https://ngrok.com/docs/getting-started

Sau khi cai dat va them auth token, chay lai:
./scripts/run_ngrok_http.sh ${PORT}
EOF
  exit 1
fi

echo "ngrok dang forward http://127.0.0.1:${PORT} ra Internet..."
echo "Neu chua login account, hay chay: ngrok config add-authtoken <YOUR_TOKEN>"

exec ngrok http "${PORT}"
