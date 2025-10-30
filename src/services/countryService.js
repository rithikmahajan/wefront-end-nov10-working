import { configAPI } from './apiEndpoints';

/**
 * Country Service
 * Handles fetching and managing country codes from backend
 */

/**
 * Fetch all country codes from backend
 * @returns {Promise<Array>} Array of country code objects
 * @throws {Error} If backend API fails
 */
export const getCountryCodes = async () => {
  try {
    console.log('Fetching country codes from backend...');
    const response = await configAPI.getCountryCodes();
    
    // axios returns response.data, so we need to check response.data.success
    if (response.data && response.data.success && response.data.data) {
      console.log(`✅ Successfully fetched ${response.data.data.length} countries`);
      return response.data.data;
    }
    
    throw new Error('Invalid response format from backend');
  } catch (error) {
    console.error('Failed to fetch country codes:', error);
    throw error;
  }
};

/**
 * Get a specific country by code
 * @param {string} countryCode - ISO country code (e.g., 'IN', 'US')
 * @returns {Promise<Object|null>} Country object or null if not found
 */
export const getCountryByCode = async (countryCode) => {
  try {
    const countries = await getCountryCodes();
    return countries.find(country => country.code === countryCode) || null;
  } catch (error) {
    console.error('Error getting country by code:', error);
    throw error;
  }
};

/**
 * Search countries by name
 * @param {string} searchTerm - Search term
 * @returns {Promise<Array>} Filtered array of countries
 */
export const searchCountries = async (searchTerm) => {
  try {
    const countries = await getCountryCodes();
    const term = searchTerm.toLowerCase();
    return countries.filter(country => 
      country.name.toLowerCase().includes(term) ||
      country.dialCode.includes(term)
    );
  } catch (error) {
    console.error('Error searching countries:', error);
    throw error;
  }
};

/**
 * Clear the cache (useful for forcing a refresh)
 */
export const clearCountryCache = () => {
  console.log('Cache clearing not implemented - countries fetched fresh each time');
};

/**
 * Get default country (India)
 * @returns {Promise<Object>} Default country object
 */
export const getDefaultCountry = async () => {
  try {
    const country = await getCountryByCode('IN');
    if (country) {
      return country;
    }
    throw new Error('Default country (IN) not found in backend data');
  } catch (error) {
    console.error('Error getting default country:', error);
    throw error;
  }
};

export default {
  getCountryCodes,
  getCountryByCode,
  searchCountries,
  clearCountryCache,
  getDefaultCountry
};
