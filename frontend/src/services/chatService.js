import api from "./api";

export const getConversations = async () => {
    const response = await api.get("/conversations/");
    return response.data;
};

export const createConversation = async (title) => {
    const response = await api.post("/conversations/", { title });
    return response.data;
};

export const getMessages = async (conversationId) => {
    const response = await api.get(
        `/conversations/${conversationId}/messages`
    );
    return response.data;
};

export const sendRagMessage = async (conversationId, content) => {
    const response = await api.post(
        `/conversations/${conversationId}/rag-chat`,
        { content }
    );

    return response.data;
};