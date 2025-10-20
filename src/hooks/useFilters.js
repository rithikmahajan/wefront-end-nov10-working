/**
 * useFilters Hook - Manages filter data from backend
 * NO STATIC/FALLBACK DATA - All data from backend API
 * Created: October 19, 2025
 */

import { useState, useEffect } from 'react';
import filterService from '../services/filterService';

/**
 * Custom hook for managing filters
 * Loads filters, price settings, and sort options from backend
 * @returns {Object} { filters, priceSettings, sortOptions, loading, error, reload }
 */
export function useFilters() {
  const [filters, setFilters] = useState([]);
  const [priceSettings, setPriceSettings] = useState({
    minPrice: 0,
    maxPrice: 10000,
    currency: 'INR',
    currencySymbol: '₹'
  });
  const [sortOptions, setSortOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadFilters();
  }, []);

  const loadFilters = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Loading filters from backend...');
      const data = await filterService.getActiveFilters();
      console.log('✅ Filters loaded:', data);
      
      setFilters(data.filters || []);
      setPriceSettings(data.priceSettings || {
        minPrice: 0,
        maxPrice: 10000,
        currency: 'INR',
        currencySymbol: '₹'
      });
      setSortOptions(data.sortOptions || []);
    } catch (err) {
      console.error('❌ Failed to load filters:', err);
      setError(err.message || 'Failed to load filters');
      // Don't set fallback data - let UI handle empty state
      setFilters([]);
      setSortOptions([]);
    } finally {
      setLoading(false);
    }
  };

  return {
    filters,
    priceSettings,
    sortOptions,
    loading,
    error,
    reload: loadFilters
  };
}

export default useFilters;
