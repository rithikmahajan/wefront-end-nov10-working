import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import PropTypes from 'prop-types';

const AddToBagModal = ({ isOpen, isLoading, isSuccess, onClose, productName }) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (isSuccess) {
      // Auto-close after 5 seconds when successful
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [isSuccess, onClose]);

  if (!isOpen) return null;

  const handleViewBag = () => {
    onClose();
    navigate('/cart');
  };

  const handleCheckout = () => {
    onClose();
    navigate('/address');
  };

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
      <div className="bg-white rounded-lg shadow-2xl p-4 min-w-[280px] border border-gray-200">
        <div className="flex items-center gap-3">
          {isLoading && (
            <>
              {/* Loader */}
              <div className="flex-shrink-0">
                <svg
                  className="animate-spin h-6 w-6 text-black"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              </div>
              <div>
                <p className="font-semibold text-gray-900">Adding to Bag...</p>
                {productName && (
                  <p className="text-xs text-gray-600 mt-0.5 truncate max-w-[200px]">
                    {productName}
                  </p>
                )}
              </div>
            </>
          )}
          
          {isSuccess && (
            <>
              {/* Success Check */}
              <div className="flex-shrink-0">
                <div className="h-6 w-6 bg-green-500 rounded-full flex items-center justify-center">
                  <svg
                    className="h-4 w-4 text-white"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M5 13l4 4L19 7"></path>
                  </svg>
                </div>
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900">Added to Bag!</p>
                {productName && (
                  <p className="text-xs text-gray-600 mt-0.5 truncate max-w-[200px]">
                    {productName}
                  </p>
                )}
              </div>
              
              {/* Close button */}
              <button
                onClick={onClose}
                className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Close"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </>
          )}
          
          {!isSuccess && (
            <>
              {/* Close button for loading state */}
              <button
                onClick={onClose}
                className="ml-auto flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Close"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </>
          )}
        </div>
        
        {/* Action Buttons - Only show when success */}
        {isSuccess && (
          <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
            <button
              onClick={handleViewBag}
              className="flex-1 px-3 py-2 text-xs font-semibold text-black bg-white border border-black rounded hover:bg-gray-50 transition-colors"
            >
              View Bag
            </button>
            <button
              onClick={handleCheckout}
              className="flex-1 px-3 py-2 text-xs font-semibold text-white bg-black rounded hover:bg-gray-800 transition-colors"
            >
              Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

AddToBagModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  isLoading: PropTypes.bool.isRequired,
  isSuccess: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  productName: PropTypes.string
};

export default AddToBagModal;
