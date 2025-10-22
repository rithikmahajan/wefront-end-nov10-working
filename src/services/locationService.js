/**
 * Location & Currency Service
 * Handles user location preferences and currency settings
 * Last Updated: October 19, 2025
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001/api';

// ===========================
// Country & Currency Mapping
// ===========================

export const SUPPORTED_COUNTRIES = {
  IN: { name: 'India', currency: 'INR', symbol: '₹' },
  US: { name: 'United States', currency: 'USD', symbol: '$' },
  GB: { name: 'United Kingdom', currency: 'GBP', symbol: '£' },
  CA: { name: 'Canada', currency: 'CAD', symbol: '$' },
  AU: { name: 'Australia', currency: 'AUD', symbol: '$' }
};

export const DEFAULT_COUNTRY = 'IN';
export const DEFAULT_CURRENCY = 'INR';

// ===========================
// Location Detection
// ===========================

/**
 * Detect country from address
 * @param {string} country - Country name or code
 * @returns {Object} Location info
 */
export function detectLocationFromAddress(country) {
  if (!country) {
    return {
      country: DEFAULT_COUNTRY,
      currency: DEFAULT_CURRENCY
    };
  }
  
  const countryLower = country.toLowerCase().trim();
  
  const countryMap = {
    'in': 'IN',
    'india': 'IN',
    'us': 'US',
    'usa': 'US',
    'united states': 'US',
    'united states of america': 'US',
    'gb': 'GB',
    'uk': 'GB',
    'united kingdom': 'GB',
    'ca': 'CA',
    'canada': 'CA',
    'au': 'AU',
    'australia': 'AU'
  };
  
  const countryCode = countryMap[countryLower] || DEFAULT_COUNTRY;
  const countryData = SUPPORTED_COUNTRIES[countryCode];
  
  return {
    country: countryCode,
    currency: countryData.currency,
    countryName: countryData.name,
    currencySymbol: countryData.symbol
  };
}

/**
 * Get user's location preference from localStorage
 * @returns {Object} Location preference
 */
export function getLocalLocationPreference() {
  const country = localStorage.getItem('yoraa_preferred_country') || DEFAULT_COUNTRY;
  const currency = localStorage.getItem('yoraa_preferred_currency') || DEFAULT_CURRENCY;
  const countryData = SUPPORTED_COUNTRIES[country];
  
  return {
    country,
    currency,
    countryName: countryData?.name || 'India',
    currencySymbol: countryData?.symbol || '₹'
  };
}

/**
 * Save location preference to localStorage
 * @param {string} country - Country code
 * @param {string} currency - Currency code
 */
export function saveLocalLocationPreference(country, currency) {
  localStorage.setItem('yoraa_preferred_country', country);
  localStorage.setItem('yoraa_preferred_currency', currency);
  localStorage.setItem('yoraa_location_updated_at', new Date().toISOString());
  console.log('💾 Location preference saved:', { country, currency });
}

// ===========================
// API Integration
// ===========================

/**
 * Update location preference on backend
 * @param {string} country - Country code or name
 * @param {string} currency - Currency code (optional)
 * @returns {Promise<Object>} Result
 */
export async function updateLocationPreference(country, currency = null) {
  try {
    console.log('🌍 Updating location preference...', { country, currency });
    
    const token = localStorage.getItem('authToken') || 
                  localStorage.getItem('token') || 
                  localStorage.getItem('yoraa_auth_token');
    
    if (!token) {
      // Save locally for guest users
      const location = detectLocationFromAddress(country);
      saveLocalLocationPreference(location.country, currency || location.currency);
      return { success: true, data: { location } };
    }
    
    const response = await fetch(`${API_BASE_URL}/user/update-location`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ country, currency })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update location');
    }
    
    // Save locally as well
    if (data.data?.location) {
      saveLocalLocationPreference(
        data.data.location.country,
        data.data.location.currency
      );
    }
    
    console.log('✅ Location preference updated');
    return data;
  } catch (error) {
    console.error('❌ Location update error:', error);
    throw error;
  }
}

/**
 * Get location preference from backend
 * Auto-detects from address if available
 * @returns {Promise<Object>} Location preference
 */
export async function getLocationPreference() {
  try {
    console.log('🌍 Fetching location preference from backend...');
    
    const token = localStorage.getItem('authToken') || 
                  localStorage.getItem('token') || 
                  localStorage.getItem('yoraa_auth_token');
    
    if (!token) {
      throw new Error('Authentication required to fetch location preferences');
    }
    
    const response = await fetch(`${API_BASE_URL}/user/location-preference`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to get location');
    }
    
    // Save locally for faster access
    if (data.data) {
      saveLocalLocationPreference(data.data.country, data.data.currency);
    }
    
    console.log('✅ Location preference fetched from backend:', data.data);
    return data;
  } catch (error) {
    console.error('❌ Location fetch error:', error);
    throw error;
  }
}

// ===========================
// Currency Formatting
// ===========================

/**
 * Format price with currency symbol
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency code (optional)
 * @returns {string} Formatted price
 */
export function formatPrice(amount, currency = null) {
  const currencyCode = currency || getLocalLocationPreference().currency;
  const countryData = Object.values(SUPPORTED_COUNTRIES).find(
    c => c.currency === currencyCode
  );
  
  const symbol = countryData?.symbol || '₹';
  
  // Format with commas for thousands
  const formatted = amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  
  return `${symbol}${formatted}`;
}

/**
 * Convert price between currencies using backend API
 * @param {number} amount - Amount to convert
 * @param {string} fromCurrency - Source currency
 * @param {string} toCurrency - Target currency
 * @returns {Promise<number>} Converted amount
 */
export async function convertCurrency(amount, fromCurrency, toCurrency) {
  // If same currency, no conversion needed
  if (fromCurrency === toCurrency) {
    return amount;
  }

  try {
    console.log(`🔄 Converting ${amount} from ${fromCurrency} to ${toCurrency}...`);
    
    const response = await fetch(`${API_BASE_URL}/currency/convert`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount,
        fromCurrency,
        toCurrency
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Currency conversion failed');
    }

    console.log(`✅ Converted: ${data.data.convertedAmount} ${toCurrency}`);
    return data.data.convertedAmount;
  } catch (error) {
    console.error('❌ Currency conversion error:', error);
    throw new Error('Failed to convert currency. Please try again.');
  }
}

/**
 * DEPRECATED: Mock exchange rates - no longer used
 * Use convertCurrency() which calls backend API
 */
const DEPRECATED_MOCK_RATES = {
  'INR_USD': 0.012,
  'INR_GBP': 0.0095,
  'INR_CAD': 0.016,
  'INR_AUD': 0.018,
  'USD_INR': 83.0,
  'USD_GBP': 0.79,
  'USD_CAD': 1.35,
  'USD_AUD': 1.52,
  'GBP_INR': 105.0,
  'GBP_USD': 1.27,
  'CAD_INR': 62.0,
  'AUD_INR': 55.0
};
// NOTE: Above rates are deprecated - use convertCurrency() async function instead

// ===========================
// Location-based Features
// ===========================

/**
 * Check if international shipping is available
 * @param {string} country - Country code
 * @returns {boolean} True if shipping available
 */
export function isInternationalShippingAvailable(country) {
  // For now, only India is supported
  return country === 'IN';
}

/**
 * Get estimated delivery time based on country
 * @param {string} country - Country code
 * @returns {string} Delivery estimate
 */
export function getDeliveryEstimate(country) {
  const estimates = {
    'IN': '3-5 business days',
    'US': '7-10 business days',
    'GB': '7-10 business days',
    'CA': '7-10 business days',
    'AU': '10-14 business days'
  };
  
  return estimates[country] || '7-10 business days';
}

/**
 * Get shipping cost based on country
 * @param {string} country - Country code
 * @param {number} cartTotal - Cart total amount in INR
 * @returns {number} Shipping cost in local currency
 */
export function getShippingCost(country, cartTotal) {
  const shippingRates = {
    'IN': cartTotal >= 999 ? 0 : 99,  // Free shipping above ₹999
    'US': 1500,  // $18 (₹1500)
    'GB': 1200,  // £12 (₹1200)
    'CA': 1300,  // CAD $16 (₹1300)
    'AU': 1400   // AUD $20 (₹1400)
  };
  
  const shippingInINR = shippingRates[country] || 99;
  
  // Convert to local currency
  const localPref = getLocalLocationPreference();
  if (localPref.currency !== 'INR') {
    return convertCurrency(shippingInINR, 'INR', localPref.currency);
  }
  
  return shippingInINR;
}

// ===========================
// Export all functions
// ===========================

export default {
  // Constants
  SUPPORTED_COUNTRIES,
  DEFAULT_COUNTRY,
  DEFAULT_CURRENCY,
  
  // Location Detection
  detectLocationFromAddress,
  getLocalLocationPreference,
  saveLocalLocationPreference,
  
  // API Integration
  updateLocationPreference,
  getLocationPreference,
  
  // Currency Formatting
  formatPrice,
  convertCurrency,
  
  // Location-based Features
  isInternationalShippingAvailable,
  getDeliveryEstimate,
  getShippingCost
};
