# TEST-16 — User Profile API

## Trạng thái: ⏳ PENDING

## Mục tiêu

Có thể lấy thông tin cơ bản của người dùng từ `sender.id` qua Graph API không?

## Cách test

Sau khi nhận event có `sender.id`, gọi:
```
GET https://graph.facebook.com/v25.0/<USER_PSID>?fields=name,profile_pic&access_token=<PAGE_ACCESS_TOKEN>
```

## Payload dự kiến

```json
{
  "name": "Nguyễn Văn A",
  "profile_pic": "https://...",
  "id": "<USER_PSID>"
}
```

## Kết quả thực tế

> *(Điền sau khi có sender.id thật và token hợp lệ)*

## So sánh

| Field | Dự kiến | Thực tế | Khớp? |
|-------|---------|---------|-------|
| `name` | có | — | — |
| `profile_pic` | có | — | — |
| `first_name` | có thể | — | — |
| `locale` | cần field riêng | — | — |
| `timezone` | deprecated v7.0+ | — | — |

## Lưu ý

Từ Graph API v7.0+, nhiều field user bị hạn chế. Chỉ lấy được `name` và `profile_pic` với Standard Access.

## Kết luận

> *(Điền sau khi test)*
