# TEST-07 — Gửi audio (voice message)

## Trạng thái: ⏳ PENDING

## Mục tiêu

Payload khi người dùng gửi voice message / audio clip trông như thế nào?

## Cách test

1. Trong Messenger, giữ nút mic → thu âm → gửi vào Page

## Payload dự kiến

```json
{
  "message": {
    "mid": "m_xxxx",
    "attachments": [{
      "type": "audio",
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
| `attachments[0].type` | `"audio"` | — | — |
| `payload.url` | có | — | — |
| Duration/metadata | không có | — | — |

## Kết luận

> *(Điền sau khi test)*
