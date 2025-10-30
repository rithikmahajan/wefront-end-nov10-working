import { useParams } from "react-router";
import { useRecommendations } from "../hooks/useRecommendations";
import RecommendationProductCard from "../components/RecommendationProductCard";

const Browse = () => {
  const { type } = useParams();
  
  // Map of recommendation types with their display information
  const recommendationTypes = {
    'new-arrivals': { 
      apiType: 'new-arrivals', 
      title: 'New Arrivals', 
      subtitle: 'Fresh picks just for you',
      icon: '🆕'
    },
    'trending': { 
      apiType: 'trending', 
      title: 'Trending Now', 
      subtitle: "What's hot right now",
      icon: '🔥'
    },
    'for-you': { 
      apiType: 'for-you', 
      title: 'For You', 
      subtitle: 'Handpicked recommendations just for you',
      icon: '✨'
    },
    'frequently-bought': { 
      apiType: 'frequently-bought', 
      title: 'Frequently Bought', 
      subtitle: 'Popular products our customers love',
      icon: '⭐'
    }
  };
  
  // Get the recommendation configuration or use default
  const config = recommendationTypes[type] || {
    apiType: 'new-arrivals',
    title: 'Browse More',
    subtitle: 'Discover amazing products',
    icon: '🛍️'
  };

  const { data: products, loading, error } = useRecommendations(config.apiType, { limit: 50 });

  // Debug logging
  console.log('Browse page debug:', {
    type,
    config,
    products,
    loading,
    error
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Oops! Something went wrong</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  console.log('Final render check:', { products, productsLength: products?.length });

  return (
    <div className="container mx-auto px-4 sm:px-6 md:px-8 py-8">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-4xl">{config.icon}</span>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
            {config.title}
          </h1>
        </div>
        <p className="text-gray-600 text-lg ml-14">{config.subtitle}</p>
      </div>

      {/* Products Grid */}
      {products && Array.isArray(products) && products.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
          {products.map((product) => (
            <RecommendationProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <p className="text-gray-600 text-lg mb-2">No products found</p>
          <p className="text-gray-500 text-sm">Check back later for new items in this category</p>
        </div>
      )}
    </div>
  );
};

export default Browse;
