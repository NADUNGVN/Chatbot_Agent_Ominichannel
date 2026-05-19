export type ChatbotChannel = "facebook";

export type ChatbotInboundMessage = {
  workspaceId: string;
  connectionId: string;
  channel: ChatbotChannel;
  senderId: string;
  text: string | null;
  rawPayload: unknown;
};

export type ChatbotReply =
  | {
      kind: "message";
      text: string;
    }
  | {
      kind: "handoff";
      reason: string;
    }
  | {
      kind: "no_reply";
      reason: string;
    };

export type ChatbotCore = {
  handleMessage(message: ChatbotInboundMessage): Promise<ChatbotReply>;
};
