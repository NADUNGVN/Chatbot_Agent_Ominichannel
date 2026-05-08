# Public Web Lab

Ngày 2026-03-16, mục tiêu của bộ lab này là đưa một web local trên mạng nhà/Wi-Fi ra Internet để test hoặc deploy web cá nhân.

## Kết luận nhanh

Bạn không "biến Internet nhà thành public" theo nghĩa cấp thêm public IP từ máy tính. Thường có 3 hướng dùng:

1. Router có WAN IP public -> mở port forwarding 80/443 + DDNS.
2. Router không có WAN IP public hoặc bị CGNAT -> dùng tunnel.
3. Muốn ổn định như production nhưng không muốn mở port trực tiếp -> dùng tunnel có domain riêng.

Kiểm tra thực tế trên máy này lúc tạo bộ lab:

- LAN IP: `192.168.1.75`
- Gateway: `192.168.1.1`
- Public IP nhìn từ Internet: `1.53.253.252`
- ISP theo `ipinfo.io`: `AS18403 FPT Telecom Company`
- `tracepath` đến `1.1.1.1` cho thấy hop 2 là `183.81.85.178` (public IP), nên không thấy dấu hiệu CGNAT rõ ràng ở hop 2.

Suy luận:

- Có khả năng đường truyền này không bị CGNAT, hoặc ít nhất không có dấu hiệu CGNAT rõ ngay sau router.
- Cách xác nhận chuẩn nhất vẫn là vào trang quản trị router và so sánh `WAN IPv4` với `1.53.253.252`.
- Nếu `WAN IPv4` khớp với IP public bên ngoài, bạn có thể thử `port forwarding`.
- Nếu `WAN IPv4` là IP private (`10.x`, `172.16-31.x`, `192.168.x`) hoặc `100.64.0.0/10`, hoặc không trùng với IP bên ngoài, hãy chọn hướng `tunnel`.

## Nên dùng cách nào

### 1. Port forwarding + DDNS

Dùng khi:

- Router có public WAN IP thật.
- Bạn muốn tự host trực tiếp và kiểm soát toàn bộ stack.

Ưu điểm:

- Không phụ thuộc tunnel bên thứ ba trong đường đi request.
- Chạy được nhiều giao thức.
- Phù hợp nếu bạn đã có reverse proxy như Nginx/Caddy.

Nhược điểm:

- Phải mở port trên router.
- Phải tự lo TLS, firewall, rate limiting, log, fail2ban, backup.
- Sẽ thất bại nếu ISP đặt bạn sau CGNAT/double NAT.

### 2. Cloudflare Quick Tunnel

Dùng khi:

- Bạn muốn test nhanh ngay hôm nay.
- Chưa cần domain riêng.

Lệnh căn bản:

```bash
cloudflared tunnel --url http://localhost:8080
```

Ưu điểm:

- Không cần mở port router.
- Không cần public IP.
- Lên URL public ngay.

Nhược điểm:

- Chỉ hợp cho test/dev.
- Cloudflare nói rõ Quick Tunnel không có SLA, không dành cho production website.
- Có giới hạn 200 concurrent in-flight requests và không hỗ trợ SSE.

### 3. Cloudflare Named Tunnel

Dùng khi:

- Bạn có domain riêng và muốn deploy web cá nhân nghiêm túc hơn.
- Bạn muốn đưa `app.tenmien.com` vào local service mà không mở port trực tiếp.

Mô hình:

`Internet -> Cloudflare hostname -> Cloudflare Tunnel -> localhost:port`

Ưu điểm:

- Rành mạch nhất cho web cá nhân có domain.
- Không cần port forwarding.
- Có thể route hostname vào local service.

Nhược điểm:

- Cần Cloudflare account.
- Cần domain quản lý qua Cloudflare nếu muốn publish hostname riêng.

### 4. Tailscale Funnel

Dùng khi:

- Bạn muốn test rất nhanh.
- Không cần domain riêng, chấp nhận domain `ts.net`.

Lệnh căn bản:

```bash
tailscale funnel 8080
```

Ưu điểm:

- Không cần public IP.
- Tự động HTTPS.
- Ẩn IP thật của máy local.

Nhược điểm:

- Cần Tailscale account và tailnet.
- Giới hạn ở cổng `443`, `8443`, `10000`.
- Tài liệu hiện tại ghi Funnel vẫn ở beta.

### 5. ngrok

Dùng khi:

- Bạn muốn test nhanh, cần account + auth token.

Lệnh căn bản:

```bash
ngrok http 8080
```

Ưu điểm:

- Setup dễ.
- URL HTTPS công khai ngay.

Nhược điểm:

- Phải đăng nhập account.
- Free URL thường là random/ephemeral.
- Ít phù hợp hơn Cloudflare Tunnel nếu mục tiêu cuối cùng là website cá nhân có domain.

## Khuyến nghị cho mục tiêu của bạn

Cho mục tiêu "public Wi-Fi để deploy web cá nhân":

1. Test ngay: dùng `Cloudflare Quick Tunnel`.
2. Nếu web ổn và bạn có domain: chuyển sang `Cloudflare Named Tunnel`.
3. Chỉ dùng `port forwarding` nếu đã xác nhận router có public WAN IP thật và bạn chấp nhận tự harden hệ thống.

Nếu bạn xác định dùng Cloudflare Tunnel làm hướng triển khai chính cho các project sắp tới, hãy xem thêm bộ tài liệu chuẩn hóa tại `tool/cloudflare_tunnel_deploy/README.md`.

## Cấu trúc thư mục

```text
tool/public_web_lab/
├── README.md
├── scripts/
│   ├── check_network.sh
│   ├── run_cloudflare_quick_tunnel.sh
│   ├── run_ngrok_http.sh
│   ├── run_tailscale_funnel.sh
│   └── start_local_site.sh
└── site/
    └── index.html
```

## Cách dùng nhanh

### Bước 1: Kiểm tra mạng

```bash
cd tool/public_web_lab
./scripts/check_network.sh
```

### Bước 2: Chạy web mẫu local

```bash
cd tool/public_web_lab
./scripts/start_local_site.sh
```

Mặc định web mẫu chạy ở `http://127.0.0.1:8080`.

### Bước 3A: Public test bằng Cloudflare Quick Tunnel

```bash
cd tool/public_web_lab
./scripts/run_cloudflare_quick_tunnel.sh
```

### Bước 3B: Public test bằng Tailscale Funnel

```bash
cd tool/public_web_lab
./scripts/run_tailscale_funnel.sh
```

### Bước 3C: Public test bằng ngrok

```bash
cd tool/public_web_lab
./scripts/run_ngrok_http.sh
```

## Deploy domain riêng bằng Cloudflare Named Tunnel

Nếu bạn đã có domain:

1. Đưa domain vào Cloudflare.
2. Tạo Tunnel trong Cloudflare dashboard.
3. Publish route kiểu hostname vào local service, ví dụ `app.example.com -> http://localhost:8080`.
4. Cài `cloudflared` trên máy host và chạy tunnel bằng token.

Hướng dẫn chính thức mô tả rõ:

- Tunnel được tạo trong dashboard.
- Route public hostname sẽ map vào local service URL.
- `cloudflared` có thể cài thành system service bằng token tunnel.

## Bảo mật tối thiểu

Không nên mở trực tiếp các dịch vụ sau ra Internet nếu chưa có bảo vệ:

- trang admin
- SSH
- database
- file share
- dashboard monitoring

Tối thiểu nên có:

- TLS
- reverse proxy
- auth cho admin path
- firewall
- backup
- log và cảnh báo

## Nguồn tham khảo chính thức

- Cloudflare Quick Tunnels:
  `https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/do-more-with-tunnels/trycloudflare/`
- Cloudflare Tunnel setup:
  `https://developers.cloudflare.com/tunnel/setup/`
- Tailscale Funnel:
  `https://tailscale.com/docs/features/tailscale-funnel`
- Tailscale funnel CLI:
  `https://tailscale.com/docs/reference/tailscale-cli/funnel`
- ngrok getting started:
  `https://ngrok.com/docs/getting-started`
