import { createSlice } from '@reduxjs/toolkit';

const initialMessages = [
  {
    id: 'm1',
    role: 'assistant',
    content: "Hello! I am your AI CRM Assistant. I can help you summarize your physician interactions, auto-fill CRM logs, and identify next actions. Tell me about your recent visit.",
    timestamp: new Date(Date.now() - 3600000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  },
  {
    id: 'm2',
    role: 'user',
    content: "Just finished visiting Dr. Sarah Jenkins at Mercy Hospital. We discussed the new cardiovascular guidelines and the efficacy of CardiaShield. She was highly receptive but wants clinical data on renal safety sent by next week.",
    timestamp: new Date(Date.now() - 1800000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  },
];

const initialState = {
  messages: initialMessages,
  loading: false,
  error: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    addMessage: (state, action) => {
      state.messages.push({
        id: `msg-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        ...action.payload,
      });
    },
    clearChat: (state) => {
      state.messages = [];
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { addMessage, clearChat, setLoading, setError } = chatSlice.actions;
export default chatSlice.reducer;
