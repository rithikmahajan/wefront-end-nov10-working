/**
 * Custom React Hooks for Session Management
 * Provides easy-to-use hooks for session management in React components
 * Last Updated: October 19, 2025
 */

import { useState, useEffect, useCallback } from 'react';
import {
  initializeSession,
  getSessionType,
  isAuthenticated,
  getUserData,
  getAuthToken,
  handleLogout as logoutSession,
  SESSION_TYPES
} from '../services/sessionService';
import {
  getLocationPreference,
  updateLocationPreference as updateLocation,
  getLocalLocationPreference,
  formatPrice
} from '../services/locationService';

/**
 * Hook for session management
 * @returns {Object} Session state and methods
 */
export function useSession() {
  const [session, setSession] = useState({
    loading: true,
    authenticated: false,
    sessionType: SESSION_TYPES.GUEST,
    user: null,
    guestSessionId: null
  });

  useEffect(() => {
    const sessionInfo = initializeSession();
    setSession({
      loading: false,
      ...sessionInfo
    });
  }, []);

  const refresh = useCallback(() => {
    const sessionInfo = initializeSession();
    setSession({
      loading: false,
      ...sessionInfo
    });
  }, []);

  return {
    ...session,
    isGuest: session.sessionType === SESSION_TYPES.GUEST,
    isAuthenticated: session.authenticated,
    refresh
  };
}

/**
 * Hook for authentication state
 * @returns {Object} Auth state and methods
 */
export function useAuth() {
  const [auth, setAuth] = useState({
    loading: true,
    isAuthenticated: false,
    user: null,
    token: null
  });

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = useCallback(() => {
    const authenticated = isAuthenticated();
    const user = authenticated ? getUserData() : null;
    const token = authenticated ? getAuthToken() : null;

    setAuth({
      loading: false,
      isAuthenticated: authenticated,
      user,
      token
    });
  }, []);

  const logout = useCallback(async () => {
    await logoutSession();
    setAuth({
      loading: false,
      isAuthenticated: false,
      user: null,
      token: null
    });
  }, []);

  return {
    ...auth,
    refresh: checkAuth,
    logout
  };
}

/**
 * Hook for location and currency preferences
 * @returns {Object} Location state and methods
 */
export function useLocation() {
  const [location, setLocation] = useState(() => {
    // Initialize with local preference for instant display
    return {
      loading: true,
      ...getLocalLocationPreference()
    };
  });

  useEffect(() => {
    loadLocation();
  }, []);

  const loadLocation = useCallback(async () => {
    try {
      const result = await getLocationPreference();
      setLocation({
        loading: false,
        ...result.data
      });
    } catch (error) {
      console.error('Error loading location:', error);
      setLocation(prev => ({
        ...prev,
        loading: false
      }));
    }
  }, []);

  const updatePreference = useCallback(async (country, currency = null) => {
    try {
      const result = await updateLocation(country, currency);
      if (result.success && result.data?.location) {
        setLocation({
          loading: false,
          ...result.data.location
        });
      }
      return result;
    } catch (error) {
      console.error('Error updating location:', error);
      throw error;
    }
  }, []);

  const format = useCallback((amount) => {
    return formatPrice(amount, location.currency);
  }, [location.currency]);

  return {
    ...location,
    updatePreference,
    formatPrice: format,
    refresh: loadLocation
  };
}

/**
 * Hook for guest session ID
 * @returns {string} Guest session ID
 */
export function useGuestSession() {
  const { guestSessionId } = useSession();
  return guestSessionId;
}

/**
 * Hook to check if user is authenticated
 * @returns {boolean} True if authenticated
 */
export function useIsAuthenticated() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated;
}

/**
 * Hook to get current user data
 * @returns {Object|null} User object or null
 */
export function useCurrentUser() {
  const { user } = useAuth();
  return user;
}

/**
 * Hook for protected route
 * Redirects to login if not authenticated
 * @param {string} redirectTo - Path to redirect to if not authenticated
 * @returns {boolean} True if authenticated
 */
export function useProtectedRoute(redirectTo = '/login') {
  const { isAuthenticated, loading } = useAuth();
  const [shouldRedirect, setShouldRedirect] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      setShouldRedirect(true);
      // Store the current path for redirect after login
      sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
      window.location.href = redirectTo;
    }
  }, [loading, isAuthenticated, redirectTo]);

  return !shouldRedirect && isAuthenticated;
}

/**
 * Hook for session timer
 * Returns time since login
 * @returns {Object} Session timer info
 */
export function useSessionTimer() {
  const [duration, setDuration] = useState(0);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      setDuration(0);
      return;
    }

    const loginTime = localStorage.getItem('loginTimestamp');
    if (!loginTime) {
      return;
    }

    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - parseInt(loginTime)) / 1000);
      setDuration(elapsed);
    }, 1000);

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const formatDuration = useCallback(() => {
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    const seconds = duration % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  }, [duration]);

  return {
    duration,
    formatted: formatDuration()
  };
}

export default {
  useSession,
  useAuth,
  useLocation,
  useGuestSession,
  useIsAuthenticated,
  useCurrentUser,
  useProtectedRoute,
  useSessionTimer
};
