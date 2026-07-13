import api from './api';

/**
 * Service to handle communication with the LangGraph AI chat copilot endpoint.
 */
const chatService = {
  /**
   * Sends a user message to the AI copilot endpoint and retrieves parsed fields.
   * @param {string} message - Verbal description from user
   * @returns {Promise<Object>} Object containing assistant_response, tool, and structured_data
   */
  sendChatMessage: async (message) => {
    try {
      const response = await api.post('/chat', { message });
      return response.data;
    } catch (error) {
      console.error("Error inside chatService.sendChatMessage:", error);
      throw error;
    }
  }
};

export default chatService;
