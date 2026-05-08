# TEST-04 — Gửi ảnh (image attachment)

## Trạng thái: ✅ CONFIRMED — 2026-05-08

## Mục tiêu

Xác nhận payload khi người dùng gửi ảnh. URL ảnh nằm ở đâu? Có hết hạn không?

## Cách test

1. Gửi một ảnh bất kỳ vào Page từ Messenger

## Payload dự kiến

```json
{
  "message": {
    "mid": "m_xxxx",
    "attachments": [{
      "type": "image",
      "payload": {
        "url": "https://cdn.fbsbx.com/..."
      }
    }]
  }
}
```

## Kết quả thực tế (via GET /page/conversations API)

```json
{
  "attachments": {
    "data": [{
      "id": "1542726180706982",
      "mime_type": "image/jpeg",
      "name": "image-1542726180706982",
      "size": 134620,
      "image_data": {
        "width": 946,
        "height": 2048,
        "max_width": 946,
        "max_height": 2048,
        "url": "https://scontent.fsgn2-9.fna.fbcdn.net/...",
        "preview_url": "https://scontent.fsgn2-9.fna.fbcdn.net/...p280x280...",
        "image_type": 1,
        "render_as_sticker": false
      }
    }]
  },
  "from": {
    "name": "Nguyễn Dũng",
    "id": "24552575304440512"
  },
  "created_time": "2026-05-08T03:07:13+0000"
}
```

## So sánh

| Field | Dự kiến | Thực tế | Khớp? |
|-------|---------|---------|-------|
| `attachments[0].mime_type` | không chắc | `"image/jpeg"` | ✅ Có thêm |
| `image_data.url` | có (CDN) | có | ✅ |
| `image_data.preview_url` | không chắc | có (280×280) | ✅ Có thêm |
| `image_data.width` / `height` | không chắc | 946 × 2048 | ✅ Có thêm |
| `image_data.size` (bytes) | không chắc | 134620 | ✅ Có thêm |
| `render_as_sticker` | không chắc | `false` | ✅ |
| `from.name` | không chắc | "Nguyễn Dũng" | ✅ |

## Ghi chú quan trọng

- URL ảnh (`fbcdn.net`) **có hết hạn** sau vài giờ → cần tải về ngay khi nhận webhook
- Qua **Conversations API** (`/page/conversations`) lấy được nhiều metadata hơn webhook thô
- Webhook thô (`POST /webhook`) chỉ có `attachments[].type` và `payload.url`, không có `mime_type`, `size`, `width/height`
- Để lấy đầy đủ metadata ảnh: dùng `message_id` từ webhook → gọi thêm `GET /{message-id}?fields=attachments`

## Kết luận

✅ **Lấy được ảnh đầy đủ** — URL full size + preview, kích thước, MIME type, người gửi.

