# TEST-06 — Gửi file/document

## Trạng thái: ⏳ PENDING

## Mục tiêu

Xác nhận payload khi người dùng gửi file (PDF, DOCX...). Có URL tải về không?

## Cách test

1. Gửi file PDF nhỏ từ Messenger vào Page (nếu Page hỗ trợ)

## Payload dự kiến

```json
{
  "message": {
    "mid": "m_xxxx",
    "attachments": [{
      "type": "file",
      "payload": {
        "url": "https://cdn.fbsbx.com/..."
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
| `attachments[0].type` | `"file"` | — | — |
| `payload.url` | có | — | — |
| Tên file | không có | — | — |
| MIME type | không có | — | — |

## Lưu ý

Messenger có thể không cho phép gửi file vào tất cả loại Page. Ghi rõ lý do nếu không test được.

## Kết luận

> *(Điền sau khi test)*
