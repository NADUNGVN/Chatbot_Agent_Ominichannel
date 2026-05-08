# Messenger Data Exploration — Checklist

Cập nhật lần cuối: `2026-05-08`

Mục tiêu: Xác nhận **thực tế** những gì có thể lấy được từ Messenger webhook khi kết nối thật.  
Mỗi mục được tick khi đã có payload thật trong file capture và đã ghi vào doc tương ứng.

---

## Nhóm A — Kết nối cơ bản

| # | Mục | Trạng thái | File doc |
|---|-----|-----------|---------|
| A1 | Token còn hiệu lực (GET /me trả 200) | ⏳ PENDING | — |
| A2 | Page đã subscribe app với field `messages` | ⏳ PENDING | — |
| A3 | Webhook nhận được event thật từ Messenger | ⏳ PENDING | — |
| A4 | X-Hub-Signature-256 hợp lệ trên event thật | ⏳ PENDING | — |

---

## Nhóm B — Message types từ người dùng

| # | Mục test | Trạng thái | File doc |
|---|----------|-----------|---------|
| B1 | Tin nhắn văn bản thường | ⏳ PENDING | [TEST-01](docs/TEST-01-text-message.md) |
| B2 | Tin nhắn có emoji (😊🔥) | ⏳ PENDING | [TEST-02](docs/TEST-02-emoji-message.md) |
| B3 | Tin nhắn có URL | ⏳ PENDING | [TEST-03](docs/TEST-03-url-in-text.md) |
| B4 | Gửi ảnh (image attachment) | ⏳ PENDING | [TEST-04](docs/TEST-04-image-attachment.md) |
| B5 | Gửi sticker | ⏳ PENDING | [TEST-05](docs/TEST-05-sticker.md) |
| B6 | Gửi file/document | ⏳ PENDING | [TEST-06](docs/TEST-06-file-attachment.md) |
| B7 | Gửi audio (voice message) | ⏳ PENDING | [TEST-07](docs/TEST-07-audio-attachment.md) |
| B8 | Gửi video | ⏳ PENDING | [TEST-08](docs/TEST-08-video-attachment.md) |
| B9 | Gửi location (vị trí) | ⏳ PENDING | [TEST-09](docs/TEST-09-location.md) |
| B10 | Reaction (thả cảm xúc) vào tin nhắn | ⏳ PENDING | [TEST-10](docs/TEST-10-message-reaction.md) |

---

## Nhóm C — Button & Interactive

| # | Mục test | Trạng thái | File doc |
|---|----------|-----------|---------|
| C1 | Postback từ button (bấm nút) | ⏳ PENDING | [TEST-11](docs/TEST-11-postback-button.md) |
| C2 | Quick reply (nút trả lời nhanh) | ⏳ PENDING | [TEST-12](docs/TEST-12-quick-reply.md) |
| C3 | Get Started button (lần đầu vào bot) | ⏳ PENDING | [TEST-13](docs/TEST-13-get-started.md) |

---

## Nhóm D — Delivery & Read events

| # | Mục test | Trạng thái | File doc |
|---|----------|-----------|---------|
| D1 | Delivery receipt (xác nhận đã giao tin) | ⏳ PENDING | [TEST-14](docs/TEST-14-delivery-receipt.md) |
| D2 | Read receipt (xác nhận đã đọc) | ⏳ PENDING | [TEST-15](docs/TEST-15-read-receipt.md) |

---

## Nhóm E — User Profile API

| # | Mục test | Trạng thái | File doc |
|---|----------|-----------|---------|
| E1 | Lấy thông tin user qua sender.id | ⏳ PENDING | [TEST-16](docs/TEST-16-user-profile-api.md) |
| E2 | Fields lấy được: name, profile_pic | ⏳ PENDING | [TEST-16](docs/TEST-16-user-profile-api.md) |

---

## Nhóm F — Payload metadata

| # | Mục xác nhận | Trạng thái | Ghi chú |
|---|-------------|-----------|--------|
| F1 | `sender.id` luôn có mặt | ⏳ PENDING | — |
| F2 | `recipient.id` luôn có mặt | ⏳ PENDING | — |
| F3 | `timestamp` là Unix ms | ⏳ PENDING | — |
| F4 | `message.mid` luôn có mặt | ⏳ PENDING | — |
| F5 | Echo message được filter đúng | ⏳ PENDING | — |
| F6 | Nhiều entry trong một webhook call | ⏳ PENDING | — |

---

## Trạng thái ký hiệu

| Ký hiệu | Nghĩa |
|---------|-------|
| ⏳ PENDING | Chưa test |
| 🔄 TESTING | Đang trong quá trình test |
| ✅ CONFIRMED | Đã xác nhận có dữ liệu thật |
| ❌ FAILED | Không lấy được / không hoạt động |
| ⚠️ PARTIAL | Lấy được một phần, cần test thêm |

---

## Cập nhật checklist

Khi có kết quả thật, sửa ký hiệu trạng thái tương ứng và ghi link đến file doc đã điền.  
Ví dụ:

```
| B1 | Tin nhắn văn bản thường | ✅ CONFIRMED | [TEST-01](docs/TEST-01-text-message.md) |
```
