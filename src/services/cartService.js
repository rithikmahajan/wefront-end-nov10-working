/**
 * Cart Service - Complete Implementation
 * Backend API: https://api.yoraa.in.net/api/cart
 * Dev API: http://localhost:8001/api/cart
 * 
 * Supports both authenticated and guest users
 * Last Updated: October 23, 2025
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 
  (import.meta.env.MODE === 'production' 
    ? 'https://api.yoraa.in.net/api' 
    : 'http://localhost:8001/api');

// ===========================
// Helper Functions
// ===========================

/**
 * Get or create session ID for guest users
 * @returns {string} Session ID
 */
export function getOrCreateSessionId() {
  let sessionId = localStorage.getItem('yoraa_cart_session');
  
  if (!sessionId) {
    sessionId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('yoraa_cart_session', sessionId);
    console.log('🆕 Created new cart session:', sessionId);
  }
  
  return sessionId;
}

/**
 * Get auth token if user is logged in
 * @returns {string|null} JWT token or null
 */
export function getAuthToken() {
  return localStorage.getItem('token') || localStorage.getItem('yoraa_auth_token');
}

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
export function isAuthenticated() {
  return !!getAuthToken();
}

/**
 * Build headers for API requests
 * @returns {Object} Headers object
 */
function getHeaders() {
  const headers = {
    'Content-Type': 'application/json'
  };
  
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
}

/**
 * Handle API response
 * @param {Response} response - Fetch response
 * @returns {Promise<Object>} Response data
 */
async function handleResponse(response) {
  const data = await response.json();
  
  if (!response.ok) {
    // Log error details
    console.error('❌ API Error:', {
      status: response.status,
      statusText: response.statusText,
      message: data.message,
      data: data.data
    });
    
    throw new Error(data.message || `API Error: ${response.status}`);
  }
  
  if (!data.success) {
    throw new Error(data.message || 'API request failed');
  }
  
  return data;
}

// ===========================
// Cart API Functions
// ===========================

/**
 * Add item to cart
 * @param {string} itemId - Product ID
 * @param {string} size - Size (e.g., "M", "L", "32")
 * @param {string} sku - SKU code
 * @param {number} quantity - Quantity to add (default: 1)
 * @returns {Promise<Object>} Response data
 */
export async function addToCart(itemId, size, sku, quantity = 1) {
  try {
    console.log('🛒 Adding to cart:', { itemId, size, sku, quantity });
    
    const token = getAuthToken();
    const body = {
      itemId,
      size,
      sku,
      quantity
    };
    
    // Add sessionId if user is not logged in
    if (!token) {
      body.sessionId = getOrCreateSessionId();
      console.log('👤 Guest user - using session:', body.sessionId);
    }
    
    const response = await fetch(`${API_BASE_URL}/cart`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(body),
      credentials: 'include'
    });
    
    const data = await handleResponse(response);
    console.log('✅ Item added to cart:', data);
    return data;
  } catch (error) {
    console.error('❌ Add to cart error:', error);
    throw error;
  }
}

/**
 * Get cart items
 * @returns {Promise<Object>} Response with cart items
 */
export async function getCart() {
  try {
    console.log('📦 Fetching cart...');
    
    const token = getAuthToken();
    let url = `${API_BASE_URL}/cart/user`;
    
    // Add sessionId as query param if user is not logged in
    if (!token) {
      const sessionId = getOrCreateSessionId();
      url += `?sessionId=${sessionId}`;
      console.log('👤 Guest user - fetching cart for session:', sessionId);
    }
    
    const response = await fetch(url, {
      method: 'GET',
      headers: getHeaders(),
      credentials: 'include'
    });
    
    const data = await handleResponse(response);
    console.log('✅ Cart fetched:', data.data?.length || 0, 'items');
    return data;
  } catch (error) {
    console.error('❌ Get cart error:', error);
    throw error;
  }
}

/**
 * Update cart item quantity
 * @param {string} itemId - Product ID
 * @param {string} size - Size
 * @param {number} quantity - New quantity
 * @returns {Promise<Object>} Response data
 */
export async function updateCartItem(itemId, size, quantity) {
  try {
    console.log('🔄 Updating cart item:', { itemId, size, quantity });
    
    const token = getAuthToken();
    const body = {
      itemId,
      size,
      quantity
    };
    
    // Add sessionId if user is not logged in
    if (!token) {
      body.sessionId = getOrCreateSessionId();
    }
    
    const response = await fetch(`${API_BASE_URL}/cart/update`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(body),
      credentials: 'include'
    });
    
    const data = await handleResponse(response);
    console.log('✅ Cart item updated:', data);
    return data;
  } catch (error) {
    console.error('❌ Update cart item error:', error);
    throw error;
  }
}

/**
 * Remove item from cart
 * @param {string} itemId - Product ID
 * @param {string} size - Size (optional, removes all sizes if not provided)
 * @returns {Promise<Object>} Response data
 */
export async function removeFromCart(itemId, size = null) {
  try {
    console.log('🗑️ Removing from cart:', { itemId, size });
    
    const token = getAuthToken();
    const body = {
      itemId
    };
    
    if (size) {
      body.size = size;
    }
    
    // Add sessionId if user is not logged in
    if (!token) {
      body.sessionId = getOrCreateSessionId();
    }
    
    const response = await fetch(`${API_BASE_URL}/cart/remove`, {
      method: 'DELETE',
      headers: getHeaders(),
      body: JSON.stringify(body),
      credentials: 'include'
    });
    
    const data = await handleResponse(response);
    console.log('✅ Item removed from cart:', data);
    return data;
  } catch (error) {
    console.error('❌ Remove from cart error:', error);
    throw error;
  }
}

/**
 * Clear entire cart
 * @returns {Promise<Object>} Response data
 */
export async function clearCart() {
  try {
    console.log('🗑️ Clearing cart...');
    
    const token = getAuthToken();
    let url = `${API_BASE_URL}/cart/clear`;
    
    // Add sessionId as query param if user is not logged in
    if (!token) {
      const sessionId = getOrCreateSessionId();
      url += `?sessionId=${sessionId}`;
    }
    
    const response = await fetch(url, {
      method: 'DELETE',
      headers: getHeaders(),
      credentials: 'include'
    });
    
    const data = await handleResponse(response);
    console.log('✅ Cart cleared:', data);
    return data;
  } catch (error) {
    console.error('❌ Clear cart error:', error);
    throw error;
  }
}

/**
 * Transfer guest cart to user account after login/signup
 * ⚠️ IMPORTANT: Call this immediately after successful login/signup
 * @returns {Promise<Object>} Response data
 */
export async function transferGuestCart() {
  try {
    const sessionId = localStorage.getItem('yoraa_cart_session');
    
    // No guest cart to transfer
    if (!sessionId) {
      console.log('ℹ️ No guest cart to transfer');
      return { success: true, message: 'No guest cart to transfer' };
    }
    
    const token = getAuthToken();
    if (!token) {
      throw new Error('User must be authenticated to transfer cart');
    }
    
    console.log('🔄 Transferring guest cart:', sessionId);
    
    const response = await fetch(`${API_BASE_URL}/cart/transfer`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ sessionId }),
      credentials: 'include'
    });
    
    const data = await handleResponse(response);
    
    if (data.success) {
      // Clear session ID after successful transfer
      localStorage.removeItem('yoraa_cart_session');
      console.log('✅ Guest cart transferred successfully:', data.data?.transferredItems || 0, 'items');
    }
    
    return data;
  } catch (error) {
    console.error('❌ Transfer cart error:', error);
    // Don't throw - this is a non-critical operation
    return { success: false, message: error.message };
  }
}

// ===========================
// Legacy API Support
// ===========================

/**
 * Update cart item by ID (Legacy - Authenticated Only)
 * @param {string} cartItemId - Cart item ID
 * @param {Object} data - Update data
 * @param {number} data.quantity - New quantity
 * @param {string} data.size - New size (optional)
 * @param {string} data.sku - New SKU (optional)
 * @returns {Promise<Object>} Response data
 */
export async function updateCartItemById(cartItemId, data) {
  try {
    console.log('🔄 Updating cart item by ID:', cartItemId, data);
    
    const response = await fetch(`${API_BASE_URL}/cart/${cartItemId}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
      credentials: 'include'
    });
    
    const result = await handleResponse(response);
    console.log('✅ Cart item updated:', result);
    return result;
  } catch (error) {
    console.error('❌ Update cart item by ID error:', error);
    throw error;
  }
}

/**
 * Delete cart item by ID (Legacy - Authenticated Only)
 * @param {string} cartItemId - Cart item ID
 * @returns {Promise<Object>} Response data
 */
export async function deleteCartItemById(cartItemId) {
  try {
    console.log('🗑️ Deleting cart item by ID:', cartItemId);
    
    const response = await fetch(`${API_BASE_URL}/cart/${cartItemId}`, {
      method: 'DELETE',
      headers: getHeaders(),
      credentials: 'include'
    });
    
    const data = await handleResponse(response);
    console.log('✅ Cart item deleted:', data);
    return data;
  } catch (error) {
    console.error('❌ Delete cart item by ID error:', error);
    throw error;
  }
}

// ===========================
// Utility Functions
// ===========================

/**
 * Calculate cart totals from cart data
 * @param {Array} cartItems - Array of cart items from API
 * @returns {Object} Cart totals
 */
export function calculateCartTotals(cartItems) {
  if (!cartItems || !Array.isArray(cartItems)) {
    return {
      totalItems: 0,
      subtotal: 0,
      totalSavings: 0,
      total: 0
    };
  }
  
  let totalItems = 0;
  let subtotal = 0;
  let totalSavings = 0;
  
  cartItems.forEach(cartItem => {
    const item = cartItem.item;
    const sizeData = item?.sizes?.find(s => s.size === cartItem.size);
    
    if (sizeData) {
      const regularPrice = sizeData.regularPrice || sizeData.price || 0;
      const salePrice = sizeData.salePrice || regularPrice;
      const savings = (regularPrice - salePrice) * cartItem.quantity;
      
      totalItems += cartItem.quantity;
      subtotal += salePrice * cartItem.quantity;
      totalSavings += savings;
    }
  });
  
  return {
    totalItems,
    subtotal,
    totalSavings,
    total: subtotal
  };
}

/**
 * Validate cart item before adding
 * @param {Object} product - Product object
 * @param {string} selectedSize - Selected size
 * @param {number} quantity - Requested quantity
 * @returns {Object} Validation result { valid: boolean, error: string, sizeData: Object }
 */
export function validateCartItem(product, selectedSize, quantity = 1) {
  if (!product) {
    return { valid: false, error: 'Product not found' };
  }
  
  if (!selectedSize) {
    return { valid: false, error: 'Please select a size' };
  }
  
  if (!product.sizes || !Array.isArray(product.sizes)) {
    return { valid: false, error: 'Product sizes not available' };
  }
  
  const sizeData = product.sizes.find(s => s.size === selectedSize);
  
  if (!sizeData) {
    return { 
      valid: false, 
      error: `Size ${selectedSize} is not available`,
      availableSizes: product.sizes.map(s => s.size)
    };
  }
  
  const availableStock = sizeData.stock || sizeData.quantity || 0;
  
  if (availableStock === 0) {
    return { 
      valid: false, 
      error: 'This item is out of stock',
      sizeData
    };
  }
  
  if (quantity > availableStock) {
    return { 
      valid: false, 
      error: `Only ${availableStock} items available`,
      availableStock,
      sizeData
    };
  }
  
  return { valid: true, sizeData };
}

/**
 * Get cart item count
 * @param {Array} cartItems - Array of cart items
 * @returns {number} Total number of items in cart
 */
export function getCartItemCount(cartItems) {
  if (!cartItems || !Array.isArray(cartItems)) {
    return 0;
  }
  
  return cartItems.reduce((total, item) => total + (item.quantity || 0), 0);
}

/**
 * Check if item is in cart
 * @param {Array} cartItems - Array of cart items
 * @param {string} itemId - Product ID
 * @param {string} size - Size (optional)
 * @returns {boolean} True if item is in cart
 */
export function isItemInCart(cartItems, itemId, size = null) {
  if (!cartItems || !Array.isArray(cartItems)) {
    return false;
  }
  
  return cartItems.some(cartItem => {
    const matchesId = cartItem.item._id === itemId || cartItem.item === itemId;
    if (size) {
      return matchesId && cartItem.size === size;
    }
    return matchesId;
  });
}

/**
 * Find cart item
 * @param {Array} cartItems - Array of cart items
 * @param {string} itemId - Product ID
 * @param {string} size - Size
 * @returns {Object|null} Cart item or null
 */
export function findCartItem(cartItems, itemId, size) {
  if (!cartItems || !Array.isArray(cartItems)) {
    return null;
  }
  
  return cartItems.find(cartItem => {
    const matchesId = cartItem.item._id === itemId || cartItem.item === itemId;
    return matchesId && cartItem.size === size;
  }) || null;
}

// ===========================
// Test Function
// ===========================

/**
 * Test cart API endpoint
 * @returns {Promise<Object>} Test response
 */
export async function testCartAPI() {
  try {
    const response = await fetch(`${API_BASE_URL}/cart/test`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    
    const data = await response.json();
    console.log('✅ Cart API test:', data);
    return data;
  } catch (error) {
    console.error('❌ Cart API test failed:', error);
    throw error;
  }
}

// Export all functions as default object
export default {
  // Main cart operations
  addToCart,
  getCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  transferGuestCart,
  
  // Legacy operations
  updateCartItemById,
  deleteCartItemById,
  
  // Helper functions
  getOrCreateSessionId,
  getAuthToken,
  isAuthenticated,
  
  // Utility functions
  calculateCartTotals,
  validateCartItem,
  getCartItemCount,
  isItemInCart,
  findCartItem,
  
  // Test function
  testCartAPI
};
