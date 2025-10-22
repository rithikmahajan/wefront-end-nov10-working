import api from './api';

/**
 * Get user's reward points balance
 * @returns {Promise<Object>} Points balance data
 */
export const getPointsBalance = async () => {
  try {
    const response = await api.get('/points/balance');
    console.log('✅ Points balance fetched:', response.data);
    // Extract the points data from the response
    return response.data.data || response.data;
  } catch (error) {
    console.error('❌ Error fetching points balance:', error);
    
    // If endpoint doesn't exist (404) or user has no points, return default empty state
    if (error.response && error.response.status === 404) {
      console.log('ℹ️ Points endpoint not found or no points data - returning default state');
      return {
        currentPoints: 0,
        balance: 0,
        totalEarned: 0,
        totalUsed: 0,
        usedPoints: 0
      };
    }
    
    throw error;
  }
};

/**
 * Get user's points transaction history
 * @returns {Promise<Array>} Array of points transactions
 */
export const getPointsHistory = async () => {
  try {
    const response = await api.get('/points/history');
    console.log('✅ Points history fetched:', response.data);
    // Extract the history array from the response
    return response.data.history || response.data.data || response.data || [];
  } catch (error) {
    console.error('❌ Error fetching points history:', error);
    
    // If endpoint doesn't exist (404) or user has no history, return empty array
    if (error.response && error.response.status === 404) {
      console.log('ℹ️ Points history endpoint not found or no purchase history - returning empty array');
      return [];
    }
    
    throw error;
  }
};

/**
 * Redeem reward points
 * @param {Object} data - Redemption data
 * @param {number} data.points - Points to redeem
 * @returns {Promise<Object>} Redemption result
 */
export const redeemPoints = async (data) => {
  try {
    const response = await api.post('/points/redeem', data);
    console.log('✅ Points redeemed successfully:', response.data);
    return response.data.data || response.data;
  } catch (error) {
    console.error('❌ Error redeeming points:', error);
    throw error;
  }
};
