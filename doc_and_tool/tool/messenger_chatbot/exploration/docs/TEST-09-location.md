# TEST-09 — Gửi location (vị trí)

## Trạng thái: ⏳ PENDING

## Mục tiêu

Latitude/longitude nằm ở đâu trong payload khi người dùng chia sẻ vị trí?

## Cách test

1. Messenger → nút đính kèm → Location → gửi vị trí hiện tại vào Page

## Payload dự kiến

```json
{
  "message": {
    "mid": "m_xxxx",
    "attachments": [{
      "type": "location",
      "payload": {
        "coordinates": {
          "lat": 10.7769,
          "long": 106.7009
        }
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
| `attachments[0].type` | `"location"` | — | — |
| `payload.coordinates.lat` | có | — | — |
| `payload.coordinates.long` | có | — | — |
| Địa chỉ text | không chắc | — | — |

## Kết luận

> *(Điền sau khi test)*
