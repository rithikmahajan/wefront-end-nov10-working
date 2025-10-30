import { useRef } from 'react';
import PropTypes from 'prop-types';

const RecommendationSection = ({ 
  title, 
  subtitle, 
  icon,
  products, 
  loading, 
  error,
  ProductCardComponent
}) => {
  const scrollContainerRef = useRef(null);

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const scrollAmount = 400; // Scroll by 400px
      const currentScroll = container.scrollLeft;
      const targetScroll = direction === 'left' 
        ? currentScroll - scrollAmount 
        : currentScroll + scrollAmount;
      
      container.scrollTo({
        left: targetScroll,
        behavior: 'smooth'
      });
    }
  };
  
  if (loading) {
    return (
      <section className="my-8 sm:my-12 px-4 sm:px-6 md:px-8 lg:px-16">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-medium text-gray-800 flex items-center gap-2">
              {icon && <span className="text-2xl">{icon}</span>}
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
            )}
          </div>
        </div>
        <div className="flex gap-4 overflow-hidden">
          {[...Array(4)].map((_, index) => (
            <div 
              key={index} 
              className="flex-shrink-0 w-64 sm:w-80 bg-gray-200 rounded-lg animate-pulse"
              style={{ height: '400px' }}
            />
          ))}
        </div>
      </section>
    );
  }
  
  if (error) {
    return (
      <section className="my-8 sm:my-12 px-4 sm:px-6 md:px-8 lg:px-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-medium text-gray-800 flex items-center gap-2">
            {icon && <span className="text-2xl">{icon}</span>}
            {title}
          </h2>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600">Unable to load products. Please try again later.</p>
        </div>
      </section>
    );
  }
  
  if (!products || products.length === 0) {
    return null; // Don't show section if no products
  }
  
  return (
    <section className="my-8 sm:my-12 px-4 sm:px-6 md:px-8 lg:px-16">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-medium text-gray-800 flex items-center gap-2">
            {icon && <span className="text-2xl">{icon}</span>}
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        
        {/* Arrow Navigation */}
        <div className="flex gap-2 sm:gap-5 items-center">
          <button 
            onClick={() => scroll('left')}
            className="hover:opacity-70 hover:scale-110 transition-all duration-200 p-2 rounded-full hover:bg-gray-100"
            aria-label="Scroll left"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M10.1592 13.9999C9.86049 13.9999 9.56649 13.8832 9.33316 13.6592L2.67383 6.99989L9.33316 0.340559C9.79049 -0.116775 10.5278 -0.116775 10.9852 0.340559C11.4425 0.797892 11.4425 1.53523 10.9852 1.99256L5.97316 6.99989L10.9805 12.0072C11.4378 12.4646 11.4378 13.2019 10.9805 13.6592C10.7518 13.8832 10.4532 13.9999 10.1592 13.9999Z" fill="#111111"/>
            </svg>
          </button>
          <button 
            onClick={() => scroll('right')}
            className="hover:opacity-70 hover:scale-110 transition-all duration-200 p-2 rounded-full hover:bg-gray-100"
            aria-label="Scroll right"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3.01488 13.6592C2.55754 13.2019 2.55754 12.4646 3.01488 12.0072L8.02221 6.99989L3.01488 1.99256C2.55754 1.53523 2.55754 0.797892 3.01488 0.340559C3.47221 -0.116775 4.20954 -0.116775 4.66688 0.340559L11.3262 6.99989L4.66688 13.6592C4.43821 13.8832 4.13954 13.9999 3.84087 13.9999C3.54221 13.9999 3.24821 13.8832 3.01488 13.6592Z" fill="#111111"/>
            </svg>
          </button>
        </div>
      </div>
      
      {/* Product Grid */}
      <div 
        ref={scrollContainerRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide pb-4"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {products.map((product) => (
          <ProductCardComponent 
            key={product._id} 
            product={product}
            imgUrl={product.images?.[0]?.url || product.imageUrl}
            name={product.productName}
            price={product.sizes?.[0]?.salePrice || product.sizes?.[0]?.regularPrice || 0}
            id={product._id}
          />
        ))}
      </div>
    </section>
  );
};

RecommendationSection.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  icon: PropTypes.string,
  products: PropTypes.arrayOf(PropTypes.object),
  loading: PropTypes.bool,
  error: PropTypes.string,
  ProductCardComponent: PropTypes.elementType.isRequired,
};

export default RecommendationSection;
