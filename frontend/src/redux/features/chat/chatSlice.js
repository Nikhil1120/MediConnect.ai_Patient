import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    conversations: [],
    activeConversation: null,
    messages: [],
    loading: false,
    error: null,
};

const chatSlice = createSlice({
    name: "chat",
    initialState,

    reducers: {
        setConversations: (state, action) => {
            state.conversations = action.payload;
        },

        setActiveConversation: (state, action) => {
            state.activeConversation = action.payload;
            state.messages = [];
        },

        setMessages: (state, action) => {
            state.messages = action.payload;
        },

        addMessage: (state, action) => {
            state.messages.push(action.payload);
        },

        setLoading: (state, action) => {
            state.loading = action.payload;
        },

        setError: (state, action) => {
            state.error = action.payload;
        },
    },
});

export const {
    setConversations,
    setActiveConversation,
    setMessages,
    addMessage,
    setLoading,
    setError,
} = chatSlice.actions;

export default chatSlice.reducer;