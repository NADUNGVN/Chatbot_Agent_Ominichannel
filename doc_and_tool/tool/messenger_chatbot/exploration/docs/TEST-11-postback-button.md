# TEST-11 — Postback từ button

## Trạng thái: ⏳ PENDING

## Mục tiêu

Payload khi người dùng bấm button dạng postback trong template message trông như thế nào?

## Cách test

1. Bot gửi button template với payload `QR_PRODUCTS`
2. Người dùng bấm button đó

## Payload dự kiến

```json
{
  "sender": { "id": "<USER_PSID>" },
  "recipient": { "id": "<PAGE_ID>" },
  "timestamp": 1234567890000,
  "postback": {
    "payload": "QR_PRODUCTS",
    "title": "Sản phẩm"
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
| `postback.payload` | có | — | — |
| `postback.title` | có | — | — |
| `postback.referral` | không chắc | — | — |
| `message` object | không có | — | — |

## Kết luận

> *(Điền sau khi test)*
