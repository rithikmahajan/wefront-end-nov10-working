import { useState, useRef, useEffect } from "react";
import GoogleIcon from "../../assets/GoogleIcon";
import AppleIcon from "../../assets/AppleIcon";
import { Link, useNavigate, useLocation } from "react-router";
import { signInWithGoogle, signInWithApple } from "../../services/authService";
import { auth } from "../../firebase/FirebaseConfig";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { getCountryCodes } from "../../services/countryService";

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

const LoginPhone = () => {
  const [activeOption, setActiveOption] = useState("phone");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [otpSent, setOtpSent] = useState(false);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [timer, setTimer] = useState(0);
  const [showAppleSignIn, setShowAppleSignIn] = useState(false);
  
  // Country code states
  const [countries, setCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const [countriesError, setCountriesError] = useState(null);
  
  const inputRefs = useRef([]);
  const recaptchaVerifier = useRef(null);
  const dropdownRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();
  
  // Get return path and checkout data from navigation state
  const from = location.state?.from || "/";
  const checkoutData = location.state?.checkoutData;
  const proceedToPayment = location.state?.proceedToPayment;

  // Detect Apple device on component mount
  useEffect(() => {
    setShowAppleSignIn(isAppleDevice());
  }, []);

  // Fetch countries from backend
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        setCountriesLoading(true);
        const countriesData = await getCountryCodes();
        setCountries(countriesData);
        
        // Set default to India if available
        const india = countriesData.find(c => c.code === 'IN');
        if (india) {
          setSelectedCountry(india);
        }
        
        setCountriesError(null);
      } catch (err) {
        console.error('Error loading countries:', err);
        setCountriesError('Unable to load country codes. Please contact support.');
      } finally {
        setCountriesLoading(false);
      }
    };

    fetchCountries();
  }, []);  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowCountryDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recaptchaVerifier.current) {
        try {
          recaptchaVerifier.current.clear();
        } catch (error) {
          console.log("Error clearing recaptcha on unmount:", error);
        }
      }
    };
  }, []);

  // Setup reCAPTCHA
  const setupRecaptcha = () => {
    if (!recaptchaVerifier.current) {
      try {
        recaptchaVerifier.current = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
          callback: (response) => {
            console.log("reCAPTCHA verified successfully", response);
          },
          'error-callback': (error) => {
            console.error("reCAPTCHA error:", error);
            setError("reCAPTCHA verification failed. Please refresh the page and try again.");
          }
        });
      } catch (error) {
        console.error("reCAPTCHA setup error:", error);
        setError("Failed to initialize reCAPTCHA. Please refresh the page.");
      }
    }
  };

  // Start timer for resend OTP
  const startTimer = () => {
    setTimer(60);
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    
    if (!phone || phone.length < 10) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      // Clear any existing recaptcha verifier
      if (recaptchaVerifier.current) {
        try {
          recaptchaVerifier.current.clear();
          recaptchaVerifier.current = null;
        } catch (clearError) {
          console.log("Error clearing recaptcha:", clearError);
        }
      }
      
      setupRecaptcha();
      
      // Ensure recaptcha is set up before proceeding
      if (!recaptchaVerifier.current) {
        throw new Error("Failed to initialize reCAPTCHA");
      }
      
      // Use selected country dial code
      const dialCode = selectedCountry?.dialCode || '+91';
      const phoneNumber = `${dialCode}${phone}`;
      console.log("Sending OTP to:", phoneNumber);
      
      const confirmation = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier.current);
      
      if (!confirmation) {
        throw new Error("No OTP received - reCAPTCHA verification may have failed");
      }
      
      setConfirmationResult(confirmation);
      setOtpSent(true);
      startTimer();
      console.log("OTP sent successfully");
    } catch (err) {
      console.error("Send OTP error:", err);
      
      // Better error messages
      let errorMessage = "Failed to send OTP. Please try again.";
      
      if (!err) {
        errorMessage = "reCAPTCHA verification failed. Please refresh the page and try again.";
      } else if (err.code === 'auth/invalid-phone-number') {
        errorMessage = "Invalid phone number format.";
      } else if (err.code === 'auth/quota-exceeded') {
        errorMessage = "SMS quota exceeded. Please try again later.";
      } else if (err.code === 'auth/operation-not-allowed') {
        errorMessage = "Phone authentication is not enabled. Please contact support.";
      } else if (err.code === 'auth/too-many-requests') {
        errorMessage = "Too many attempts. Please try again later.";
      } else if (err.code === 'auth/captcha-check-failed') {
        errorMessage = "reCAPTCHA verification failed. Please refresh and try again.";
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      
      // Clear recaptcha on error so it can be reinitialized
      if (recaptchaVerifier.current) {
        try {
          recaptchaVerifier.current.clear();
          recaptchaVerifier.current = null;
        } catch (clearError) {
          console.log("Error clearing recaptcha after error:", clearError);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    
    const otpCode = otp.join("");
    if (otpCode.length !== 6) {
      setError("Please enter the complete 6-digit OTP");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const result = await confirmationResult.confirm(otpCode);
      console.log("Phone login successful:", result.user);
      
      // Get Firebase token and send to backend
      const firebaseToken = await result.user.getIdToken();
      console.log("Firebase token obtained for phone:", result.user.phoneNumber);
      console.log("Token (first 20 chars):", firebaseToken.substring(0, 20) + "...");
      
      // TODO: Send to your backend API for verification and user creation
      // Uncomment and implement this when backend is ready:
      /*
      try {
        const response = await authAPI.loginWithPhone({
          phone: result.user.phoneNumber,
          firebaseToken,
          firebaseUid: result.user.uid
        });
        
        if (response.data?.data?.token) {
          setAuthToken(response.data.data.token);
        }
        if (response.data?.data?.user) {
          setUserData(response.data.data.user);
        }
      } catch (backendError) {
        console.error("Backend login error:", backendError);
        // Still allow navigation to home even if backend fails
      }
      */
      
      navigate("/");
    } catch (err) {
      console.error("Verify OTP error:", err);
      setError(err.message || "Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (timer > 0) return;
    
    setOtp(["", "", "", "", "", ""]);
    setError(null);
    await handleSendOTP({ preventDefault: () => {} });
  };

  const handleOtpChange = (index, value) => {
    if (/^[0-9]?$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      // Auto-focus next input
      if (value && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
      const newOtp = [...otp];
      newOtp[index] = "";
      setOtp(newOtp);
    }
  };

  const handleInputChange = (e) => {
    setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
    if (error) setError(null);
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
        navigate('/accept-tnc', {
          state: { from, checkoutData, proceedToPayment }
        });
        return;
      }
      
      // Navigate to original destination
      if (from === '/address' && checkoutData) {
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
        navigate('/accept-tnc', {
          state: { from, checkoutData, proceedToPayment }
        });
        return;
      }
      
      // Navigate to original destination
      if (from === '/address' && checkoutData) {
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
      console.error("Apple sign-in error:", err);
      
      // Better error messages for Apple Sign-In
      let errorMessage = "Apple sign-in failed. ";
      if (err.code === 'auth/operation-not-allowed') {
        errorMessage = "Apple Sign-In is not properly configured. Please ensure it's enabled in Firebase Console and has the required Service ID configured.";
      } else if (err.code === 'auth/unauthorized-domain') {
        errorMessage = "This domain is not authorized for Apple Sign-In. Please add it in Firebase Console.";
      } else if (err.code === 'auth/popup-closed-by-user') {
        errorMessage = "Apple Sign-In was cancelled.";
      } else if (err.message) {
        errorMessage += err.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex justify-center items-center bg-gray-100 py-8 sm:py-12 md:py-16 px-4 sm:px-0">
      <div className="w-full sm:w-4/5 md:w-3/5 lg:w-2/5 xl:w-2/6 rounded-xl bg-white shadow-[-10px_-10px_30px_4px_rgba(0,0,0,0.1),_10px_10px_30px_4px_rgba(45,78,255,0.15)] p-4 sm:p-6">
        <p className="font-light text-end text-xs sm:text-sm cursor-pointer hover:text-gray-600" onClick={() => navigate("/")}>SKIP</p>

        <h1 className="font-bold text-xl sm:text-2xl text-center my-3 sm:my-4">
          Log into your account
        </h1>

        <div className="flex justify-end text-xs my-3 mx-2 sm:mx-3">
          <button
            onClick={() => setActiveOption("phone")}
            className={`relative flex items-center space-x-1 sm:space-x-2 pl-3 sm:pl-4 pr-4 sm:pr-5 py-1.5 sm:py-2 rounded-full transition-all duration-300 ease-in-out ${
              activeOption === "phone"
                ? "text-white bg-black shadow-md border-2 border-black z-20"
                : "text-gray-600 border hover:text-gray-800 z-10"
            }`}
          >
            <span className="font-medium text-xs sm:text-sm">Phone</span>
          </button>
          <button
            onClick={() => {
              navigate("/login");
              setActiveOption("email");
            }}
            className={`relative flex items-center pl-4 sm:pl-5 pr-3 sm:pr-4 py-1.5 sm:py-2 rounded-full transition-all duration-300 ease-in-out -ml-[16px] sm:-ml-[19px] ${
              activeOption === "email"
                ? "text-white bg-black shadow-md border-2 border-black z-20"
                : "text-gray-600 border hover:text-gray-800 z-10"
            }`}
          >
            <span className="font-medium text-xs sm:text-sm">Email</span>
          </button>
        </div>

        {/* Error message for country codes */}
        {countriesError && (
          <div className="mx-4 sm:mx-8 md:mx-10 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-xs sm:text-sm text-red-700">
              <strong>⚠️ Backend API Error:</strong> {countriesError}
            </p>
            <p className="text-xs text-red-600 mt-1">
              Please contact support. The endpoint <code className="bg-red-100 px-1 rounded">GET /api/config/country-codes</code> is not available.
            </p>
          </div>
        )}

        <form onSubmit={otpSent ? handleVerifyOTP : handleSendOTP} className="flex flex-col justify-center mt-4 sm:mt-5 mx-4 sm:mx-8 md:mx-10 gap-3">
          <div className="text-xs sm:text-sm gap-1 mx-2 sm:mx-3 rounded-lg flex py-2 px-2 items-center justify-center bg-[#FAFAFA] border border-[#EEEEEE]">
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                disabled={loading || otpSent || countriesLoading}
                className="flex items-center gap-1 sm:gap-2 hover:bg-gray-100 rounded-lg p-1 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {countriesLoading ? (
                  <div className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse bg-gray-300 rounded"></div>
                ) : selectedCountry ? (
                  <>
                    <span className="text-2xl">{selectedCountry.flag}</span>
                    <p className="font-semibold text-sm sm:text-base">{selectedCountry.dialCode}</p>
                    <div className="flex-shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" className="sm:w-[18px] sm:h-[18px]" viewBox="0 0 18 18" fill="none">
                        <path d="M4.5 6.75L9 11.25L13.5 6.75" stroke="#848688" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-red-600">Error loading countries</div>
                )}
              </button>

              {/* Country Dropdown */}
              {showCountryDropdown && (
                <div className="absolute top-full left-0 mt-2 w-72 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
                  {countries.map((country) => (
                    <button
                      key={country.code}
                      type="button"
                      onClick={() => {
                        setSelectedCountry(country);
                        setShowCountryDropdown(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-100 text-left transition-colors"
                    >
                      <span className="text-2xl">{country.flag}</span>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{country.name}</p>
                      </div>
                      <p className="text-sm text-gray-600">{country.dialCode}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="2" height="28" className="sm:h-[34px]" viewBox="0 0 2 34" fill="none">
                <path d="M1 0L1 34" stroke="#E9E9E9"/>
              </svg>
            </div>
            <input 
              placeholder="Enter phone number"
              name="phone"
              type="tel"
              value={phone}
              onChange={handleInputChange}
              disabled={loading || otpSent}
              maxLength="10"
              className="bg-[#FAFAFA] outline-none flex-1 min-w-0 text-sm sm:text-base"
              required
            />
          </div>

          {otpSent && (
            <>
              <p className="text-gray-500 text-xs text-center mt-2 px-2">
                Please enter the verification code we sent to {selectedCountry?.dialCode || '+91'} {phone}
              </p>

              <div className="flex justify-center gap-1.5 sm:gap-2 mt-2 px-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    className="w-8 h-8 sm:w-10 sm:h-10 text-center text-base sm:text-lg font-bold border-2 border-gray-300 rounded-lg focus:border-black focus:outline-none"
                    type="text"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    disabled={loading}
                  />
                ))}
              </div>

              <p className="text-[#12142080] text-xs text-center">
                {timer > 0 ? (
                  <>Resend in <span className="font-medium">00:{timer.toString().padStart(2, '0')}</span></>
                ) : (
                  <button 
                    type="button" 
                    onClick={handleResendOTP}
                    className="text-black underline font-medium"
                    disabled={loading}
                  >
                    Resend OTP
                  </button>
                )}
              </p>
            </>
          )}

          {error && (
            <div className="px-3 sm:px-4 py-2 sm:py-3 mx-2 sm:mx-3 bg-red-100 text-red-700 rounded-lg text-xs sm:text-sm">
              {error}
            </div>
          )}

          <div id="recaptcha-container"></div>

          <button 
            type="submit"
            disabled={loading}
            className="px-6 sm:px-8 py-2.5 sm:py-3 mt-2 sm:mt-3 mx-4 sm:mx-6 text-center font-semibold text-xs sm:text-sm rounded-3xl shadow-md text-white bg-black hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "PROCESSING..." : otpSent ? "VERIFY OTP" : "SEND OTP"}
          </button>
          
          <p className="text-xs text-gray-500 text-center px-2">
            Don&apos;t have an account?
            <Link to={"/signup-phone"}>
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

export default LoginPhone;
