import { useState, useEffect } from "react";
import { Link } from "react-router";
import indiaFlag from "../assets/india.png";
import useUser from "../hooks/useUser";

const Footer = () => {
  const { user, updateProfile, isAuthenticated } = useUser();
  const [selectedLanguage] = useState(user?.preferredLanguage || "en-GB");
  const [selectedCountry] = useState(user?.preferredCountry || "IN");
  const [shoppingPreference, setShoppingPreference] = useState(
    user?.shoppingPreference?.primaryGender?.toLowerCase() || "women"
  );
  const [additionalPreferences, setAdditionalPreferences] = useState({
    mens: user?.shoppingPreference?.additionalCategories?.includes('Mens') || false,
    women: user?.shoppingPreference?.additionalCategories?.includes('Women') || false,
    boy: user?.shoppingPreference?.additionalCategories?.includes('Boy') || false,
    girls: user?.shoppingPreference?.additionalCategories?.includes('Girls') || false
  });
  const [email, setEmail] = useState("");

  // Update state when user data changes
  useEffect(() => {
    if (user?.shoppingPreference) {
      setShoppingPreference(user.shoppingPreference.primaryGender?.toLowerCase() || "women");
      setAdditionalPreferences({
        mens: user.shoppingPreference.additionalCategories?.includes('Mens') || false,
        women: user.shoppingPreference.additionalCategories?.includes('Women') || false,
        boy: user.shoppingPreference.additionalCategories?.includes('Boy') || false,
        girls: user.shoppingPreference.additionalCategories?.includes('Girls') || false
      });
    }
  }, [user]);

  // Save shopping preference to backend
  const handleShoppingPreferenceChange = async (preference) => {
    setShoppingPreference(preference);
    
    if (isAuthenticated) {
      try {
        const additionalCategories = Object.entries(additionalPreferences)
          .filter(([, checked]) => checked)
          .map(([key]) => key.charAt(0).toUpperCase() + key.slice(1));
          
        await updateProfile({
          shoppingPreference: {
            primaryGender: preference.charAt(0).toUpperCase() + preference.slice(1),
            additionalCategories
          }
        });
      } catch (error) {
        console.error('Failed to save shopping preference:', error);
      }
    }
  };

  // Save additional preferences to backend
  const handleAdditionalPreferenceChange = async (key, value) => {
    const newPrefs = { ...additionalPreferences, [key]: value };
    setAdditionalPreferences(newPrefs);
    
    if (isAuthenticated) {
      try {
        const additionalCategories = Object.entries(newPrefs)
          .filter(([, checked]) => checked)
          .map(([prefKey]) => prefKey.charAt(0).toUpperCase() + prefKey.slice(1));
          
        await updateProfile({
          shoppingPreference: {
            primaryGender: shoppingPreference.charAt(0).toUpperCase() + shoppingPreference.slice(1),
            additionalCategories
          }
        });
      } catch (error) {
        console.error('Failed to save additional preference:', error);
      }
    }
  };

  // Format language display
  const getLanguageDisplay = () => {
    const languages = {
      'en-GB': 'English (United Kingdom)',
      'en-US': 'English (United States)',
      'es': 'Español',
      'fr': 'Français',
      'de': 'Deutsch',
      'hi': 'हिंदी'
    };
    return languages[selectedLanguage] || 'English (United Kingdom)';
  };

  // Format country display
  const getCountryDisplay = () => {
    const countries = {
      'IN': { name: 'India', currency: 'INR', symbol: '₹' },
      'US': { name: 'United States', currency: 'USD', symbol: '$' },
      'GB': { name: 'United Kingdom', currency: 'GBP', symbol: '£' },
      'CA': { name: 'Canada', currency: 'CAD', symbol: '$' },
      'AU': { name: 'Australia', currency: 'AUD', symbol: '$' }
    };
    const country = countries[selectedCountry] || countries['IN'];
    return `${country.name} (${country.symbol} ${country.currency})`;
  };

  return (
    <footer className="mt-auto">
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 md:px-8 my-4 sm:my-6">
        <div className="bg-black rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 lg:p-10 text-white">
        {/* Language and Region Section */}
        <div className="mb-4 sm:mb-6">
          <h2 className="text-base sm:text-lg md:text-[20px] font-normal mb-2">Language and region</h2>
          <p className="text-[11px] sm:text-[12px] text-gray-300 mb-3 sm:mb-4 leading-tight">
            Choose the language you&apos;d like to browse the app in
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* Language Selection */}
            <div className="flex items-center gap-2 sm:gap-3">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="sm:w-6 sm:h-6">
                <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="1.5"/>
                <path d="M12 3C12 3 8 7 8 12C8 17 12 21 12 21" stroke="white" strokeWidth="1.5"/>
                <path d="M12 3C12 3 16 7 16 12C16 17 12 21 12 21" stroke="white" strokeWidth="1.5"/>
                <path d="M3 12H21" stroke="white" strokeWidth="1.5"/>
                <path d="M5 8H19" stroke="white" strokeWidth="1.5"/>
                <path d="M5 16H19" stroke="white" strokeWidth="1.5"/>
              </svg>
              <span className="text-[13px] sm:text-[15px] font-medium">{getLanguageDisplay()}</span>
            </div>

            {/* Country/Region Selection */}
            <div>
              <p className="text-[10px] sm:text-[11px] text-gray-300 mb-2 sm:mb-3 leading-tight">
                Choose a country or region. This affects the country you are billed in, availability of items, price and delivery options.
              </p>
              <div className="flex items-center gap-2 sm:gap-3">
                <img src={indiaFlag} alt="Country" className="w-4 h-3 sm:w-5 sm:h-4" />
                <span className="text-[13px] sm:text-[15px] font-medium text-white">{getCountryDisplay()}</span>
              </div>
            </div>
          </div>
        </div>

        <hr className="border-white border-t mb-4 sm:mb-6" />

        {/* Shopping Preferences and Additional Preferences */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
          {/* Shopping Preferences */}
          <div>
            <h2 className="text-base sm:text-lg md:text-[20px] font-normal mb-3 sm:mb-4">My shopping preferences</h2>
            <div className="flex items-center gap-4 sm:gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <div 
                  onClick={() => handleShoppingPreferenceChange("women")}
                  className="w-[13px] h-[13px] rounded-full border border-white flex items-center justify-center cursor-pointer"
                >
                  {shoppingPreference === "women" && <div className="w-2 h-2 bg-white rounded-full"></div>}
                </div>
                <span className="text-[13px] sm:text-[15px] font-medium">Women</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <div 
                  onClick={() => handleShoppingPreferenceChange("men")}
                  className="w-[13px] h-[13px] rounded-full border border-white flex items-center justify-center cursor-pointer"
                >
                  {shoppingPreference === "men" && <div className="w-2 h-2 bg-white rounded-full"></div>}
                </div>
                <span className="text-[13px] sm:text-[15px] font-medium">Men</span>
              </label>
            </div>
          </div>

          {/* Additional Preferences */}
          <div>
            <h2 className="text-base sm:text-lg md:text-[20px] font-normal mb-3 sm:mb-4">Additional preferences</h2>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <div 
                  onClick={() => handleAdditionalPreferenceChange('mens', !additionalPreferences.mens)}
                  className="w-5 h-5 border border-[#bcbcbc] rounded-[3px] bg-black flex items-center justify-center cursor-pointer"
                >
                  {additionalPreferences.mens && (
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
                <span className="text-[13px] sm:text-[15px] font-medium">Mens</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <div 
                  onClick={() => handleAdditionalPreferenceChange('women', !additionalPreferences.women)}
                  className="w-5 h-5 border border-[#bcbcbc] rounded-[3px] bg-black flex items-center justify-center cursor-pointer"
                >
                  {additionalPreferences.women && (
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
                <span className="text-[13px] sm:text-[15px] font-medium">Women</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <div 
                  onClick={() => handleAdditionalPreferenceChange('boy', !additionalPreferences.boy)}
                  className="w-5 h-5 border border-[#bcbcbc] rounded-[3px] bg-black flex items-center justify-center cursor-pointer"
                >
                  {additionalPreferences.boy && (
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
                <span className="text-[13px] sm:text-[15px] font-medium">Boy</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <div 
                  onClick={() => handleAdditionalPreferenceChange('girls', !additionalPreferences.girls)}
                  className="w-5 h-5 border border-[#bcbcbc] rounded-[3px] bg-black flex items-center justify-center cursor-pointer"
                >
                  {additionalPreferences.girls && (
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
                <span className="text-[13px] sm:text-[15px] font-medium">Girls</span>
              </label>
            </div>
          </div>
        </div>

        <hr className="border-white border-t mb-4 sm:mb-6" />

        {/* Main Footer Content */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-4 sm:mb-6">
          {/* Newsletter Section */}
          <div>
            <p className="text-[11px] sm:text-[12px] text-gray-300 mb-3 leading-tight">
              Subscribe to indulge in the exclusive updates and events.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 mb-4 sm:mb-6">
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter Your email"
                className="bg-black border border-[#ebebeb] rounded-full px-3 sm:px-4 py-2 sm:py-2.5 text-[11px] sm:text-[12px] flex-1 text-white placeholder-gray-500 outline-none focus:border-white"
              />
              <button className="bg-white text-black px-6 sm:px-8 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-[12px] font-normal uppercase tracking-wider hover:bg-gray-200 transition-colors">
                JOIN
              </button>
            </div>
            
            <h3 className="text-base sm:text-lg md:text-[20px] font-normal mb-2 sm:mb-3">Social</h3>
            <Link to="mailto:Contact@yoraa.in" className="text-[11px] sm:text-[12px] text-gray-300 underline hover:text-white">
              Contact@yoraa.in
            </Link>
          </div>

          {/* Brand Section */}
          <div>
            <h3 className="text-base sm:text-lg md:text-[20px] font-normal mb-3 sm:mb-4">Brand</h3>
            <ul className="space-y-2 sm:space-y-2.5 text-[11px] sm:text-[12px] text-gray-300">
              <li><Link to="/about-us" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact-us" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><a href="https://yoraa.app" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Terms & Conditions</a></li>
              <li><a href="https://yoraa.co" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><Link to="/feedback" className="hover:text-white transition-colors">Rate us</Link></li>
            </ul>
          </div>

          {/* Client Services Section */}
          <div>
            <h3 className="text-base sm:text-lg md:text-[20px] font-normal mb-3 sm:mb-4">CLIENT SERVICES</h3>
            <ul className="space-y-2 sm:space-y-2.5 text-[11px] sm:text-[12px] text-gray-300">
              <li><Link to="/refund-cancel" className="hover:text-white transition-colors">Refund And Cancel Policy</Link></li>
              <li><Link to="/payment" className="hover:text-white transition-colors">Payment Policy</Link></li>
              <li><Link to="/shipping-and-delivery" className="hover:text-white transition-colors">Shipping And Delivery Policy</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">FAQs</Link></li>
              <li><Link to="/order" className="hover:text-white transition-colors">Track Order</Link></li>
              <li><Link to="/support" className="hover:text-white transition-colors">Support</Link></li>
            </ul>
          </div>

          {/* Stay Connected Section */}
          <div>
            <h3 className="text-base sm:text-lg md:text-[20px] font-normal mb-3 sm:mb-4">Stay Connected</h3>
            <a 
              href="https://www.instagram.com/yoraa.in" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 mb-3 sm:mb-4 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="sm:w-6 sm:h-6">
                <path d="M9 22H15C20 22 22 20 22 15V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 15.5C13.933 15.5 15.5 13.933 15.5 12C15.5 10.067 13.933 8.5 12 8.5C10.067 8.5 8.5 10.067 8.5 12C8.5 13.933 10.067 15.5 12 15.5Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M17.6361 7H17.6477" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className="text-[11px] sm:text-[12px] text-gray-300">join us on Instagram</span>
            </a>

            {/* App Download Buttons */}
            <div className="space-y-2 mb-4 sm:mb-6">
              <p className="text-[11px] sm:text-[12px] text-gray-300">Download on</p>
              <p className="text-[11px] sm:text-[12px] text-gray-300">Get it on</p>
            </div>

            {/* Features */}
            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-[28px] h-[28px] sm:w-[38px] sm:h-[38px] flex items-center justify-center">
                  <svg width="24" height="24" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg" className="sm:w-[30px] sm:h-[30px]">
                    <circle cx="15" cy="15" r="14" stroke="white" strokeWidth="1"/>
                    <path d="M15 5C15 5 10 9 10 15C10 21 15 25 15 25" stroke="white" strokeWidth="1"/>
                    <path d="M15 5C15 5 20 9 20 15C20 21 15 25 15 25" stroke="white" strokeWidth="1"/>
                    <path d="M5 15H25" stroke="white" strokeWidth="1"/>
                    <path d="M7 10H23" stroke="white" strokeWidth="1"/>
                    <path d="M7 20H23" stroke="white" strokeWidth="1"/>
                  </svg>
                </div>
                <p className="text-[11px] sm:text-[12px] font-bold">GLOBAL SHIPPING</p>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-[28px] h-[28px] sm:w-[38px] sm:h-[38px] flex items-center justify-center">
                  <svg width="24" height="24" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg" className="sm:w-[30px] sm:h-[30px]">
                    <path d="M15 3L17.5 8L23 9L19 13L20 18.5L15 16L10 18.5L11 13L7 9L12.5 8L15 3Z" stroke="white" strokeWidth="1" fill="none"/>
                    <circle cx="15" cy="15" r="13" stroke="white" strokeWidth="1"/>
                  </svg>
                </div>
                <p className="text-[11px] sm:text-[12px] font-bold text-[#e6e6e6]">RISK-FREE PURCHASE</p>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-[28px] h-[28px] sm:w-[31px] sm:h-[31px] flex items-center justify-center">
                  <svg width="24" height="24" viewBox="0 0 31 31" fill="none" xmlns="http://www.w3.org/2000/svg" className="sm:w-[31px] sm:h-[31px]">
                    <path d="M23 19.5C23 20.163 22.7366 20.7989 22.2678 21.2678C21.7989 21.7366 21.163 22 20.5 22H10.5L6 26.5V9.5C6 8.83696 6.26339 8.20107 6.73223 7.73223C7.20107 7.26339 7.83696 7 8.5 7H20.5C21.163 7 21.7989 7.26339 22.2678 7.73223C22.7366 8.20107 23 8.83696 23 9.5V19.5Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M11.5 13H17.5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                    <path d="M11.5 17H15.5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </div>
                <p className="text-[11px] sm:text-[12px] font-bold">ONLINE ASSISTANCE</p>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <hr className="border-white border-t mb-3 sm:mb-4" />
        <p className="text-center text-[11px] sm:text-[12px] font-medium text-gray-300">
          © 2025 YORA. All rights reserved.
        </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
