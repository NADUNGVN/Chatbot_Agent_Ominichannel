# TEST-03 — Tin nhắn có URL

## Trạng thái: ⏳ PENDING

## Mục tiêu

URL trong tin nhắn được trả về như thế nào? Có metadata preview (title, thumbnail) không?

## Cách test

1. Gửi `"Xem tại đây: https://example.com"` vào Page

## Payload dự kiến

```json
{
  "message": {
    "mid": "m_xxxx",
    "text": "Xem tại đây: https://example.com"
  }
}
```

Giả thuyết: URL nằm trong `message.text` như text thường. **Không** có object preview riêng.

## Kết quả thực tế

> *(Điền sau khi có capture thật)*

```json

```

## So sánh

| Field | Dự kiến | Thực tế | Khớp? |
|-------|---------|---------|-------|
| `message.text` | chứa URL nguyên dạng | — | — |
| Preview title/thumbnail | không có | — | — |
| `message.attachments` | không có | — | — |

## Kết luận

> *(Điền sau khi test)*
