/**
 * User Management Hook
 * React hook for user profile and account management
 * Last Updated: October 19, 2025
 */

import { useState, useEffect, useCallback } from 'react';
import userService from '../services/userService';
import { 
  getUserData, 
  isAuthenticated, 
  isAdmin as checkIsAdmin,
  isVerified as checkIsVerified,
  getUserRole as getRole,
  logoutUser
} from '../utils/auth';

/**
 * useUser Hook
 * Manages user state and provides user-related operations
 * 
 * @returns {Object} User state and methods
 */
export const useUser = () => {
  const [user, setUser] = useState(getUserData());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Refresh user data from backend
   */
  const refreshUser = useCallback(async () => {
    if (!isAuthenticated()) {
      setUser(null);
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const userData = await userService.getProfile();
      setUser(userData);
      return userData;
    } catch (err) {
      console.error('Error refreshing user:', err);
      setError(err.message || 'Failed to fetch user data');
      
      // If unauthorized, clear user data
      if (err.status === 401) {
        logoutUser();
        setUser(null);
      }
      
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Update user profile
   * @param {Object} data - Profile data to update
   */
  const updateProfile = useCallback(async (data) => {
    setLoading(true);
    setError(null);

    try {
      const updatedUser = await userService.updateMyProfile(data);
      setUser(updatedUser);
      return { success: true, user: updatedUser };
    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err.message || 'Failed to update profile');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Update location preferences
   * @param {Object} preferences - Location preferences
   */
  const updateLocationPreferences = useCallback(async (preferences) => {
    setLoading(true);
    setError(null);

    try {
      const updatedUser = await userService.updateLocationPreferences(preferences);
      setUser(updatedUser);
      return { success: true, user: updatedUser };
    } catch (err) {
      console.error('Error updating location:', err);
      setError(err.message || 'Failed to update location');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Register FCM token for push notifications
   * @param {string} fcmToken - Firebase Cloud Messaging token
   * @param {string} platform - Platform ('android' | 'ios')
   */
  const registerFCMToken = useCallback(async (fcmToken, platform) => {
    setLoading(true);
    setError(null);

    try {
      await userService.registerFCMToken({ fcmToken, platform });
      return { success: true };
    } catch (err) {
      console.error('Error registering FCM token:', err);
      setError(err.message || 'Failed to register FCM token');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Delete user account
   */
  const deleteAccount = useCallback(async () => {
    if (!user?._id) {
      setError('User not found');
      return { success: false, error: 'User not found' };
    }

    setLoading(true);
    setError(null);

    try {
      await userService.deleteAccount(user._id);
      logoutUser();
      setUser(null);
      return { success: true };
    } catch (err) {
      console.error('Error deleting account:', err);
      setError(err.message || 'Failed to delete account');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, [user]);

  /**
   * Link OAuth provider to account
   * @param {string} idToken - Firebase ID token
   */
  const linkProvider = useCallback(async (idToken) => {
    setLoading(true);
    setError(null);

    try {
      const result = await userService.linkAuthProvider({ idToken });
      if (result.data?.user) {
        setUser(result.data.user);
      }
      return { success: true, data: result };
    } catch (err) {
      console.error('Error linking provider:', err);
      setError(err.message || 'Failed to link provider');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Load user data on mount
  useEffect(() => {
    if (isAuthenticated() && !user) {
      refreshUser();
    }
  }, [user, refreshUser]);

  // User state checks
  const isUserAuthenticated = isAuthenticated();
  const isUserAdmin = checkIsAdmin();
  const isUserVerified = checkIsVerified();
  const userRole = getRole();
  const verificationStatus = userService.getVerificationStatus();
  const isProfileComplete = userService.isProfileComplete();

  return {
    // User data
    user,
    loading,
    error,
    
    // User state
    isAuthenticated: isUserAuthenticated,
    isAdmin: isUserAdmin,
    isVerified: isUserVerified,
    userRole,
    verificationStatus,
    isProfileComplete,
    
    // User methods
    refreshUser,
    updateProfile,
    updateLocationPreferences,
    registerFCMToken,
    deleteAccount,
    linkProvider,
    
    // User info helpers
    userId: user?._id || null,
    userName: user?.name || null,
    userEmail: user?.email || null,
    userPhone: user?.phNo || null,
    authProvider: user?.authProvider || null
  };
};

export default useUser;
