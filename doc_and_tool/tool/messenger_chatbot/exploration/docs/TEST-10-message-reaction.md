# TEST-10 — Reaction (thả cảm xúc vào tin nhắn)

## Trạng thái: ⏳ PENDING

## Mục tiêu

Webhook có nhận event khi người dùng thả reaction vào tin nhắn không?  
Đây là event loại `message_reactions` — cần subscribe field này riêng ngoài `messages`.

## Cách test

1. Bot gửi một tin nhắn ra
2. Người dùng thả 👍 hoặc ❤️ vào tin nhắn đó

## Payload dự kiến

```json
{
  "sender": { "id": "<USER_PSID>" },
  "recipient": { "id": "<PAGE_ID>" },
  "timestamp": 1234567890000,
  "reaction": {
    "reaction": "love",
    "emoji": "❤️",
    "action": "react",
    "mid": "m_xxxx"
  }
}
```

## Yêu cầu

- Field `message_reactions` phải được subscribe trong `subscribed_apps`

## Kết quả thực tế

> *(Điền sau khi có capture thật)*

```json

```

## Kết luận

> *(Điền sau khi test)*
