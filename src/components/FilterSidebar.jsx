/**
 * FilterSidebar Component - Dynamic filters from backend
 * NO STATIC/FALLBACK DATA - All filters loaded from backend API
 * Created: October 19, 2025
 */

import { useState, useEffect } from 'react';
import { useFilters } from '../hooks/useFilters';

function FilterSidebar({ 
  onFilterChange, 
  appliedFilters = {},
  onClose 
}) {
  const { filters, priceSettings, sortOptions, loading, error } = useFilters();
  const [selectedFilters, setSelectedFilters] = useState(appliedFilters.filters || {});
  const [priceRange, setPriceRange] = useState({
    min: appliedFilters.priceMin || priceSettings.minPrice,
    max: appliedFilters.priceMax || priceSettings.maxPrice
  });
  const [selectedSort, setSelectedSort] = useState(appliedFilters.sort || '');

  // Update local state when appliedFilters change
  useEffect(() => {
    setSelectedFilters(appliedFilters.filters || {});
    setPriceRange({
      min: appliedFilters.priceMin || priceSettings.minPrice,
      max: appliedFilters.priceMax || priceSettings.maxPrice
    });
    setSelectedSort(appliedFilters.sort || '');
  }, [appliedFilters, priceSettings]);

  // Handle checkbox change for filters
  const handleFilterChange = (filterKey, value, checked) => {
    const currentValues = selectedFilters[filterKey] || [];
    const newValues = checked
      ? [...currentValues, value]
      : currentValues.filter(v => v !== value);
    
    const newFilters = {
      ...selectedFilters,
      [filterKey]: newValues.length > 0 ? newValues : undefined
    };
    
    // Remove undefined values
    Object.keys(newFilters).forEach(key => {
      if (newFilters[key] === undefined) {
        delete newFilters[key];
      }
    });
    
    setSelectedFilters(newFilters);
    onFilterChange({ 
      filters: newFilters,
      priceMin: priceRange.min,
      priceMax: priceRange.max,
      sort: selectedSort
    });
  };

  // Handle price range change
  const handlePriceChange = () => {
    onFilterChange({
      filters: selectedFilters,
      priceMin: priceRange.min || priceSettings.minPrice,
      priceMax: priceRange.max || priceSettings.maxPrice,
      sort: selectedSort
    });
  };

  // Handle sort change
  const handleSortChange = (sortKey) => {
    setSelectedSort(sortKey);
    onFilterChange({
      filters: selectedFilters,
      priceMin: priceRange.min,
      priceMax: priceRange.max,
      sort: sortKey
    });
  };

  // Clear all filters
  const handleClearAll = () => {
    setSelectedFilters({});
    setPriceRange({
      min: priceSettings.minPrice,
      max: priceSettings.maxPrice
    });
    setSelectedSort('');
    onFilterChange({ 
      filters: {}, 
      priceMin: null, 
      priceMax: null,
      sort: null
    });
  };

  if (loading) {
    return (
      <div className="w-full lg:w-1/5 bg-white p-4 sm:p-6 shadow-lg overflow-y-auto h-full">
        <div className="flex justify-center items-center h-32">
          <div className="flex flex-col items-center gap-2">
            <svg className="animate-spin h-8 w-8 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="text-sm text-gray-500">Loading filters...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full lg:w-1/5 bg-white p-4 sm:p-6 shadow-lg overflow-y-auto h-full">
        <div className="text-center text-red-500 p-4">
          <p className="text-sm mb-2">⚠️ Failed to load filters</p>
          <p className="text-xs text-gray-500">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full lg:w-1/5 bg-white p-4 sm:p-6 shadow-lg overflow-y-auto h-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold">Filters</h3>
        <button 
          onClick={onClose}
          className="lg:hidden flex items-center gap-1 hover:bg-gray-100 p-2 rounded transition-colors"
          aria-label="Close filters"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      {/* Filter Content */}
      <div className="space-y-6">
        {/* Clear Filters Button */}
        <button 
          onClick={handleClearAll}
          className="text-sm font-semibold hover:text-red-500 transition-colors w-full text-left px-2 py-1 hover:bg-red-50 rounded"
        >
          CLEAR ALL FILTERS
        </button>

        {/* Price Range Filter */}
        {priceSettings && (
          <div className="border-b border-gray-200 pb-4">
            <h4 className="font-semibold text-sm mb-3">
              Price Range ({priceSettings.currencySymbol || '₹'})
            </h4>
            <div className="space-y-3">
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  placeholder="Min"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  min={priceSettings.minPrice}
                  max={priceSettings.maxPrice}
                />
                <span className="text-sm text-gray-500">to</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  min={priceSettings.minPrice}
                  max={priceSettings.maxPrice}
                />
              </div>
              <button 
                onClick={handlePriceChange}
                className="w-full text-sm font-semibold border-2 border-black px-4 py-2 rounded-lg hover:bg-black hover:text-white transition-colors"
              >
                Apply Price Filter
              </button>
              <p className="text-xs text-gray-500">
                Available range: {priceSettings.currencySymbol}{priceSettings.minPrice} - {priceSettings.currencySymbol}{priceSettings.maxPrice}
              </p>
            </div>
          </div>
        )}

        {/* Sort Options */}
        {sortOptions && sortOptions.length > 0 && (
          <div className="border-b border-gray-200 pb-4">
            <h4 className="font-semibold text-sm mb-3">Sort by</h4>
            <div className="space-y-2">
              {sortOptions.map(option => (
                <button 
                  key={option.key} 
                  onClick={() => handleSortChange(option.key)}
                  className="w-full text-left text-sm cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
                >
                  <span 
                    className={`text-sm uppercase ${
                      selectedSort === option.key 
                        ? 'font-bold underline decoration-solid' 
                        : 'font-light'
                    }`}
                  >
                    {option.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Dynamic Filters from Backend */}
        {filters && filters.length > 0 ? (
          filters
            .sort((a, b) => a.priority - b.priority)
            .map(filter => (
              <div key={filter._id} className="border-b border-gray-200 pb-4">
                <h4 className="font-semibold text-sm mb-3 capitalize">
                  {filter.key}
                </h4>
                <div className="space-y-2">
                  {filter.values
                    .sort((a, b) => a.priority - b.priority)
                    .map(value => {
                      const isSelected = (selectedFilters[filter.key] || []).includes(value.name);
                      return (
                        <button
                          key={value.name}
                          onClick={() => handleFilterChange(filter.key, value.name, !isSelected)}
                          className="flex items-center gap-3 text-sm cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors w-full text-left"
                        >
                          {/* Show color swatch for color filters */}
                          {filter.key === 'color' && value.code && (
                            <div 
                              className="w-3 h-3 rounded-sm border border-gray-300 flex-shrink-0"
                              style={{ backgroundColor: value.code }}
                            />
                          )}
                          <span 
                            className={`text-sm uppercase ${
                              isSelected 
                                ? 'font-bold underline decoration-solid' 
                                : 'font-light'
                            }`}
                          >
                            {value.name}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            ))
        ) : (
          <div className="text-center text-gray-500 text-sm py-8">
            No filters available
          </div>
        )}

        {/* View Results Button - Only show on mobile */}
        <div className="flex justify-center items-center pt-4 lg:hidden sticky bottom-0 bg-white py-4 border-t border-gray-200">
          <button 
            onClick={onClose}
            className="w-full text-sm font-bold bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors shadow-lg"
          >
            VIEW RESULTS
          </button>
        </div>
      </div>
    </div>
  );
}

FilterSidebar.propTypes = {
  onFilterChange: () => {},
  appliedFilters: {},
  onClose: () => {}
};

export default FilterSidebar;
