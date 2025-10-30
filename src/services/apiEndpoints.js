import api from './api';

/**
 * Authentication API endpoints
 * NOTE: Updated to match actual backend implementation (Oct 19, 2025)
 * Backend uses /signup instead of /register, phNo instead of phone, etc.
 */
export const authAPI = {
  /**
   * Register a new user
   * BACKEND ENDPOINT: POST /auth/signup (not /register)
   * @param {Object} data - User registration data
   * @param {string} data.name - User's full name
   * @param {string} data.email - User's email address
   * @param {string} data.phone - User's phone number (converted to phNo for backend)
   * @param {string} data.password - User's password
   */
  register: (data) => api.post('/auth/signup', {
    name: data.name,
    email: data.email,
    phNo: data.phone || data.phNo, // Backend expects 'phNo' not 'phone'
    password: data.password,
    firebaseUid: data.firebaseUid,
    firebaseToken: data.firebaseToken
  }),

  /**
   * Login user with email/phone and password
   * BACKEND ENDPOINT: POST /auth/login
   * Backend expects separate 'email' OR 'phNo' fields (not 'identifier')
   * @param {Object} credentials - Login credentials
   * @param {string} credentials.identifier - Email or phone number
   * @param {string} credentials.email - Email (alternative)
   * @param {string} credentials.phone - Phone (alternative)
   * @param {string} credentials.password - Password
   */
  login: (credentials) => {
    // Detect if using email or phone
    const identifier = credentials.identifier || credentials.email || credentials.phone;
    const isEmail = identifier && identifier.includes('@');
    
    return api.post('/auth/login', {
      ...(isEmail 
        ? { email: identifier }
        : { phNo: identifier }
      ),
      password: credentials.password,
      firebaseToken: credentials.firebaseToken,
      firebaseUid: credentials.firebaseUid
    });
  },

  /**
   * Social login (Google/Apple/Facebook)
   * BACKEND ENDPOINT: POST /auth/login/firebase (not /social-login)
   * @param {Object} data - Social login data
   * @param {string} data.idToken - Firebase ID token
   * @param {string} data.provider - 'google', 'apple', or 'facebook' (optional)
   */
  socialLogin: (data) => api.post('/auth/login/firebase', {
    idToken: data.idToken || data.firebaseToken || data.token
  }),

  /**
   * Verify OTP
   * BACKEND ENDPOINT: POST /auth/verifyOtp (camelCase, not kebab-case)
   * @param {Object} data - OTP verification data
   * @param {string} data.phone - Phone number (converted to phoneNumber for backend)
   * @param {string} data.otp - OTP code
   */
  verifyOTP: (data) => api.post('/auth/verifyOtp', {
    phoneNumber: data.phone || data.phoneNumber || data.phNo,
    otp: data.otp
  }),

  /**
   * Resend OTP
   * BACKEND ENDPOINT: POST /auth/generate-otp (not /resend-otp)
   * @param {Object} data - Phone number
   * @param {string} data.phone - Phone number to send OTP
   */
  resendOTP: (data) => api.post('/auth/generate-otp', {
    phoneNumber: data.phone || data.phoneNumber || data.phNo
  }),

  /**
   * Logout user
   * BACKEND ENDPOINT: POST /auth/logout ✅ (matches)
   */
  logout: () => api.post('/auth/logout'),

  /**
   * Request password reset
   * BACKEND STATUS: Email-based reset NOT implemented yet
   * Backend only supports phone-based reset via /auth/resetPassword
   * @param {Object} data - Password reset request data
   * @param {string} data.email - User's email address
   * @param {string} data.phone - User's phone (for phone-based reset)
   */
  forgotPassword: (data) => {
    if (data.email && !data.phone) {
      // Email-based reset not available in backend yet
      return Promise.reject({
        response: {
          data: {
            message: 'Password reset via email is not yet available. Please use phone number.',
            success: false,
            statusCode: 501
          }
        }
      });
    }
    // Use phone-based reset
    return api.post('/auth/resetPassword', {
      phNo: data.phone || data.phNo
    });
  },

  /**
   * Reset password
   * BACKEND ENDPOINT: POST /auth/resetPassword (camelCase, phone-based only)
   * Token-based reset not implemented in backend yet
   * @param {Object} data - Password reset data
   * @param {string} data.phone - Phone number
   * @param {string} data.newPassword - New password
   */
  resetPassword: (data) => api.post('/auth/resetPassword', {
    phNo: data.phone || data.phNo,
    newPassword: data.newPassword || data.password
  }),

  /**
   * Refresh authentication token
   * BACKEND ENDPOINT: POST /auth/refresh-token ✅ (matches)
   */
  refreshToken: () => api.post('/auth/refresh-token'),
};

/**
 * User Profile API endpoints
 * BACKEND ENDPOINTS: Aligned with actual backend (Oct 19, 2025)
 */
export const userAPI = {
  /**
   * Get current user profile
   * BACKEND ENDPOINT: GET /user/getUser ✅
   * Requires: Authorization header with Bearer token
   */
  getProfile: () => api.get('/user/getUser'),

  /**
   * Update user profile
   * BACKEND ENDPOINT: PATCH /user/:id ✅
   * @param {string} userId - User ID to update
   * @param {Object} data - Profile data to update
   * @param {string} data.name - User's name
   * @param {string} data.email - User's email
   * @param {string} data.phNo - User's phone number (backend uses phNo)
   * @param {string} data.preferredCountry - Preferred country (IN, US, GB, etc.)
   * @param {string} data.preferredCurrency - Preferred currency (INR, USD, etc.)
   * @param {string} data.fcmToken - Firebase Cloud Messaging token
   * @param {string} data.platform - Platform ('android' | 'ios')
   */
  updateProfile: (userId, data) => api.patch(`/user/${userId}`, data),

  /**
   * Get specific user details
   * BACKEND ENDPOINT: GET /user/:id ✅
   * @param {string} userId - User ID
   */
  getUser: (userId) => api.get(`/user/${userId}`),

  /**
   * Get all users (Admin only)
   * BACKEND ENDPOINT: GET /user/getAlluser ✅
   */
  getAllUsers: () => api.get('/user/getAlluser'),

  /**
   * Delete user account
   * BACKEND ENDPOINT: DELETE /auth/delete-user/:id ✅
   * @param {string} userId - User ID
   */
  deleteAccount: (userId) => api.delete(`/auth/delete-user/${userId}`),

  /**
   * Get total user count (Admin only)
   * BACKEND ENDPOINT: GET /auth/total-users ✅
   */
  getTotalUsers: () => api.get('/auth/total-users'),

  /**
   * Link OAuth provider to account
   * BACKEND ENDPOINT: POST /auth/link-provider ✅
   * @param {Object} data - Provider linking data
   * @param {string} data.idToken - Firebase ID token
   */
  linkAuthProvider: (data) => api.post('/auth/link-provider', data),
};

/**
 * Products/Items API endpoints
 */
export const productAPI = {
  /**
   * Get all products with pagination
   * @param {Object} params - Query parameters
   * @param {number} params.page - Page number (default: 1)
   * @param {number} params.limit - Items per page (default: 20)
   */
  getAll: (params = { page: 1, limit: 20 }) => api.get('/items', { params }),

  /**
   * Get single product by ID
   * @param {string} id - Product ID
   */
  getById: (id) => api.get(`/items/${id}`),

  /**
   * Get products by category
   * @param {string} categoryId - Category ID
   */
  getByCategory: (categoryId) => api.get(`/items/category/${categoryId}`),

  /**
   * Get products by subcategory
   * @param {string} subcategoryId - Subcategory ID
   */
  getBySubcategory: (subcategoryId) => api.get(`/items/subcategory/${subcategoryId}`),

  /**
   * Search products
   * @param {string} query - Search query
   */
  search: (query) => api.get('/items/search', { params: { query: query } }),
  
  /**
   * Voice search products
   * @param {string} voiceText - Voice search text
   */
  voiceSearch: (voiceText) => api.post('/items/voice-search', { 
    query: voiceText,
    timestamp: new Date().toISOString()
  }),

  /**
   * Filter products with multiple criteria
   * @param {Object} params - Filter parameters
   * @param {Object} params.filters - Filter object { color: ['Red'], size: ['M'] }
   * @param {number} params.priceMin - Minimum price
   * @param {number} params.priceMax - Maximum price
   * @param {string} params.sort - Sort option
   * @param {number} params.page - Page number
   * @param {number} params.limit - Items per page
   */
  filter: (params) => {
    const searchParams = new URLSearchParams();
    
    if (params.filters && Object.keys(params.filters).length > 0) {
      searchParams.append('filters', JSON.stringify(params.filters));
    }
    if (params.priceMin) searchParams.append('priceMin', params.priceMin);
    if (params.priceMax) searchParams.append('priceMax', params.priceMax);
    if (params.sort) searchParams.append('sort', params.sort);
    if (params.page) searchParams.append('page', params.page);
    if (params.limit) searchParams.append('limit', params.limit);
    if (params.category) searchParams.append('category', params.category);
    if (params.subcategory) searchParams.append('subcategory', params.subcategory);
    if (params.search) searchParams.append('q', params.search);
    
    return api.get(`/items/filtered?${searchParams.toString()}`);
  },

  /**
   * Get multiple products by IDs
   * @param {Array<string>} ids - Array of product IDs
   */
  bulkFetch: (ids) => api.post('/items/bulk-fetch', { ids }),
};

/**
 * Filters API endpoints
 * Documentation: FILTERS_API_ENDPOINTS.md
 * Created: October 19, 2025
 */
export const filterAPI = {
  /**
   * Get all active filters with price settings and sort options
   * ⭐ RECOMMENDED: Primary endpoint for filter data
   */
  getActiveFilters: () => api.get('/filters/public/active'),

  /**
   * Get price settings only
   */
  getPriceSettings: () => api.get('/filters/public/price-settings'),

  /**
   * Get all filters
   */
  getAll: () => api.get('/filters'),

  /**
   * Get filter by key
   * @param {string} key - Filter key (e.g., 'color', 'size', 'brand')
   */
  getByKey: (key) => api.get(`/filters/key/${key}`),

  /**
   * Get available sizes
   */
  getSizes: () => api.get('/filters/sizes'),

  /**
   * Get available colors
   */
  getColors: () => api.get('/filters/colors'),

  /**
   * Get available brands
   */
  getBrands: () => api.get('/filters/brands'),

  /**
   * Get price range
   */
  getPriceRange: () => api.get('/filters/price-range'),
};

/**
 * Categories API endpoints
 */
export const categoryAPI = {
  /**
   * Get all categories
   */
  getAll: () => api.get('/categories'),

  /**
   * Get category by ID
   * @param {string} id - Category ID
   */
  getById: (id) => api.get(`/categories/${id}`),

  /**
   * Get all subcategories
   */
  getSubcategories: () => api.get('/subcategories'),

  /**
   * Get subcategory by ID
   * @param {string} id - Subcategory ID
   */
  getSubcategoryById: (id) => api.get(`/subcategories/${id}`),
};

/**
 * Shopping Cart API endpoints
 * Updated: October 20, 2025 - Fixed to match backend requirements
 * Backend uses size + sku (NOT sizeId - sizes have _id: false in schema)
 * Supports both authenticated and guest users
 */
export const cartAPI = {
  /**
   * Test cart API
   */
  test: () => api.get('/cart/test'),

  /**
   * Get user's cart
   * For authenticated users: use /cart/user
   * For guest users: use /cart/guest?sessionId=xxx
   * @param {string} sessionId - Optional session ID for guest users
   */
  get: (sessionId = null) => {
    if (sessionId) {
      // Guest user - use /cart/guest endpoint
      return api.get(`/cart/guest?sessionId=${sessionId}`);
    }
    // Authenticated user - use /cart/user endpoint
    return api.get('/cart/user');
  },

  /**
   * Add item to cart
   * ✅ BACKEND ENDPOINT: POST /cart (not /cart/add)
   * @param {Object} data - Cart item data
   * @param {string} data.itemId - Product ID (required)
   * @param {string} data.size - Size string like "M", "L", "XL" (required)
   * @param {string} data.sku - SKU code (required)
   * @param {number} data.quantity - Quantity to add (required)
   * @param {string} data.sessionId - Session ID for guest users (optional)
   */
  add: (data) => api.post('/cart', data).then((res) => {
    if (typeof window !== 'undefined' && window.dispatchEvent) {
      window.dispatchEvent(new Event('cartUpdated'));
    }
    return res;
  }),

  /**
   * Update cart item quantity
   * ✅ FIXED: Use size and sku (NOT sizeId)
   * @param {Object} data - Update data
   * @param {string} data.itemId - Product ID (required)
   * @param {string} data.size - Size string (required)
   * @param {string} data.sku - SKU code (required)
   * @param {number} data.quantity - New quantity (required)
   * @param {string} data.sessionId - Session ID for guest users (optional)
   */
  update: (data) => api.put('/cart/update', data).then((res) => {
    if (typeof window !== 'undefined' && window.dispatchEvent) {
      window.dispatchEvent(new Event('cartUpdated'));
    }
    return res;
  }),

  /**
   * Remove item from cart
   * ✅ FIXED: Use size and sku (NOT sizeId)
   * @param {Object} data - Remove data
   * @param {string} data.itemId - Product ID (required)
   * @param {string} data.size - Size string (required)
   * @param {string} data.sku - SKU code (required)
   * @param {string} data.sessionId - Session ID for guest users (optional)
   */
  remove: (data) => api.delete('/cart/remove', { data }).then((res) => {
    if (typeof window !== 'undefined' && window.dispatchEvent) {
      window.dispatchEvent(new Event('cartUpdated'));
    }
    return res;
  }),

  /**
   * Clear entire cart
   * @param {string} sessionId - Optional session ID for guest users
   */
  clear: (sessionId = null) => {
    const req = sessionId ? api.delete(`/cart/clear?sessionId=${sessionId}`) : api.delete('/cart/clear');
    return req.then((res) => {
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        window.dispatchEvent(new Event('cartUpdated'));
      }
      return res;
    });
  },

  /**
   * Transfer guest cart to user account (call after login/signup)
   * @param {Object} data - Transfer data
   * @param {string} data.sessionId - Guest session ID (required)
   */
  transfer: (data) => api.post('/cart/transfer', data),

  // Legacy endpoints (authenticated only) - may not work with new backend
  updateById: (cartItemId, data) => api.patch(`/cart/${cartItemId}`, data),
  deleteById: (cartItemId) => api.delete(`/cart/${cartItemId}`),
  deleteByItemId: (itemId, sessionId = null) => {
    const url = sessionId ? `/cart/item/${itemId}?sessionId=${sessionId}` : `/cart/item/${itemId}`;
    return api.delete(url);
  },
};

/**
 * Wishlist API endpoints
 */
export const wishlistAPI = {
  /**
   * Get user's wishlist
   */
  get: () => api.get('/wishlist'),

  /**
   * Add item to wishlist
   * @param {Object} data - Wishlist item data
   * @param {string} data.itemId - Product ID
   */
  add: (data) => api.post('/wishlist/add', data),

  /**
   * Remove item from wishlist
   * @param {string} itemId - Wishlist item ID
   */
  remove: (itemId) => api.delete(`/wishlist/remove/${itemId}`),

  /**
   * Move wishlist item to cart
   * @param {Object} data - Item data
   * @param {string} data.itemId - Wishlist item ID
   */
  moveToCart: (data) => api.post('/wishlist/move-to-cart', data),
};

/**
 * Address Management API endpoints
 * UPDATED: Match backend implementation (Oct 22, 2025)
 * Backend uses different URL patterns and field names
 */
export const addressAPI = {
  /**
   * Get all user addresses
   * BACKEND ENDPOINT: GET /address/user (not /address)
   */
  getAll: () => api.get('/address/user'),

  /**
   * Add new address
   * BACKEND ENDPOINT: POST /address/createAddress (not /address)
   * @param {Object} data - Address data
   * Backend expects: phoneNumber, pinCode, type instead of phone, pin, isDefault
   */
  create: (data) => api.post('/address/createAddress', data),

  /**
   * Update address
   * BACKEND ENDPOINT: PATCH /address/updateById/:id (not PUT /address/:id)
   * @param {string} id - Address ID
   * @param {Object} data - Updated address data
   */
  update: (id, data) => api.patch(`/address/updateById/${id}`, data),

  /**
   * Delete address
   * BACKEND ENDPOINT: DELETE /address/deleteById/:id (not /address/:id)
   * @param {string} id - Address ID
   */
  delete: (id) => api.delete(`/address/deleteById/${id}`),
};

/**
 * Payment API endpoints
 */
export const paymentAPI = {
  /**
   * Get Razorpay public key
   */
  getKey: () => api.get('/payment/razorpay-key'),

  /**
   * Create Razorpay order
   * @param {Object} data - Order data
   * @param {number} data.amount - Order amount
   * @param {string} data.currency - Currency code (default: INR)
   * @param {Array} data.items - Cart items
   * @param {string} data.addressId - Delivery address ID
   */
  createOrder: (data) => api.post('/payment/create-order', data),

  /**
   * Verify payment
   * @param {Object} data - Payment verification data
   * @param {string} data.razorpay_order_id - Razorpay order ID
   * @param {string} data.razorpay_payment_id - Razorpay payment ID
   * @param {string} data.razorpay_signature - Razorpay signature
   */
  verify: (data) => api.post('/payment/verify-payment', data), // ✅ Updated endpoint
};

/**
 * Orders API endpoints
 */
export const orderAPI = {
  /**
   * Get all user orders
   */
  getAll: () => api.get('/orders/user'),

  /**
   * Get order by ID
   * @param {string} id - Order ID
   */
  getById: (id) => api.get(`/orders/${id}`),

  /**
   * Create new order
   * @param {Object} data - Order data
   */
  create: (data) => api.post('/orders', data),

  /**
   * Cancel order
   * BACKEND ENDPOINT: POST /orders/cancel/:order_id (not /orders/:id/cancel)
   * @param {string} id - Order ID
   * @param {Object} data - Optional cancellation data (reason)
   */
  cancel: (id, data = {}) => api.post(`/orders/cancel/${id}`, data),

  /**
   * Calculate order summary (subtotal, shipping, taxes, total)
   * @param {Object} data - Order calculation data
   * @param {Array} data.items - Cart items with product IDs, quantities, sizes
   * @param {string} data.pinCode - Delivery PIN code (optional)
   * @param {string} data.promoCode - Promo code (optional)
   */
  calculateSummary: (data) => api.post('/orders/calculate-summary', data),

  /**
   * Get delivery estimate for PIN code
   * @param {Object} params - Delivery estimate params
   * @param {string} params.pinCode - Delivery PIN code
   * @param {Array} params.items - Cart items (optional)
   */
  getDeliveryEstimate: (params) => api.get('/orders/delivery-estimate', { params }),
};

/**
 * Reviews & Ratings API endpoints
 */
export const reviewAPI = {
  /**
   * Get reviews for a product
   * @param {string} productId - Product ID
   */
  getByProduct: (productId) => api.get(`/products/${productId}/reviews`),

  /**
   * Submit a review
   * @param {Object} data - Review data
   * @param {string} data.productId - Product ID
   * @param {number} data.rating - Rating (1-5)
   * @param {string} data.comment - Review comment
   * @param {number} data.sizeRating - Size rating (1-5)
   * @param {number} data.comfortRating - Comfort rating (1-5)
   * @param {number} data.durabilityRating - Durability rating (1-5)
   */
  create: (data) => {
    const { productId, ...reviewData } = data;
    return api.post(`/products/${productId}/reviews`, reviewData);
  },

  /**
   * Update review
   * @param {string} id - Review ID
   * @param {Object} data - Updated review data
   */
  update: (id, data) => api.put(`/reviews/${id}`, data),

  /**
   * Delete review
   * @param {string} id - Review ID
   */
  delete: (id) => api.delete(`/reviews/${id}`),
};

/**
 * Promo Codes API endpoints
 * UPDATED: Match backend implementation (Oct 22, 2025)
 * Backend uses /promocode (singular) not /promocodes (plural)
 */
export const promoAPI = {
  /**
   * Validate promo code
   * @param {Object} data - Promo code data
   * @param {string} data.code - Promo code
   * @param {number} data.amount - Order amount
   */
  validate: (data) => api.post('/promocode/validate', data),

  /**
   * Get available promo codes for user
   * BACKEND ENDPOINT: GET /promocode/user/available (requires auth)
   */
  getAvailable: () => api.get('/promocode/user/available'),
  
  /**
   * Get public promo codes (no auth required)
   * BACKEND ENDPOINT: GET /promocode/public
   */
  getPublic: () => api.get('/promocode/public'),
};

/**
 * Notifications API endpoints
 */
export const notificationAPI = {
  /**
   * Get user notifications
   */
  getAll: () => api.get('/notifications'),

  /**
   * Mark notification as read
   * @param {string} id - Notification ID
   */
  markAsRead: (id) => api.put(`/notifications/${id}/read`),

  /**
   * Delete notification
   * @param {string} id - Notification ID
   */
  delete: (id) => api.delete(`/notifications/${id}`),

  /**
   * Register FCM token for push notifications
   * @param {Object} data - FCM data
   * @param {string} data.token - FCM token
   */
  registerFCM: (data) => api.post('/notifications/register-fcm', data),
};

/**
 * Chat Support API endpoints
 */
export const chatAPI = {
  /**
   * Get user conversations
   */
  getConversations: () => api.get('/chat/conversations'),

  /**
   * Send message
   * @param {Object} data - Message data
   * @param {string} data.message - Message text
   * @param {string} data.conversationId - Conversation ID (optional)
   */
  send: (data) => api.post('/chat/send', data),

  /**
   * Get conversation messages
   * @param {string} conversationId - Conversation ID
   */
  getMessages: (conversationId) => api.get(`/chat/messages/${conversationId}`),
};

/**
 * Points & Rewards API endpoints
 */
export const pointsAPI = {
  /**
   * Get points balance
   */
  getBalance: () => api.get('/points/balance'),

  /**
   * Get points transaction history
   */
  getHistory: () => api.get('/points/history'),

  /**
   * Redeem points
   * @param {Object} data - Redemption data
   * @param {number} data.points - Points to redeem
   */
  redeem: (data) => api.post('/points/redeem', data),
};

/**
 * Invite Friends API endpoints
 */
export const inviteAPI = {
  /**
   * Get user's invite code
   */
  getCode: () => api.get('/invite/code'),

  /**
   * Send invite to friend
   * @param {Object} data - Invite data
   * @param {string} data.email - Friend's email
   * @param {string} data.phone - Friend's phone
   */
  send: (data) => api.post('/invite/send', data),

  /**
   * Get invite rewards earned
   */
  getRewards: () => api.get('/invite/rewards'),
};

/**
 * Inbox API endpoints
 */
export const inboxAPI = {
  /**
   * Get user inbox messages
   */
  getAll: () => api.get('/inbox'),

  /**
   * Get specific message
   * @param {string} id - Message ID
   */
  getById: (id) => api.get(`/inbox/${id}`),

  /**
   * Mark message as read
   * @param {string} id - Message ID
   */
  markAsRead: (id) => api.put(`/inbox/${id}/read`),

  /**
   * Delete message
   * @param {string} id - Message ID
   */
  delete: (id) => api.delete(`/inbox/${id}`),
};

/**
 * Banners API endpoints
 */
export const bannerAPI = {
  /**
   * Get active banners
   */
  getAll: () => api.get('/banners'),

  /**
   * Get home page banners
   */
  getHome: () => api.get('/banners/home'),
};

/**
 * FAQs API endpoints
 */
export const faqAPI = {
  /**
   * Get all FAQs
   */
  getAll: () => api.get('/faqs'),

  /**
   * Get FAQs by category
   * @param {string} category - Category name
   */
  getByCategory: (category) => api.get(`/faqs/category/${category}`),
};

/**
 * Configuration API endpoints
 */
export const configAPI = {
  /**
   * Get Razorpay public key
   */
  getRazorpayKey: () => api.get('/config/razorpay-key'),

  /**
   * Get app configuration
   */
  getAppSettings: () => api.get('/config/app-settings'),

  /**
   * Get country codes with dial prefixes
   * BACKEND ENDPOINT: GET /config/country-codes
   * Returns list of countries with dial codes, flags, and names
   */
  getCountryCodes: () => api.get('/config/country-codes'),
};

/**
 * Recommendation API endpoints
 * BACKEND ENDPOINTS: GET /items/recommendations/*
 * All recommendation endpoints return product data with pagination
 */
export const recommendationAPI = {
  /**
   * Get new arrivals
   * BACKEND ENDPOINT: GET /items/recommendations/new-arrivals
   * @param {Object} params - Query parameters
   * @param {number} params.limit - Number of products to return (default: 10)
   * @param {number} params.page - Page number (default: 1)
   * @param {string} params.category - Filter by category ID
   * @param {string} params.gender - Filter by gender (men/women/kids)
   */
  getNewArrivals: (params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.limit) queryParams.append('limit', params.limit);
    if (params.page) queryParams.append('page', params.page);
    if (params.category) queryParams.append('category', params.category);
    if (params.gender) queryParams.append('gender', params.gender);
    
    const queryString = queryParams.toString();
    return api.get(`/items/recommendations/new-arrivals${queryString ? `?${queryString}` : ''}`);
  },

  /**
   * Get trending products
   * BACKEND ENDPOINT: GET /items/recommendations/trending
   * @param {Object} params - Query parameters
   * @param {number} params.limit - Number of products to return (default: 10)
   * @param {number} params.page - Page number (default: 1)
   * @param {string} params.category - Filter by category ID
   * @param {string} params.gender - Filter by gender (men/women/kids)
   * @param {string} params.timeframe - Time period (day/week/month)
   */
  getTrending: (params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.limit) queryParams.append('limit', params.limit);
    if (params.page) queryParams.append('page', params.page);
    if (params.category) queryParams.append('category', params.category);
    if (params.gender) queryParams.append('gender', params.gender);
    if (params.timeframe) queryParams.append('timeframe', params.timeframe);
    
    const queryString = queryParams.toString();
    return api.get(`/items/recommendations/trending${queryString ? `?${queryString}` : ''}`);
  },

  /**
   * Get personalized recommendations (For You)
   * BACKEND ENDPOINT: GET /items/recommendations/for-you
   * @param {Object} params - Query parameters
   * @param {number} params.limit - Number of products to return (default: 10)
   * @param {string} params.userId - User ID for personalization
   * @param {string} params.category - Filter by category ID
   */
  getForYou: (params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.limit) queryParams.append('limit', params.limit);
    if (params.userId) queryParams.append('userId', params.userId);
    if (params.category) queryParams.append('category', params.category);
    
    const queryString = queryParams.toString();
    return api.get(`/items/recommendations/for-you${queryString ? `?${queryString}` : ''}`);
  },

  /**
   * Get frequently bought together products
   * BACKEND ENDPOINT: GET /items/recommendations/frequently-bought
   * @param {Object} params - Query parameters
   * @param {number} params.limit - Number of products to return (default: 10)
   * @param {string} params.productId - Product ID for context
   * @param {string} params.category - Filter by category ID
   */
  getFrequentlyBought: (params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.limit) queryParams.append('limit', params.limit);
    if (params.productId) queryParams.append('productId', params.productId);
    if (params.category) queryParams.append('category', params.category);
    
    const queryString = queryParams.toString();
    return api.get(`/items/recommendations/frequently-bought${queryString ? `?${queryString}` : ''}`);
  },
};

export default api;
