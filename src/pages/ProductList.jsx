import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import FilterSidebar from "../components/FilterSidebar";
import { useProductFilter } from "../hooks/useProductFilter";

const ProductList = () => {
  const [searchParams] = useSearchParams();
  const [gridColumns, setGridColumns] = useState(3);
  const [showFilters, setShowFilters] = useState(false);

  const subcategoryId = searchParams.get('subcategoryId');
  const subcategoryName = searchParams.get('subcategoryName');
  const categoryName = searchParams.get('category');

  // Use the product filter hook with subcategory
  // This will automatically load products for the subcategory
  const {
    products,
    pagination,
    appliedFilters,
    loading,
    error,
    updateFilters, // New method for updating multiple filters at once
    goToPage,
    nextPage,
    prevPage
  } = useProductFilter({
    subcategory: subcategoryId
  });

  // Handle filter changes from sidebar
  const handleFilterChange = (newFilters) => {
    console.log('🔍 Applying filters:', newFilters);
    
    // Use updateFilters to apply all changes at once
    updateFilters({
      filters: newFilters.filters || appliedFilters.filters || {},
      priceMin: newFilters.priceMin,
      priceMax: newFilters.priceMax,
      sort: newFilters.sort,
      subcategory: subcategoryId // Keep the current subcategory
    });
  };

  const getGridClass = () => {
    switch(gridColumns) {
      case 3: return "grid-cols-2 sm:grid-cols-3";
      case 4: return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4";
      case 5: return "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5";
      default: return "grid-cols-2 sm:grid-cols-3";
    }
  };

  const toggleFilters = () => {
    setShowFilters(!showFilters);
  };

  // Count active filters
  const getActiveFilterCount = () => {
    let count = 0;
    if (appliedFilters.filters) {
      Object.values(appliedFilters.filters).forEach(filterArray => {
        if (Array.isArray(filterArray)) {
          count += filterArray.length;
        }
      });
    }
    if (appliedFilters.sort) count++;
    if (appliedFilters.priceMin || appliedFilters.priceMax) count++;
    return count;
  };

  const activeFilterCount = getActiveFilterCount();

  return (
    <div className="max-h-full w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mx-4 sm:mx-6 md:mx-8 mb-4 gap-3">
        <h3 className="text-base sm:text-lg md:text-xl font-medium">
          {subcategoryName || 'All Products'} ({loading ? '...' : pagination.totalItems || products.length})
          {categoryName && <span className="text-xs sm:text-sm text-gray-500 ml-2">in {categoryName}</span>}
        </h3>
        <div className="flex gap-2 sm:gap-3 flex-wrap sm:flex-nowrap">
          <div className="hidden sm:flex gap-1 border border-black px-1 py-1 rounded-lg">
            {/* 4 columns */}
            <button onClick={() => setGridColumns(4)} className={gridColumns === 4 ? "bg-black px-2 py-1 rounded-xl" : ""}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" className="sm:w-5 sm:h-5" viewBox="0 0 22 22" fill="none">
                <rect x="1.54688" y="1.5" width="5.16247" height="19" stroke={gridColumns === 4 ? "white" : "black"}/>
                <rect x="8.94141" y="1.5" width="5.16247" height="19" stroke={gridColumns === 4 ? "white" : "black"}/>
                <rect x="16.3359" y="1.5" width="5.16247" height="19" stroke={gridColumns === 4 ? "white" : "black"}/>
              </svg>
            </button>
            {/* 5 columns */}
            <button onClick={() => setGridColumns(5)} className={gridColumns === 5 ? "bg-black px-2 py-1 rounded-xl" : ""}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" className="sm:w-5 sm:h-5" viewBox="0 0 22 22" fill="none">
                <rect x="1.5" y="1.5" width="5" height="5" stroke={gridColumns === 5 ? "white" : "black"}/>
                <rect x="8.5" y="1.5" width="5" height="5" stroke={gridColumns === 5 ? "white" : "black"}/>
                <rect x="15.5" y="1.5" width="5" height="5" stroke={gridColumns === 5 ? "white" : "black"}/>
                <rect x="1.5" y="8.5" width="5" height="5" stroke={gridColumns === 5 ? "white" : "black"}/>
                <rect x="8.5" y="8.5" width="5" height="5" stroke={gridColumns === 5 ? "white" : "black"}/>
                <rect x="15.5" y="8.5" width="5" height="5" stroke={gridColumns === 5 ? "white" : "black"}/>
                <rect x="1.5" y="15.5" width="5" height="5" stroke={gridColumns === 5 ? "white" : "black"}/>
                <rect x="8.5" y="15.5" width="5" height="5" stroke={gridColumns === 5 ? "white" : "black"}/>
                <rect x="15.5" y="15.5" width="5" height="5" stroke={gridColumns === 5 ? "white" : "black"}/>
              </svg>
            </button>
            {/* 3 columns */}
            <button onClick={() => setGridColumns(3)} className={gridColumns === 3 ? "bg-black px-2 py-1 rounded-xl" : ""}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" className="sm:w-5 sm:h-5" viewBox="0 0 22 22" fill="none">
                <rect x="1.5" y="1.5" width="5.16247" height="8.33334" stroke={gridColumns === 3 ? "white" : "black"}/>
                <rect x="8.89453" y="1.5" width="5.16247" height="8.33334" stroke={gridColumns === 3 ? "white" : "black"}/>
                <rect x="16.2891" y="1.5" width="5.16247" height="8.33334" stroke={gridColumns === 3 ? "white" : "black"}/>
                <rect x="1.5" y="12.1665" width="5.16247" height="8.33334" stroke={gridColumns === 3 ? "white" : "black"}/>
                <rect x="8.89453" y="12.1665" width="5.16247" height="8.33334" stroke={gridColumns === 3 ? "white" : "black"}/>
                <rect x="16.2891" y="12.1665" width="5.16247" height="8.33334" stroke={gridColumns === 3 ? "white" : "black"}/>
              </svg>
            </button>
          </div>
          <button 
            onClick={toggleFilters}
            className="text-xs sm:text-sm flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors relative"
          >
            <p>Filters</p>
            {activeFilterCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-black text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold">
                {activeFilterCount}
              </span>
            )}
            <div className={`transform transition-transform ${showFilters ? 'rotate-180' : ''}`}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" className="sm:w-6 sm:h-6" viewBox="0 0 25 24" fill="none">
                <path d="M21.9883 8.25H10.9883M5.73828 8.25H3.98828" stroke="#111111" strokeWidth="1.5"/>
                <path d="M8.48828 6C8.19281 6 7.90023 6.0582 7.62724 6.17127C7.35426 6.28434 7.10622 6.45008 6.89729 6.65901C6.68836 6.86794 6.52263 7.11598 6.40955 7.38896C6.29648 7.66194 6.23828 7.95453 6.23828 8.25C6.23828 8.54547 6.29648 8.83806 6.40955 9.11104C6.52263 9.38402 6.68836 9.63206 6.89729 9.84099C7.10622 10.0499 7.35426 10.2157 7.62724 10.3287C7.90023 10.4418 8.19281 10.5 8.48828 10.5C9.08502 10.5 9.65731 10.2629 10.0793 9.84099C10.5012 9.41903 10.7383 8.84674 10.7383 8.25C10.7383 7.65326 10.5012 7.08097 10.0793 6.65901C9.65731 6.23705 9.08502 6 8.48828 6Z" stroke="#111111" strokeWidth="1.5"/>
                <path d="M3.98828 15.75H14.7383M19.7383 15.75H21.9883" stroke="#111111" strokeWidth="1.5"/>
                <path d="M17.4883 13.5C16.8915 13.5 16.3192 13.7371 15.8973 14.159C15.4753 14.581 15.2383 15.1533 15.2383 15.75C15.2383 16.3467 15.4753 16.919 15.8973 17.341C16.3192 17.7629 16.8915 18 17.4883 18C18.085 18 18.6573 17.7629 19.0793 17.341C19.5012 16.919 19.7383 16.3467 19.7383 15.75C19.7383 15.1533 19.5012 14.581 19.0793 14.159C18.6573 13.7371 18.085 13.5 17.4883 13.5Z" stroke="#111111" strokeWidth="1.5"/>
              </svg>
            </div>
          </button>
        </div>
      </div>

      {/* Main Content: Sidebar + Products */}
      <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 mx-3 sm:mx-4 md:mx-5 lg:mx-6">
        {/* Filter Sidebar - Mobile Overlay */}
        {showFilters && (
          <div 
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-50 animate-fadeIn" 
            onClick={toggleFilters}
          >
            <div 
              className="absolute right-0 top-0 h-full w-full max-w-sm bg-white shadow-2xl animate-slideInRight overflow-y-auto" 
              onClick={(e) => e.stopPropagation()}
            >
              <FilterSidebar 
                onFilterChange={handleFilterChange}
                appliedFilters={appliedFilters}
                onClose={toggleFilters}
              />
            </div>
          </div>
        )}
        
        {/* Desktop Sidebar - Only show when filters are toggled */}
        {showFilters && (
          <div className="hidden lg:block w-full lg:w-1/5 transition-all duration-300">
            <FilterSidebar 
              onFilterChange={handleFilterChange}
              appliedFilters={appliedFilters}
              onClose={toggleFilters}
            />
          </div>
        )}

        {/* Products Grid */}
        <div className={`w-full transition-all duration-300 ${showFilters ? 'lg:w-4/5' : 'lg:w-full'}`}>
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="flex flex-col items-center gap-3">
                <svg className="animate-spin h-10 w-10 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="text-gray-500">Loading products...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex justify-center items-center h-64">
              <div className="text-center">
                <p className="text-red-500 text-lg mb-2">⚠️ {error}</p>
                <p className="text-gray-500">Please select a subcategory from the menu above.</p>
              </div>
            </div>
          ) : products.length === 0 ? (
            <div className="flex justify-center items-center h-64">
              <div className="text-center">
                <p className="text-gray-500 text-lg">No products found in this subcategory.</p>
              </div>
            </div>
          ) : (
            <div className={`grid ${getGridClass()} gap-8 p-5 rounded-lg shadow-[0px_4px_16px_rgba(17,17,26,0.1),_0px_8px_24px_rgba(17,17,26,0.1),_0px_16px_56px_rgba(17,17,26,0.1)]`}>
              {products.map((product) => {
                // Prepare image URLs array
                const imgUrl = product.images && product.images.length > 0
                  ? product.images.map(img => img.url || img)
                  : [product.image || product.imageUrl || product.subCategoryId?.imageUrl || ''];
                
                // Get product name
                const name = product.productName || product.name || product.title || 'Product';
                
                // Get price
                const price = product.sizes?.[0]?.salePrice || product.price || product.salePrice || 0;
                
                // Get product ID
                const id = product._id || product.id || product.itemId;
                
                // Get first available size (if any)
                const size = product.sizes && product.sizes.length > 0 ? product.sizes[0].size : null;
                
                return (
                  <div key={id} className="col-span-1">
                    <ProductCard 
                      imgUrl={imgUrl}
                      name={name}
                      price={price}
                      id={id}
                      size={size}
                      product={product}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {!loading && !error && products.length > 0 && pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-8 pb-8">
              <button 
                disabled={!pagination.hasPrev}
                onClick={prevPage}
                className="px-4 py-2 border border-black rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-black hover:text-white transition-colors"
              >
                Previous
              </button>
              
              <div className="flex items-center gap-2">
                {/* Page numbers */}
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  const pageNum = i + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => goToPage(pageNum)}
                      className={`px-3 py-1 border rounded ${
                        pagination.currentPage === pageNum 
                          ? 'bg-black text-white' 
                          : 'border-black hover:bg-gray-100'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                {pagination.totalPages > 5 && (
                  <>
                    <span>...</span>
                    <button
                      onClick={() => goToPage(pagination.totalPages)}
                      className={`px-3 py-1 border rounded ${
                        pagination.currentPage === pagination.totalPages 
                          ? 'bg-black text-white' 
                          : 'border-black hover:bg-gray-100'
                      }`}
                    >
                      {pagination.totalPages}
                    </button>
                  </>
                )}
              </div>

              <button 
                disabled={!pagination.hasNext}
                onClick={nextPage}
                className="px-4 py-2 border border-black rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-black hover:text-white transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductList;