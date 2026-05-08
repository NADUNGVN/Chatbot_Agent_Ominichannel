#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-8080}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SITE_DIR="$(cd "${SCRIPT_DIR}/../site" && pwd)"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Khong tim thay python3. Script nay can python3 de chay web mau." >&2
  exit 1
fi

cat <<EOF
Dang phuc vu web mau tai:
- Local only: http://127.0.0.1:${PORT}

Neu muon dua ra Internet, giu tien trinh nay mo roi mo them mot cua so terminal khac va chay:
- ./scripts/run_cloudflare_quick_tunnel.sh ${PORT}
- ./scripts/run_tailscale_funnel.sh ${PORT}
- ./scripts/run_ngrok_http.sh ${PORT}
EOF

exec python3 -m http.server "${PORT}" --bind 127.0.0.1 --directory "${SITE_DIR}"
