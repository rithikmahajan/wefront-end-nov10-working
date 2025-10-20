/**
 * Session Context Provider
 * Provides session management throughout the app using React Context
 * Last Updated: October 19, 2025
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  initializeSession,
  handlePostLogin as sessionPostLogin,
  handleLogout as sessionLogout,
  SESSION_TYPES
} from '../services/sessionService';
import {
  getLocationPreference,
  updateLocationPreference,
  getLocalLocationPreference,
  formatPrice
} from '../services/locationService';

// Create context
const SessionContext = createContext(null);

/**
 * Session Provider Component
 * Wrap your app with this component to provide session management
 */
export function SessionProvider({ children }) {
  const [session, setSession] = useState({
    loading: true,
    authenticated: false,
    sessionType: SESSION_TYPES.GUEST,
    user: null,
    guestSessionId: null
  });

  const [location, setLocation] = useState(() => getLocalLocationPreference());

  // Initialize session on mount
  useEffect(() => {
    const sessionInfo = initializeSession();
    setSession({
      loading: false,
      ...sessionInfo
    });
    
    // Load location preference
    loadLocationPreference();
  }, []);

  const loadLocationPreference = useCallback(async () => {
    try {
      const result = await getLocationPreference();
      if (result.success && result.data) {
        setLocation(result.data);
      }
    } catch (error) {
      console.error('Error loading location preference:', error);
    }
  }, []);

  const refreshSession = useCallback(() => {
    const sessionInfo = initializeSession();
    setSession({
      loading: false,
      ...sessionInfo
    });
  }, []);

  const handleLogin = useCallback(async (token, user) => {
    // Handle post-login session transition
    await sessionPostLogin(token, user);
    
    // Refresh session state
    setSession({
      loading: false,
      authenticated: true,
      sessionType: SESSION_TYPES.AUTHENTICATED,
      user,
      guestSessionId: null
    });
    
    // Reload location preference
    await loadLocationPreference();
  }, [loadLocationPreference]);

  const handleLogout = useCallback(async () => {
    await sessionLogout();
    
    // Refresh session state
    const sessionInfo = initializeSession();
    setSession({
      loading: false,
      ...sessionInfo
    });
  }, []);

  const updateLocation = useCallback(async (country, currency = null) => {
    try {
      const result = await updateLocationPreference(country, currency);
      if (result.success && result.data?.location) {
        setLocation(result.data.location);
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

  const value = {
    // Session state
    ...session,
    isGuest: session.sessionType === SESSION_TYPES.GUEST,
    isAuthenticated: session.authenticated,
    
    // Location state
    location,
    
    // Methods
    refreshSession,
    handleLogin,
    handleLogout,
    updateLocation,
    formatPrice: format
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
}

/**
 * Hook to use session context
 * Must be used within SessionProvider
 */
export function useSessionContext() {
  const context = useContext(SessionContext);
  
  if (!context) {
    throw new Error('useSessionContext must be used within SessionProvider');
  }
  
  return context;
}

export default SessionProvider;
