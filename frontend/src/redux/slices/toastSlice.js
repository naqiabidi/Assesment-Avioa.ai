import { createSlice } from '@reduxjs/toolkit';

const toastSlice = createSlice({
  name: 'toast',
  initialState: {
    toasts: []
  },
  reducers: {
    addToast: (state, action) => {
      const id = `toast-${Date.now()}`;
      state.toasts.push({
        id,
        message: action.payload.message,
        type: action.payload.type || 'info',
        duration: action.payload.duration || 4000
      });
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter((toast) => toast.id !== action.payload);
    }
  }
});

export const { addToast, removeToast } = toastSlice.actions;

/**
 * Thunk to trigger a toast that auto-dismisses itself.
 */
export const triggerToast = (message, type = 'info', duration = 4000) => (dispatch) => {
  const action = addToast({ message, type, duration });
  dispatch(action);
  const id = action.payload.id;
  setTimeout(() => {
    dispatch(removeToast(id));
  }, duration);
};

export default toastSlice.reducer;
