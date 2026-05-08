function normalizeText(text) {
  return (text || "").trim().toLowerCase();
}

function buildWelcomeReply() {
  return {
    text: "Xin chao. Toi la bot Messenger mau. Ban co the hoi ve san pham, gia, ho tro, hoac go 'menu'.",
    quick_replies: [
      {
        content_type: "text",
        title: "San pham",
        payload: "QR_PRODUCTS",
      },
      {
        content_type: "text",
        title: "Ho tro",
        payload: "QR_SUPPORT",
      },
      {
        content_type: "text",
        title: "Lien he",
        payload: "QR_CONTACT",
      },
    ],
  };
}

function buildMessageReply(receivedMessage) {
  const quickReplyPayload = receivedMessage?.quick_reply?.payload;
  const text = normalizeText(receivedMessage?.text);

  if (quickReplyPayload === "QR_PRODUCTS") {
    return {
      text: "Day la nhanh san pham. Buoc tiep theo hop ly la noi voi catalog, bang gia, hoac inventory that.",
    };
  }

  if (quickReplyPayload === "QR_SUPPORT") {
    return {
      text: "Day la nhanh ho tro. Chung ta co the noi tiep voi ticket system hoac live agent.",
    };
  }

  if (quickReplyPayload === "QR_CONTACT") {
    return {
      text: "Day la nhanh lien he. Neu can, chung ta se luu lead nay vao CRM hoac Google Sheets.",
    };
  }

  if (!text && receivedMessage?.attachments?.length) {
    return {
      text: "Toi da nhan file dinh kem. Neu ban muon mo rong, chung ta co the them OCR, luu file, hoac chuyen sang AI xu ly.",
    };
  }

  if (!text) {
    return {
      text: "Toi da nhan su kien tu Messenger, nhung hien moi xu ly tot tin nhan van ban va file dinh kem.",
    };
  }

  if (["hi", "hello", "xin chao", "chao", "start", "menu"].includes(text)) {
    return buildWelcomeReply();
  }

  if (text.includes("gia")) {
    return {
      text: "Bot mau da nhan cau hoi ve gia. Buoc tiep theo hop ly la ket noi bot voi bang gia that hoac CRM.",
    };
  }

  if (text.includes("san pham") || text.includes("product")) {
    return {
      text: "Bot mau da nhan nhu cau xem san pham. Day la diem hop ly de them carousel hoac goi API du lieu san pham.",
    };
  }

  if (text.includes("ho tro") || text.includes("support")) {
    return {
      text: "Bot mau da chuyen sang luong ho tro. Ban co the noi ro van de, hoac chung ta them rule de tao ticket o buoc tiep theo.",
    };
  }

  if (text.includes("lien he") || text.includes("contact")) {
    return {
      text: "Ban co the de lai so dien thoai hoac email. Hien tai bot se echo lai thong tin nay neu can.",
    };
  }

  return {
    text: `Toi da nhan: "${receivedMessage.text}". Hien day la bot mau, nen buoc tiep theo la thay phan nay bang logic kinh doanh hoac AI.`,
  };
}

function buildPostbackReply(postback) {
  switch (postback?.payload) {
    case "GET_STARTED":
      return buildWelcomeReply();
    case "QR_PRODUCTS":
      return {
        text: "Day la nhanh san pham. Ban co the thay tin nhan nay bang carousel, bang gia, hoac truy van tu database.",
      };
    case "QR_SUPPORT":
      return {
        text: "Day la nhanh ho tro. Neu can, chung ta co the ket noi live agent hoac luu ticket.",
      };
    case "QR_CONTACT":
      return {
        text: "Day la nhanh lien he. Co the mo rong de luu lead vao Google Sheets, CRM, hoac email.",
      };
    default:
      return {
        text: "Toi da nhan postback tu Messenger. Hay thay payload nay bang luong nghiep vu cua ban.",
      };
  }
}

async function handleMessagingEvent(event, messengerClient) {
  const senderId = event?.sender?.id;

  if (!senderId) {
    return;
  }

  if (event.message?.is_echo) {
    return;
  }

  if (event.message) {
    const reply = buildMessageReply(event.message);
    await messengerClient.sendMessage(senderId, reply);
    return;
  }

  if (event.postback) {
    const reply = buildPostbackReply(event.postback);
    await messengerClient.sendMessage(senderId, reply);
  }
}

module.exports = {
  buildMessageReply,
  buildPostbackReply,
  buildWelcomeReply,
  handleMessagingEvent,
};
