# Messenger Chatbot Scaffold

Project nay tao mot backend chatbot Messenger toi thieu de ban co the:

- xac minh webhook cua Meta
- nhan su kien `messages` va `messaging_postbacks`
- gui tin nhan tra loi qua Messenger Send API
- public webhook qua HTTPS bang tunnel co san trong repo

## Xem lai nhanh

Neu can xem lai tien trinh setup theo moc thoi gian, mo:

- `HISTORY_GROW_UP.md`

## Stack

- Node.js 22
- Express 5
- `fetch` built-in cua Node de goi Graph API

## Thu muc

```text
tool/messenger_chatbot/
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── src/
    ├── bot.js
    ├── config.js
    ├── index.js
    ├── messenger.js
    └── server.js
```

## 1. Cai dependency

```bash
cd /home/arar/Dung/The_Personal_project_ubuntu/doc_and_tool/tool/messenger_chatbot
npm install
```

## 2. Tao file env

```bash
cp .env.example .env
```

Can dien:

- `WEBHOOK_VERIFY_TOKEN`: chuoi tuy chon cua ban, se nhap lai trong App Dashboard
- `APP_SECRET`: App Secret cua Meta app
- `PAGE_ID`: ID cua Facebook Page
- `PAGE_ACCESS_TOKEN`: Page access token
- `GRAPH_API_VERSION`: mac dinh la `v25.0`

## 3. Chay server local

```bash
cd /home/arar/Dung/The_Personal_project_ubuntu/doc_and_tool/tool/messenger_chatbot
npm start
```

Route chinh:

- `GET /health`
- `GET /webhook`
- `POST /webhook`

## 4. Test local truoc khi noi voi Meta

Xac minh webhook:

```bash
curl "http://127.0.0.1:3000/webhook?hub.mode=subscribe&hub.verify_token=replace-with-your-own-token&hub.challenge=123456"
```

Ket qua dung la server tra lai `123456`.

Test POST local:

```bash
curl -X POST "http://127.0.0.1:3000/webhook" \
  -H "Content-Type: application/json" \
  -d '{
    "object": "page",
    "entry": [
      {
        "messaging": [
          {
            "sender": { "id": "test-user" },
            "message": { "text": "xin chao" }
          }
        ]
      }
    ]
  }'
```

Neu `APP_SECRET` dang duoc dien trong `.env`, Meta se ky webhook bang `X-Hub-Signature-256` nhung lenh `curl` local ben tren thi khong. Khi test local, ban co 2 cach:

- tam de trong `APP_SECRET` de bo qua xac thuc chu ky
- hoac tu tao header `X-Hub-Signature-256` dung voi payload

Neu `PAGE_ID` va `PAGE_ACCESS_TOKEN` chua dien that, server van nhan event nhung se khong gui duoc reply ra Messenger.

## 5. Public webhook ra Internet

Meta yeu cau webhook callback phai di qua HTTPS. Repo nay da co bo script tunnel:

Cloudflare Quick Tunnel:

```bash
cd /home/arar/Dung/The_Personal_project_ubuntu/doc_and_tool/tool/public_web_lab
./scripts/run_cloudflare_quick_tunnel.sh 3000
```

Hoac xem them:

- `tool/public_web_lab/README.md`
- `tool/cloudflare_tunnel_deploy/README.md`

Lay URL public dang `https://random-name.trycloudflare.com`, sau do noi callback:

```text
https://random-name.trycloudflare.com/webhook
```

## 6. Cau hinh Meta App va Messenger

Theo docs chinh thuc cua Meta:

- webhook verify dung `hub.mode`, `hub.verify_token`, `hub.challenge`
- event notification nen xac thuc bang `X-Hub-Signature-256` voi HMAC SHA256
- page can subscribe field `messages`
- Send API hien tai trong docs dung version `v25.0`

Trinh tu thuc hien:

1. Tao Meta app trong Meta for Developers.
2. Them product `Messenger`.
3. Trong `Messenger > Settings`, nhap:
   - Callback URL: `https://your-public-domain/webhook`
   - Verify Token: giong `WEBHOOK_VERIFY_TOKEN` trong `.env`
4. Subscribe field `messages`.
5. Ket noi app voi Facebook Page trong Meta Business Suite.
6. Lay `PAGE_ACCESS_TOKEN`, `PAGE_ID`, `APP_SECRET`.
7. Subscribe Page vao app bang yeu cau Graph API:

```bash
curl -X POST "https://graph.facebook.com/PAGE-ID/subscribed_apps?subscribed_fields=messages&access_token=PAGE-ACCESS-TOKEN"
```

Neu thanh cong, Meta tra:

```json
{
  "success": true
}
```

## 7. Logic bot hien tai

Bot mau dang co:

- welcome reply khi nguoi dung nhap `hi`, `hello`, `xin chao`, `start`, `menu`
- quick replies co 3 nhanh: `San pham`, `Ho tro`, `Lien he`
- reply rieng cho attachment
- xu ly `postback` co payload `GET_STARTED`, `QR_PRODUCTS`, `QR_SUPPORT`, `QR_CONTACT`

Mo rong hop ly tiep theo:

- noi voi OpenAI API de chat thong minh hon
- luu lich su hoi thoai vao database
- ket noi CRM / Google Sheets / email
- them handover cho live agent

## 8. Nguon tham khao chinh thuc

- Meta Messenger webhooks: `https://developers.facebook.com/docs/messenger-platform/webhooks/`
- Meta Messenger Send API: `https://developers.facebook.com/docs/messenger-platform/reference/send-api/`
- Meta Graph API webhooks getting started: `https://developers.facebook.com/docs/graph-api/webhooks/getting-started/`

## Luu y quan trong

- Mot so quickstart cu cua Meta van hien endpoint `v2.6/me/messages`, nhung reference hien tai dang hien `v25.0/{PAGE_ID}/messages`. Project nay pin theo reference moi hon.
- Tu ngay `2026-02-10`, Meta thong bao cac message tag `CONFIRMED_EVENT_UPDATE`, `ACCOUNT_UPDATE`, va `POST_PURCHASE_UPDATE` khong con kha dung. Khong nen xay logic moi phu thuoc vao cac tag nay.
- Bot nay la scaffold backend. Phan AI/NLP, luu du lieu, auth admin, dashboard, analytics chua duoc them.
