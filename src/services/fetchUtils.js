/**
 * Fetch Utility with CORS support
 * Use this instead of raw fetch() to ensure credentials are sent
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 
  (import.meta.env.MODE === 'production' 
    ? 'https://api.yoraa.in.net/api' 
    : 'http://localhost:8001/api');

/**
 * Enhanced fetch with credentials for CORS
 * @param {string} url - API endpoint
 * @param {Object} options - Fetch options
 * @returns {Promise<Response>}
 */
export const fetchWithCredentials = async (url, options = {}) => {
  const defaultOptions = {
    credentials: 'include', // ✅ Enable credentials for CORS
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  // Add auth token if available
  const token = localStorage.getItem('token') || 
                localStorage.getItem('authToken') || 
                localStorage.getItem('yoraa_auth_token');
  
  if (token) {
    defaultOptions.headers['Authorization'] = `Bearer ${token}`;
  }

  const mergedOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  return fetch(url, mergedOptions);
};

/**
 * GET request with credentials
 */
export const get = async (endpoint) => {
  const response = await fetchWithCredentials(`${API_BASE_URL}${endpoint}`, {
    method: 'GET',
  });
  return response.json();
};

/**
 * POST request with credentials
 */
export const post = async (endpoint, data) => {
  const response = await fetchWithCredentials(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return response.json();
};

/**
 * PUT request with credentials
 */
export const put = async (endpoint, data) => {
  const response = await fetchWithCredentials(`${API_BASE_URL}${endpoint}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  return response.json();
};

/**
 * DELETE request with credentials
 */
export const del = async (endpoint) => {
  const response = await fetchWithCredentials(`${API_BASE_URL}${endpoint}`, {
    method: 'DELETE',
  });
  return response.json();
};

export { API_BASE_URL };
