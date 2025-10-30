import React, { useRef, useState } from "react";
import { Link, useNavigate } from "react-router"; 

const ForgotPassword = () => {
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

  

  return (
    <div className="w-full min-h-screen flex justify-center items-center py-8 sm:py-12 md:py-16 px-4 sm:px-0">
      <div className="w-full sm:w-4/5 md:w-3/5 lg:w-2/5 xl:w-2/6 rounded-xl bg-white shadow-[-10px_-10px_30px_4px_rgba(0,0,0,0.1),_10px_10px_30px_4px_rgba(45,78,255,0.15)] p-4 sm:p-6">
      
      



        <div className="flex flex-col justify-center mt-4 sm:mt-5 mx-4 sm:mx-5 gap-3">
          <h1 className="text-xl sm:text-2xl font-bold">Forgot password?</h1>
          
                    <p className="text-xs sm:text-sm">
            Enter email / Phone Number associated with <br className="hidden sm:block" /> your account and we&apos;ll send and email with <br className="hidden sm:block" /> intructions to reset your password
          </p>


          <div className="relative">
            <button
                      type="button"
                      onClick={togglePasswordVisibility}
                      className="absolute left-2 top-1/2 transform -translate-y-1/2 focus:outline-none"
                    >
                     <svg xmlns="http://www.w3.org/2000/svg" width="18" height="11" className="sm:w-5 sm:h-3" viewBox="0 0 20 12" fill="none">
  <path d="M19.222 1V9.75C19.222 10.4375 18.4766 11 17.5655 11H2.65655C1.74545 11 1 10.4375 1 9.75V1" stroke="#8D8D8D" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M19.222 1L11.0884 6.0875C10.5086 6.40625 9.72173 6.40625 9.14194 6.0875L1 1H19.222Z" stroke="#8D8D8D" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M1 1H19.222" stroke="#8D8D8D" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
</svg>
                    </button>
                    <input
                      className="px-8 sm:px-9 py-2 pr-10 rounded-lg border-2 border-black w-full text-sm sm:text-base"
                      placeholder="Enter your email here"
                      type="email"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    
                  </div>

            <button 
              onClick={() => navigate('/new-password')}
              className="px-6 sm:px-8 py-2.5 sm:py-3 mt-2 sm:mt-3 mx-4 sm:mx-6 font-semibold text-center text-xs sm:text-sm rounded-3xl shadow-md text-white bg-black hover:bg-gray-800 transition-colors"
            >
            Continue
          </button>

         
          

     
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;