import api from './api';

/**
 * Fetch all FAQs from backend
 * @returns {Promise<Array>} Array of FAQ objects
 */
export const getFAQs = async () => {
  try {
    const response = await api.get('/faqs');
    console.log('✅ FAQs fetched successfully:', response.data);
    // Extract the faqs array from the response
    return response.data.faqs || response.data.data || response.data || [];
  } catch (error) {
    console.error('❌ Error fetching FAQs:', error);
    throw error;
  }
};

/**
 * Search FAQs by query
 * @param {string} query - Search query
 * @returns {Promise<Array>} Array of matching FAQ objects
 */
export const searchFAQs = async (query) => {
  try {
    const response = await api.get('/faqs/search', {
      params: { q: query }
    });
    console.log('✅ FAQ search results:', response.data);
    // Extract the faqs array from the response
    return response.data.faqs || response.data.data || response.data || [];
  } catch (error) {
    console.error('❌ Error searching FAQs:', error);
    throw error;
  }
};

/**
 * Get FAQ by ID
 * @param {string} id - FAQ ID
 * @returns {Promise<Object>} FAQ object
 */
export const getFAQById = async (id) => {
  try {
    const response = await api.get(`/faqs/${id}`);
    console.log('✅ FAQ fetched successfully:', response.data);
    // Extract the faq object from the response
    return response.data.faq || response.data.data || response.data;
  } catch (error) {
    console.error('❌ Error fetching FAQ:', error);
    throw error;
  }
};

/**
 * Get FAQs by category
 * @param {string} category - FAQ category
 * @returns {Promise<Array>} Array of FAQ objects in that category
 */
export const getFAQsByCategory = async (category) => {
  try {
    const response = await api.get('/faqs/category', {
      params: { category }
    });
    console.log('✅ Category FAQs fetched successfully:', response.data);
    // Extract the faqs array from the response
    return response.data.faqs || response.data.data || response.data || [];
  } catch (error) {
    console.error('❌ Error fetching category FAQs:', error);
    throw error;
  }
};
