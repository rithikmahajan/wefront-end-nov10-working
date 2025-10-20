import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { categoryAPI } from '../services/apiEndpoints';

const CategoryDropdown = ({ categoryName, onCategorySelect }) => {
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isVisible, setIsVisible] = useState(false);

  const fetchSubcategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch all categories
      const categoriesResponse = await categoryAPI.getAll();
      const categories = categoriesResponse.data?.data || categoriesResponse.data || [];
      
      // Find the matching category
      const category = categories.find(
        cat => cat.name.toLowerCase() === categoryName.toLowerCase()
      );

      if (category && category._id) {
        // Fetch all subcategories from API
        const subcategoriesResponse = await categoryAPI.getSubcategories();
        
        // Handle different response structures
        const allSubcategories = Array.isArray(subcategoriesResponse.data) 
          ? subcategoriesResponse.data 
          : subcategoriesResponse.data?.data || [];
        
        // Filter subcategories for this category
        const filteredSubcategories = allSubcategories.filter(
          sub => sub.categoryId === category._id
        );
        
        console.log(`✅ Fetched ${filteredSubcategories.length} subcategories for ${categoryName}:`, filteredSubcategories);
        setSubcategories(filteredSubcategories);
      } else {
        console.warn(`⚠️ Category "${categoryName}" not found in categories list`);
      }
    } catch (err) {
      console.error('❌ Error fetching subcategories:', err);
      setError('Failed to load subcategories');
    } finally {
      setLoading(false);
    }
  }, [categoryName]);

  useEffect(() => {
    if (isVisible && subcategories.length === 0) {
      fetchSubcategories();
    }
  }, [isVisible, fetchSubcategories, subcategories.length]);

  const handleMouseEnter = () => {
    setIsVisible(true);
  };

  const handleMouseLeave = () => {
    setIsVisible(false);
  };

  const handleSubcategoryClick = (subcategory) => {
    if (onCategorySelect) {
      onCategorySelect(categoryName, subcategory);
    }
  };

  return (
    <div 
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <li className="hover:text-[#909090] hover:cursor-pointer">
        {categoryName}
      </li>

      {/* Dropdown Menu */}
      {isVisible && (
        <div className="absolute top-full left-0 mt-2 w-64 bg-white shadow-xl rounded-lg z-50 border border-gray-200 max-h-96 overflow-y-auto">
          {loading && (
            <div className="px-4 py-3 text-gray-500 text-sm flex items-center gap-2">
              <svg className="animate-spin h-4 w-4 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Loading subcategories...
            </div>
          )}

          {error && (
            <div className="px-4 py-3 text-red-500 text-sm">
              {error}
            </div>
          )}

          {!loading && !error && subcategories.length === 0 && (
            <div className="px-4 py-3 text-gray-500 text-sm">
              No subcategories available
            </div>
          )}

          {!loading && !error && subcategories.length > 0 && (
            <ul className="py-2">
              <li className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase">
                Shop by {categoryName}
              </li>
              {subcategories.map((subcategory) => (
                <li
                  key={subcategory._id}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm transition-colors capitalize"
                  onClick={() => handleSubcategoryClick(subcategory)}
                >
                  {subcategory.name}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

CategoryDropdown.propTypes = {
  categoryName: PropTypes.string.isRequired,
  onCategorySelect: PropTypes.func
};

export default CategoryDropdown;
