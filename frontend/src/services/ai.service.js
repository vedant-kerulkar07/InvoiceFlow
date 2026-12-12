import { API_URL } from "@/config/api";

// Shared request handler
const aiRequest = async (endpoint, options = {}) => {
  const response = await fetch(`${API_URL}/ai${endpoint}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body
        ? { "Content-Type": "application/json" }
        : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || "Something went wrong with InvoiceFlow AI."
    );
  }

  return data;
};

// ---------------------------------------------
// Get all saved conversations
// GET /api/ai/conversations
// ---------------------------------------------
export const getAIConversations = async () => {
  const data = await aiRequest("/conversations");

  return data.conversations || [];
};

// ---------------------------------------------
// Create a new conversation
// POST /api/ai/conversations
// ---------------------------------------------
export const createAIConversation = async () => {
  const data = await aiRequest("/conversations", {
    method: "POST",
  });

  if (!data.conversation?._id) {
    throw new Error("Unable to create a new AI conversation.");
  }

  return data.conversation;
};

// ---------------------------------------------
// Load messages for a conversation
// GET /api/ai/conversations/:conversationId/messages
// ---------------------------------------------
export const getAIConversationMessages = async (
  conversationId
) => {
  if (!conversationId) {
    throw new Error("A conversation ID is required.");
  }

  const data = await aiRequest(
    `/conversations/${encodeURIComponent(conversationId)}/messages`
  );

  return data.messages || [];
};

// ---------------------------------------------
// Send a message to a conversation
// POST /api/ai/chat
// ---------------------------------------------
export const sendAIMessage = async ({
  message,
  conversationId,
}) => {
  if (!conversationId) {
    throw new Error("Please create or select a conversation first.");
  }

  const data = await aiRequest("/chat", {
    method: "POST",
    body: JSON.stringify({
      message,
      conversationId,
    }),
  });

  if (typeof data.reply !== "string" || !data.reply.trim()) {
    throw new Error(
      "The AI assistant returned an empty response."
    );
  }

  return {
    reply: data.reply.trim(),
    conversationId: data.conversationId || conversationId,
  };
};

// ---------------------------------------------
// Delete a conversation and its messages
// DELETE /api/ai/conversations/:conversationId
// ---------------------------------------------
export const deleteAIConversation = async (conversationId) => {
  if (!conversationId) {
    throw new Error("A conversation ID is required.");
  }

  return aiRequest(
    `/conversations/${encodeURIComponent(conversationId)}`,
    {
      method: "DELETE",
    }
  );
};
