import { useRef, useState, useEffect } from "react";
import GoogleIcon from "../../assets/GoogleIcon";
import AppleIcon from "../../assets/AppleIcon";
import Checkbox from "../../components/ui/Checkbox";
import { Link, useNavigate } from "react-router"; // Fixed import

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

const SignupPhone = () => {
  const [activeOption, setActiveOption] = useState("phone");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]); // State for 4 OTP digits
  const [isSubscribed, setIsSubscribed] = useState(true); // State for checkbox
  const [showAppleSignIn, setShowAppleSignIn] = useState(false);
  const inputRefs = useRef([]); // Refs for OTP inputs

  const navigate = useNavigate();

  // Detect Apple device on component mount
  useEffect(() => {
    setShowAppleSignIn(isAppleDevice());
  }, []);

  const handleOtpChange = (index, value) => {
    if (/^[0-9]?$/.test(value)) { // Allow only single digit
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      // Auto-focus next input
      if (value && index < 3) {
        inputRefs.current[index + 1]?.focus();
      }
      // Auto-focus previous input on backspace
      if (!value && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  function submitHandler(e) {
    e.preventDefault();
    const fullOtp = otp.join(""); // Combine OTP digits
    console.log("Phone:", mobile);
    console.log("OTP:", fullOtp);
    console.log("Subscribed to emails:", isSubscribed);
    // Add API call or navigation logic here
  }

  return (
    <div className="w-full min-h-screen flex justify-center items-center py-8 sm:py-12 md:py-16 px-4 sm:px-0">
      <div className="w-full sm:w-4/5 md:w-3/5 lg:w-2/5 xl:w-2/6 rounded-xl bg-white shadow-[-10px_-10px_30px_4px_rgba(0,0,0,0.1),_10px_10px_30px_4px_rgba(45,78,255,0.15)] p-4 sm:p-6">
        <div className="flex justify-center my-4 sm:my-6 gap-3 sm:gap-4">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="38"
            className="sm:w-8 sm:h-12"
            viewBox="0 0 32 50"
            fill="none"
          >
            <path
              d="M17.5111 40.2085L11.9847 50L10.1588 45.6935L15.687 35.902L17.5111 40.2085Z"
              fill="black"
            />
            <path
              d="M11.9325 15.6367L17.2431 22.6168L21.2242 15.9154H25.5147L15.0394 33.5687H14.3306L14.7335 34.0828L7.48909 46.2909H3.19676L15.1473 26.154H17.9069L16.5973 24.4814L13.9978 24.447L7.24443 15.5733L11.9325 15.6367Z"
              fill="black"
            />
            <path
              d="M24.7556 27.6112L19.2273 37.4027L17.4032 33.0962L22.9296 23.3047L24.7556 27.6112Z"
              fill="black"
            />
            <path
              d="M32 15.0139L26.4718 24.8054L24.6476 20.4989L30.174 10.7074L32 15.0139Z"
              fill="black"
            />
            <path
              d="M31.1563 4.2703L25.8188 14.1613L23.9119 9.88921L29.2512 0L31.1563 4.2703Z"
              fill="black"
            />
            <path
              d="M4.68816 4.84052L11.4396 13.7124L6.75332 13.649L0 4.77535L4.68816 4.84052Z"
              fill="black"
            />
          </svg>
          <p className="text-base sm:text-lg font-inter font-bold">BECOME A YORAA MEMBER</p>
        </div>
        <p className="text-center text-[#8D8D8D] text-xs sm:text-[14px] px-2">
          Create your profile and get first access to the <br className="hidden sm:block" /> very best
          products and inspirations.
        </p>

        <div className="flex justify-end text-xs my-3 mx-2 sm:mx-3">
          <button
            onClick={() => setActiveOption("phone")}
            className={
              activeOption === "phone"
                ? "relative flex items-center space-x-1 sm:space-x-2 pl-3 sm:pl-4 pr-4 sm:pr-5 py-1.5 sm:py-2 rounded-full transition-all duration-300 ease-in-out text-white bg-black shadow-md border-2 border-black z-20"
                : "relative flex items-center space-x-1 sm:space-x-2 pl-3 sm:pl-4 pr-4 sm:pr-5 py-1.5 sm:py-2 rounded-full transition-all duration-300 ease-in-out text-gray-600 border hover:text-gray-800 z-10"
            }
          >
            <span className="font-medium text-xs sm:text-sm">Phone</span>
          </button>
          <button
            onClick={() => {
              navigate("/signup");
              setActiveOption("email");
            }}
            className={
              activeOption === "email"
                ? "relative flex items-center pl-4 sm:pl-5 pr-3 sm:pr-4 py-1.5 sm:py-2 rounded-full transition-all duration-300 ease-in-out -ml-[16px] sm:-ml-[19px] text-white bg-black shadow-md border-2 border-black z-20"
                : "relative flex items-center pl-4 sm:pl-5 pr-3 sm:pr-4 py-1.5 sm:py-2 rounded-full transition-all duration-300 ease-in-out -ml-[16px] sm:-ml-[19px] text-gray-600 border hover:text-gray-800 z-10"
            }
          >
            <span className="font-medium text-xs sm:text-sm">Email</span>
          </button>
        </div>

        <div className="flex flex-col justify-center mt-4 sm:mt-5 mx-4 sm:mx-5 gap-3">
          <input
            className="px-3 py-2 rounded-lg border-2 border-black text-sm sm:text-base"
            placeholder="Phone Number"
            type="tel"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
          />
          <p className="text-gray-500 text-xs text-center px-2">
            Please enter the verification code we sent to your number
          </p>

          {/* OTP Input Fields */}
          <div className="flex justify-center gap-1.5 sm:gap-2">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                className="w-10 h-10 sm:w-12 sm:h-12 text-center text-base sm:text-lg font-bold border-2 border-gray-300 rounded-full focus:border-black focus:outline-none"
                type="text"
                maxLength="1"
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
              />
            ))}
          </div>
          <p className="text-[#12142080] text-xs text-end">Resend in <span className="font-medium">00:10</span> </p>

          <div className="flex items-center justify-center gap-2 text-gray-500">
            <Checkbox
              checked={isSubscribed}
              onChange={(e) => setIsSubscribed(e.target.checked)}
              id="email-updates-phone"
              name="emailUpdates"
            />
            <p className="text-xs">
              Sign up for emails to get updates on YORAA products, offers and your
              Member benefits
            </p>
          </div>
          <p className="text-center text-gray-500 text-xs px-2">
            By creating an account, you agree to the{" "}
            <span className="underline">Privacy <br className="hidden sm:block" /> Policy</span> and{" "}
            <span className="underline">Terms of Use.</span>
          </p>

          <button
            onClick={submitHandler}
            className="px-6 sm:px-8 py-2.5 sm:py-3 mt-2 sm:mt-3 mx-4 sm:mx-6 text-center text-xs sm:text-sm rounded-3xl shadow-md text-white bg-black hover:bg-gray-800 transition-colors"
          >
            SIGN UP
          </button>
          <p className="text-xs text-gray-500 text-center">
            Already a Member?
            <Link to="/login">
              <span className="underline text-center text-black ml-1 hover:text-gray-700">Sign In</span>
            </Link>
          </p>
          <button className={`text-xs sm:text-sm gap-2 mx-6 sm:mx-10 rounded-lg flex py-2 items-center justify-center bg-[#FAFAFA] border border-[#EEEEEE] hover:bg-gray-100 transition-colors ${!showAppleSignIn ? 'mb-8 sm:mb-12' : ''}`}>
            <GoogleIcon width={20} height={20} />
            Sign Up with Google
          </button>
          {showAppleSignIn && (
            <button className="text-xs sm:text-sm gap-2 mx-6 sm:mx-10 mb-8 sm:mb-12 rounded-lg flex py-2 items-center justify-center bg-[#FAFAFA] border border-[#EEEEEE] hover:bg-gray-100 transition-colors">
              <AppleIcon width={14} height={18} />
              Sign Up with Apple
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SignupPhone;