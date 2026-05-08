# TEST-08 — Gửi video

## Trạng thái: ⏳ PENDING

## Mục tiêu

Xác nhận payload khi người dùng gửi video clip.

## Cách test

1. Gửi video ngắn từ Messenger vào Page

## Payload dự kiến

```json
{
  "message": {
    "mid": "m_xxxx",
    "attachments": [{
      "type": "video",
      "payload": {
        "url": "https://cdn.fbsbx.com/..."
      }
    }]
  }
}
```

## Kết quả thực tế

> *(Điền sau khi có capture thật)*

```json

```

## So sánh

| Field | Dự kiến | Thực tế | Khớp? |
|-------|---------|---------|-------|
| `attachments[0].type` | `"video"` | — | — |
| `payload.url` | có | — | — |
| Thumbnail | không có | — | — |

## Kết luận

> *(Điền sau khi test)*
