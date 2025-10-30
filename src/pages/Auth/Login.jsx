import { useState, useEffect } from "react";
import eyeLogo from "../../assets/eye.png";
import GoogleIcon from "../../assets/GoogleIcon";
import AppleIcon from "../../assets/AppleIcon";
import { Link, useNavigate, useLocation } from "react-router";
import { loginWithEmail, signInWithGoogle, signInWithApple } from "../../services/authService";
import { cartAPI, wishlistAPI } from "../../services/apiEndpoints";
import { syncLocalWishlistToServer } from "../../utils/localWishlist";

// Utility function to detect Apple devices
const isAppleDevice = () => {
  const userAgent = window.navigator.userAgent.toLowerCase();
  const platform = window.navigator.platform.toLowerCase();
  
  // Check for iOS devices
  const isIOS = /iphone|ipad|ipod/.test(userAgent);
  
  // Check for macOS
  const isMac = /mac/.test(platform) && !/(iphone|ipad|ipod)/.test(userAgent);
  
  // Additional check for newer iPads that identify as Mac
  const isMacLikeIOS = /macintosh/.test(userAgent) && 'ontouchend' in document;
  
  return isIOS || isMac || isMacLikeIOS;
};

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [activeOption, setActiveOption] = useState("email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showAppleSignIn, setShowAppleSignIn] = useState(false);
  
  // Form data
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const navigate = useNavigate();
  const location = useLocation();
  
  // Get return path and checkout data from navigation state
  const from = location.state?.from || "/";
  const checkoutData = location.state?.checkoutData;

  // Detect Apple device on component mount
  useEffect(() => {
    setShowAppleSignIn(isAppleDevice());
  }, []);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (error) setError(null);
  };

  // Helper function to sync local wishlist after login
  const handleWishlistSync = async () => {
    try {
      console.log('🔄 Syncing local wishlist to server...');
      const results = await syncLocalWishlistToServer(wishlistAPI.add);
      
      if (results.total > 0) {
        console.log(`✅ Wishlist sync complete: ${results.success}/${results.total} items synced`);
        // Dispatch event to refresh wishlist UI
        window.dispatchEvent(new CustomEvent('wishlistUpdated'));
      }
    } catch (err) {
      console.error('❌ Error syncing wishlist:', err);
      // Don't block login flow if wishlist sync fails
    }
  };

  // Helper function to handle buy now continuation after login
  const handleBuyNowContinuation = async () => {
    const pendingBuyNow = sessionStorage.getItem('pendingBuyNow');
    if (!pendingBuyNow) return false;

    try {
      const buyNowData = JSON.parse(pendingBuyNow);
      console.log('🛒 Continuing Buy Now after login:', buyNowData);

      // Add item to cart
      await cartAPI.add({
        itemId: buyNowData.productId,
        sizeId: buyNowData.sizeId,
        quantity: buyNowData.quantity || 1,
        size: buyNowData.size,
        sku: buyNowData.sku,
      });

      // Clear the pending buy now data
      sessionStorage.removeItem('pendingBuyNow');
      sessionStorage.removeItem('returnUrl');

      console.log('✅ Buy Now item added to cart, navigating to cart');
      
      // Navigate to cart
      navigate('/cart');
      return true;
    } catch (err) {
      console.error('❌ Error continuing buy now:', err);
      // Clear the pending data even if there's an error
      sessionStorage.removeItem('pendingBuyNow');
      sessionStorage.removeItem('returnUrl');
      return false;
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.email || !formData.password) {
      setError("Please fill in all fields");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const result = await loginWithEmail({
        email: formData.email,
        password: formData.password
      });

      console.log("Login successful:", result);
      
      // Check if user is first-time (isProfile is false)
      const isFirstTimeUser = result.user && !result.user.isProfile;
      
      if (isFirstTimeUser) {
        console.log('👤 First-time user detected, showing Terms & Conditions');
        
        // Navigate to Terms and Conditions with return path
        navigate('/accept-tnc', {
          state: {
            from,
            checkoutData,
            proceedToPayment: location.state?.proceedToPayment
          }
        });
        return;
      }
      
      // Sync local wishlist to server (non-blocking)
      handleWishlistSync();
      
      // Check for pending buy now action
      const buyNowHandled = await handleBuyNowContinuation();
      if (buyNowHandled) {
        return; // Buy now continuation handled, navigation already done
      }
      
      // Navigate back to checkout if coming from there, otherwise go home
      if (from === '/address' && checkoutData) {
        console.log('✅ Redirecting back to checkout with saved data');
        
        // Trigger payment processing immediately after redirect
        const shouldProceedToPayment = location.state?.proceedToPayment || false;
        
        navigate('/address', {
          state: {
            cartItems: checkoutData.cartItems,
            subtotal: checkoutData.subtotal,
            savedFormData: checkoutData.formData,
            savedPromo: checkoutData.selectedPromo,
            savedDiscount: checkoutData.discount,
            autoSubmit: shouldProceedToPayment // Flag to auto-submit the order
          }
        });
      } else {
        navigate(from);
      }
    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await signInWithGoogle();
      console.log("Google sign-in successful:", result);
      
      // Check if user is first-time (isProfile is false)
      const isFirstTimeUser = result.user && !result.user.isProfile;
      
      if (isFirstTimeUser) {
        console.log('👤 First-time user detected, showing Terms & Conditions');
        
        // Navigate to Terms and Conditions with return path
        navigate('/accept-tnc', {
          state: {
            from,
            checkoutData,
            proceedToPayment: location.state?.proceedToPayment
          }
        });
        return;
      }
      
      // Sync local wishlist to server (non-blocking)
      handleWishlistSync();
      
      // Check for pending buy now action
      const buyNowHandled = await handleBuyNowContinuation();
      if (buyNowHandled) {
        return; // Buy now continuation handled, navigation already done
      }
      
      // Navigate back to checkout if coming from there, otherwise go home
      if (from === '/address' && checkoutData) {
        console.log('✅ Redirecting back to checkout with saved data');
        
        const shouldProceedToPayment = location.state?.proceedToPayment || false;
        
        navigate('/address', {
          state: {
            cartItems: checkoutData.cartItems,
            subtotal: checkoutData.subtotal,
            savedFormData: checkoutData.formData,
            savedPromo: checkoutData.selectedPromo,
            savedDiscount: checkoutData.discount,
            autoSubmit: shouldProceedToPayment
          }
        });
      } else {
        navigate(from);
      }
    } catch (err) {
      console.error("Google sign-in error:", err);
      setError(err.message || "Google sign-in failed");
    } finally {
      setLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await signInWithApple();
      console.log("Apple sign-in successful:", result);
      
      // Check if user is first-time (isProfile is false)
      const isFirstTimeUser = result.user && !result.user.isProfile;
      
      if (isFirstTimeUser) {
        console.log('👤 First-time user detected, showing Terms & Conditions');
        
        // Navigate to Terms and Conditions with return path
        navigate('/accept-tnc', {
          state: {
            from,
            checkoutData,
            proceedToPayment: location.state?.proceedToPayment
          }
        });
        return;
      }
      
      // Sync local wishlist to server (non-blocking)
      handleWishlistSync();
      
      // Check for pending buy now action
      const buyNowHandled = await handleBuyNowContinuation();
      if (buyNowHandled) {
        return; // Buy now continuation handled, navigation already done
      }
      
      // Navigate back to checkout if coming from there, otherwise go home
      if (from === '/address' && checkoutData) {
        console.log('✅ Redirecting back to checkout with saved data');
        
        const shouldProceedToPayment = location.state?.proceedToPayment || false;
        
        navigate('/address', {
          state: {
            cartItems: checkoutData.cartItems,
            subtotal: checkoutData.subtotal,
            savedFormData: checkoutData.formData,
            savedPromo: checkoutData.selectedPromo,
            savedDiscount: checkoutData.discount,
            autoSubmit: shouldProceedToPayment
          }
        });
      } else {
        navigate(from);
      }
    } catch (err) {
      console.error("Apple sign-in error:", err);
      setError(err.message || "Apple sign-in failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex justify-center items-center bg-gray-100 py-8 sm:py-12 md:py-16 px-4 sm:px-0">
      <div className="w-full sm:w-4/5 md:w-3/5 lg:w-2/5 xl:w-2/6 rounded-xl bg-white shadow-[-10px_-10px_30px_4px_rgba(0,0,0,0.1),_10px_10px_30px_4px_rgba(45,78,255,0.15)] p-4 sm:p-6">
      <p className="font-light text-end text-xs sm:text-sm cursor-pointer hover:text-gray-600" onClick={() => navigate("/")}>SKIP</p>
        
        <h1 className="font-bold text-xl sm:text-2xl text-center my-3 sm:my-4">Log into your account</h1>

        <div className="flex justify-end text-xs my-3 mx-2 sm:mx-3">
          <button
            onClick={() => {
              navigate("/login-phone")
              setActiveOption("phone")}}
            className={`
              relative flex items-center space-x-1 sm:space-x-2 pl-3 sm:pl-4 pr-4 sm:pr-5 py-1.5 sm:py-2 rounded-full transition-all duration-300 ease-in-out
              ${
                activeOption === "phone"
                  ? "text-white bg-black shadow-md border-2 border-black z-20"
                  : "text-gray-600 border hover:text-gray-800 z-10"
              }
            `}
          >
            <span className="font-medium text-xs sm:text-sm">Phone</span>
          </button>
          <button
            onClick={() => setActiveOption("email")}
            className={`
              relative flex items-center pl-4 sm:pl-5 pr-3 sm:pr-4 py-1.5 sm:py-2 rounded-full transition-all duration-300 ease-in-out -ml-[16px] sm:-ml-[19px]
              ${
                activeOption === "email"
                  ? "text-white bg-black shadow-md border-2 border-black z-20"
                  : "text-gray-600 border hover:text-gray-800 z-10"
              }
            `}
          >
            <span className="font-medium text-xs sm:text-sm">Email</span>
          </button>
        </div>

        <form onSubmit={handleEmailLogin} className="flex flex-col justify-center mt-4 sm:mt-5 mx-4 sm:mx-8 md:mx-10 gap-3">
          <input
            className="px-3 py-2 rounded-lg border-2 border-black text-sm sm:text-base"
            placeholder="Email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            disabled={loading}
            required
          />
          <div className="relative">
            <input
              className="px-3 py-2 pr-10 rounded-lg border-2 border-black w-full text-sm sm:text-base"
              placeholder="Password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              disabled={loading}
              required
            />
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 focus:outline-none"
              disabled={loading}
            >
              <img
                src={eyeLogo}
                alt="toggle password visibility"
                className="w-5 h-5 opacity-60 hover:opacity-100 transition-opacity"
              />
            </button>
          </div>
          
          <Link to="/forgot-password">
            <p className="text-end text-black text-xs hover:underline">
              Forgot Password?
            </p>
          </Link>

          {error && (
            <div className="px-3 sm:px-4 py-2 sm:py-3 bg-red-100 text-red-700 rounded-lg text-xs sm:text-sm">
              {error}
            </div>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="px-6 sm:px-8 py-2.5 sm:py-3 mt-2 sm:mt-3 mx-4 sm:mx-6 text-center font-semibold text-xs sm:text-sm rounded-3xl shadow-md text-white bg-black hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "LOGGING IN..." : "LOGIN"}
          </button>
          
          <p className="text-xs text-gray-500 text-center">
            Don&apos;t have an account?
            <Link to={"/signup"}>
              <span className="underline text-center text-black ml-1 hover:text-gray-700">Sign Up</span>
            </Link>
          </p>
          
          <button 
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className={`text-xs sm:text-sm gap-2 mx-6 sm:mx-10 rounded-lg flex py-3 items-center justify-center bg-neutral-50 border border-[#EEEEEE] hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-[#616161] font-normal ${!showAppleSignIn ? 'mb-8 sm:mb-12' : ''}`}
          >
            <GoogleIcon width={18} height={18} />
            Sign up with Google
          </button>
          
          {showAppleSignIn && (
            <button 
              type="button"
              onClick={handleAppleSignIn}
              disabled={loading}
              className="text-xs sm:text-sm gap-2 mx-6 sm:mx-10 mb-8 sm:mb-12 rounded-lg flex py-3 items-center justify-center bg-neutral-50 border border-[#EEEEEE] hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-[#616161] font-normal"
            >
              <AppleIcon width={14} height={18} />
              Sign up with Apple
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default Login;