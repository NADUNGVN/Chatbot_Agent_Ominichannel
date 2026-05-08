# TEST-01 — Tin nhắn văn bản thường

## Trạng thái: ⏳ PENDING

## Mục tiêu

Xác nhận payload khi người dùng gửi một tin nhắn text bình thường (không emoji, không link, không attachment).

## Cách test

1. Gửi tin nhắn `"Xin chào"` vào Page từ Messenger
2. Kiểm tra capture: `captures/inbound-webhook-events.jsonl`

## Payload dự kiến (theo Meta docs)

```json
{
  "object": "page",
  "entry": [{
    "id": "<PAGE_ID>",
    "time": 1234567890,
    "messaging": [{
      "sender": { "id": "<USER_PSID>" },
      "recipient": { "id": "<PAGE_ID>" },
      "timestamp": 1234567890000,
      "message": {
        "mid": "m_xxxx",
        "text": "Xin chào"
      }
    }]
  }]
}
```

## Kết quả thực tế

> *(Điền sau khi có capture thật)*

```json

```

## So sánh

| Field | Dự kiến | Thực tế | Khớp? |
|-------|---------|---------|-------|
| `sender.id` | có | — | — |
| `recipient.id` | có | — | — |
| `timestamp` | Unix ms | — | — |
| `message.mid` | có | — | — |
| `message.text` | có | — | — |
| `message.attachments` | không có | — | — |

## Kết luận

> *(Điền sau khi test)*
