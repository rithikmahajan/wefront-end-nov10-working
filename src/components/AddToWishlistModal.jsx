import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { CheckIcon } from './ui/Checkbox';

/**
 * Modal that appears when adding an item to wishlist/favorites
 * Shows loading state and success state with animation
 */
const AddToWishlistModal = ({ 
  isOpen, 
  isLoading, 
  isSuccess, 
  productName,
  productImage,
  onClose 
}) => {
  const navigate = useNavigate();
  // Auto close after success
  useEffect(() => {
    if (isSuccess) {
      const timer = setTimeout(() => {
        onClose();
      }, 2000); // Close after 2 seconds
      
      return () => clearTimeout(timer);
    }
  }, [isSuccess, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop - Semi-transparent overlay like in Figma */}
      <div 
        className="fixed inset-0 bg-[rgba(53,53,53,0.39)] z-50 transition-opacity duration-300"
        onClick={onClose}
      />
      
      {/* Modal - Positioned top right similar to Nike */}
      <div className="fixed top-4 right-4 z-[60] pointer-events-none animate-slide-in-right">
        <div 
          className="bg-white rounded-xl shadow-[0px_4px_120px_2px_rgba(0,0,0,0.25)] w-[472px] max-w-[calc(100vw-2rem)] p-6 pointer-events-auto transform transition-all duration-300"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Loading State */}
          {isLoading && (
            <div className="flex flex-col items-center py-6">
              {/* Loading Spinner - Matches Figma design */}
              <div className="relative w-8 h-8 mb-4">
                <div className="absolute inset-0 border-4 border-gray-200 border-t-black rounded-full animate-spin" />
              </div>
              
              {/* Loading Text */}
              <p className="text-base font-semibold text-black text-center tracking-[-0.4px]">
                Adding to Favourites...
              </p>
            </div>
          )}

          {/* Success State */}
          {isSuccess && !isLoading && (
            <div className="flex flex-col">
              {/* Success Icon with Animation */}
              <div className="flex justify-center mb-6">
                <div className="relative">
                  {/* Animated Background Circle */}
                  <div className="absolute inset-0 bg-green-100 rounded-full animate-ping" />
                  
                  {/* Success Check Icon */}
                  <div className="relative w-[60px] h-[60px] bg-green-500 rounded-full flex items-center justify-center">
                    <CheckIcon width={32} height={26} className="text-white" />
                  </div>
                </div>
              </div>

              {/* Success Message */}
              <h3 className="text-base font-semibold text-black text-center tracking-[-0.4px] mb-6">
                Added to Favourites!
              </h3>
              
              {/* Product Info - Horizontal layout matching Figma */}
              {productImage && (
                <div className="flex items-start gap-5 mb-6">
                  <img 
                    src={productImage} 
                    alt={productName}
                    className="w-[208px] h-[208px] object-cover rounded-lg flex-shrink-0"
                  />
                  <div className="flex-1 py-1">
                    <p className="text-[13px] font-normal text-[#111111] leading-6 mb-10">
                      {productName}
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons - Matching Figma design */}
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => {
                    onClose();
                    navigate('/wishlist');
                  }}
                  className="w-full px-12 py-4 bg-black border border-black rounded-full text-base font-medium text-white hover:bg-gray-800 transition-colors"
                >
                  View Favourites
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

AddToWishlistModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  isLoading: PropTypes.bool.isRequired,
  isSuccess: PropTypes.bool.isRequired,
  productName: PropTypes.string,
  productImage: PropTypes.string,
  onClose: PropTypes.func.isRequired,
};

export default AddToWishlistModal;
