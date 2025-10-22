/**
 * Feedback Service
 * Handles all feedback-related API calls
 */

import api from './api';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001/api';

/**
 * Submit user feedback
 * @param {Object} feedbackData - Feedback data
 * @param {number} feedbackData.rating - Rating (1-5 stars)
 * @param {string} feedbackData.feedbackText - User's feedback text
 * @param {Array} feedbackData.images - Optional array of image URLs/files
 * @returns {Promise} API response
 */
export const submitFeedback = async (feedbackData) => {
  try {
    console.log('📝 Submitting feedback:', feedbackData);
    
    const response = await api.post('/feedback', {
      rating: feedbackData.rating,
      comment: feedbackData.feedbackText || feedbackData.comment,
      images: feedbackData.images || [],
      userId: feedbackData.userId,
    });
    
    console.log('✅ Feedback submitted successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error submitting feedback:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get user's feedback history
 * @returns {Promise} API response with feedback history
 */
export const getFeedbackHistory = async () => {
  try {
    console.log('📋 Fetching feedback history...');
    
    const response = await api.get('/feedback/history');
    
    console.log('✅ Feedback history fetched:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error fetching feedback history:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Submit product review/feedback
 * @param {string} productId - Product ID
 * @param {Object} reviewData - Review data
 * @param {number} reviewData.rating - Rating (1-5 stars)
 * @param {string} reviewData.comment - Review text
 * @param {Array} reviewData.images - Optional array of image URLs
 * @returns {Promise} API response
 */
export const submitProductReview = async (productId, reviewData) => {
  try {
    console.log(`📝 Submitting review for product ${productId}:`, reviewData);
    
    const response = await api.post(`/products/${productId}/reviews`, {
      rating: reviewData.rating,
      comment: reviewData.comment,
      images: reviewData.images || [],
    });
    
    console.log('✅ Product review submitted successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error submitting product review:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Upload feedback image
 * @param {File} file - Image file to upload
 * @returns {Promise} API response with image URL
 */
export const uploadFeedbackImage = async (file) => {
  try {
    console.log('📤 Uploading feedback image:', file.name);
    
    const formData = new FormData();
    formData.append('image', file);
    
    const response = await api.post('/feedback/upload-image', formData, {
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

/**
 * Submit support/help feedback
 * @param {Object} supportData - Support feedback data
 * @param {string} supportData.subject - Subject/category
 * @param {string} supportData.message - Support message
 * @param {string} supportData.email - User email
 * @param {string} supportData.phone - User phone (optional)
 * @returns {Promise} API response
 */
export const submitSupportFeedback = async (supportData) => {
  try {
    console.log('📝 Submitting support feedback:', supportData);
    
    const response = await api.post('/support/feedback', supportData);
    
    console.log('✅ Support feedback submitted successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error submitting support feedback:', error.response?.data || error.message);
    throw error;
  }
};

export default {
  submitFeedback,
  getFeedbackHistory,
  submitProductReview,
  uploadFeedbackImage,
  submitSupportFeedback,
};
