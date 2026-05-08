# Lịch sử phát triển chatbot Messenger

Tài liệu này dùng để nhìn lại quá trình thiết lập chatbot Messenger theo từng mốc thời gian, không lưu secret thật.

## Mục tiêu của tài liệu này

- Nhớ lại đã làm tới đâu.
- Biết vì sao project được thiết lập theo cách hiện tại.
- Mở lại là thấy ngay việc cần làm tiếp theo.

## Trạng thái hiện tại

Cập nhật lần cuối: `2026-05-08`

Theo buổi làm việc ngày `2026-05-08`, đã hoàn thành giai đoạn Exploration & Data Discovery:

- Đã xây dựng hệ thống khám phá dữ liệu Messenger hoàn chỉnh
- Đã tạo script `check-connection.js` để kiểm tra kết nối nhanh
- Đã tạo checklist 29 data point cần test
- Đã tạo 16 file tài liệu test riêng biệt
- Đã xây dựng dashboard frontend dark mode với live capture viewer

Lưu ý:

- Tài liệu này không ghi giá trị secret thật.
- Nếu đổi token, đổi Page, đổi callback URL thì chỉ cập nhật trạng thái, không copy secret vào đây.

## Các mốc phát triển

### 2026-03-16 - Mốc 01 - Tạo scaffold backend

Đã tạo project `tool/messenger_chatbot/` với:

- Node.js + Express
- Route `GET /health`
- Route `GET /webhook` để verify `hub.mode`, `hub.verify_token`, `hub.challenge`
- Route `POST /webhook` để nhận event Messenger
- Xác thực `X-Hub-Signature-256` nếu có `APP_SECRET`
- Gọi Messenger Send API qua `v25.0/{PAGE_ID}/messages`

Các file chính:

- `src/server.js`
- `src/messenger.js`
- `src/bot.js`
- `README.md`

### 2026-03-16 - Mốc 02 - Test local

Đã test các nhánh cơ bản:

- `GET /health` trả `200`
- `GET /webhook` trả lại `hub.challenge` khi verify token đúng
- `POST /webhook` trả `EVENT_RECEIVED`
- Request không có chữ ký đúng bị chặn khi bật `APP_SECRET`
- Request có chữ ký đúng đi qua được webhook

Kết luận của mốc này:

- Server webhook hoạt động đúng về mặt kỹ thuật.
- Phần còn lại là cấu hình Meta App, Page, token, và test với dữ liệu thật.

### 2026-03-20 - Mốc 03 - Cấu hình runtime và Meta

Theo xác nhận của người vận hành, các bước setup bên ngoài code đã được thực hiện:

- Đã điền env.
- Đã làm các bước trên Meta for Developers.
- Đã tiến đến giai đoạn cần test thật và xác nhận bot reply trên Messenger.

Tài liệu này không ghi:

- `APP_SECRET`
- `PAGE_ACCESS_TOKEN`
- `WEBHOOK_VERIFY_TOKEN`
- Callback URL thật

### 2026-03-20 - Mốc 04 - Bổ sung tài liệu vận hành

Đã thêm tài liệu lịch sử này để:

- Xem lại nhanh tiến trình setup
- Chốt trạng thái hiện tại
- Ghi rõ việc cần làm tiếp theo

### 2026-03-20 - Mốc 05 - Chuẩn bị khám phá payload thật từ Messenger

Đã bổ sung:

- Chế độ `capture-only`
- Ghi payload webhook vào file JSONL
- Tài liệu kiến thức khai thác dữ liệu Messenger

Đồng thời phát hiện:

- `PAGE_ACCESS_TOKEN` hiện tại không còn hợp lệ cho Send API
- hướng test phù hợp lúc này là ưu tiên capture inbound payload trước

### 2026-03-20 - Mốc 06 - Test public webhook sau khi xác minh

Đã xác nhận:

- Public health endpoint trả `200`
- Webhook verify qua public URL trả đúng `hub.challenge`

Nhưng chưa xác nhận được:

- inbound webhook thật từ Messenger

Kết quả thực tế của lần test này:

- file capture vẫn chưa có message thật từ người dùng Messenger
- record hiện có trong file capture mới chỉ là event mẫu nội bộ để test hệ thống ghi log

Chẩn đoán hiện tại:

- `PAGE_ACCESS_TOKEN` đang lỗi `OAuthException code 190`
- chưa thể kiểm tra `subscribed_apps` thành công bằng Graph API
- khả năng cao cần cấp lại token và kiểm tra lại bước subscribe Page vào app

## Snapshot kiến trúc hiện tại

Luồng xử lý hiện tại:

1. Người dùng nhắn tin vào Facebook Page.
2. Meta gửi event đến `POST /webhook`.
3. Server kiểm tra chữ ký webhook nếu `APP_SECRET` đã có.
4. Event được đưa vào `bot.js`.
5. Bot tạo response rule-based.
6. `messenger.js` gửi tin nhắn trả lời lại qua Send API.

Tạm thời, bot đang là scaffold rule-based, chưa nối AI.

## Checklist đã xong

Theo ghi nhận hiện tại:

- [x] Tạo scaffold chatbot Messenger
- [x] Cài dependency cho project
- [x] Tạo env runtime
- [x] Điền các biến cần thiết vào env trong quá trình thao tác thực tế
- [x] Chuẩn bị callback URL HTTPS
- [x] Cấu hình webhook trong Meta App
- [x] Subscribe field `messages`
- [x] Chuẩn bị `PAGE_ID`
- [x] Chuẩn bị `PAGE_ACCESS_TOKEN`
- [x] Sẵn sàng cho test end-to-end

## Việc chưa làm trong code

Những phần chưa có:

- Kết nối AI để trả lời thông minh hơn
- Lưu lịch sử hội thoại
- Dashboard quản trị
- Analytics và log nghiệp vụ
- Live agent handover

## Việc cần làm tiếp theo

Thứ tự khuyến nghị:

1. Gửi tin nhắn thật từ Messenger vào Page để xác nhận bot reply end-to-end.
2. Kiểm tra log server xem event vào có đúng payload mong đợi không.
3. Nếu reply đã chạy, chốt logic nghiệp vụ trước khi nối AI.
4. Sau đó mới nối OpenAI API hoặc datasource thực tế.
5. Thêm logging có cấu trúc để sau này debug dễ hơn.

## Cách cập nhật file này về sau

Mỗi khi có mốc mới, thêm một khối mới theo mẫu:

### YYYY-MM-DD - Mốc NN - Tên mốc

- Đã làm gì
- Kết quả ra sao
- Vấn đề gì còn tồn
- Bước tiếp theo là gì

Nguyên tắc:

- Không ghi secret thật
- Nếu cần ghi callback URL thì chỉ ghi dạng rút gọn hoặc redacted
- Ưu tiên viết ngắn, rõ, để scan nhanh
