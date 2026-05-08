# Kiến thức khai thác dữ liệu từ Messenger webhook

Tài liệu này dùng để trả lời câu hỏi quan trọng: khi có một đoạn chat trong Messenger, webhook của chúng ta thực sự lấy được những gì, lấy ở đâu, và giới hạn nằm ở đâu.

## Trạng thái hiện tại

Cập nhật lần cuối: `2026-03-20`

Hiện tại project đã có:

- Webhook nhận event Messenger tại `POST /webhook`
- Kiểm tra chữ ký `X-Hub-Signature-256`
- Cơ chế ghi payload thật vào file JSONL
- Chế độ `capture-only` để tập trung khám phá dữ liệu đầu vào

File capture hiện tại:

- `captures/inbound-webhook-events.jsonl`

## Kết quả đã xác nhận trong phiên làm việc này

### 1. Hệ thống capture hoạt động

Đã gửi một event mẫu đã ký đúng vào webhook và file capture đã ghi được record.

Thông tin đã xác nhận là webhook hiện tại lưu được:

- `object`
- `entry`
- `messaging`
- `sender.id`
- `recipient.id`
- `timestamp`
- `message.mid`
- `message.text`
- `message.quick_reply.payload`
- `message.attachments`
- `message.sticker_id`

Lưu ý quan trọng:

- đây là record test nội bộ
- chưa phải payload thật do Messenger gửi từ người dùng ngoài thực tế

### 2. Trạng thái Send API

Trong lúc test, hệ thống trả lỗi `OAuthException code 190` từ Meta. Điều này cho thấy:

- `PAGE_ACCESS_TOKEN` hiện tại không còn hợp lệ
- phần gửi reply thật ra Messenger đang bị chặn
- phần nhận webhook và capture payload vẫn có thể tiếp tục phục vụ mục tiêu khám phá dữ liệu

## Chúng ta có thể lấy được gì từ một message

### Nhóm dữ liệu cơ bản

Trong một event kiểu `message`, webhook thường cho phép khai thác:

- ID người gửi: `sender.id`
- ID Page nhận: `recipient.id`
- thời gian gửi event: `timestamp`
- ID message: `message.mid`
- text message: `message.text`

### Emoji, icon, ký tự đặc biệt

Nếu người dùng gửi emoji trong tin nhắn text, cách biểu diễn hợp lý nhất là:

- emoji đi cùng trong `message.text` dưới dạng Unicode
- webhook không trả một object riêng kiểu `emoji[]` cho từng icon

Điều này có nghĩa:

- Có thể đọc nội dung emoji
- Không nên kỳ vọng có metadata riêng cho từng emoji như vị trí bấm hay tên icon UI

### Đường dẫn, URL trong tin nhắn

Nếu người dùng gửi một link trong text, cách biểu diễn hợp lý nhất là:

- link nằm trong `message.text`

Webhook không đảm bảo:

- luôn có metadata preview của link
- luôn có title, description, thumbnail như trên giao diện Messenger

Nói ngắn:

- Link gốc trong text thì thường lấy được
- Preview giàu dữ liệu như giao diện hiển thị thì không nên mặc định coi là webhook sẽ trả về

### Hình ảnh, audio, video, file

Nhóm dữ liệu file thường đi theo `message.attachments`.

Từ payload hiện tại và mô hình Messenger webhook, ta nên kỳ vọng lấy được:

- loại attachment, ví dụ `image`, `audio`, `video`, `file`, `location`
- payload của attachment
- với một số loại có thể có `payload.url`

Điều này có nghĩa:

- Có thể biết người dùng gửi ảnh hay file gì
- Có thể lấy URL tham chiếu nếu Meta cung cấp trong payload
- Không nên giả định mọi attachment đều có cùng một cấu trúc con

### Sticker

Trong mẫu capture hiện tại, bot đã ghi được:

- `message.sticker_id`

Suy ra:

- Sticker có thể được nhận dưới dạng metadata riêng
- Một số trường hợp sticker cũng có thể đi kèm như attachment image tùy cách Meta biểu diễn thực tế

### Quick reply

Nếu message đến từ quick reply, webhook có thể cho:

- `message.quick_reply.payload`

Điều này rất quan trọng vì:

- text người dùng nhìn thấy và payload logic không nhất thiết giống nhau
- payload mới là giá trị nên dùng để rẽ nhánh nghiệp vụ

### Postback từ button

Nếu người dùng bấm button dạng postback, webhook có thể cho:

- `postback.payload`
- `postback.title`
- có thể có thêm `postback.referral` trong các luồng liên quan

Postback khác với text message:

- đây là dữ liệu do hệ thống button tạo ra
- phù hợp để điều hướng flow và chạy rule nghiệp vụ ổn định hơn text tự do

## Chúng ta không nên kỳ vọng lấy được mọi thứ đang thấy trên giao diện chat

Đây là giới hạn quan trọng nhất.

Webhook Messenger không phải là “dump toàn bộ giao diện chat”. Nó chỉ trả về những field mà Meta định nghĩa cho event tương ứng.

Ví dụ các giới hạn thực tế:

- Không có toàn bộ lịch sử hội thoại trong một webhook message đơn lẻ
- Không có toàn bộ state giao diện của client Messenger
- Không có mọi thành phần preview mà UI dựng ra từ link
- Không có toàn bộ metadata nội bộ của icon hoặc reaction nếu event đó không được Meta expose
- Không thể giả định mọi loại message đều có chung schema

Nói ngắn:

- Chúng ta chỉ lấy được những gì Meta expose qua webhook event
- Không lấy được “toàn bộ những gì mắt người dùng nhìn thấy trong app Messenger”

## Kết luận theo từng ví dụ bạn quan tâm

### Văn bản

- Lấy được: có
- nguồn chính: `message.text`

### Emoji, icon trong text

- Lấy được: có, nếu nằm trong text
- cách biểu diễn: Unicode trong `message.text`
- metadata UI riêng: không nên kỳ vọng

### Đường dẫn

- Lấy được: thường có nếu người dùng gửi trong text
- nguồn chính: `message.text`
- preview đầy đủ như UI: không nên mặc định có

### Hình ảnh

- Lấy được: có
- nguồn chính: `message.attachments`
- có thể có URL: có khả năng cao, cần xác nhận bằng payload thật

### File, audio, video

- Lấy được: có thể
- nguồn chính: `message.attachments`
- chi tiết từng loại: cần payload thật để chốt schema

### Sticker

- Lấy được: có thể
- nguồn chính: `message.sticker_id` và/hoặc attachment

### Quick reply

- Lấy được: có
- nguồn chính: `message.quick_reply.payload`

### Button postback

- Lấy được: có
- nguồn chính: `postback.payload`, `postback.title`

## Những gì cần test thật từ Messenger để chốt giới hạn

Đây là danh sách test nên làm lần lượt:

1. Gửi text thường.
2. Gửi text có emoji.
3. Gửi text có URL.
4. Gửi một ảnh.
5. Gửi sticker.
6. Gửi file nếu Messenger/Page cho phép.
7. Gửi location nếu luồng chat hỗ trợ.
8. Bấm button postback.
9. Bấm quick reply.

Sau mỗi test, cần đối chiếu file:

- `captures/inbound-webhook-events.jsonl`

Mục tiêu là xem với từng loại input, Meta có trả thêm field nào ngoài dự kiến hay không.

## Giá trị thực tế của file capture

File capture giúp ta trả lời các câu hỏi sau:

- Với text có emoji, payload có khác text thường không?
- Với link, Meta có trả metadata riêng hay chỉ là chuỗi text?
- Với ảnh, URL nằm ở đâu?
- Với sticker, có `sticker_id` không?
- Với quick reply và postback, payload logic là gì?

Đây là nền tảng để thiết kế:

- chatbot rule-based
- chatbot AI có ngữ cảnh đúng
- pipeline OCR / file processing
- phân loại tin nhắn theo loại dữ liệu

## Chốt hiện trạng kỹ thuật của lần test này

Đã làm được:

- Dựng webhook server
- Dựng quick tunnel public
- Xác nhận `GET /health` public trả `200`
- Xác nhận public webhook verify trả đúng `hub.challenge`
- Bật chế độ capture payload vào file
- Xác nhận capture hoạt động với event mẫu đã ký đúng

Chưa chốt xong:

- payload thật từ Messenger người dùng
- reply thật từ Send API vì token hiện tại không hợp lệ

## Kết quả test thực tế với tin nhắn người dùng ở thời điểm hiện tại

Sau khi người vận hành xác nhận đã:

- cấu hình callback URL
- xác minh webhook
- gửi tin nhắn từ Messenger

thì trạng thái kiểm tra cho thấy:

- file `captures/inbound-webhook-events.jsonl` vẫn chưa có record mới từ Messenger thật
- capture hiện tại vẫn chỉ có 1 record nội bộ dùng để test hệ thống

Suy ra:

- bước verify webhook đã đúng
- nhưng pipeline inbound message từ Messenger vào webhook vẫn chưa được xác nhận thành công

## Chẩn đoán kỹ thuật hiện tại

Những dấu hiệu đang có:

- `PAGE_ACCESS_TOKEN` hiện tại trả lỗi `OAuthException code 190`
- Graph API không cho phép đọc `subscribed_apps` với token hiện tại

Điều này dẫn đến hai khả năng chính:

1. Page chưa được subscribe đúng vào app cho field `messages`
2. Token đã hết hiệu lực nên không kiểm tra và không khôi phục được trạng thái subscribe

Ngoài ra còn một khả năng vận hành:

3. App đang ở development mode và tài khoản gửi tin nhắn không thuộc role được phép test

## Hướng khai thác đúng sau tài liệu này

1. Dùng chế độ capture-only để thu payload thật từ Messenger.
2. Chốt schema cho từng loại message thực tế.
3. Gia cố parser theo payload thật thay vì đoán.
4. Cấp lại `PAGE_ACCESS_TOKEN`.
5. Dùng token mới để kiểm tra và nếu cần thì subscribe lại Page vào app với field `messages`.
6. Gửi lại bộ tin nhắn test từ Messenger.
7. Khi đã có payload thật trong file capture, cập nhật lại tài liệu này theo dữ liệu thực tế.
8. Bật lại reply khi token hợp lệ.
9. Sau đó mới nối AI và logic nghiệp vụ sâu hơn.
