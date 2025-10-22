import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { reviewAPI, productAPI } from '../services/apiEndpoints';

const ProductReview = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  
  // Review form state
  const [reviewData, setReviewData] = useState({
    size: 3, // 1=Too Small, 2=Small, 3=Perfect, 4=Big, 5=Too Big
    comfort: 3, // 1=Uncomfortable, 2=Slightly Uncomfortable, 3=Neutral, 4=Comfortable, 5=Very Comfortable
    durability: 3, // 1=Non-Durable, 2=Poor, 3=Perfect, 4=Good, 5=Durable
    rating: 0, // Overall star rating 1-5
    comment: '',
    images: []
  });

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Fetch product details
  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) return;
      
      try {
        setLoading(true);
        const response = await productAPI.getById(productId);
        const productData = response.data?.data || response.data || response;
        setProduct(productData);
      } catch (err) {
        console.error('Error fetching product:', err);
        setError('Failed to load product details');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  // Handle size slider selection
  const handleSizeChange = (value) => {
    setReviewData(prev => ({ ...prev, size: value }));
  };

  // Handle comfort slider selection
  const handleComfortChange = (value) => {
    setReviewData(prev => ({ ...prev, comfort: value }));
  };

  // Handle durability slider selection
  const handleDurabilityChange = (value) => {
    setReviewData(prev => ({ ...prev, durability: value }));
  };

  // Handle star rating
  const handleRatingChange = (rating) => {
    setReviewData(prev => ({ ...prev, rating }));
  };

  // Handle comment change
  const handleCommentChange = (e) => {
    const value = e.target.value;
    if (value.length <= 500) {
      setReviewData(prev => ({ ...prev, comment: value }));
    }
  };

  // Handle image upload
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length === 0) return;
    
    // Validate file types and sizes
    const maxSize = 5 * 1024 * 1024; // 5MB
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    
    const invalidFiles = files.filter(file => 
      !validTypes.includes(file.type) || file.size > maxSize
    );
    
    if (invalidFiles.length > 0) {
      toast.error('Please upload only images (JPG, PNG, WebP) under 5MB');
      return;
    }
    
    // For now, just show the selected files
    console.log('📸 Images selected:', files);
    toast.success(`${files.length} image(s) selected`);
    
    // TODO: Implement actual image upload to server
    // This would typically involve:
    // 1. Create FormData with images
    // 2. Upload to server endpoint
    // 3. Get back image URLs
    // 4. Store URLs in reviewData.images
    
    /*
    try {
      const formData = new FormData();
      files.forEach(file => formData.append('images', file));
      
      const response = await api.post('/upload/review-images', formData);
      const imageUrls = response.data.urls;
      
      setReviewData(prev => ({
        ...prev,
        images: [...prev.images, ...imageUrls]
      }));
      
      toast.success('Images uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload images');
    }
    */
  };

  // Submit review
  const handleSubmit = async () => {
    if (!productId) {
      toast.error('Product ID is missing');
      return;
    }

    if (reviewData.rating === 0) {
      toast.error('Please select a star rating');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const reviewPayload = {
        productId: productId,
        rating: reviewData.rating,
        comment: reviewData.comment,
        sizeRating: reviewData.size,
        comfortRating: reviewData.comfort,
        durabilityRating: reviewData.durability,
        // images: reviewData.images // TODO: Add when image upload is implemented
      };

      console.log('📝 Submitting review:', reviewPayload);
      
      const response = await reviewAPI.create(reviewPayload);
      console.log('✅ Review submitted successfully:', response);

      // Show success message
      toast.success('Review submitted successfully! Thank you for your feedback.');

      // Navigate back to product detail page (correct route is /products/:productId)
      setTimeout(() => {
        navigate(`/products/${productId}`);
      }, 1500);
    } catch (err) {
      console.error('❌ Error submitting review:', err);
      console.error('Error details:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message
      });
      
      const errorMessage = err.response?.data?.message || 'Failed to submit review. Please try again.';
      setError(errorMessage);
      
      // Show specific error messages based on status code
      if (err.response?.status === 401) {
        toast.error('Please login to submit a review');
        setTimeout(() => navigate('/login'), 2000);
      } else if (err.response?.status === 400) {
        toast.error(errorMessage);
      } else if (err.response?.status === 404) {
        toast.error('Product not found');
      } else {
        toast.error('Failed to submit review. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Review Modal Card */}
        <div className="bg-white rounded-xl shadow-2xl p-8">
          {/* Header */}
          <div className="flex items-center mb-8">
            <button 
              onClick={() => navigate(-1)}
              className="mr-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M15 19.5L7.5 12L15 4.5" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <h1 className="text-3xl font-medium text-center flex-1">How was your product</h1>
          </div>

          {/* Product Info (if available) */}
          {product && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Reviewing:</p>
              <p className="font-medium">{product.productName || product.name}</p>
            </div>
          )}

          {/* Size Rating */}
          <div className="mb-12">
            <h3 className="text-center font-semibold text-gray-800 mb-6">How was the size?</h3>
            <div className="relative flex items-center justify-between px-4">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  onClick={() => handleSizeChange(value)}
                  className="relative z-10"
                >
                  <div className={`w-6 h-6 rounded-full border-2 transition-all ${
                    reviewData.size === value 
                      ? 'bg-black border-black' 
                      : 'bg-white border-black hover:border-gray-600'
                  }`} />
                </button>
              ))}
              {/* Connecting lines */}
              <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-black transform -translate-y-1/2 mx-8" />
            </div>
            <div className="flex justify-between px-4 mt-3">
              <span className="text-xs text-gray-600">Too Small</span>
              <span className="text-xs text-gray-600">Perfect</span>
              <span className="text-xs text-gray-600">Too Big</span>
            </div>
          </div>

          {/* Comfort Rating */}
          <div className="mb-12">
            <h3 className="text-center font-semibold text-gray-800 mb-6">How was the comfort?</h3>
            <div className="relative flex items-center justify-between px-4">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  onClick={() => handleComfortChange(value)}
                  className="relative z-10"
                >
                  <div className={`w-6 h-6 rounded-full border-2 transition-all ${
                    reviewData.comfort === value 
                      ? 'bg-black border-black' 
                      : 'bg-white border-black hover:border-gray-600'
                  }`} />
                </button>
              ))}
              {/* Connecting lines */}
              <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-black transform -translate-y-1/2 mx-8" />
            </div>
            <div className="flex justify-between px-4 mt-3">
              <span className="text-xs text-gray-600">Uncomfortable</span>
              <span className="text-xs text-gray-600">Comfortable</span>
            </div>
          </div>

          {/* Durability Rating */}
          <div className="mb-12">
            <h3 className="text-center font-semibold text-gray-800 mb-6">How was the durability?</h3>
            <div className="relative flex items-center justify-between px-4">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  onClick={() => handleDurabilityChange(value)}
                  className="relative z-10"
                >
                  <div className={`w-6 h-6 rounded-full border-2 transition-all ${
                    reviewData.durability === value 
                      ? 'bg-black border-black' 
                      : 'bg-white border-black hover:border-gray-600'
                  }`} />
                </button>
              ))}
              {/* Connecting lines */}
              <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-black transform -translate-y-1/2 mx-8" />
            </div>
            <div className="flex justify-between px-4 mt-3">
              <span className="text-xs text-gray-600">Non-Durable</span>
              <span className="text-xs text-gray-600">Perfect</span>
              <span className="text-xs text-gray-600">Durable</span>
            </div>
          </div>

          {/* Star Rating */}
          <div className="mb-8">
            <h3 className="text-center font-medium text-gray-800 mb-4">
              What is your opinion of this product? <span className="text-red-500">*</span>
            </h3>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => handleRatingChange(star)}
                  className="text-4xl transition-all hover:scale-110"
                >
                  <span className={star <= reviewData.rating ? 'text-yellow-400' : 'text-gray-300'}>
                    ★
                  </span>
                </button>
              ))}
            </div>
            {reviewData.rating === 0 && (
              <p className="text-center text-sm text-gray-500 mt-2">
                Please select a rating to continue
              </p>
            )}
          </div>

          {/* Comment Section */}
          <div className="mb-8">
            <label className="block text-sm text-gray-600 mb-2">
              Would you like to write anything about this product?
            </label>
            <textarea
              value={reviewData.comment}
              onChange={handleCommentChange}
              placeholder="Share your experience..."
              className="w-full h-40 p-4 border border-gray-300 rounded-xl resize-none focus:outline-none focus:border-black transition-colors"
              maxLength={500}
            />
            <div className="text-right text-xs text-gray-500 mt-1">
              {reviewData.comment.length} / 500 characters
            </div>
          </div>

          {/* Image Upload */}
          <div className="mb-8">
            <div className="flex gap-4">
              <label className="w-16 h-16 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center cursor-pointer hover:border-gray-400 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-gray-400">
                  <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                  <path d="M3 16L8 11L13 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/>
                </svg>
              </label>
              <label className="w-16 h-16 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center cursor-pointer hover:border-gray-400 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                  capture="camera"
                />
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-gray-400">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </label>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={submitting || reviewData.rating === 0}
            className="w-full bg-black text-white py-4 rounded-full font-semibold hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? 'Posting Review...' : 'Post Review'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductReview;