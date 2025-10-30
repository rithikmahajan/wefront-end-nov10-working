import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { useDispatch } from "react-redux";
import { addToWishlist } from "../store/slices/wishlistSlice";
import { productAPI, cartAPI, wishlistAPI, reviewAPI } from "../services/apiEndpoints";
import { isAuthenticated } from "../utils/auth";
import { addToLocalWishlist } from "../utils/localWishlist";

const ProductDetail = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  
  // UI State
  const [expandedSection, setExpandedSection] = useState(null);
  const [wishlistStatus, setWishlistStatus] = useState(null); // 'success', 'error', or null


  // Fetch reviews for the product
  const fetchReviews = useCallback(async () => {
    if (!productId) return;

    try {
      setReviewsLoading(true);
      console.log('🔄 Fetching reviews for product:', productId);
      
      const response = await reviewAPI.getByProduct(productId);
      console.log('✅ Reviews API Response:', response);
      
      const reviewsData = response.data?.data || response.data || response || [];
      setReviews(Array.isArray(reviewsData) ? reviewsData : []);
      
      console.log('✅ Reviews loaded:', reviewsData.length);
    } catch (err) {
      console.error('❌ Error fetching reviews:', err);
      // Don't set error state, just log it - reviews are optional
      setReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  }, [productId]);

  // Fetch product data on component mount
  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        const response = await productAPI.getById(productId);
        setProduct(response.data);
        
        // Fetch reviews for this product
        await fetchReviews();
      } catch (err) {
        setError("Failed to load product");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProductDetails();
  }, [productId, fetchReviews]);

  // Calculate average rating from reviews
  const calculateAverageRating = () => {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + (review.rating || 0), 0);
    return (sum / reviews.length).toFixed(1);
  };

  // Calculate recommendation percentage
  const calculateRecommendationPercentage = () => {
    if (!reviews || reviews.length === 0) return 0;
    const positiveReviews = reviews.filter(review => review.rating >= 4).length;
    return Math.round((positiveReviews / reviews.length) * 100);
  };

  // Get product images
  const getProductImages = () => {
    if (!product) return [];
    
    const images = [];
    
    // Add product images
    if (product.images && product.images.length > 0) {
      images.push(...product.images.map(img => img.url || img));
    }
    
    // Add subcategory image as fallback
    if (images.length === 0 && product.subCategoryId?.imageUrl) {
      images.push(product.subCategoryId.imageUrl);
    }
    
    // Add size chart image as fallback
    if (images.length === 0 && product.sizeChartImage?.url) {
      images.push(product.sizeChartImage.url);
    }
    
    return images;
  };

  const images = getProductImages();
  const currentImage = images[selectedImageIndex] || null;

  // Handle add to cart
  const handleAddToCart = async () => {
    console.log('🔔 handleAddToCart CALLED!');
    console.log('📦 Product:', product);
    console.log('📏 Selected Size:', selectedSize);
    
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }

    try {
      // Get or create guest session ID
      let sessionId = localStorage.getItem('cart_session_id');
      const authToken = localStorage.getItem('authToken');
      
      console.log('🔍 DEBUG - Before Add to Cart:');
      console.log('  - Auth Token:', authToken ? `EXISTS (${authToken.substring(0, 20)}...)` : 'NONE');
      console.log('  - Session ID:', sessionId || 'NONE');
      console.log('  - User Data:', localStorage.getItem('userData') ? 'EXISTS' : 'NONE');
      
      if (!authToken && !sessionId) {
        sessionId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        localStorage.setItem('cart_session_id', sessionId);
        console.log('🔑 Created new guest session:', sessionId);
      }
      
      // ✅ FIX: Use size and sku instead of sizeId (backend schema has _id: false for sizes)
      const addData = {
        itemId: product._id,
        size: selectedSize.size,    // ✅ Size string ("M", "L", "XL")
        sku: selectedSize.sku,      // ✅ SKU code
        quantity: 1
      };
      
      // Add sessionId for guest users
      if (!authToken && sessionId) {
        addData.sessionId = sessionId;
      }
      
      console.log('🛒 Adding to cart with data:', JSON.stringify(addData, null, 2));
      console.log('🔍 Auth token present:', !!authToken);
      console.log('🔍 Session ID being sent:', addData.sessionId || 'Via Auth Header');
      
      const response = await cartAPI.add(addData);
      
      console.log('✅ Added to cart successfully:', response);
      console.log('✅ Response data:', response.data);
      console.log('✅ Response status:', response.status);
      
      // Verify localStorage after add
      console.log('📍 LocalStorage after add:', {
        authToken: !!localStorage.getItem('authToken'),
        sessionId: localStorage.getItem('cart_session_id'),
        userData: !!localStorage.getItem('userData')
      });
      
      // Dispatch cart update event to refresh cart on Cart page
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (err) {
      console.error('❌ Error adding to cart:', err);
      console.error('❌ Error details:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message
      });
      
      // Check error type and show appropriate message
      if (err.response?.status === 404) {
        alert('⚠️ Product not found or unavailable.');
      } else if (err.response?.status === 401) {
        alert('Please login to add items to cart');
        navigate('/login');
      } else if (err.response?.status === 400) {
        const errorMsg = err.response?.data?.message || 'Invalid request data';
        alert(`Failed to add to cart: ${errorMsg}\n\n${err.response?.data?.availableSizes ? 'Available sizes: ' + err.response.data.availableSizes.join(', ') : ''}`);
      } else {
        const errorMsg = err.response?.data?.message || 'Please try again';
        alert(`Failed to add to cart: ${errorMsg}`);
      }
    }
  };

  // Handle add to wishlist
  const handleAddToWishlist = async () => {
    try {
      console.log('💝 Adding to wishlist:', product._id);
      
      const isUserAuthenticated = isAuthenticated();
      
      if (isUserAuthenticated) {
        // Authenticated user - add via API
        const response = await wishlistAPI.add({ itemId: product._id });
        console.log('✅ Added to wishlist:', response);
        
        // The backend returns the created wishlist item
        const wishlistItem = response.data?.data || response.data;
        
        // Update Redux store with full product structure
        dispatch(addToWishlist({
          _id: wishlistItem._id || `temp_${Date.now()}`,
          itemId: wishlistItem.itemId || product,
          createdAt: wishlistItem.createdAt || new Date().toISOString()
        }));
      } else {
        // Guest user - add to local storage
        console.log('👤 Adding to local wishlist (guest):', product._id);
        addToLocalWishlist(product);
        
        // Update Redux store for UI consistency
        dispatch(addToWishlist({
          _id: `local_${Date.now()}`,
          itemId: product,
          createdAt: new Date().toISOString(),
          isLocal: true
        }));
      }
      
      // Show success feedback
      setWishlistStatus('success');
      setTimeout(() => setWishlistStatus(null), 3000); // Clear after 3 seconds
      
      // Dispatch event for other components to update
      window.dispatchEvent(new Event('wishlistUpdated'));
    } catch (err) {
      console.error('❌ Error adding to wishlist:', err);
      
      // Show error feedback without alert
      setWishlistStatus('error');
      setTimeout(() => setWishlistStatus(null), 3000);
      
      // Handle 401 - redirect to login
      if (err.response?.status === 401) {
        console.warn('⚠️ Authentication required for wishlist');
        navigate('/login');
      }
    }
  };

  // Handle buy now
  const handleBuyNow = async () => {
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }

    try {
      console.log('🛒 Buy Now - Adding to cart:', {
        itemId: product._id,
        sizeId: selectedSize._id || selectedSize.size,
        quantity: 1,
        size: selectedSize.size,
        sku: selectedSize.sku,
      });
      
      // Add to cart via API
      const response = await cartAPI.add({
        itemId: product._id,
        sizeId: selectedSize._id || selectedSize.size, // Backend needs sizeId
        quantity: 1,
        size: selectedSize.size, // Keep size string for display
        sku: selectedSize.sku,
      });
      
      console.log('✅ Added to cart, navigating to cart page:', response);
      
      // Navigate to cart page
      navigate('/cart');
    } catch (err) {
      console.error('❌ Error in Buy Now:', err);
      console.error('❌ Error details:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message
      });
      
      // Check error type and show appropriate message
      if (err.response?.status === 404) {
        alert('⚠️ Cart feature is currently unavailable. The backend cart API endpoints are not implemented yet. Please contact support.');
      } else if (err.response?.status === 401) {
        // Store the intended action (buy now) and redirect to login
        const returnUrl = `/products/${productId}`;
        const buyNowData = {
          productId: product._id,
          sizeId: selectedSize._id || selectedSize.size,
          size: selectedSize.size,
          sku: selectedSize.sku,
          quantity: 1
        };
        
        // Store the buy now intent in session storage
        sessionStorage.setItem('pendingBuyNow', JSON.stringify(buyNowData));
        sessionStorage.setItem('returnUrl', returnUrl);
        
        // Redirect to login
        navigate('/login', { state: { from: returnUrl, action: 'buyNow' } });
      } else if (err.response?.status === 400) {
        const errorMsg = err.response?.data?.message || 'Invalid request data';
        console.error('Buy now failed:', errorMsg);
      } else {
        const errorMsg = err.response?.data?.message || 'Please try again';
        console.error('Buy now error:', errorMsg);
      }
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading product details...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Product Not Found</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button 
              onClick={() => navigate('/products')}
              className="px-6 py-2 bg-black text-white rounded-full hover:bg-gray-800"
            >
              Back to Products
            </button>
          </div>
        </div>
      </div>
    );
  }

  // No product data
  if (!product) {
    return (
      <div className="max-w-7xl mx-auto p-8">
        <div className="text-center">
          <p className="text-gray-600">No product data available</p>
        </div>
      </div>
    );
  }

  const productName = product.productName || product.name || product.title || 'Product';
  const description = product.description || 'No description available';
  const regularPrice = selectedSize?.regularPrice || product.sizes?.[0]?.regularPrice || 0;
  const salePrice = selectedSize?.salePrice || product.sizes?.[0]?.salePrice || regularPrice;
  const discount = regularPrice > salePrice ? Math.round(((regularPrice - salePrice) / regularPrice) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-4 sm:py-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 md:gap-8 mb-6 sm:mb-8">
        {/* Left Side - Images with Thumbnails on Left */}
        <div className="flex gap-2 sm:gap-4">
          {/* Thumbnail Images - Vertical on Left */}
          {images.length > 1 && (
            <div className="flex flex-col gap-2 overflow-y-auto max-h-[400px] sm:max-h-[600px]">
              {images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`flex-shrink-0 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-lg overflow-hidden border-2 ${
                    selectedImageIndex === index ? 'border-black' : 'border-gray-200'
                  }`}
                >
                  <img 
                    src={img} 
                    alt={`Thumbnail ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Main Image */}
          <div className="flex-1 aspect-square bg-gray-100 rounded-lg overflow-hidden relative">
            {currentImage ? (
              <img 
                src={currentImage} 
                alt={productName}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect fill="%23f5f5f5" width="400" height="400"/><text x="50%" y="50%" font-size="20" fill="%23999" text-anchor="middle" dy=".3em">No Image</text></svg>';
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
                <div className="text-center">
                  <svg className="w-24 h-24 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-gray-500 mt-4">No Image Available</p>
                </div>
              </div>
            )}

            {/* Wishlist Button */}
            <button 
              onClick={handleAddToWishlist}
              className={`absolute top-2 right-2 sm:top-4 sm:right-4 p-1.5 sm:p-2 rounded-full shadow-lg transition-all duration-300 ${
                wishlistStatus === 'success' 
                  ? 'bg-white scale-110' 
                  : wishlistStatus === 'error'
                  ? 'bg-white'
                  : 'bg-white hover:bg-gray-50'
              }`}
              title={
                wishlistStatus === 'success' 
                  ? 'Added to wishlist!' 
                  : wishlistStatus === 'error'
                  ? 'Failed to add'
                  : 'Add to wishlist'
              }
            >
              {wishlistStatus === 'success' ? (
                <svg width="20" height="20" className="sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" fill="#22C55E" className="animate-[fillHeart_0.3s_ease-in-out]" />
                </svg>
              ) : (
                <svg width="20" height="20" className="sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke={wishlistStatus === 'error' ? '#EF4444' : '#1A1A1A'} strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              )}
            </button>

            {/* Discount Badge */}
            {discount > 0 && (
              <div className="absolute top-2 left-2 sm:top-4 sm:left-4 bg-[#DC2626] text-white px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-bold rounded-[4px]">
                {discount}% OFF
              </div>
            )}
          </div>
        </div>

        {/* Right Side - Product Info */}
        <div className="space-y-6">
          {/* Product Title & Category */}
          <div>
            {product.subCategoryId?.name && (
              <p className="text-xs sm:text-sm text-gray-500 mb-1">{product.subCategoryId.name}</p>
            )}
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-2">{productName}</h1>
            
            {/* Rating */}
            {product.averageRating > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex items-center">
                  <svg className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span className="ml-1 font-medium text-sm sm:text-base">{product.averageRating.toFixed(1)}</span>
                </div>
                <span className="text-xs sm:text-sm text-gray-500">
                  ({product.totalReviews} {product.totalReviews === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            )}
          </div>

          {/* Price */}
          <div className="flex items-center gap-2 sm:gap-3">
            {regularPrice > salePrice && (
              <span className="text-2xl sm:text-3xl text-gray-900 line-through">
                ₹{regularPrice.toLocaleString('en-IN')}
              </span>
            )}
            <span className="text-2xl sm:text-3xl font-bold text-white bg-[#DC2626] px-2 py-1 rounded-sm">
              ₹{salePrice.toLocaleString('en-IN')}
            </span>
          </div>

          {/* Description */}
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Description</h3>
            <p className="text-gray-700 text-sm leading-relaxed">{description}</p>
          </div>

          {/* Size Selection */}
          {product.sizes && product.sizes.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-sm sm:text-base text-gray-900">Select Size</h3>
                <button 
                  onClick={() => navigate(`/size-chart/${productId}`)}
                  className="text-xs sm:text-sm text-gray-600 underline hover:text-gray-800"
                >
                  Size Guide
                </button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {product.sizes.map((size, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedSize(size)}
                    disabled={size.stock === 0}
                    className={`py-2 sm:py-3 px-3 sm:px-4 border rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                      selectedSize?.size === size.size
                        ? 'border-black bg-black text-white'
                        : size.stock === 0
                        ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    {size.size}
                    {size.stock === 0 && <div className="text-xs">Out of Stock</div>}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stock Status */}
          {selectedSize && (
            <div className="text-sm">
              {selectedSize.stock > 0 ? (
                <span className="text-green-600">
                  ✓ In Stock ({selectedSize.stock} available)
                </span>
              ) : (
                <span className="text-red-600">✗ Out of Stock</span>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2 sm:space-y-3">
            {!selectedSize && (
              <p className="text-xs sm:text-sm text-red-600 text-center">
                Please select a size to continue
              </p>
            )}
            <button 
              onClick={handleBuyNow}
              disabled={!selectedSize || selectedSize.stock === 0}
              className="w-full bg-black text-white py-3 sm:py-4 rounded-full text-sm sm:text-base font-medium hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {!selectedSize ? 'SELECT SIZE TO BUY' : selectedSize.stock === 0 ? 'OUT OF STOCK' : 'BUY NOW'}
            </button>
            <button 
              onClick={handleAddToCart}
              disabled={!selectedSize || selectedSize.stock === 0}
              className="w-full border-2 border-black text-black py-3 sm:py-4 rounded-full text-sm sm:text-base font-medium hover:bg-gray-50 disabled:border-gray-300 disabled:text-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {!selectedSize ? 'SELECT SIZE TO ADD' : selectedSize.stock === 0 ? 'OUT OF STOCK' : 'ADD TO CART'}
            </button>
          </div>

          {/* Product Details */}
          {product.manufacturingDetails && (
            <div className="border-t pt-4">
              <button
                onClick={() => setExpandedSection(expandedSection === 'manufacturing' ? null : 'manufacturing')}
                className="flex items-center justify-between w-full text-left"
              >
                <h3 className="font-medium text-gray-900">Manufacturing Details</h3>
                <svg
                  className={`w-5 h-5 transition-transform ${expandedSection === 'manufacturing' ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {expandedSection === 'manufacturing' && (
                <p className="mt-3 text-sm text-gray-700">{product.manufacturingDetails}</p>
              )}
            </div>
          )}

          {/* Shipping & Returns */}
          {product.shippingAndReturns && (
            <div className="border-t pt-4">
              <button
                onClick={() => setExpandedSection(expandedSection === 'shipping' ? null : 'shipping')}
                className="flex items-center justify-between w-full text-left"
              >
                <h3 className="font-medium text-gray-900">Shipping & Returns</h3>
                <svg
                  className={`w-5 h-5 transition-transform ${expandedSection === 'shipping' ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {expandedSection === 'shipping' && (
                <p className="mt-3 text-sm text-gray-700">{product.shippingAndReturns}</p>
              )}
            </div>
          )}

          {/* Size & Fit */}
          <div className="border-t pt-4">
            <button
              onClick={() => setExpandedSection(expandedSection === 'sizeFit' ? null : 'sizeFit')}
              className="flex items-center justify-between w-full text-left py-6"
            >
              <h3 className="font-medium text-xl text-gray-900">Size & Fit</h3>
              <svg
                className={`w-6 h-6 transition-transform ${expandedSection === 'sizeFit' ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {expandedSection === 'sizeFit' && (
              <div className="pb-6 space-y-10">
                {/* Size Slider */}
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900">Size</h4>
                  <div className="relative pt-1">
                    <div className="flex items-center">
                      <div className="w-full h-2.5 bg-gray-200 rounded-full">
                        <div className="h-2.5 bg-black rounded-full" style={{ width: '50%' }}>
                          <div className="relative">
                            <div className="absolute right-0 top-1/2 -translate-y-1/2">
                              <div className="w-4 h-4 bg-black rounded-full border-2 border-white shadow-md"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Fits Small</span>
                    <span>Run Large</span>
                  </div>
                </div>

                {/* Comfort Slider */}
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900">Comfort</h4>
                  <div className="relative pt-1">
                    <div className="flex items-center">
                      <div className="w-full h-2.5 bg-gray-200 rounded-full">
                        <div className="h-2.5 bg-black rounded-full" style={{ width: '75%' }}>
                          <div className="relative">
                            <div className="absolute right-0 top-1/2 -translate-y-1/2">
                              <div className="w-4 h-4 bg-black rounded-full border-2 border-white shadow-md"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Uncomfortable</span>
                    <span>Comfortable</span>
                  </div>
                </div>

                {/* Durability Slider */}
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900">Durability</h4>
                  <div className="relative pt-1">
                    <div className="flex items-center">
                      <div className="w-full h-2.5 bg-gray-200 rounded-full">
                        <div className="h-2.5 bg-black rounded-full" style={{ width: '80%' }}>
                          <div className="relative">
                            <div className="absolute right-0 top-1/2 -translate-y-1/2">
                              <div className="w-4 h-4 bg-black rounded-full border-2 border-white shadow-md"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Non-Durable</span>
                    <span>Durable</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Ratings & Reviews */}
          <div className="border-t pt-4">
            <button
              onClick={() => setExpandedSection(expandedSection === 'reviews' ? null : 'reviews')}
              className="flex items-center justify-between w-full text-left py-6"
            >
              <h3 className="font-medium text-xl text-gray-900">Rating & Reviews</h3>
              <svg
                className={`w-6 h-6 transition-transform ${expandedSection === 'reviews' ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {expandedSection === 'reviews' && (
              <div className="pb-6">
                {/* Rating Summary */}
                <div className="grid grid-cols-2 gap-8 mb-6">
                  {/* Left: Overall Rating */}
                  <div className="space-y-2">
                    <div className="text-6xl font-extrabold italic">
                      {reviews.length > 0 ? calculateAverageRating() : '0.0'}
                    </div>
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <span 
                          key={i} 
                          className={`text-lg ${reviews.length > 0 && i < Math.round(calculateAverageRating()) ? 'text-yellow-500' : 'text-gray-300'}`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    <p className="text-sm underline cursor-pointer" onClick={() => setExpandedSection('reviews')}>
                      {reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'}
                    </p>
                  </div>
                  
                  {/* Right: Recommendation Percentage */}
                  <div className="space-y-2">
                    <div className="text-6xl font-extrabold italic">
                      {reviews.length > 0 ? calculateRecommendationPercentage() : '0'}%
                    </div>
                    <p className="text-sm text-gray-700 leading-tight">
                      of customers recommend this product
                    </p>
                  </div>
                </div>

                {/* Write a Review Button */}
                <button 
                  onClick={() => navigate(`/product-review/${productId}`)}
                  className="w-full border-2 border-black rounded-full py-4 font-medium hover:bg-gray-50 transition-colors mb-6"
                >
                  Write a review
                </button>

                {/* Reviews List */}
                <div className="space-y-6">
                  {reviewsLoading ? (
                    <div className="text-center py-4">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black mx-auto mb-2"></div>
                      <p className="text-sm text-gray-500">Loading reviews...</p>
                    </div>
                  ) : reviews && reviews.length > 0 ? (
                    reviews.slice(0, 3).map((review) => (
                      <div key={review._id || review.id} className="space-y-2 border-b pb-4 last:border-b-0">
                        <h5 className="font-medium">{review.title || 'Customer Review'}</h5>
                        <div className="flex gap-1">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className={`text-sm ${i < (review.rating || 0) ? 'text-yellow-500' : 'text-gray-300'}`}>
                              ★
                            </span>
                          ))}
                        </div>
                        <p className="font-semibold text-gray-600">
                          {review.userName || review.user?.name || 'Anonymous'}
                        </p>
                        <p className="text-gray-700 leading-tight">
                          {review.comment || review.review || 'No comment provided'}
                        </p>
                        {review.createdAt && (
                          <p className="text-xs text-gray-500">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </p>
                        )}
                        {/* Show additional ratings if available */}
                        {(review.sizeRating || review.comfortRating || review.durabilityRating) && (
                          <div className="text-xs text-gray-600 mt-2 space-y-1">
                            {review.sizeRating && <p>Size: {review.sizeRating}/5</p>}
                            {review.comfortRating && <p>Comfort: {review.comfortRating}/5</p>}
                            {review.durabilityRating && <p>Durability: {review.durabilityRating}/5</p>}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <div className="flex justify-center mb-3">
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className="text-3xl text-gray-300">★</span>
                        ))}
                      </div>
                      <p className="text-gray-600 font-medium mb-1">No reviews yet</p>
                      <p className="text-gray-500 text-sm">Be the first to review this product!</p>
                    </div>
                  )}

                  {/* View All Reviews Button */}
                  {reviews && reviews.length > 3 && (
                    <button 
                      onClick={() => {/* TODO: Implement view all reviews */}}
                      className="w-full text-center text-sm text-blue-600 hover:underline font-medium py-2"
                    >
                      View all {reviews.length} reviews →
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

ProductDetail.propTypes = {
  productId: PropTypes.string,
};

export default ProductDetail;
