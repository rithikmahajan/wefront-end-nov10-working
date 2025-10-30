import axios from 'axios';

// Base API URL - Get from environment variables
// Prioritizes production API if in production mode
const getApiUrl = () => {
  const env = import.meta.env.MODE;
  
  if (env === 'development') {
    // Local development - connect to local backend running on port 8001
    return import.meta.env.VITE_API_URL || 'http://localhost:8001/api';
  } else {
    // Production - yoraa.in connects to api.yoraa.in.net
    return import.meta.env.VITE_API_URL || 'https://api.yoraa.in.net/api';
  }
};

const API_URL = getApiUrl();

// Only log in development mode
if (import.meta.env.DEV) {
  console.log('🌐 Environment:', import.meta.env.MODE);
  console.log('🔗 Connecting to API:', API_URL);
}

// Create axios instance with default configuration
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
  withCredentials: true, // ✅ FIXED: Enable credentials for CORS (cookies, auth headers)
  
  // Transform response to handle non-JSON responses
  transformResponse: [
    function (data) {
      // If data is already an object, return it
      if (typeof data === 'object' && data !== null) {
        return data;
      }
      
      // If data is a string, try to parse it as JSON
      if (typeof data === 'string') {
        try {
          return JSON.parse(data);
        } catch (error) {
          // If parsing fails, check if it looks like a token or plain text response
          console.warn('⚠️ Received non-JSON response:', data.substring(0, 100));
          console.warn('⚠️ Parse error:', error.message);
          
          // If it looks like a JWT token (contains dots), wrap it
          if (data.includes('.') && data.split('.').length === 3) {
            return { token: data };
          }
          
          // Otherwise, return as plain text message
          return { message: data };
        }
      }
      
      // Return data as-is for other types
      return data;
    }
  ]
});

// Request interceptor - Add auth token to all requests
api.interceptors.request.use(
  (config) => {
    // Try multiple token storage keys for backward compatibility
    const token = localStorage.getItem('token') || 
                  localStorage.getItem('authToken') || 
                  localStorage.getItem('yoraa_auth_token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request in development
    if (import.meta.env.DEV) {
      console.log('📤 API Request:', config.method?.toUpperCase(), config.url);
      if (token) {
        console.log('🔑 Token:', token.substring(0, 20) + '...');
      } else {
        console.log('⚠️ No token found');
      }
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log('📥 API Response:', response.status, response.config.url);
    }
    return response;
  },
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      
      // Handle 401 - Unauthorized (Token expired or invalid)
      if (status === 401) {
        console.warn('⚠️ Unauthorized - Token expired or invalid');
        
        // Clear all token variations
        localStorage.removeItem('token');
        localStorage.removeItem('authToken');
        localStorage.removeItem('yoraa_auth_token');
        localStorage.removeItem('user');
        localStorage.removeItem('userData');
        localStorage.removeItem('yoraa_user');
        
        // Redirect to login page (avoid loop)
        if (window.location.pathname !== '/login' && 
            window.location.pathname !== '/signup' &&
            !window.location.pathname.startsWith('/auth/')) {
          console.log('🔄 Redirecting to login...');
          window.location.href = '/login';
        }
      }
      
      // Handle other errors
      console.error('❌ API Error:', status, data?.message || error.message);
    } else if (error.request) {
      console.error('❌ Network Error:', error.message);
    } else {
      console.error('❌ Error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// Helper function to handle API errors
export const handleApiError = (error) => {
  if (error.response) {
    const { status, data } = error.response;
    
    switch (status) {
      case 400:
        return data?.message || 'Bad Request. Please check your input.';
      case 401:
        return 'Session expired. Please login again.';
      case 403:
        return 'You do not have permission to perform this action.';
      case 404:
        return 'Resource not found.';
      case 500:
        return 'Server error. Please try again later.';
      default:
        return data?.message || 'An error occurred. Please try again.';
    }
  } else if (error.request) {
    return 'Network error. Please check your internet connection.';
  } else {
    return error.message || 'An unexpected error occurred.';
  }
};

export default api;
