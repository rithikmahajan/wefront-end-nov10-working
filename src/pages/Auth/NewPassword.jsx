import React, { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import eyeLogo from "../../assets/eye.png";

const NewPassword = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]); // State for 4 OTP digits
  const [isSubscribed, setIsSubscribed] = useState(true); // State for checkbox
  const inputRefs = useRef([]); // Refs for OTP inputs

  const navigate = useNavigate();

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const handleOtpChange = (index, value) => {
    if (/^[0-9]?$/.test(value)) {
      // Allow only single digit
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

  return (
    <div className="w-full min-h-screen flex justify-center items-center py-8 sm:py-12 md:py-16 px-4">
      <div className="w-full sm:w-4/5 md:w-3/5 lg:w-2/5 xl:w-2/6 rounded-xl bg-white shadow-[-10px_-10px_30px_4px_rgba(0,0,0,0.1),_10px_10px_30px_4px_rgba(45,78,255,0.15)] p-4 sm:p-6">
        <div className="flex flex-col justify-center mt-3 sm:mt-5 mx-3 sm:mx-5 gap-2 sm:gap-3">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">Create new password</h1>

          <p className="text-xs sm:text-sm">
            Your new password must be different <br className="hidden sm:block" />
from previously used password
          </p>

          <div className="relative">
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 focus:outline-none"
            >
              <img src={eyeLogo} alt="" className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <input
              className="px-2 py-1.5 sm:py-2 pr-10 rounded-lg border-2 border-black w-full text-xs sm:text-sm"
              placeholder="Enter password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="relative">
            <button
              type="button"
              onClick={toggleConfirmPasswordVisibility}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 focus:outline-none"
            >
              <img src={eyeLogo} alt="" className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <input
              className="px-2 py-1.5 sm:py-2 pr-10 rounded-lg border-2 border-black w-full text-xs sm:text-sm"
              placeholder="Re-enter password"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button 
            onClick={() => navigate('/password-changed')}
            className="px-6 sm:px-8 py-2.5 sm:py-3 mt-2 sm:mt-3 mx-2 sm:mx-4 md:mx-6 font-semibold text-center text-sm sm:text-base rounded-3xl shadow-md text-white bg-black hover:bg-gray-800 transition-colors"
          >
           Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewPassword;
