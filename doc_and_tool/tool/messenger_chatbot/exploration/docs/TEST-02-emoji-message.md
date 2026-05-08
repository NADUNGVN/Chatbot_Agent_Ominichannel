# TEST-02 — Tin nhắn có emoji

## Trạng thái: ⏳ PENDING

## Mục tiêu

Xác nhận emoji được truyền trong `message.text` dưới dạng Unicode, hay có field riêng.

## Cách test

1. Gửi `"Xin chào 😊🔥👍"` vào Page

## Payload dự kiến

```json
{
  "message": {
    "mid": "m_xxxx",
    "text": "Xin chào 😊🔥👍"
  }
}
```

Giả thuyết: emoji nằm trong `message.text` dạng UTF-8 Unicode, **không** có metadata emoji riêng.

## Kết quả thực tế

> *(Điền sau khi có capture thật)*

```json

```

## So sánh

| Field | Dự kiến | Thực tế | Khớp? |
|-------|---------|---------|-------|
| `message.text` | chứa emoji Unicode | — | — |
| Field emoji riêng | không có | — | — |

## Kết luận

> *(Điền sau khi test)*
