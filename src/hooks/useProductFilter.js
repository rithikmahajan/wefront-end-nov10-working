/**
 * useProductFilter Hook - Manages product filtering with backend API
 * NO STATIC/FALLBACK DATA - All data from backend API
 * Created: October 19, 2025
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import filterService from '../services/filterService';

/**
 * Custom hook for filtering products
 * @param {Object} initialFilters - Initial filter state
 * @returns {Object} Product filtering state and methods
 */
export function useProductFilter(initialFilters = {}) {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalItems: 0,
    hasNext: false,
    hasPrev: false,
    limit: 20
  });
  const [appliedFilters, setAppliedFilters] = useState({
    filters: {},
    priceMin: null,
    priceMax: null,
    sort: null,
    search: null,
    category: null,
    subcategory: null,
    ...initialFilters
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const isInitialMount = useRef(true);
  const prevSubcategoryRef = useRef(initialFilters.subcategory);

  /**
   * Filter products based on current filters
   */
  const filterProducts = useCallback(async (filters = appliedFilters, page = 1) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔍 Filtering products with:', { ...filters, page });
      
      const data = await filterService.filterProducts({
        ...filters,
        page,
        limit: 20
      });
      
      console.log('✅ Filter results:', data);
      
      setProducts(data.items || []);
      setPagination(data.pagination || {
        currentPage: page,
        totalPages: 0,
        totalItems: 0,
        hasNext: false,
        hasPrev: false,
        limit: 20
      });
      setAppliedFilters(data.appliedFilters || filters);
    } catch (err) {
      console.error('❌ Failed to filter products:', err);
      setError(err.message || 'Failed to load products');
      setProducts([]);
      setPagination({
        currentPage: 1,
        totalPages: 0,
        totalItems: 0,
        hasNext: false,
        hasPrev: false,
        limit: 20
      });
    } finally {
      setLoading(false);
    }
  }, [appliedFilters]);

  /**
   * Update a specific filter
   * @param {string} filterKey - Filter key (e.g., 'color', 'size')
   * @param {Array} values - Selected values
   */
  const updateFilter = useCallback((filterKey, values) => {
    const newFilters = {
      ...appliedFilters,
      filters: {
        ...appliedFilters.filters,
        [filterKey]: values
      }
    };
    
    setAppliedFilters(newFilters);
    filterProducts(newFilters, 1); // Reset to page 1
  }, [appliedFilters, filterProducts]);

  /**
   * Update price range
   * @param {number} min - Minimum price
   * @param {number} max - Maximum price
   */
  const updatePriceRange = useCallback((min, max) => {
    const newFilters = {
      ...appliedFilters,
      priceMin: min,
      priceMax: max
    };
    
    setAppliedFilters(newFilters);
    filterProducts(newFilters, 1);
  }, [appliedFilters, filterProducts]);

  /**
   * Update sort option
   * @param {string} sort - Sort key (price_asc, price_desc, newest, etc.)
   */
  const updateSort = useCallback((sort) => {
    const newFilters = {
      ...appliedFilters,
      sort
    };
    
    setAppliedFilters(newFilters);
    filterProducts(newFilters, pagination.currentPage);
  }, [appliedFilters, pagination.currentPage, filterProducts]);

  /**
   * Update search query
   * @param {string} search - Search query
   */
  const updateSearch = useCallback((search) => {
    const newFilters = {
      ...appliedFilters,
      search
    };
    
    setAppliedFilters(newFilters);
    filterProducts(newFilters, 1);
  }, [appliedFilters, filterProducts]);

  /**
   * Update category filter
   * @param {string} category - Category ID
   */
  const updateCategory = useCallback((category) => {
    const newFilters = {
      ...appliedFilters,
      category
    };
    
    setAppliedFilters(newFilters);
    filterProducts(newFilters, 1);
  }, [appliedFilters, filterProducts]);

  /**
   * Update subcategory filter
   * @param {string} subcategory - Subcategory ID
   */
  const updateSubcategory = useCallback((subcategory) => {
    const newFilters = {
      ...appliedFilters,
      subcategory
    };
    
    setAppliedFilters(newFilters);
    filterProducts(newFilters, 1);
  }, [appliedFilters, filterProducts]);

  /**
   * Update multiple filters at once
   * @param {Object} filters - Object containing filters, priceMin, priceMax, sort, etc.
   */
  const updateFilters = useCallback((filters) => {
    const newFilters = {
      ...appliedFilters,
      ...filters
    };
    
    setAppliedFilters(newFilters);
    filterProducts(newFilters, 1);
  }, [appliedFilters, filterProducts]);

  /**
   * Clear all filters
   */
  const clearFilters = useCallback(() => {
    const emptyFilters = {
      filters: {},
      priceMin: null,
      priceMax: null,
      sort: null,
      search: null,
      category: null,
      subcategory: null
    };
    
    setAppliedFilters(emptyFilters);
    filterProducts(emptyFilters, 1);
  }, [filterProducts]);

  /**
   * Go to specific page
   * @param {number} page - Page number
   */
  const goToPage = useCallback((page) => {
    if (page >= 1 && page <= pagination.totalPages) {
      filterProducts(appliedFilters, page);
    }
  }, [appliedFilters, pagination.totalPages, filterProducts]);

  /**
   * Go to next page
   */
  const nextPage = useCallback(() => {
    if (pagination.hasNext) {
      goToPage(pagination.currentPage + 1);
    }
  }, [pagination, goToPage]);

  /**
   * Go to previous page
   */
  const prevPage = useCallback(() => {
    if (pagination.hasPrev) {
      goToPage(pagination.currentPage - 1);
    }
  }, [pagination, goToPage]);

  /**
   * Initial load - only if subcategory is provided
   * Re-run when subcategory changes
   */
  useEffect(() => {
    // On initial mount, load products if subcategory exists
    if (isInitialMount.current && initialFilters.subcategory) {
      isInitialMount.current = false;
      filterProducts(initialFilters, 1);
      return;
    }
    
    // On subsequent renders, only reload if subcategory actually changed
    if (!isInitialMount.current && 
        initialFilters.subcategory && 
        initialFilters.subcategory !== prevSubcategoryRef.current) {
      prevSubcategoryRef.current = initialFilters.subcategory;
      filterProducts({ ...appliedFilters, subcategory: initialFilters.subcategory }, 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFilters.subcategory]); // Re-run when subcategory changes

  return {
    // Data
    products,
    pagination,
    appliedFilters,
    loading,
    error,
    
    // Filter methods
    updateFilter,
    updateFilters, // New method to update multiple filters at once
    updatePriceRange,
    updateSort,
    updateSearch,
    updateCategory,
    updateSubcategory,
    clearFilters,
    
    // Pagination methods
    goToPage,
    nextPage,
    prevPage,
    
    // Reload
    reload: () => filterProducts(appliedFilters, pagination.currentPage)
  };
}

export default useProductFilter;
