/**
 * Filter Service - Handles all filter-related API calls
 * Documentation: FILTERS_API_ENDPOINTS.md
 * Created: October 19, 2025
 * NO STATIC/FALLBACK DATA - All data from backend
 */

import api from './api';

class FilterService {
  
  /**
   * Get all active filters, price settings, and sort options
   * ⭐ RECOMMENDED: Use this as your primary filter data source
   * @returns {Promise<Object>} { filters, priceSettings, sortOptions }
   */
  async getActiveFilters() {
    try {
      const response = await api.get('/filters/public/active');
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to fetch filters');
      }
      
      return response.data.data;
    } catch (error) {
      console.error('❌ Error fetching active filters:', error);
      throw error;
    }
  }

  /**
   * Get price settings only
   * @returns {Promise<Object>} { minPrice, maxPrice, currency, currencySymbol }
   */
  async getPriceSettings() {
    try {
      const response = await api.get('/filters/public/price-settings');
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to fetch price settings');
      }
      
      return response.data.data;
    } catch (error) {
      console.error('❌ Error fetching price settings:', error);
      throw error;
    }
  }

  /**
   * Get all filters (alternative to public/active)
   * @returns {Promise<Array>} Array of filter objects
   */
  async getAllFilters() {
    try {
      const response = await api.get('/filters');
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error('❌ Error fetching all filters:', error);
      throw error;
    }
  }

  /**
   * Get filter by key (e.g., 'color', 'size', 'brand')
   * @param {string} key - Filter key
   * @returns {Promise<Object>} Filter object
   */
  async getFilterByKey(key) {
    try {
      const response = await api.get(`/filters/key/${key}`);
      return response.data;
    } catch (error) {
      console.error(`❌ Error fetching filter '${key}':`, error);
      throw error;
    }
  }

  /**
   * Get available sizes
   * @returns {Promise<Array>} Array of size strings
   */
  async getSizes() {
    try {
      const response = await api.get('/filters/sizes');
      return response.data.sizes || [];
    } catch (error) {
      console.error('❌ Error fetching sizes:', error);
      throw error;
    }
  }

  /**
   * Get available colors with hex codes
   * @returns {Promise<Array>} Array of color objects { name, code }
   */
  async getColors() {
    try {
      const response = await api.get('/filters/colors');
      return response.data.colors || [];
    } catch (error) {
      console.error('❌ Error fetching colors:', error);
      throw error;
    }
  }

  /**
   * Get available brands
   * @returns {Promise<Array>} Array of brand strings
   */
  async getBrands() {
    try {
      const response = await api.get('/filters/brands');
      return response.data.brands || [];
    } catch (error) {
      console.error('❌ Error fetching brands:', error);
      throw error;
    }
  }

  /**
   * Get price range (min/max from products)
   * @returns {Promise<Object>} { min, max, currency }
   */
  async getPriceRange() {
    try {
      const response = await api.get('/filters/price-range');
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching price range:', error);
      throw error;
    }
  }

  /**
   * Search and filter products
   * @param {Object} options - Filter options
   * @param {Object} options.filters - Filter criteria { color: ['Red'], size: ['M'] }
   * @param {Number} options.priceMin - Minimum price
   * @param {Number} options.priceMax - Maximum price
   * @param {String} options.sort - Sort option (price_asc, price_desc, newest, popularity, alphabetical)
   * @param {Number} options.page - Page number (default: 1)
   * @param {Number} options.limit - Items per page (default: 20)
   * @param {String} options.category - Category ID
   * @param {String} options.subcategory - Subcategory ID
   * @param {String} options.search - Search query
   * @returns {Promise<Object>} { items, pagination, appliedFilters, summary }
   */
  async filterProducts(options = {}) {
    try {
      const params = new URLSearchParams();
      
      // Add filters as JSON string
      if (options.filters && Object.keys(options.filters).length > 0) {
        // Remove empty arrays from filters
        const cleanFilters = Object.entries(options.filters).reduce((acc, [key, value]) => {
          if (Array.isArray(value) && value.length > 0) {
            acc[key] = value;
          }
          return acc;
        }, {});
        
        if (Object.keys(cleanFilters).length > 0) {
          params.append('filters', JSON.stringify(cleanFilters));
        }
      }
      
      // Add price range
      if (options.priceMin !== undefined && options.priceMin !== null && options.priceMin !== '') {
        params.append('priceMin', options.priceMin);
      }
      if (options.priceMax !== undefined && options.priceMax !== null && options.priceMax !== '') {
        params.append('priceMax', options.priceMax);
      }
      
      // Add sort
      if (options.sort) {
        params.append('sort', options.sort);
      }
      
      // Add pagination
      const page = options.page || 1;
      const limit = options.limit || 20;
      params.append('page', page);
      params.append('limit', limit);
      
      // Add category/subcategory
      if (options.category) {
        params.append('category', options.category);
      }
      if (options.subcategory) {
        params.append('subcategory', options.subcategory);
      }
      
      // Add search query
      if (options.search) {
        params.append('q', options.search);
      }
      
      const url = `/items/filtered?${params.toString()}`;
      console.log('🔍 Filtering products:', url);
      
      const response = await api.get(url);
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to filter products');
      }
      
      return response.data.data;
    } catch (error) {
      console.error('❌ Error filtering products:', error);
      throw error;
    }
  }

  /**
   * Search products by query
   * @param {string} query - Search query
   * @param {number} page - Page number (default: 1)
   * @param {number} limit - Items per page (default: 20)
   * @returns {Promise<Object>} { items, pagination }
   */
  async searchProducts(query, page = 1, limit = 20) {
    try {
      const params = new URLSearchParams({ query, page, limit });
      const response = await api.get(`/items/search?${params}`);
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Search failed');
      }
      
      return response.data.data;
    } catch (error) {
      console.error('❌ Error searching products:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new FilterService();
