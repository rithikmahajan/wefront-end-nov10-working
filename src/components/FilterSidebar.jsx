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
      <div className="w-1/5 bg-white p-4 shadow-lg overflow-y-auto">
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
      <div className="w-1/5 bg-white p-4 shadow-lg overflow-y-auto">
        <div className="text-center text-red-500 p-4">
          <p className="text-sm mb-2">⚠️ Failed to load filters</p>
          <p className="text-xs text-gray-500">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-1/5 bg-white p-4 shadow-lg overflow-y-auto max-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <button 
          onClick={onClose}
          className="flex items-center gap-2 hover:bg-gray-100 p-1 rounded transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
            <g clipPath="url(#clip0_4253_15831)">
              <path d="M15 19.5L7.5 12L15 4.5" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </g>
            <defs>
              <clipPath id="clip0_4253_15831">
                <rect width="24" height="24" fill="white"/>
              </clipPath>
            </defs>
          </svg>
          <span className="text-sm font-medium">Close Filters</span>
        </button>
      </div>

      {/* Filter Content */}
      <div className="space-y-5">
        {/* Clear Filters Button */}
        <button 
          onClick={handleClearAll}
          className="text-sm font-medium hover:text-red-500 transition-colors w-full text-left"
        >
          CLEAR FILTERS
        </button>

        {/* Price Range Filter */}
        {priceSettings && (
          <div>
            <h4 className="font-medium text-xs mb-2">
              Price Range ({priceSettings.currencySymbol || '₹'})
            </h4>
            <div className="space-y-2">
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  placeholder="Min"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                  className="w-full px-2 py-1 border rounded text-xs"
                  min={priceSettings.minPrice}
                  max={priceSettings.maxPrice}
                />
                <span className="text-xs">to</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                  className="w-full px-2 py-1 border rounded text-xs"
                  min={priceSettings.minPrice}
                  max={priceSettings.maxPrice}
                />
              </div>
              <button 
                onClick={handlePriceChange}
                className="w-full text-xs font-semibold border border-black px-4 py-1 hover:bg-black hover:text-white transition-colors"
              >
                Apply
              </button>
              <p className="text-xs text-gray-500">
                Range: {priceSettings.currencySymbol}{priceSettings.minPrice} - {priceSettings.currencySymbol}{priceSettings.maxPrice}
              </p>
            </div>
          </div>
        )}

        {/* Sort Options */}
        {sortOptions && sortOptions.length > 0 && (
          <div>
            <h4 className="font-medium text-xs mb-2">Sort by</h4>
            <div className="space-y-2">
              {sortOptions.map(option => (
                <label key={option.key} className="flex items-center text-xs cursor-pointer hover:bg-gray-50 p-1 rounded">
                  <input
                    type="radio"
                    name="sort"
                    checked={selectedSort === option.key}
                    onChange={() => handleSortChange(option.key)}
                    className="mr-2"
                  />
                  <span className="text-xs">{option.label}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Dynamic Filters from Backend */}
        {filters && filters.length > 0 ? (
          filters
            .sort((a, b) => a.priority - b.priority)
            .map(filter => (
              <div key={filter._id}>
                <h4 className="font-medium text-xs mb-2 capitalize">
                  {filter.key}
                </h4>
                <div className="space-y-2">
                  {filter.values
                    .sort((a, b) => a.priority - b.priority)
                    .map(value => (
                      <label 
                        key={value.name} 
                        className="flex items-center gap-2 text-xs cursor-pointer hover:bg-gray-50 p-1 rounded"
                      >
                        <input
                          type="checkbox"
                          checked={(selectedFilters[filter.key] || []).includes(value.name)}
                          onChange={(e) => handleFilterChange(filter.key, value.name, e.target.checked)}
                        />
                        {/* Show color swatch for color filters */}
                        {filter.key === 'color' && value.code && (
                          <div 
                            className="w-3 h-3 rounded-sm border border-gray-300"
                            style={{ backgroundColor: value.code }}
                          />
                        )}
                        <span className="text-xs">{value.name}</span>
                      </label>
                    ))}
                </div>
              </div>
            ))
        ) : (
          <div className="text-center text-gray-500 text-xs py-4">
            No filters available
          </div>
        )}

        {/* View Results Button */}
        <div className="flex justify-center items-center pt-4">
          <button 
            onClick={onClose}
            className="text-xs font-semibold border border-black px-4 py-2 hover:bg-black hover:text-white transition-colors"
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
