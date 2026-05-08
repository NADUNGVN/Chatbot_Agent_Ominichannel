# TEST-13 — Get Started button (lần đầu vào bot)

## Trạng thái: ⏳ PENDING

## Mục tiêu

Payload khi người dùng bấm nút "Get Started" lần đầu tiên trông như thế nào?

## Yêu cầu setup

Cấu hình Get Started button:
```
POST https://graph.facebook.com/v25.0/me/messenger_profile
{
  "get_started": { "payload": "GET_STARTED" }
}
```

## Cách test

1. Tài khoản test mở conversation mới với Page
2. Bấm nút "Bắt đầu" / "Get Started"

## Payload dự kiến

```json
{
  "sender": { "id": "<USER_PSID>" },
  "recipient": { "id": "<PAGE_ID>" },
  "timestamp": 1234567890000,
  "postback": {
    "payload": "GET_STARTED",
    "title": "Get Started"
  }
}
```

## Kết quả thực tế

> *(Điền sau khi có capture thật)*

```json

```

## Kết luận

> *(Điền sau khi test)*
