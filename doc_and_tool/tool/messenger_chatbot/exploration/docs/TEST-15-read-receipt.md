# TEST-15 — Read receipt (xác nhận đã đọc)

## Trạng thái: ⏳ PENDING

## Mục tiêu

Webhook có nhận event khi người dùng đọc tin nhắn bot không?

## Yêu cầu

Field `message_reads` phải được subscribe.

## Payload dự kiến

```json
{
  "sender": { "id": "<USER_PSID>" },
  "recipient": { "id": "<PAGE_ID>" },
  "timestamp": 1234567890000,
  "read": {
    "watermark": 1234567890000
  }
}
```

## Kết quả thực tế

> *(Điền sau khi có capture thật)*

## Kết luận

> *(Điền sau khi test)*
