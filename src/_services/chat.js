import API from "../_api";

// Customer: Get or create conversation
export const getOrCreateConversation = async () => {
  try {
    const { data } = await API.get("/chat/conversation");
    return data.data;
  } catch (error) {
    console.log("Error getting conversation:", error);
    throw error;
  }
};

// Customer: Send message
export const sendMessage = async (conversationId, message) => {
  try {
    const response = await API.post("/chat/message", { conversation_id: conversationId, message });
    return response.data;
  } catch (error) {
    console.log("Error sending message:", error);
    throw error;
  }
};

// Customer: Get messages
export const getMessages = async (conversationId) => {
  try {
    const { data } = await API.get(`/chat/messages/${conversationId}`);
    return data.data;
  } catch (error) {
    console.log("Error getting messages:", error);
    throw error;
  }
};

// Admin: Get all conversations
export const getAllConversations = async () => {
  try {
    const { data } = await API.get("/admin/chats");
    return data.data;
  } catch (error) {
    console.log("Error getting conversations:", error);
    throw error;
  }
};

// Admin: Get conversation messages
export const getConversationMessages = async (id) => {
  try {
    const { data } = await API.get(`/admin/chats/${id}/messages`);
    return data.data;
  } catch (error) {
    console.log("Error getting conversation messages:", error);
    throw error;
  }
};

// Admin: Send message
export const sendAdminMessage = async (conversationId, message) => {
  try {
    const response = await API.post("/admin/chats/message", { conversation_id: conversationId, message });
    return response.data;
  } catch (error) {
    console.log("Error sending admin message:", error);
    throw error;
  }
};