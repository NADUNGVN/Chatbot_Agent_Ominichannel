# Chiến lược Cloudflare Tunnel Cho Nhiều Project

Ngày 2026-03-16, đây là hướng triển khai tôi khuyến nghị cho các website sắp tới của bạn nếu muốn:

- không mở port router
- không phụ thuộc việc ISP có public IP thật hay không
- dễ lặp lại cho nhiều project
- đủ sạch để nâng từ test lên chạy lâu dài

## Kết luận ngắn

Với mục tiêu deploy nhiều website cá nhân về sau, hướng nên chuẩn hóa là:

1. Dùng `Cloudflare Named Tunnel`, không dùng `Quick Tunnel` cho production.
2. Dùng `1 tunnel cho 1 máy chủ hoặc 1 môi trường`, không tạo tunnel lẻ tẻ cho từng lần test.
3. Mỗi website có `1 hostname/subdomain riêng`.
4. App chỉ cần chạy local ở `127.0.0.1:PORT` hoặc trong Docker network nội bộ.
5. Không mở inbound port trên router nếu chỉ phục vụ web qua Cloudflare Tunnel.

Theo tài liệu chính thức hiện tại:

- Cloudflare Tunnel hoạt động bằng kết nối outbound từ `cloudflared`, không cần mở inbound port và không cần public IP trực tiếp.
- Một tunnel có thể publish nhiều ứng dụng.
- Khi thêm route qua dashboard, Cloudflare tự tạo DNS record trỏ hostname về tunnel subdomain.
- `Quick Tunnel` chỉ dành cho phát triển/test, không dành cho production.

## Điều kiện bắt buộc

Để đi theo hướng `Named Tunnel`, bạn cần:

- một tài khoản Cloudflare
- một domain đang quản lý trên Cloudflare để publish application
- một máy chủ hoặc VM có Internet để chạy `cloudflared`

Nếu máy nằm sau firewall chặt, cần bảo đảm nó đi outbound được tới Cloudflare. Tài liệu setup hiện tại lưu ý kiểm tra kết nối cổng `7844` nếu có firewall hạn chế.

## Kiến trúc nên dùng

### Phương án khuyên dùng

`Internet -> Cloudflare hostname -> Cloudflare Tunnel -> app local trên máy`

Mỗi project web của bạn nên chạy theo một trong hai kiểu sau:

1. App chạy trực tiếp trên máy và chỉ lắng nghe ở `127.0.0.1:PORT`.
2. App chạy bằng Docker, nhưng chỉ publish ra `127.0.0.1:PORT` hoặc để `cloudflared` cùng Docker network truy cập nội bộ.

Tôi khuyên bạn chuẩn hóa như sau:

- `1 tunnel production` cho máy chạy thật
- `1 tunnel staging` nếu sau này cần môi trường thử nghiệm
- mỗi website có `1 subdomain` riêng, ví dụ:
  - `blog.tenmien.com`
  - `docs.tenmien.com`
  - `app.tenmien.com`

## Chọn kiểu quản lý tunnel

### 1. Remotely-managed tunnel

Đây là hướng tôi khuyên dùng cho bạn ở giai đoạn đầu.

Đặc điểm:

- Tạo tunnel trong Cloudflare dashboard.
- Cloudflare cấp `TUNNEL_TOKEN`.
- Trên máy host chỉ cần cài `cloudflared` và chạy bằng token.
- Route hostname cũng quản lý từ dashboard.

Phù hợp khi:

- Bạn muốn setup nhanh, ít file cấu hình.
- Bạn ưu tiên ổn định, dễ nhìn trên dashboard.
- Bạn chưa cần version-control toàn bộ ingress rules.

Lệnh chính thức cho Linux:

```bash
sudo cloudflared service install <TUNNEL_TOKEN>
```

Lệnh chính thức cho Docker:

```bash
docker run cloudflare/cloudflared:latest tunnel --no-autoupdate run --token <TUNNEL_TOKEN>
```

### 2. Locally-managed tunnel

Đây là hướng nâng cao hơn, phù hợp khi bạn muốn:

- lưu cấu hình tunnel trong file
- version-control ingress rules
- quản lý nhiều hostname/service bằng `config.yml`

Theo tài liệu chính thức, một file cấu hình có thể chứa nhiều ingress rules, wildcard hostname, path matching, và có lệnh để validate rule trước khi chạy.

Phù hợp khi:

- bạn muốn hạ tầng rõ ràng trong Git
- bạn có nhiều site trên cùng máy
- bạn muốn review thay đổi cấu hình như code

## Mô hình tôi khuyên bạn chốt

Nếu mục tiêu là deploy nhiều project web cá nhân trong thời gian tới, tôi khuyên bạn chốt quy ước này:

1. Ban đầu dùng `remotely-managed tunnel`.
2. Chạy `cloudflared` như service trên máy Linux chính.
3. Mỗi project web bind vào `127.0.0.1:PORT`.
4. Mỗi project dùng một subdomain riêng trong Cloudflare dashboard.
5. Chỉ khi số lượng route nhiều và cần quản lý bằng file thì mới chuyển sang `locally-managed config`.

Lý do:

- đơn giản hơn cho lần triển khai đầu
- ít moving parts
- không phải tự viết config ingress ngay
- vẫn mở rộng được vì Cloudflare hỗ trợ nhiều ứng dụng trên một tunnel

## Quy trình chuẩn cho mỗi project mới

### Bước 1: Chạy app local trước

Ví dụ:

- website A chạy ở `127.0.0.1:3001`
- website B chạy ở `127.0.0.1:3002`

Kiểm tra local:

```bash
curl -I http://127.0.0.1:3001
```

### Bước 2: Tạo hoặc dùng sẵn tunnel production

Trong Cloudflare dashboard:

1. Vào phần Tunnels.
2. Tạo tunnel tên kiểu `production-web`.
3. Chọn Linux hoặc Docker.
4. Lấy `TUNNEL_TOKEN`.

### Bước 3: Chạy `cloudflared`

Nếu chạy kiểu service trên Linux:

```bash
sudo cloudflared service install <TUNNEL_TOKEN>
sudo systemctl status cloudflared
```

Nếu chạy bằng Docker Compose, có sẵn template trong thư mục `templates/`.

### Bước 4: Publish hostname

Ví dụ:

- `blog.tenmien.com -> http://127.0.0.1:3001`
- `docs.tenmien.com -> http://127.0.0.1:3002`

Theo tài liệu Cloudflare hiện tại, khi thêm route qua dashboard, DNS record sẽ được tạo tự động để trỏ về tunnel subdomain.

### Bước 5: Test public

Kiểm tra:

```bash
curl -I https://blog.tenmien.com
```

Sau đó mới tính tiếp:

- cache rules
- WAF rules
- Access cho trang quản trị

## Quy ước vận hành nên áp dụng

### Tên tunnel

- `production-web`
- `staging-web`

### Quy ước port local

- `3001`: website 1
- `3002`: website 2
- `3003`: website 3

Mục đích là để nhìn vào host là biết app nào đang nghe ở đâu.

### Quy ước subdomain

- `blog.tenmien.com`
- `docs.tenmien.com`
- `admin.tenmien.com`

Không nên dùng chung một hostname cho nhiều app rồi đảo qua lại thủ công.

### Quy ước bảo mật

- Không public trực tiếp SSH/database qua tunnel nếu chưa có chính sách rõ.
- Với khu vực admin, nên thêm Cloudflare Access hoặc ít nhất có auth phía ứng dụng.
- Chỉ public những gì thực sự cần public.

## Khi nào nên chuyển sang config file

Chuyển từ dashboard sang file `config.yml` khi:

- bạn đã có nhiều hostname
- bạn muốn wildcard như `*.preview.tenmien.com`
- bạn muốn review thay đổi bằng Git
- bạn muốn một tunnel route nhiều app theo file cấu hình

Trong trường hợp đó, dùng template `templates/config.yml.example`.

Theo tài liệu chính thức:

- wildcard hostname được hỗ trợ ở đầu hostname, ví dụ `*.example.com`
- có thể validate ingress rule bằng:

```bash
cloudflared tunnel ingress validate
```

- có thể test rule match bằng:

```bash
cloudflared tunnel ingress rule https://foo.example.com
```

## File mẫu trong thư mục này

- `templates/.env.example`
  Dùng cho phương án chạy `cloudflared` bằng Docker Compose.

- `templates/docker-compose.cloudflared.yml`
  Mẫu container `cloudflared` dùng token tunnel.

- `templates/config.yml.example`
  Mẫu locally-managed tunnel với nhiều hostname trên một tunnel.

- `templates/docker-compose.app.example.yml`
  Mẫu app container chỉ bind ra `127.0.0.1`.

- `templates/project-checklist.md`
  Checklist triển khai cho từng website mới.

## Khuyến nghị thực tế cho bạn lúc này

Tôi khuyên bạn đi theo lộ trình này:

1. Giữ `Quick Tunnel` chỉ để test nhanh giao diện.
2. Khi deploy project thật đầu tiên, dùng `Named Tunnel` trong dashboard.
3. Chạy `cloudflared` như service trên máy Linux.
4. Mỗi app bind vào localhost.
5. Sau khi có 2-3 project ổn định, nếu thấy dashboard bắt đầu rối thì chuyển sang `config.yml` được quản lý trong Git.

## Nguồn tham khảo chính thức

- Cloudflare Tunnel overview:
  `https://developers.cloudflare.com/tunnel/`
- Set up Cloudflare Tunnel:
  `https://developers.cloudflare.com/tunnel/setup/`
- Routing / published applications:
  `https://developers.cloudflare.com/tunnel/routing/`
- DNS records for tunnel:
  `https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/routing-to-tunnel/dns/`
- Configuration file:
  `https://developers.cloudflare.com/tunnel/advanced/local-management/configuration-file/`
- Downloads:
  `https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/`
