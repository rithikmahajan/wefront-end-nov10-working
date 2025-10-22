import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { productAPI, cartAPI, wishlistAPI, reviewAPI } from "../services/apiEndpoints";

const ProductDetail = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  
  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  
  // UI State
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [expandedSection, setExpandedSection] = useState(null);

  // Fetch product data on component mount
  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) {
        setError("No product ID provided");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        console.log('🔄 Fetching product:', productId);
        const response = await productAPI.getById(productId);
        
        console.log('✅ Product API Response:', response);
        
        // Extract product data from response
        const productData = response.data?.data || response.data || response;
        
        if (!productData || !productData._id) {
          throw new Error('Invalid product data received');
        }
        
        setProduct(productData);
        
        // Set default selected size to first available size
        if (productData.sizes && productData.sizes.length > 0) {
          setSelectedSize(productData.sizes[0]);
        }
        
        console.log('✅ Product loaded successfully:', productData.productName);
      } catch (err) {
        console.error('❌ Error fetching product:', err);
        setError(err.message || 'Failed to load product');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  // Fetch reviews for the product
  useEffect(() => {
    const fetchReviews = async () => {
      if (!productId) return;
      
      try {
        setReviewsLoading(true);
        console.log('🔄 Fetching reviews for product:', productId);
        const response = await reviewAPI.getByProduct(productId);
        console.log('✅ Reviews API Response:', response);
        
        const reviewsData = response.data?.data || response.data || [];
        setReviews(Array.isArray(reviewsData) ? reviewsData : []);
        
        console.log('✅ Reviews loaded:', reviewsData.length);
      } catch (err) {
        console.error('❌ Error fetching reviews:', err);
        setReviews([]);
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchReviews();
  }, [productId]);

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
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }

    try {
      await cartAPI.add({
        itemId: product._id,
        sizeId: selectedSize._id || selectedSize.size, // Backend needs sizeId
        quantity: 1, // Default quantity
        size: selectedSize.size, // Keep size string for display
        sku: selectedSize.sku,
      });
      
      // Dispatch event to update cart across the app
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (err) {
      console.error('Error adding to cart:', err);
    }
  };

  // Handle add to wishlist
  const handleAddToWishlist = async () => {
    try {
      await wishlistAPI.add({ itemId: product._id });
    } catch (err) {
      console.error('Error adding to wishlist:', err);
      alert('Failed to add to wishlist. Please try again.');
    }
  };

  // Handle review submission
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    
    if (!newReview.comment.trim()) {
      alert('Please write a review comment');
      return;
    }

    try {
      console.log('🔄 Submitting review:', newReview);
      await reviewAPI.create({
        productId: product._id,
        rating: newReview.rating,
        comment: newReview.comment.trim()
      });
      
      console.log('✅ Review submitted successfully');
      
      // Reset form
      setNewReview({ rating: 5, comment: '' });
      setShowReviewForm(false);
      
      // Refresh reviews
      const response = await reviewAPI.getByProduct(productId);
      const reviewsData = response.data?.data || response.data || [];
      setReviews(Array.isArray(reviewsData) ? reviewsData : []);
      
      alert('Review submitted successfully!');
    } catch (err) {
      console.error('❌ Error submitting review:', err);
      alert(err.response?.data?.message || 'Failed to submit review. Please try again.');
    }
  };

  // Calculate rating distribution
  const getRatingDistribution = () => {
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(review => {
      if (review.rating >= 1 && review.rating <= 5) {
        distribution[review.rating]++;
      }
    });
    return distribution;
  };

  // Handle buy now
  const handleBuyNow = () => {
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }
    // Navigate to checkout or cart
    navigate('/cart');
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
    <div className="max-w-7xl mx-auto p-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Left Side - Images */}
        <div className="space-y-4">
          {/* Main Image */}
          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden relative">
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
              className="absolute top-4 right-4 bg-white p-2 rounded-full shadow-lg hover:bg-gray-100"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>

            {/* Discount Badge */}
            {discount > 0 && (
              <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full font-semibold">
                {discount}% OFF
              </div>
            )}
          </div>

          {/* Thumbnail Images */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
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
        </div>

        {/* Right Side - Product Info */}
        <div className="space-y-6">
          {/* Product Title & Category */}
          <div>
            {product.subCategoryId?.name && (
              <p className="text-sm text-gray-500 mb-1">{product.subCategoryId.name}</p>
            )}
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{productName}</h1>
            
            {/* Rating */}
            {product.averageRating > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span className="ml-1 font-medium">{product.averageRating.toFixed(1)}</span>
                </div>
                <span className="text-sm text-gray-500">
                  ({product.totalReviews} {product.totalReviews === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            )}
          </div>

          {/* Price */}
          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-gray-900">
              ₹{salePrice.toLocaleString('en-IN')}
            </span>
            {regularPrice > salePrice && (
              <span className="text-xl text-gray-500 line-through">
                ₹{regularPrice.toLocaleString('en-IN')}
              </span>
            )}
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
                <h3 className="font-medium text-gray-900">Select Size</h3>
                <button 
                  onClick={() => navigate(`/size-chart/${productId}`)}
                  className="text-sm text-gray-600 underline hover:text-gray-800"
                >
                  Size Guide
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {product.sizes.map((size, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedSize(size)}
                    disabled={size.stock === 0}
                    className={`py-3 px-4 border rounded-lg text-sm font-medium transition-colors ${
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
          <div className="space-y-3">
            <button 
              onClick={handleBuyNow}
              disabled={!selectedSize || selectedSize.stock === 0}
              className="w-full bg-black text-white py-4 rounded-full font-medium hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              BUY NOW
            </button>
            <button 
              onClick={handleAddToCart}
              disabled={!selectedSize || selectedSize.stock === 0}
              className="w-full border-2 border-black text-black py-4 rounded-full font-medium hover:bg-gray-50 disabled:border-gray-300 disabled:text-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              ADD TO CART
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
          {product.sizeAndFit && (
            <div className="border-t pt-4">
              <button
                onClick={() => setExpandedSection(expandedSection === 'sizefit' ? null : 'sizefit')}
                className="flex items-center justify-between w-full text-left"
              >
                <h3 className="font-medium text-gray-900">Size & Fit</h3>
                <svg
                  className={`w-5 h-5 transition-transform ${expandedSection === 'sizefit' ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {expandedSection === 'sizefit' && (
                <div className="mt-3 text-sm text-gray-700 space-y-2">
                  {typeof product.sizeAndFit === 'string' ? (
                    <p>{product.sizeAndFit}</p>
                  ) : (
                    <>
                      {product.sizeAndFit.modelSize && (
                        <p><strong>Model Size:</strong> {product.sizeAndFit.modelSize}</p>
                      )}
                      {product.sizeAndFit.modelHeight && (
                        <p><strong>Model Height:</strong> {product.sizeAndFit.modelHeight}</p>
                      )}
                      {product.sizeAndFit.fit && (
                        <p><strong>Fit:</strong> {product.sizeAndFit.fit}</p>
                      )}
                      {product.sizeAndFit.description && (
                        <p>{product.sizeAndFit.description}</p>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Ratings & Reviews Section */}
      <div className="max-w-7xl mx-auto px-4 pb-12">
        <div className="border-t pt-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Ratings & Reviews</h2>
          
          {/* Rating Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Overall Rating */}
            <div className="text-center md:text-left">
              <div className="flex items-baseline justify-center md:justify-start gap-2 mb-2">
                <span className="text-5xl font-bold text-gray-900">
                  {product.averageRating ? product.averageRating.toFixed(1) : '0.0'}
                </span>
                <span className="text-gray-500">/ 5</span>
              </div>
              <div className="flex items-center justify-center md:justify-start gap-1 mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <svg
                    key={star}
                    className={`w-6 h-6 ${
                      star <= (product.averageRating || 0) ? 'text-yellow-400' : 'text-gray-300'
                    }`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-sm text-gray-600">
                Based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
              </p>
            </div>

            {/* Rating Distribution */}
            <div className="md:col-span-2">
              {[5, 4, 3, 2, 1].map((rating) => {
                const distribution = getRatingDistribution();
                const count = distribution[rating] || 0;
                const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                
                return (
                  <div key={rating} className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-medium text-gray-700 w-8">{rating}</span>
                    <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-yellow-400 transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-600 w-12 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Write Review Button */}
          <div className="mb-6">
            <button
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="px-6 py-3 bg-black text-white rounded-full font-medium hover:bg-gray-800 transition-colors"
            >
              Write a Review
            </button>
          </div>

          {/* Review Form */}
          {showReviewForm && (
            <div className="bg-gray-50 rounded-lg p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Write Your Review</h3>
              <form onSubmit={handleSubmitReview} className="space-y-4">
                {/* Star Rating */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rating
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewReview({ ...newReview, rating: star })}
                        className="focus:outline-none"
                      >
                        <svg
                          className={`w-8 h-8 ${
                            star <= newReview.rating ? 'text-yellow-400' : 'text-gray-300'
                          } hover:text-yellow-400 transition-colors`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Review Comment */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Review
                  </label>
                  <textarea
                    value={newReview.comment}
                    onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                    rows="4"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                    placeholder="Share your experience with this product..."
                    required
                  />
                </div>

                {/* Submit Buttons */}
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="px-6 py-2 bg-black text-white rounded-full font-medium hover:bg-gray-800 transition-colors"
                  >
                    Submit Review
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowReviewForm(false);
                      setNewReview({ rating: 5, comment: '' });
                    }}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-full font-medium hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Reviews List */}
          {reviewsLoading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
              <p className="mt-2 text-gray-600">Loading reviews...</p>
            </div>
          ) : reviews.length > 0 ? (
            <div className="space-y-6">
              {reviews.map((review) => (
                <div key={review._id || review.id} className="border-b pb-6 last:border-0">
                  <div className="flex items-start gap-4">
                    {/* User Avatar */}
                    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-lg font-semibold text-gray-600">
                        {review.userId?.name?.charAt(0).toUpperCase() || 'U'}
                      </span>
                    </div>

                    <div className="flex-1">
                      {/* User Name and Rating */}
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {review.userId?.name || 'Anonymous'}
                          </h4>
                          <div className="flex items-center gap-1 mt-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <svg
                                key={star}
                                className={`w-4 h-4 ${
                                  star <= review.rating ? 'text-yellow-400' : 'text-gray-300'
                                }`}
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            ))}
                          </div>
                        </div>
                        <span className="text-sm text-gray-500">
                          {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ''}
                        </span>
                      </div>

                      {/* Review Comment */}
                      <p className="text-gray-700 text-sm leading-relaxed">{review.comment}</p>

                      {/* Verified Purchase Badge */}
                      {review.verifiedPurchase && (
                        <div className="mt-2">
                          <span className="inline-flex items-center gap-1 text-xs text-green-600">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            Verified Purchase
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
              <p className="text-gray-600 mb-4">Be the first to review this product!</p>
              <button
                onClick={() => setShowReviewForm(true)}
                className="px-6 py-2 bg-black text-white rounded-full font-medium hover:bg-gray-800 transition-colors"
              >
                Write a Review
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Size Guide Modal */}
      {showSizeGuide && product.sizeChartImage?.url && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-xl font-semibold">Size Guide</h2>
              <button 
                onClick={() => setShowSizeGuide(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              <img 
                src={product.sizeChartImage.url} 
                alt="Size Guide"
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

ProductDetail.propTypes = {
  productId: PropTypes.string,
};

export default ProductDetail;
