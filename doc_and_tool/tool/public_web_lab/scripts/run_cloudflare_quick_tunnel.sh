#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-8080}"

if ! command -v cloudflared >/dev/null 2>&1; then
  cat <<EOF >&2
Khong tim thay 'cloudflared'.

Cai dat theo huong dan chinh thuc:
https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/do-more-with-tunnels/trycloudflare/

Sau do chay lai:
./scripts/run_cloudflare_quick_tunnel.sh ${PORT}
EOF
  exit 1
fi

echo "Cloudflare Quick Tunnel dang forward http://127.0.0.1:${PORT} ra Internet..."
echo "Luu y: Quick Tunnel chi hop cho test/dev, khong phai production."

exec cloudflared tunnel --url "http://127.0.0.1:${PORT}"
