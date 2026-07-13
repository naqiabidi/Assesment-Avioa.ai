import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import chatService from '../../services/chatService';
import { addMessage, setLoading, setError } from './chatSlice';
import { triggerToast } from './toastSlice';

// Helper to save current state draft to localStorage
const saveDraft = (state) => {
  try {
    const draftData = {
      hcpId: state.hcpId,
      hcpName: state.hcpName,
      hospital: state.hospital,
      specialty: state.specialty,
      date: state.date,
      interactionType: state.interactionType,
      products: state.products,
      samples: state.samples,
      sentiment: state.sentiment,
      followUp: state.followUp,
      summary: state.summary,
      notes: state.notes
    };
    localStorage.setItem('crm_form_draft', JSON.stringify(draftData));
  } catch (e) {
    console.error("Failed to save crm_form_draft to localStorage:", e);
  }
};

// Default initial state
const defaultState = {
  hcpId: null,
  hcpName: '',
  hospital: '',
  specialty: '',
  date: '',
  interactionType: '',
  products: [],
  samples: '',
  sentiment: '',
  followUp: '',
  summary: '',
  notes: '',
  saving: false,
  saveError: null,
  draftRestored: false,
  unsavedChanges: false
};

// Load initial state from localStorage if available
const getInitialState = () => {
  try {
    const draft = localStorage.getItem('crm_form_draft');
    if (draft) {
      const parsed = JSON.parse(draft);
      // Check if there are any actual values in the draft
      const hasContent = Object.values(parsed).some(val => val !== null && val !== '' && (Array.isArray(val) ? val.length > 0 : true));
      if (hasContent) {
        return {
          ...defaultState,
          ...parsed,
          draftRestored: true,
          unsavedChanges: true
        };
      }
    }
  } catch (e) {
    console.error("Failed to load crm_form_draft from localStorage:", e);
  }
  return defaultState;
};

const initialState = getInitialState();

/**
 * Async Thunk to send a prompt to the AI Copilot and auto-populate state fields.
 */
export const sendChatMessage = createAsyncThunk(
  'interaction/sendChatMessage',
  async (message, { dispatch, rejectWithValue }) => {
    dispatch(setError(null));
    dispatch(setLoading(true));
    dispatch(triggerToast("AI Assistant is analyzing interaction...", "info", 2000));

    dispatch(addMessage({ role: 'user', content: message }));

    try {
      const response = await chatService.sendChatMessage(message);

      dispatch(addMessage({
        role: 'assistant',
        content: response.assistant_response || "I've updated your CRM fields.",
        structured_data: response.structured_data // Attach structured data to message for suggestions
      }));

      const structuredData = response.structured_data;
      if (structuredData) {
        if (structuredData.hcp_id) {
          dispatch(updateField({ field: 'hcpId', value: structuredData.hcp_id }));
        }

        const fieldMapping = {
          hcp_name: 'hcpName',
          hospital: 'hospital',
          specialty: 'specialty',
          interaction_date: 'date',
          date: 'date',
          interaction_type: 'interactionType',
          products_discussed: 'products',
          products: 'products',
          samples_given: 'samples',
          samples: 'samples',
          sentiment: 'sentiment',
          follow_up_date: 'followUp',
          followUp: 'followUp',
          meeting_summary: 'summary',
          summary: 'summary',
          notes: 'notes'
        };

        Object.keys(structuredData).forEach((key) => {
          const formField = fieldMapping[key];
          if (formField !== undefined) {
            let val = structuredData[key];
            if (formField === 'date' || formField === 'followUp') {
              if (val && typeof val === 'string') {
                val = val.split('T')[0];
              }
            }
            dispatch(updateField({ field: formField, value: val }));
          }
        });
        
        dispatch(triggerToast("CRM form updated from AI analysis.", "success", 3000));
      }

      dispatch(setLoading(false));
      return response;
    } catch (error) {
      dispatch(setLoading(false));
      
      // Log the real, raw error details to console
      console.error("Real Axios Error Details:", error);
      if (error.response) {
        console.error("Server Response Data:", error.response.data);
        console.error("Server Response Status:", error.response.status);
        console.error("Server Response Headers:", error.response.headers);
      } else if (error.request) {
        console.error("No response received. Request configuration:", error.request);
      }

      let errorMessage = 'Unable to connect to AI Assistant';
      if (error.response) {
        const data = error.response.data;
        if (data) {
          if (typeof data === 'string') {
            errorMessage = data;
          } else if (data.detail) {
            if (Array.isArray(data.detail)) {
              errorMessage = data.detail.map(e => e.message || e.msg || JSON.stringify(e)).join(', ');
            } else {
              errorMessage = data.detail;
            }
          } else if (data.message) {
            errorMessage = data.message;
          } else if (data.error) {
            errorMessage = data.error;
          }
        } else {
          errorMessage = `Server Error (Status ${error.response.status})`;
        }
      } else if (error.request) {
        errorMessage = `Connection Failed: No response received from API server. Check backend status or CORS settings.`;
      } else {
        errorMessage = error.message;
      }

      dispatch(setError(errorMessage));
      dispatch(triggerToast(errorMessage, "error", 4000));
      return rejectWithValue(errorMessage);
    }
  }
);

const interactionSlice = createSlice({
  name: 'interaction',
  initialState,
  reducers: {
    updateField: (state, action) => {
      const { field, value } = action.payload;
      if (field in state) {
        state[field] = value;
        state.unsavedChanges = true;
        saveDraft(state);
      }
    },
    setEntireInteraction: (state, action) => {
      const newState = { ...state, ...action.payload, unsavedChanges: true };
      saveDraft(newState);
      return newState;
    },
    resetInteraction: (state) => {
      try {
        localStorage.removeItem('crm_form_draft');
      } catch (e) {}
      return {
        ...defaultState,
        saving: state.saving,
        saveError: state.saveError,
        unsavedChanges: false
      };
    },
    setSaving: (state, action) => {
      state.saving = action.payload;
    },
    setSaveError: (state, action) => {
      state.saveError = action.payload;
    },
    clearDraftRestored: (state) => {
      state.draftRestored = false;
    },
    clearUnsavedChanges: (state) => {
      state.unsavedChanges = false;
    }
  }
});

export const { 
  updateField, 
  setEntireInteraction, 
  resetInteraction, 
  setSaving, 
  setSaveError,
  clearDraftRestored,
  clearUnsavedChanges
} = interactionSlice.actions;

export default interactionSlice.reducer;
