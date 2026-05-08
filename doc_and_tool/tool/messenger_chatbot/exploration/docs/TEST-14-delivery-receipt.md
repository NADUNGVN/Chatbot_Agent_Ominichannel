# TEST-14 — Delivery receipt

## Trạng thái: ⏳ PENDING

## Mục tiêu

Webhook có nhận event delivery khi tin nhắn bot được giao đến client?

## Yêu cầu

Field `message_deliveries` phải được subscribe.

## Payload dự kiến

```json
{
  "delivery": {
    "mids": ["m_xxxx"],
    "watermark": 1234567890000
  }
}
```

## Kết quả thực tế

> *(Điền sau khi có capture thật)*

## Kết luận

> *(Điền sau khi test)*
