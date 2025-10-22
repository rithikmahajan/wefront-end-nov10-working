/**
 * Support & Chat Service
 * Handles all customer support and chat-related API calls
 */

import api from './api';

/**
 * Create a new support chat session
 * @returns {Promise} API response with chat session data
 */
export const createChatSession = async () => {
  try {
    console.log('💬 Creating new chat session...');
    
    const response = await api.post('/support/chat/create');
    
    console.log('✅ Chat session created:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error creating chat session:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get chat session details
 * @param {string} sessionId - Chat session ID
 * @returns {Promise} API response with chat session details
 */
export const getChatSession = async (sessionId) => {
  try {
    console.log('📋 Fetching chat session:', sessionId);
    
    const response = await api.get(`/support/chat/${sessionId}`);
    
    console.log('✅ Chat session fetched:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error fetching chat session:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get all messages for a chat session
 * @param {string} sessionId - Chat session ID
 * @returns {Promise} API response with chat messages
 */
export const getChatMessages = async (sessionId) => {
  try {
    console.log('💬 Fetching chat messages for session:', sessionId);
    
    const response = await api.get(`/support/chat/${sessionId}/messages`);
    
    console.log('✅ Chat messages fetched:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error fetching chat messages:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Send a message in a chat session
 * @param {string} sessionId - Chat session ID
 * @param {Object} messageData - Message data
 * @param {string} messageData.message - Message text
 * @param {string} messageData.type - Message type (text/image)
 * @returns {Promise} API response with sent message
 */
export const sendChatMessage = async (sessionId, messageData) => {
  try {
    console.log('📤 Sending message:', messageData);
    
    const response = await api.post(`/support/chat/${sessionId}/messages`, {
      message: messageData.message,
      type: messageData.type || 'text',
      timestamp: new Date().toISOString(),
    });
    
    console.log('✅ Message sent successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error sending message:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * End/close a chat session
 * @param {string} sessionId - Chat session ID
 * @returns {Promise} API response
 */
export const endChatSession = async (sessionId) => {
  try {
    console.log('🔚 Ending chat session:', sessionId);
    
    const response = await api.post(`/support/chat/${sessionId}/end`, {
      endedAt: new Date().toISOString(),
    });
    
    console.log('✅ Chat session ended successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error ending chat session:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Submit feedback for a support chat
 * @param {string} sessionId - Chat session ID
 * @param {Object} feedbackData - Feedback data
 * @param {number} feedbackData.rating - Rating (1-5)
 * @param {string} feedbackData.comment - Feedback comment
 * @returns {Promise} API response
 */
export const submitChatFeedback = async (sessionId, feedbackData) => {
  try {
    console.log('📝 Submitting chat feedback:', feedbackData);
    
    const response = await api.post(`/support/chat/${sessionId}/feedback`, {
      rating: feedbackData.rating,
      comment: feedbackData.comment,
      submittedAt: new Date().toISOString(),
    });
    
    console.log('✅ Chat feedback submitted successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error submitting chat feedback:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get user's chat history
 * @returns {Promise} API response with chat history
 */
export const getChatHistory = async () => {
  try {
    console.log('📋 Fetching chat history...');
    
    const response = await api.get('/support/chat/history');
    
    console.log('✅ Chat history fetched:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error fetching chat history:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Upload an image in chat
 * @param {string} sessionId - Chat session ID
 * @param {File} file - Image file to upload
 * @returns {Promise} API response with image URL
 */
export const uploadChatImage = async (sessionId, file) => {
  try {
    console.log('📤 Uploading chat image:', file.name);
    
    const formData = new FormData();
    formData.append('image', file);
    
    const response = await api.post(`/support/chat/${sessionId}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    console.log('✅ Image uploaded successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error uploading image:', error.response?.data || error.message);
    throw error;
  }
};

export default {
  createChatSession,
  getChatSession,
  getChatMessages,
  sendChatMessage,
  endChatSession,
  submitChatFeedback,
  getChatHistory,
  uploadChatImage,
};
