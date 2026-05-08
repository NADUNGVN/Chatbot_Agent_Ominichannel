#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-8080}"

if ! command -v tailscale >/dev/null 2>&1; then
  cat <<EOF >&2
Khong tim thay 'tailscale'.

Xem huong dan chinh thuc:
https://tailscale.com/docs/features/tailscale-funnel

Sau khi cai dat va dang nhap tailnet, chay lai:
./scripts/run_tailscale_funnel.sh ${PORT}
EOF
  exit 1
fi

cat <<EOF
Dang tao Tailscale Funnel cho local port ${PORT}.

Neu day la lan dau, ban co the duoc yeu cau phe duyet Funnel va HTTPS cert.
Domain public se la dang *.ts.net.
EOF

exec tailscale funnel "${PORT}"
