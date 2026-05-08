#!/usr/bin/env bash
set -euo pipefail

get_public_ip() {
  curl -4 -fsS https://api.ipify.org 2>/dev/null && return 0
  curl -4 -fsS https://ifconfig.me/ip 2>/dev/null && return 0
  return 1
}

is_private_or_cgnat() {
  local ip="$1"

  case "$ip" in
    10.*|192.168.*|127.*)
      return 0
      ;;
    172.1[6-9].*|172.2[0-9].*|172.3[0-1].*)
      return 0
      ;;
    100.6[4-9].*|100.[7-9][0-9].*|100.1[01][0-9].*|100.12[0-7].*)
      return 0
      ;;
    *)
      return 1
      ;;
  esac
}

lan_ip="$(hostname -I 2>/dev/null | awk '{print $1}')"
gateway_ip="$(ip route show default 2>/dev/null | awk '/default/ {print $3; exit}')"
public_ip="$(get_public_ip || true)"

hop2=""
if command -v tracepath >/dev/null 2>&1; then
  hop2="$(
    {
      timeout 8s stdbuf -oL tracepath -n 1.1.1.1 2>/dev/null || true
    } | awk '/^[[:space:]]*2:/ {print $2; exit}'
  )"
fi

cg_nat_hint="Khong ro"
if [[ -n "$hop2" ]]; then
  if is_private_or_cgnat "$hop2"; then
    cg_nat_hint="Co the dang o sau CGNAT hoac double NAT, vi hop 2 khong phai public IP."
  else
    cg_nat_hint="Khong thay dau hieu CGNAT ro rang o hop 2. Van can doi chieu WAN IP tren router."
  fi
fi

cat <<EOF
=== Public Web Lab: Network Check ===

LAN IP:       ${lan_ip:-khong lay duoc}
Gateway IP:   ${gateway_ip:-khong lay duoc}
Public IP:    ${public_ip:-khong lay duoc}
Trace hop 2:  ${hop2:-khong lay duoc}

Nhan dinh:
- ${cg_nat_hint}
- Neu WAN IPv4 tren router trung voi Public IP o tren, ban co the thu port forwarding.
- Neu WAN IPv4 la 10.x / 172.16-31.x / 192.168.x / 100.64-127.x, hoac khong trung Public IP, hay uu tien tunnel.

Huong dan tiep:
1. Chay ./scripts/start_local_site.sh
2. Neu can public ngay, chay ./scripts/run_cloudflare_quick_tunnel.sh
3. Neu muon domain rieng ve sau, doc README.md phan Cloudflare Named Tunnel
EOF
