# TEST-12 — Quick reply (nút trả lời nhanh)

## Trạng thái: ⏳ PENDING

## Mục tiêu

`quick_reply.payload` vs `message.text` khác nhau thế nào khi người dùng bấm quick reply?

## Cách test

1. Bot gửi tin nhắn kèm quick reply buttons
2. Người dùng bấm một quick reply

## Payload dự kiến

```json
{
  "message": {
    "mid": "m_xxxx",
    "text": "Sản phẩm",
    "quick_reply": {
      "payload": "QR_PRODUCTS"
    }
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
| `message.text` | label của button | — | — |
| `message.quick_reply.payload` | custom payload | — | — |
| `postback` | không có | — | — |

## Điểm quan trọng

`message.quick_reply.payload` mới là giá trị logic nên dùng để route nghiệp vụ.  
`message.text` chỉ là label hiển thị — có thể trùng hoặc khác payload.

## Kết luận

> *(Điền sau khi test)*
