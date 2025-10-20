/**
 * User Management Service
 * Comprehensive user profile and account management
 * Last Updated: October 19, 2025
 */

import api from './api';
import { setUserData, getUserData, updateUserData as updateLocalUserData } from '../utils/auth';

/**
 * User Service API
 * All user-related operations with backend
 */
export const userService = {
  /**
   * Get current user profile
   * Uses token from Authorization header automatically
   * @returns {Promise<Object>} User profile data
   */
  getProfile: async () => {
    try {
      const response = await api.get('/user/getUser');
      
      // Update local storage with latest user data
      if (response.data) {
        // Handle different response formats
        const userData = response.data.data || response.data;
        setUserData(userData);
        return userData;
      }
      
      return response.data;
    } catch (error) {
      console.error('❌ Get profile error:', error.response?.data || error.message);
      throw {
        message: error.response?.data?.message || 'Failed to fetch user profile',
        status: error.response?.status
      };
    }
  },

  /**
   * Get user by ID
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User data
   */
  getUserById: async (userId) => {
    try {
      const response = await api.get(`/user/${userId}`);
      return response.data.data || response.data;
    } catch (error) {
      console.error('❌ Get user by ID error:', error.response?.data || error.message);
      throw {
        message: error.response?.data?.message || 'Failed to fetch user',
        status: error.response?.status
      };
    }
  },

  /**
   * Update user profile
   * Users can only update their own profile unless admin
   * @param {string} userId - User ID to update
   * @param {Object} data - Profile data
   * @param {string} data.name - User's full name
   * @param {string} data.email - User's email
   * @param {string} data.phNo - User's phone number
   * @param {string} data.preferredCountry - Preferred country code
   * @param {string} data.preferredCurrency - Preferred currency
   * @returns {Promise<Object>} Updated user data
   */
  updateProfile: async (userId, data) => {
    try {
      // Convert phone to phNo if needed
      const payload = {
        ...data,
        phNo: data.phNo || data.phone
      };
      
      // Remove phone field to avoid confusion
      delete payload.phone;
      
      const response = await api.patch(`/user/${userId}`, payload);
      
      // Update local storage
      const updatedUser = response.data.data || response.data;
      setUserData(updatedUser);
      
      return updatedUser;
    } catch (error) {
      console.error('❌ Update profile error:', error.response?.data || error.message);
      throw {
        message: error.response?.data?.message || 'Failed to update profile',
        status: error.response?.status
      };
    }
  },

  /**
   * Update current user's profile
   * Convenience method that automatically uses current user's ID
   * @param {Object} data - Profile data to update
   * @returns {Promise<Object>} Updated user data
   */
  updateMyProfile: async (data) => {
    const currentUser = getUserData();
    
    if (!currentUser || !currentUser._id) {
      throw new Error('User not authenticated');
    }
    
    return await userService.updateProfile(currentUser._id, data);
  },

  /**
   * Update user's location preferences
   * @param {Object} preferences - Location preferences
   * @param {string} preferences.preferredCountry - Country code (IN, US, GB, etc.)
   * @param {string} preferences.preferredCurrency - Currency code (INR, USD, etc.)
   * @returns {Promise<Object>} Updated user data
   */
  updateLocationPreferences: async (preferences) => {
    try {
      const currentUser = getUserData();
      
      if (!currentUser || !currentUser._id) {
        throw new Error('User not authenticated');
      }
      
      const response = await api.patch(`/user/${currentUser._id}`, {
        preferredCountry: preferences.preferredCountry,
        preferredCurrency: preferences.preferredCurrency,
        locationUpdatedAt: new Date().toISOString()
      });
      
      const updatedUser = response.data.data || response.data;
      setUserData(updatedUser);
      
      return updatedUser;
    } catch (error) {
      console.error('❌ Update location preferences error:', error);
      throw {
        message: error.response?.data?.message || 'Failed to update location preferences',
        status: error.response?.status
      };
    }
  },

  /**
   * Register FCM token for push notifications
   * @param {Object} data - FCM token data
   * @param {string} data.fcmToken - Firebase Cloud Messaging token
   * @param {string} data.platform - Platform ('android' | 'ios')
   * @returns {Promise<Object>} Updated user data
   */
  registerFCMToken: async (data) => {
    try {
      const currentUser = getUserData();
      
      if (!currentUser || !currentUser._id) {
        throw new Error('User not authenticated');
      }
      
      const response = await api.patch(`/user/${currentUser._id}`, {
        fcmToken: data.fcmToken,
        platform: data.platform
      });
      
      const updatedUser = response.data.data || response.data;
      
      // Update local user data with new FCM token
      updateLocalUserData({
        fcmToken: data.fcmToken,
        platform: data.platform
      });
      
      return updatedUser;
    } catch (error) {
      console.error('❌ Register FCM token error:', error);
      throw {
        message: error.response?.data?.message || 'Failed to register FCM token',
        status: error.response?.status
      };
    }
  },

  /**
   * Delete user account
   * @param {string} userId - User ID to delete
   * @returns {Promise<Object>} Success message
   */
  deleteAccount: async (userId) => {
    try {
      const response = await api.delete(`/auth/delete-user/${userId}`);
      return response.data;
    } catch (error) {
      console.error('❌ Delete account error:', error);
      throw {
        message: error.response?.data?.message || 'Failed to delete account',
        status: error.response?.status
      };
    }
  },

  /**
   * Link OAuth provider to existing account
   * @param {Object} data - Provider linking data
   * @param {string} data.idToken - Firebase ID token from OAuth provider
   * @returns {Promise<Object>} Updated user data
   */
  linkAuthProvider: async (data) => {
    try {
      const response = await api.post('/auth/link-provider', data);
      
      const updatedUser = response.data.data?.user || response.data.data;
      
      if (updatedUser) {
        setUserData(updatedUser);
      }
      
      return response.data;
    } catch (error) {
      console.error('❌ Link auth provider error:', error);
      throw {
        message: error.response?.data?.message || 'Failed to link auth provider',
        status: error.response?.status
      };
    }
  },

  /**
   * Get total user count (Admin only)
   * @returns {Promise<Object>} Total user count
   */
  getTotalUserCount: async () => {
    try {
      const response = await api.get('/auth/total-users');
      return response.data;
    } catch (error) {
      console.error('❌ Get total users error:', error);
      throw {
        message: error.response?.data?.message || 'Failed to fetch user count',
        status: error.response?.status
      };
    }
  },

  /**
   * Get all users (Admin only)
   * @returns {Promise<Array>} List of all users
   */
  getAllUsers: async () => {
    try {
      const response = await api.get('/user/getAlluser');
      return response.data.data || response.data;
    } catch (error) {
      console.error('❌ Get all users error:', error);
      throw {
        message: error.response?.data?.message || 'Failed to fetch users',
        status: error.response?.status
      };
    }
  },

  /**
   * Check user verification status
   * @returns {Object} Verification status from local data
   */
  getVerificationStatus: () => {
    const user = getUserData();
    
    if (!user) {
      return {
        isVerified: false,
        isPhoneVerified: false,
        isEmailVerified: false,
        message: 'User not logged in'
      };
    }
    
    return {
      isVerified: user.isVerified || false,
      isPhoneVerified: user.isPhoneVerified || false,
      isEmailVerified: user.isEmailVerified || false,
      isAdmin: user.isAdmin || false,
      authProvider: user.authProvider || 'email'
    };
  },

  /**
   * Check if profile is complete
   * @returns {boolean} True if profile has all required information
   */
  isProfileComplete: () => {
    const user = getUserData();
    
    if (!user) return false;
    
    // Check for essential profile fields
    const hasName = !!user.name;
    const hasContact = !!user.email || !!user.phNo;
    const isVerified = user.isVerified || user.isEmailVerified || user.isPhoneVerified;
    
    return hasName && hasContact && isVerified && user.isProfile;
  },

  /**
   * Get user role
   * @returns {string} User role ('admin' | 'user' | 'guest')
   */
  getUserRole: () => {
    const user = getUserData();
    
    if (!user) return 'guest';
    
    return user.isAdmin ? 'admin' : 'user';
  },

  /**
   * Get user activity info
   * @returns {Object} User activity information
   */
  getUserActivity: () => {
    const user = getUserData();
    
    if (!user) return null;
    
    return {
      lastLoginAt: user.lastLoginAt,
      lastLogoutAt: user.lastLogoutAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }
};

export default userService;
