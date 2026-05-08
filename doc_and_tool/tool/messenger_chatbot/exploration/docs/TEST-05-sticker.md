# TEST-05 — Gửi sticker

## Trạng thái: ⏳ PENDING

## Mục tiêu

Sticker có `sticker_id` riêng không? Có đi kèm attachment image không?

## Cách test

1. Gửi một sticker Messenger tiêu chuẩn vào Page

## Payload dự kiến

```json
{
  "message": {
    "mid": "m_xxxx",
    "sticker_id": 369239263222822,
    "attachments": [{
      "type": "image",
      "payload": {
        "url": "https://cdn.fbsbx.com/...",
        "sticker_id": 369239263222822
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
| `message.sticker_id` | có (số nguyên) | — | — |
| `attachments[0].type` | `"image"` | — | — |
| `payload.sticker_id` | trùng với trên | — | — |

## Kết luận

> *(Điền sau khi test)*
