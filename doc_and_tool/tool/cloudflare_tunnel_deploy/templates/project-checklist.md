# Checklist triển khai project mới qua Cloudflare Tunnel

## 1. Thông tin dự án

- Tên project:
- Môi trường: `production` / `staging`
- Hostname public:
- Port local:
- Cách chạy app: `systemd` / `docker compose`
- Thư mục source:

## 2. Điều kiện trước khi public

- App đã chạy ổn ở local.
- Kiểm tra được bằng `curl http://127.0.0.1:PORT`.
- App không bắt buộc phải public trực tiếp admin/database.
- Có domain đang quản lý trên Cloudflare.
- Đã có tunnel tương ứng với môi trường.

## 3. Mapping cần tạo

- Hostname:
- Service local:
- Có cần path rule không:
- Có cần wildcard không:

Ví dụ:

- `blog.tenmien.com -> http://127.0.0.1:3001`

## 4. Bước triển khai

1. Deploy app local.
2. Kiểm tra healthcheck local.
3. Chạy hoặc xác nhận `cloudflared` đang chạy.
4. Thêm public hostname vào tunnel.
5. Kiểm tra DNS/route đã hoạt động.
6. Kiểm tra HTTPS public.
7. Gắn thêm cache, WAF, Access nếu cần.

## 5. Kiểm tra sau triển khai

- `curl -I https://hostname`
- Truy cập bằng trình duyệt ngoài mạng nội bộ.
- Kiểm tra log ứng dụng.
- Kiểm tra log `cloudflared`.
- Kiểm tra lỗi 502/1016 nếu có.

## 6. Ghi chú vận hành

- Không dùng Quick Tunnel cho production.
- Ưu tiên một tunnel ổn định cho mỗi máy hoặc mỗi môi trường.
- Ghi rõ hostname và port của từng app để tránh đụng nhau.
