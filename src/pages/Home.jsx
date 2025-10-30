import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import fastDelivery from "../assets/export.png";
import transfer from "../assets/exhange.png";
import customerSupport from "../assets/onlineMeet.png";
import { categoryAPI } from "../services/apiEndpoints";
import { useAllRecommendations } from "../hooks/useRecommendations";
import RecommendationSection from "../components/RecommendationSection";
import RecommendationProductCard from "../components/RecommendationProductCard";

const Home = () => {
  // Fetch all recommendations
  const { data: recommendations, loading: loadingRecommendations } = useAllRecommendations(10);

  return (
    <div className="max-h-full w-full relative z-0 ">
      {/* New Arrivals Section */}
      <RecommendationSection
        title="New Arrivals"
        subtitle="Fresh picks just for you"
        icon="📦"
        products={recommendations.newArrivals}
        loading={loadingRecommendations}
        ProductCardComponent={RecommendationProductCard}
      />

      {/* Trending Now Section */}
      <RecommendationSection
        title="Trending Now"
        subtitle="What everyone's buying"
        icon="🔥"
        products={recommendations.trending}
        loading={loadingRecommendations}
        ProductCardComponent={RecommendationProductCard}
      />

      {/* You Might Also Like Section */}
      <RecommendationSection
        title="You Might Also Like"
        subtitle="Handpicked recommendations"
        icon="💡"
        products={recommendations.forYou}
        loading={loadingRecommendations}
        ProductCardComponent={RecommendationProductCard}
      />

      {/* Others Also Bought Section */}
      <RecommendationSection
        title="Others Also Bought"
        subtitle="Popular choices"
        icon="🛍️"
        products={recommendations.frequentlyBought}
        loading={loadingRecommendations}
        ProductCardComponent={RecommendationProductCard}
      />

      {/* Sale Component */}
      <SaleComponent />
     
<div className="flex flex-col items-center sm:flex-row justify-between gap-8 mt-16 px-4 mx-6">
  <div className="flex items-center gap-2">
    <div className="w-12 h-12 flex justify-center">
      <img
        className="w-full h-full object-contain"
        src={fastDelivery}
        alt="fastDelivery"
      />
    </div>
    <div className="flex flex-col text-center">
      <h2 className="text-lg font-medium">GLOBAL SHIPPING</h2>
      <p className="text-sm font-light text-gray-500">
        We offer fast and reliable free shipping <br /> options both within India,
        ensuring your <br /> order reaches you in a timely manner.
      </p>
    </div>
  </div>
  <div className="flex items-center gap-2">
    <div className="w-12 h-12 flex justify-center">
      <img
        className="w-full h-full object-contain"
        src={transfer}
        alt="transfer"
      />
    </div>
    <div className="flex flex-col text-center">
      <h2 className="text-lg font-medium">RISK-FREE PURCHASE</h2>
      <p className="text-sm font-light text-gray-500">
        We offer 4 days to exchange or return <br /> your product, ensuring a
        seamless <br /> shopping experience for our valued <br /> customers.
      </p>
    </div>
  </div>
  <div className="flex items-center gap-2">
    <div className="w-12 h-12 flex justify-center">
      <img
        className="w-full h-full object-contain"
        src={customerSupport}
        alt="customerSupport"
      />
    </div>
    <div className="flex flex-col text-center">
      <h2 className="text-lg font-medium">ONLINE ASSISTANCE</h2>
      <p className="text-sm font-light text-gray-500">
        Our friendly and knowledgeable customer <br /> support team is available
        to assist you <br /> with any queries.
      </p>
    </div>
  </div>
</div>
    </div>
  );
};

const SaleComponent = () => {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingSubcategories, setLoadingSubcategories] = useState(false);
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchSubcategories(selectedCategory);
    }
  }, [selectedCategory]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await categoryAPI.getAll();
      const categoriesData = response.data?.data || response.data || [];
      setCategories(categoriesData);
      
      // Set first category as selected by default
      if (categoriesData.length > 0) {
        setSelectedCategory(categoriesData[0]._id || categoriesData[0].id);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubcategories = async (categoryId) => {
    try {
      setLoadingSubcategories(true);
      const response = await categoryAPI.getSubcategories();
      const allSubcategories = response.data?.data || response.data || [];
      
      // Filter subcategories for the selected category
      const filtered = allSubcategories.filter(
        sub => sub.categoryId === categoryId || sub.category === categoryId
      );
      
      setSubcategories(filtered);
    } catch (error) {
      console.error("Error fetching subcategories:", error);
      setSubcategories([]);
    } finally {
      setLoadingSubcategories(false);
    }
  };

  const handleCategoryClick = (categoryId) => {
    setSelectedCategory(categoryId);
  };

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = 400;
      const currentScroll = scrollContainerRef.current.scrollLeft;
      const targetScroll = direction === 'left' 
        ? currentScroll - scrollAmount 
        : currentScroll + scrollAmount;
      
      scrollContainerRef.current.scrollTo({
        left: targetScroll,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="my-8 sm:my-12 px-4 sm:px-6 md:px-8 lg:px-16">
       <div className="flex items-center justify-between">
        <h3 className="text-xl sm:text-2xl text-[#CA3327] font-medium">Sale</h3>
        <div className="flex gap-2 sm:gap-5 items-center">
          <button 
            onClick={() => scroll('left')}
            className="hover:opacity-70 transition-opacity"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M10.1592 13.9999C9.86049 13.9999 9.56649 13.8832 9.33316 13.6592L2.67383 6.99989L9.33316 0.340559C9.79049 -0.116775 10.5278 -0.116775 10.9852 0.340559C11.4425 0.797892 11.4425 1.53523 10.9852 1.99256L5.97316 6.99989L10.9805 12.0072C11.4378 12.4646 11.4378 13.2019 10.9805 13.6592C10.7518 13.8832 10.4532 13.9999 10.1592 13.9999Z" fill="#111111"/>
            </svg>
          </button>
          <button 
            onClick={() => scroll('right')}
            className="hover:opacity-70 transition-opacity"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3.01488 13.6592C2.55754 13.2019 2.55754 12.4646 3.01488 12.0072L8.02221 6.99989L3.01488 1.99256C2.55754 1.53523 2.55754 0.797892 3.01488 0.340559C3.47221 -0.116775 4.20954 -0.116775 4.66688 0.340559L11.3262 6.99989L4.66688 13.6592C4.43821 13.8832 4.13954 13.9999 3.84087 13.9999C3.54221 13.9999 3.24821 13.8832 3.01488 13.6592Z" fill="#111111"/>
            </svg>
          </button>
        </div>
      </div>
     
      <div className="flex flex-wrap gap-3 sm:gap-4 mb-4 border-b border-[#CDCDCD] overflow-x-auto pb-2">
        {loading ? (
          <div className="flex space-x-4">
            <span className="text-gray-400 text-sm">Loading categories...</span>
          </div>
        ) : categories.length > 0 ? (
          categories.map((category) => (
            <span
              key={category._id || category.id}
              onClick={() => handleCategoryClick(category._id || category.id)}
              className={`cursor-pointer pb-2 transition-colors whitespace-nowrap text-sm sm:text-base ${
                selectedCategory === (category._id || category.id)
                  ? 'text-black border-b-2 border-black font-medium'
                  : 'text-[#767676] hover:text-black'
              }`}
            >
              {category.name || category.title}
            </span>
          ))
        ) : (
          <span className="text-gray-400 text-sm">No categories available</span>
        )}
      </div>
      <div 
        ref={scrollContainerRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide mt-2 pb-4"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {loadingSubcategories ? (
          <div className="w-full text-center py-8">
            <span className="text-gray-400 text-sm">Loading subcategories...</span>
          </div>
        ) : subcategories.length > 0 ? (
          subcategories.map((subcategory) => (
            <SaleCard 
              key={subcategory._id || subcategory.id}
              label={subcategory.name || subcategory.title}
              imageUrl={subcategory.imageUrl || subcategory.image}
              subcategoryId={subcategory._id || subcategory.id}
              categoryName={categories.find(c => (c._id || c.id) === selectedCategory)?.name}
            />
          ))
        ) : (
          <div className="w-full text-center py-8">
            <span className="text-gray-400 text-sm">No subcategories available for this category</span>
          </div>
        )}
      </div>
    </div>
  );
};

function SaleCard({ label, imageUrl, subcategoryId, categoryName }) {
  const navigate = useNavigate();
  
  const handleClick = () => {
    navigate(`/products?subcategoryId=${subcategoryId}&subcategoryName=${label}&category=${categoryName}`);
  };
  
  // Don't render if there's no image
  if (!imageUrl) {
    return null;
  }
  
  return (
    <div 
      onClick={handleClick}
      className="flex-shrink-0 w-64 sm:w-80 flex flex-col relative group overflow-hidden rounded-lg cursor-pointer"
    >
      <img 
        className="w-full h-64 sm:h-80 object-cover transition-transform duration-300 group-hover:scale-105" 
        src={imageUrl} 
        alt={label}
      />
      <button className="px-3 py-2 sm:px-4 sm:py-2 rounded-2xl bg-white text-black text-center text-xs sm:text-sm font-medium absolute bottom-4 sm:bottom-8 left-4 sm:left-6 hover:bg-black hover:text-white transition-colors shadow-md capitalize">
        {label}
      </button>
    </div>
  );
}

SaleCard.propTypes = {
  label: PropTypes.string.isRequired,
  imageUrl: PropTypes.string,
  subcategoryId: PropTypes.string.isRequired,
  categoryName: PropTypes.string,
};

export default Home;
