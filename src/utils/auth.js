/**
 * Authentication helper functions
 * Handles JWT token and user data storage with backward compatibility
 * Last Updated: October 19, 2025
 * 
 * NOTE: For advanced session management, use sessionService.js
 */

/**
 * Store authentication token
 * @param {string} token - JWT token
 */
export const setAuthToken = (token) => {
  localStorage.setItem('token', token);
  // Keep backward compatibility with old key names
  localStorage.setItem('authToken', token);
  localStorage.setItem('yoraa_auth_token', token);
  localStorage.setItem('loginTimestamp', Date.now().toString());
};

/**
 * Get authentication token
 * @returns {string|null} JWT token or null
 */
export const getAuthToken = () => {
  return localStorage.getItem('token') || 
         localStorage.getItem('authToken') || 
         localStorage.getItem('yoraa_auth_token');
};

/**
 * Remove authentication token
 */
export const removeAuthToken = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('authToken');
  localStorage.removeItem('yoraa_auth_token');
  localStorage.removeItem('loginTimestamp');
};

/**
 * Check if user is authenticated
 * Also validates token expiration (30 days)
 * @returns {boolean} True if token exists and is valid
 */
export const isAuthenticated = () => {
  const token = getAuthToken();
  const loginTime = localStorage.getItem('loginTimestamp');
  
  if (!token) {
    return false;
  }
  
  // Check if token is expired (30 days)
  if (loginTime) {
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    const age = Date.now() - parseInt(loginTime);
    
    if (age > thirtyDays) {
      console.log('⚠️ Auth token expired');
      removeAuthToken();
      removeUserData();
      return false;
    }
  }
  
  return true;
};

/**
 * Store user data
 * @param {Object} user - User object
 */
export const setUserData = (user) => {
  const userData = JSON.stringify(user);
  localStorage.setItem('user', userData);
  // Keep backward compatibility
  localStorage.setItem('userData', userData);
  localStorage.setItem('yoraa_user', userData);
};

/**
 * Get user data
 * @returns {Object|null} User object or null
 */
export const getUserData = () => {
  const user = localStorage.getItem('user') || 
               localStorage.getItem('userData') || 
               localStorage.getItem('yoraa_user');
  
  try {
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error('Error parsing user data:', error);
    return null;
  }
};

/**
 * Remove user data
 */
export const removeUserData = () => {
  localStorage.removeItem('user');
  localStorage.removeItem('userData');
  localStorage.removeItem('yoraa_user');
};

/**
 * Logout user - Clear all auth data
 */
export const logoutUser = () => {
  removeAuthToken();
  removeUserData();
  // Optionally redirect to login
  // window.location.href = '/login';
};

/**
 * Handle login response from backend
 * Stores token and user data from API response
 * ✅ NEW: Transfers guest cart to user account
 * @param {Object} response - API response
 * @param {Object} response.data - Response data
 * @param {Object} response.data.data - Actual data object
 * @param {string} response.data.data.token - JWT token
 * @param {Object} response.data.data.user - User object
 */
export const handleLoginResponse = async (response) => {
  // Store auth token and user data
  if (response.data?.data?.token) {
    setAuthToken(response.data.data.token);
  }
  if (response.data?.data?.user) {
    setUserData(response.data.data.user);
  }
  
  // ✅ NEW: Transfer guest cart to user account if guest session exists
  const guestSessionId = localStorage.getItem('cart_session_id');
  if (guestSessionId) {
    try {
      console.log('🔄 Transferring guest cart to user account...');
      
      // Dynamically import cartAPI to avoid circular dependencies
      const { cartAPI } = await import('../services/apiEndpoints');
      
      await cartAPI.transfer({ sessionId: guestSessionId });
      
      console.log('✅ Guest cart transferred successfully');
      
      // Clear guest session after successful transfer
      localStorage.removeItem('cart_session_id');
    } catch (err) {
      console.error('❌ Error transferring cart:', err);
      // Don't block login if cart transfer fails
      // Just log the error and continue
    }
  }
};

/**
 * Get user role
 * @returns {string} User role ('admin', 'user', 'guest')
 */
export const getUserRole = () => {
  const user = getUserData();
  if (!user) return 'guest';
  return user.isAdmin ? 'admin' : 'user';
};

/**
 * Check if user is admin
 * @returns {boolean} True if user is admin
 */
export const isAdmin = () => {
  const user = getUserData();
  return user?.isAdmin === true;
};

/**
 * Check if user is verified
 * @returns {boolean} True if user email/phone is verified
 */
export const isVerified = () => {
  const user = getUserData();
  return user?.isVerified === true || 
         user?.isEmailVerified === true || 
         user?.isPhoneVerified === true;
};

/**
 * Get user's auth provider
 * @returns {string|null} Auth provider ('email', 'google', 'apple', 'facebook')
 */
export const getAuthProvider = () => {
  const user = getUserData();
  return user?.authProvider || null;
};

/**
 * Update stored user data (partial update)
 * @param {Object} updates - User data updates
 */
export const updateUserData = (updates) => {
  const currentUser = getUserData();
  if (currentUser) {
    const updatedUser = { ...currentUser, ...updates };
    setUserData(updatedUser);
  }
};
