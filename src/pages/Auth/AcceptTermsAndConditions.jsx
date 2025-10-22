
import { useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { userService } from "../../services/userService";
import { getUserData, setUserData } from "../../utils/auth";

const AcceptTermsAndConditions = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Get return path and checkout data from navigation state
  const from = location.state?.from || "/";
  const checkoutData = location.state?.checkoutData;
  const proceedToPayment = location.state?.proceedToPayment;

  const handleAcceptTerms = async () => {
    if (!accepted) {
      setError("Please accept the terms and conditions to continue");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const currentUser = getUserData();
      
      if (!currentUser || !currentUser._id) {
        setError("User not found. Please login again.");
        navigate('/login');
        return;
      }
      
      // Update user profile to mark terms accepted (set isProfile to true)
      const updatedUser = await userService.updateMyProfile({
        isProfile: true
      });
      
      console.log('✅ Terms accepted, profile updated:', updatedUser);
      
      // Update local storage with new user data
      setUserData(updatedUser);
      
      // Navigate to original destination
      if (from === '/address' && checkoutData) {
        console.log('✅ Redirecting to checkout with saved data');
        
        navigate('/address', {
          state: {
            cartItems: checkoutData.cartItems,
            subtotal: checkoutData.subtotal,
            savedFormData: checkoutData.formData,
            savedPromo: checkoutData.selectedPromo,
            savedDiscount: checkoutData.discount,
            autoSubmit: proceedToPayment
          }
        });
      } else {
        navigate(from);
      }
    } catch (err) {
      console.error('Error accepting terms:', err);
      setError(err.message || 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReadTerms = () => {
    // Open terms and conditions on yoraa.app
    window.open('https://yoraa.app', '_blank');
  };

  return (
    <div className="w-full min-h-screen flex justify-center items-center py-16">
      <div className="w-2/6 rounded-xl bg-white shadow-[-10px_-10px_30px_4px_rgba(0,0,0,0.1),_10px_10px_30px_4px_rgba(45,78,255,0.15)] p-6">
        <div className="flex flex-col justify-center mt-5 mx-5 gap-3">
          <h2 className="text-2xl font-bold text-center mb-4">Welcome!</h2>
          <p className="text-center text-gray-600 mb-4">
            Before you continue, please accept our terms and conditions
          </p>
         
          <div className="flex items-start justify-center gap-2 text-gray-500">
            <input
              className="text-black border-gray-500 mt-1 cursor-pointer"
              type="checkbox"
              id="acceptTerms"
              name="acceptTerms"
              checked={accepted}
              onChange={(e) => {
                setAccepted(e.target.checked);
                setError(null);
              }}
            />
            <label htmlFor="acceptTerms" className="text-sm text-black cursor-pointer">
              I have read and accepted the privacy policies and understand the purchase condition.
            </label>
          </div>

          {error && (
            <div className="text-red-500 text-sm text-center mt-2">
              {error}
            </div>
          )}

          <div className="flex justify-center items-center gap-4">
            <button 
              onClick={handleReadTerms}
              className="px-12 py-2 mt-3 font-semibold text-center rounded-3xl shadow-md text-white bg-black hover:bg-gray-800 transition-colors"
            >
              Read
            </button>
            <button 
              onClick={handleAcceptTerms}
              disabled={loading}
              className={`px-12 py-2 mt-3 font-semibold text-center rounded-3xl shadow-md border border-black transition-colors ${
                loading 
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                  : 'text-black bg-white hover:bg-gray-50'
              }`}
            >
              {loading ? 'Processing...' : 'Accept & Continue'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AcceptTermsAndConditions;

