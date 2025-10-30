import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router";
import ProductCard from "../components/ProductCard";
import { productAPI } from "../services/apiEndpoints";

function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Fetch search results when query changes
  const fetchSearchResults = useCallback(async (query) => {
    if (!query || query.trim().length === 0) {
      setSearchResults([]);
      setHasSearched(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setHasSearched(true);
      
      console.log(`🔍 Searching for: "${query}"`);
      const response = await productAPI.search(query);
      console.log('📦 Search API Response:', response);
      
      // Handle different response structures
      // Backend returns: { data: [...products], pagination: {...} }
      const results = response.data?.data?.data || response.data?.data || response.data || [];
      
      console.log(`✅ Search results for "${query}":`, results.length, "items found");
      console.log('First result sample:', results[0]);
      
      setSearchResults(results);
    } catch (err) {
      console.error("❌ Error searching products:", err);
      console.error("Error details:", err.response?.data);
      setError(err.response?.data?.message || "Failed to search products. Please try again.");
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load search results on mount if query exists in URL
  useEffect(() => {
    const query = searchParams.get("q");
    if (query) {
      setSearchQuery(query);
      fetchSearchResults(query);
    }
  }, [searchParams, fetchSearchResults]);

  // Real-time search as user types (with debouncing)
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery.trim()) {
        // Update URL with search query
        setSearchParams({ q: searchQuery.trim() });
        fetchSearchResults(searchQuery.trim());
      } else {
        // Clear results if search is empty
        setSearchResults([]);
        setHasSearched(false);
      }
    }, 300); // 300ms debounce delay

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, fetchSearchResults, setSearchParams]);

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  // Handle search submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchParams({ q: searchQuery.trim() });
      fetchSearchResults(searchQuery.trim());
    }
  };

  // Handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearchSubmit(e);
    }
  };

  return (
    <div className="px-4 sm:px-6 md:px-8 min-h-screen">
      <h1 className="my-6 sm:my-8 text-center font-bold text-xl sm:text-2xl">SEARCH OUR SITE</h1>
      
      {/* Search Bar */}
      <form onSubmit={handleSearchSubmit} className="flex justify-center items-center gap-2 sm:gap-3 mb-6 sm:mb-8 px-2">
        <button type="submit" className="cursor-pointer flex-shrink-0">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            className="sm:w-6 sm:h-6"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M21.0002 21L16.6572 16.657M16.6572 16.657C17.4001 15.9141 17.9894 15.0321 18.3914 14.0615C18.7935 13.0909 19.0004 12.0506 19.0004 11C19.0004 9.94936 18.7935 8.90905 18.3914 7.93842C17.9894 6.96779 17.4001 6.08585 16.6572 5.34296C15.9143 4.60007 15.0324 4.01078 14.0618 3.60874C13.0911 3.20669 12.0508 2.99976 11.0002 2.99976C9.9496 2.99976 8.90929 3.20669 7.93866 3.60874C6.96803 4.01078 6.08609 4.60007 5.34321 5.34296C3.84288 6.84329 3 8.87818 3 11C3 13.1217 3.84288 15.1566 5.34321 16.657C6.84354 18.1573 8.87842 19.0002 11.0002 19.0002C13.122 19.0002 15.1569 18.1573 16.6572 16.657Z"
              stroke="black"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <div className="border-b border-black pb-1 flex-1 max-w-md">
          <input
            className="text-black border-none placeholder-black outline-none focus:outline-none bg-transparent w-full py-1 text-sm sm:text-base"
            placeholder="Search for products..."
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            onKeyPress={handleKeyPress}
          />
        </div>
      </form>

      {/* Search Results Section */}
      <div className="mb-6 sm:mb-8 px-2">
        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
            <p className="mt-4 text-gray-600 text-sm sm:text-base">Searching...</p>
          </div>
        ) : error ? (
          <div className="text-center text-red-600 text-sm sm:text-base px-4">
            <p>{error}</p>
          </div>
        ) : hasSearched && searchQuery ? (
          <>
            <h3 className="mb-4 font-semibold text-center text-sm sm:text-base px-4">
              {searchResults.length > 0 
                ? `SEARCH RESULTS FOR "${searchQuery.toUpperCase()}"` 
                : `NO RESULTS FOUND FOR "${searchQuery.toUpperCase()}"`}
            </h3>
            {searchResults.length > 0 && (
              <p className="mb-6 sm:mb-8 text-center text-gray-600 text-xs sm:text-sm">
                Found {searchResults.length} {searchResults.length === 1 ? "product" : "products"}
              </p>
            )}
          </>
        ) : (
          <div className="text-center text-gray-600 text-sm sm:text-base">
            <p>Enter a search term to find products</p>
          </div>
        )}
      </div>

      {/* Product Cards Grid */}
      {searchResults.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 px-2 sm:px-4 pb-8 sm:pb-12">
          {searchResults.map((product) => (
            <ProductCard
              key={product._id || product.id}
              id={product._id || product.id}
              imgUrl={product.images || product.imgUrl || [product.image] || []}
              name={product.productName || product.name || product.title || "Unnamed Product"}
              price={product.sizes?.[0]?.regularPrice || product.price || product.salePrice || 0}
              size={product.sizes?.[0]?.size || product.size || "M"}
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {hasSearched && searchResults.length === 0 && !loading && !error && (
        <div className="text-center py-8 sm:py-12 px-4">
          <svg
            className="mx-auto h-16 w-16 sm:h-24 sm:w-24 text-gray-400 mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No products found</h3>
          <p className="text-gray-600 text-sm sm:text-base">
            Try searching with different keywords or check your spelling
          </p>
        </div>
      )}
    </div>
  );
}

export default Search;