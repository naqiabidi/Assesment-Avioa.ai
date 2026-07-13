import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import interactionReducer from './slices/interactionSlice';
import chatReducer from './slices/chatSlice';
import toastReducer from './slices/toastSlice';

/**
 * Global Redux Toolkit Store configuration.
 * Consolidates all slices and registers middleware.
 */
export const store = configureStore({
  reducer: {
    auth: authReducer,
    interaction: interactionReducer,
    chat: chatReducer,
    toast: toastReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // Turn off for fast local handling if needed
    }),
});

export default store;
