/**
 * Session Service - Advanced Session Management
 * Handles guest sessions, authenticated sessions, and session transitions
 * Last Updated: October 19, 2025
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001/api';

// ===========================
// Session Types
// ===========================

export const SESSION_TYPES = {
  GUEST: 'guest',
  AUTHENTICATED: 'authenticated',
  CHAT: 'chat'
};

// ===========================
// Guest Session Management
// ===========================

/**
 * Generate a unique guest session ID
 * @returns {string} Guest session ID
 */
export function generateGuestSessionId() {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9);
  return `guest_${timestamp}_${random}`;
}

/**
 * Get or create guest session ID
 * @returns {string} Session ID
 */
export function getOrCreateGuestSession() {
  let sessionId = localStorage.getItem('yoraa_guest_session');
  
  if (!sessionId) {
    sessionId = generateGuestSessionId();
    localStorage.setItem('yoraa_guest_session', sessionId);
    localStorage.setItem('yoraa_session_created_at', Date.now().toString());
    console.log('🆕 Created new guest session:', sessionId);
  }
  
  return sessionId;
}

/**
 * Clear guest session
 */
export function clearGuestSession() {
  localStorage.removeItem('yoraa_guest_session');
  localStorage.removeItem('yoraa_session_created_at');
  console.log('🗑️ Cleared guest session');
}

/**
 * Check if guest session is expired (30 days)
 * @returns {boolean} True if expired
 */
export function isGuestSessionExpired() {
  const createdAt = localStorage.getItem('yoraa_session_created_at');
  
  if (!createdAt) {
    return true;
  }
  
  const thirtyDays = 30 * 24 * 60 * 60 * 1000; // 30 days in milliseconds
  const age = Date.now() - parseInt(createdAt);
  
  return age > thirtyDays;
}

// ===========================
// Authenticated Session Management
// ===========================

/**
 * Store authentication data with timestamp
 * @param {string} token - JWT token
 * @param {Object} user - User object
 */
export function setAuthSession(token, user) {
  localStorage.setItem('authToken', token);
  localStorage.setItem('userData', JSON.stringify(user));
  localStorage.setItem('loginTimestamp', Date.now().toString());
  console.log('✅ Auth session stored');
}

/**
 * Get authentication token
 * @returns {string|null} JWT token or null
 */
export function getAuthToken() {
  return localStorage.getItem('authToken') || 
         localStorage.getItem('token') || 
         localStorage.getItem('yoraa_auth_token');
}

/**
 * Get user data
 * @returns {Object|null} User object or null
 */
export function getUserData() {
  const userData = localStorage.getItem('userData') || 
                   localStorage.getItem('user') || 
                   localStorage.getItem('yoraa_user');
  
  try {
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error('Error parsing user data:', error);
    return null;
  }
}

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
export function isAuthenticated() {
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
      clearAuthSession();
      return false;
    }
  }
  
  return true;
}

/**
 * Clear authentication session
 */
export function clearAuthSession() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('token');
  localStorage.removeItem('yoraa_auth_token');
  localStorage.removeItem('userData');
  localStorage.removeItem('user');
  localStorage.removeItem('yoraa_user');
  localStorage.removeItem('loginTimestamp');
  console.log('🗑️ Cleared auth session');
}

/**
 * Get session type
 * @returns {string} Session type
 */
export function getSessionType() {
  if (isAuthenticated()) {
    return SESSION_TYPES.AUTHENTICATED;
  }
  return SESSION_TYPES.GUEST;
}

// ===========================
// Session Transition (Guest → Authenticated)
// ===========================

/**
 * Transfer guest cart to authenticated user
 * @returns {Promise<Object>} Transfer result
 */
export async function transferGuestCart() {
  const guestSessionId = localStorage.getItem('yoraa_guest_session');
  const token = getAuthToken();
  
  if (!guestSessionId || !token) {
    console.log('ℹ️ No guest cart to transfer or user not authenticated');
    return { success: false, message: 'No transfer needed' };
  }
  
  try {
    console.log('🔄 Transferring guest cart...', { guestSessionId });
    
    const response = await fetch(`${API_BASE_URL}/cart/transfer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ sessionId: guestSessionId })
    });
    
    const data = await response.json();
    
    if (data.success) {
      // Clear guest session after successful transfer
      clearGuestSession();
      console.log('✅ Guest cart transferred successfully');
    }
    
    return data;
  } catch (error) {
    console.error('❌ Cart transfer error:', error);
    return { success: false, message: error.message };
  }
}

/**
 * Transfer guest wishlist to authenticated user
 * @returns {Promise<Object>} Transfer result
 */
export async function transferGuestWishlist() {
  const guestSessionId = localStorage.getItem('yoraa_guest_session');
  const token = getAuthToken();
  
  if (!guestSessionId || !token) {
    console.log('ℹ️ No guest wishlist to transfer or user not authenticated');
    return { success: false, message: 'No transfer needed' };
  }
  
  try {
    console.log('🔄 Transferring guest wishlist...', { guestSessionId });
    
    const response = await fetch(`${API_BASE_URL}/wishlist/transfer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ sessionId: guestSessionId })
    });
    
    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Guest wishlist transferred successfully');
    }
    
    return data;
  } catch (error) {
    console.error('❌ Wishlist transfer error:', error);
    return { success: false, message: error.message };
  }
}

/**
 * Handle post-login session transition
 * Transfers guest data and updates session
 * @param {string} token - JWT token
 * @param {Object} user - User object
 * @returns {Promise<void>}
 */
export async function handlePostLogin(token, user) {
  console.log('🔐 Handling post-login session transition...');
  
  // Store auth session
  setAuthSession(token, user);
  
  // Transfer guest cart and wishlist
  const [cartResult, wishlistResult] = await Promise.all([
    transferGuestCart(),
    transferGuestWishlist()
  ]);
  
  console.log('📦 Cart transfer:', cartResult.success ? '✅' : '❌');
  console.log('❤️ Wishlist transfer:', wishlistResult.success ? '✅' : '❌');
  
  return {
    cartTransferred: cartResult.success,
    wishlistTransferred: wishlistResult.success
  };
}

/**
 * Handle logout
 * Clears all session data
 */
export function handleLogout() {
  console.log('🚪 Logging out...');
  clearAuthSession();
  // Keep guest session for continued browsing
  console.log('✅ Logout complete');
}

// ===========================
// Session Persistence Check
// ===========================

/**
 * Initialize session on app load
 * Checks if existing session is valid
 * @returns {Object} Session info
 */
export function initializeSession() {
  console.log('🔍 Initializing session...');
  
  // Check for expired guest session
  if (isGuestSessionExpired()) {
    clearGuestSession();
  }
  
  // Check authentication
  const authenticated = isAuthenticated();
  const sessionType = getSessionType();
  
  if (authenticated) {
    const user = getUserData();
    console.log('✅ User authenticated:', user?.email);
    
    return {
      authenticated: true,
      sessionType: SESSION_TYPES.AUTHENTICATED,
      user
    };
  } else {
    const guestSessionId = getOrCreateGuestSession();
    console.log('👤 Guest session:', guestSessionId);
    
    return {
      authenticated: false,
      sessionType: SESSION_TYPES.GUEST,
      guestSessionId
    };
  }
}

// ===========================
// Session Analytics
// ===========================

/**
 * Get session duration (for authenticated users)
 * @returns {number} Duration in seconds
 */
export function getSessionDuration() {
  const loginTime = localStorage.getItem('loginTimestamp');
  
  if (!loginTime) {
    return 0;
  }
  
  const duration = (Date.now() - parseInt(loginTime)) / 1000;
  return Math.floor(duration);
}

/**
 * Track session duration on logout
 * @returns {Promise<void>}
 */
export async function trackSessionDuration() {
  const duration = getSessionDuration();
  const token = getAuthToken();
  
  if (!token || duration === 0) {
    return;
  }
  
  try {
    await fetch(`${API_BASE_URL}/user/session-duration`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ duration })
    });
    
    console.log('📊 Session duration tracked:', duration, 'seconds');
  } catch (error) {
    console.error('❌ Error tracking session duration:', error);
  }
}

// ===========================
// Multi-Device Session Support
// ===========================

/**
 * Get device info
 * @returns {Object} Device information
 */
export function getDeviceInfo() {
  const userAgent = navigator.userAgent;
  let platform = 'unknown';
  
  if (/iPhone|iPad|iPod/i.test(userAgent)) {
    platform = 'ios';
  } else if (/Android/i.test(userAgent)) {
    platform = 'android';
  } else if (/Mac/i.test(userAgent)) {
    platform = 'macos';
  } else if (/Win/i.test(userAgent)) {
    platform = 'windows';
  } else if (/Linux/i.test(userAgent)) {
    platform = 'linux';
  }
  
  return {
    platform,
    userAgent,
    deviceId: getOrCreateDeviceId()
  };
}

/**
 * Get or create unique device ID
 * @returns {string} Device ID
 */
function getOrCreateDeviceId() {
  let deviceId = localStorage.getItem('yoraa_device_id');
  
  if (!deviceId) {
    deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('yoraa_device_id', deviceId);
  }
  
  return deviceId;
}

// ===========================
// Chat Session Management
// ===========================

/**
 * Create chat session
 * @returns {Promise<Object>} Chat session data
 */
export async function createChatSession() {
  const token = getAuthToken();
  const sessionType = getSessionType();
  
  const sessionData = {
    userInfo: {}
  };
  
  if (sessionType === SESSION_TYPES.AUTHENTICATED) {
    const user = getUserData();
    sessionData.userInfo = {
      isGuest: false,
      userId: user?._id,
      email: user?.email,
      name: user?.name,
      phone: user?.phone,
      authMethod: user?.authMethod || 'email'
    };
  } else {
    const guestSessionId = getOrCreateGuestSession();
    sessionData.userInfo = {
      isGuest: true,
      name: 'Guest User',
      guestSessionId
    };
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/chat/session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      },
      body: JSON.stringify(sessionData)
    });
    
    const data = await response.json();
    
    if (data.success) {
      localStorage.setItem('yoraa_chat_session', data.data.sessionId);
      console.log('💬 Chat session created:', data.data.sessionId);
    }
    
    return data;
  } catch (error) {
    console.error('❌ Error creating chat session:', error);
    throw error;
  }
}

/**
 * End chat session
 * @param {number} rating - User rating (1-5)
 * @param {string} feedback - User feedback
 * @returns {Promise<Object>} Result
 */
export async function endChatSession(rating = null, feedback = null) {
  const chatSessionId = localStorage.getItem('yoraa_chat_session');
  const token = getAuthToken();
  
  if (!chatSessionId) {
    return { success: false, message: 'No active chat session' };
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/chat/session/${chatSessionId}/end`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      },
      body: JSON.stringify({ rating, feedback })
    });
    
    const data = await response.json();
    
    if (data.success) {
      localStorage.removeItem('yoraa_chat_session');
      console.log('💬 Chat session ended');
    }
    
    return data;
  } catch (error) {
    console.error('❌ Error ending chat session:', error);
    throw error;
  }
}

// ===========================
// Export all functions
// ===========================

export default {
  // Session Types
  SESSION_TYPES,
  
  // Guest Session
  generateGuestSessionId,
  getOrCreateGuestSession,
  clearGuestSession,
  isGuestSessionExpired,
  
  // Authenticated Session
  setAuthSession,
  getAuthToken,
  getUserData,
  isAuthenticated,
  clearAuthSession,
  getSessionType,
  
  // Session Transition
  transferGuestCart,
  transferGuestWishlist,
  handlePostLogin,
  handleLogout,
  
  // Session Initialization
  initializeSession,
  
  // Session Analytics
  getSessionDuration,
  trackSessionDuration,
  
  // Multi-Device Support
  getDeviceInfo,
  
  // Chat Session
  createChatSession,
  endChatSession
};
