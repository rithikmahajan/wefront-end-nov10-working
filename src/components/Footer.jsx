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
  
  // Dropdown states for mobile
  const [expandedSection, setExpandedSection] = useState(null);
  
  // Country/Region modal state
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  // Country/Region data matching the second screenshot
  const countries = [
    { code: 'AR', name: 'Argentina', language: 'Español', currency: 'ARS', symbol: '$' },
    { code: 'AT', name: 'Österreich', language: 'Deutsch', currency: 'EUR', symbol: '€' },
    { code: 'AU', name: 'Australia', language: 'English', currency: 'AUD', symbol: '$' },
    { code: 'BE', name: 'Belgique', language: 'Français', currency: 'EUR', symbol: '€' },
    { code: 'BE', name: 'België', language: 'Nederlands', currency: 'EUR', symbol: '€' },
    { code: 'BR', name: 'Brasil', language: 'Português', currency: 'BRL', symbol: 'R$' },
    { code: 'CA', name: 'Canada', language: 'English', currency: 'CAD', symbol: '$' },
    { code: 'CA', name: 'Canada', language: 'Français', currency: 'CAD', symbol: '$' },
    { code: 'CL', name: 'Chile', language: 'Español', currency: 'CLP', symbol: '$' },
    { code: 'CO', name: 'Colombia', language: 'Español', currency: 'COP', symbol: '$' },
    { code: 'DK', name: 'Danmark', language: 'Dansk', currency: 'DKK', symbol: 'kr' },
    { code: 'DE', name: 'Deutschland', language: 'Deutsch', currency: 'EUR', symbol: '€' },
    { code: 'ES', name: 'España', language: 'Español', currency: 'EUR', symbol: '€' },
    { code: 'US', name: 'Estados Unidos', language: 'Español', currency: 'USD', symbol: '$' },
    { code: 'FR', name: 'France', language: 'Français', currency: 'EUR', symbol: '€' },
    { code: 'HK', name: 'Hong Kong', language: 'English', currency: 'HKD', symbol: '$' },
    { code: 'IN', name: 'India', language: 'English', currency: 'INR', symbol: '₹' },
    { code: 'IN', name: 'India', language: 'हिंदी', currency: 'INR', symbol: '₹' },
    { code: 'ID', name: 'Indonesia', language: 'Bahasa Indonesia', currency: 'IDR', symbol: 'Rp' },
    { code: 'IE', name: 'Ireland', language: 'English', currency: 'EUR', symbol: '€' },
    { code: 'IL', name: 'Israel', language: 'English', currency: 'ILS', symbol: '₪' },
    { code: 'IT', name: 'Italia', language: 'Italiano', currency: 'EUR', symbol: '€' },
    { code: 'MY', name: 'Malaysia', language: 'English', currency: 'MYR', symbol: 'RM' },
    { code: 'MX', name: 'México', language: 'Español', currency: 'MXN', symbol: '$' },
    { code: 'NL', name: 'Nederland', language: 'Nederlands', currency: 'EUR', symbol: '€' },
    { code: 'NZ', name: 'New Zealand', language: 'English', currency: 'NZD', symbol: '$' },
    { code: 'NO', name: 'Norge', language: 'Bokmål', currency: 'NOK', symbol: 'kr' },
    { code: 'PK', name: 'Pakistan', language: 'English', currency: 'PKR', symbol: '₨' },
    { code: 'PE', name: 'Perú', language: 'Español', currency: 'PEN', symbol: 'S/' },
    { code: 'PH', name: 'Philippines', language: 'English', currency: 'PHP', symbol: '₱' },
    { code: 'PL', name: 'Polska', language: 'Polski', currency: 'PLN', symbol: 'zł' },
    { code: 'PT', name: 'Portugal', language: 'Português', currency: 'EUR', symbol: '€' },
    { code: 'CH', name: 'Schweiz', language: 'Deutsch', currency: 'CHF', symbol: 'Fr' },
    { code: 'SG', name: 'Singapore', language: 'English', currency: 'SGD', symbol: '$' },
    { code: 'ZA', name: 'South Africa', language: 'English', currency: 'ZAR', symbol: 'R' },
    { code: 'SE', name: 'Sverige', language: 'Svenska', currency: 'SEK', symbol: 'kr' },
    { code: 'CH', name: 'Svizzera', language: 'Italiano', currency: 'CHF', symbol: 'Fr' },
    { code: 'CH', name: 'Suisse', language: 'Français', currency: 'CHF', symbol: 'Fr' },
    { code: 'TR', name: 'Türkiye', language: 'Türkçe', currency: 'TRY', symbol: '₺' },
    { code: 'AE', name: 'United Arab Emirates', language: 'English', currency: 'AED', symbol: 'د.إ' },
    { code: 'GB', name: 'United Kingdom', language: 'English', currency: 'GBP', symbol: '£' },
    { code: 'US', name: 'United States', language: 'English', currency: 'USD', symbol: '$' },
    { code: 'VN', name: 'Việt Nam', language: 'Tiếng Việt', currency: 'VND', symbol: '₫' },
    { code: 'UA', name: 'Україна', language: 'Українська', currency: 'UAH', symbol: '₴' },
    { code: 'SA', name: 'المملكة العربية السعودية', language: 'العربية', currency: 'SAR', symbol: 'ر.س' },
    { code: 'TW', name: '台灣', language: '繁體中文', currency: 'TWD', symbol: '$' },
    { code: 'KR', name: '대한민국', language: '한국어', currency: 'KRW', symbol: '₩' },
    { code: 'CN', name: '中国', language: '简体中文', currency: 'CNY', symbol: '¥' },
    { code: 'HK', name: '香港', language: '繁體中文', currency: 'HKD', symbol: '$' },
    { code: 'JP', name: '日本', language: '日本語', currency: 'JPY', symbol: '¥' },
  ];

  // Filter countries based on search
  const filteredCountries = searchQuery 
    ? countries.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.language.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.currency.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : countries;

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
          {/* Mobile: Collapsible Dropdown */}
          <div className="sm:hidden">
            <button
              onClick={() => setShowCountryModal(true)}
              className="flex justify-between items-center w-full text-base font-normal mb-3 hover:opacity-80 transition-opacity"
            >
              <span>Language and region</span>
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          
          {/* Desktop: Always Visible */}
          <div className="hidden sm:block">
            <button
              onClick={() => setShowCountryModal(true)}
              className="w-full text-left hover:opacity-80 transition-opacity cursor-pointer"
            >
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
            </button>
          </div>
        </div>

        <hr className="border-white border-t mb-4 sm:mb-6" />

        {/* Shopping Preferences - Combined Section */}
        <div className="mb-4 sm:mb-6">
          {/* Mobile: Collapsible Dropdown */}
          <div className="sm:hidden">
            <button
              onClick={() => toggleSection('preferences')}
              className="flex justify-between items-center w-full text-base font-normal mb-3"
            >
              <span>My shopping preferences</span>
              <svg
                className={`w-5 h-5 transition-transform ${expandedSection === 'preferences' ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {expandedSection === 'preferences' && (
              <div className="mb-4">
                {/* Primary Selection */}
                <div className="flex items-center gap-4 sm:gap-6 mb-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <div 
                      onClick={() => handleShoppingPreferenceChange("women")}
                      className="w-5 h-5 rounded-full border border-white flex items-center justify-center cursor-pointer flex-shrink-0"
                    >
                      {shoppingPreference === "women" && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                    </div>
                    <span className="text-[13px] sm:text-[15px] font-medium">Women</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <div 
                      onClick={() => handleShoppingPreferenceChange("men")}
                      className="w-5 h-5 rounded-full border border-white flex items-center justify-center cursor-pointer flex-shrink-0"
                    >
                      {shoppingPreference === "men" && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                    </div>
                    <span className="text-[13px] sm:text-[15px] font-medium">Men</span>
                  </label>
                </div>
                
                {/* Additional Preferences */}
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <div 
                      onClick={() => handleAdditionalPreferenceChange('mens', !additionalPreferences.mens)}
                      className="w-5 h-5 border border-[#bcbcbc] rounded-[3px] bg-black flex items-center justify-center cursor-pointer flex-shrink-0"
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
                      className="w-5 h-5 border border-[#bcbcbc] rounded-[3px] bg-black flex items-center justify-center cursor-pointer flex-shrink-0"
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
                      className="w-5 h-5 border border-[#bcbcbc] rounded-[3px] bg-black flex items-center justify-center cursor-pointer flex-shrink-0"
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
                      className="w-5 h-5 border border-[#bcbcbc] rounded-[3px] bg-black flex items-center justify-center cursor-pointer flex-shrink-0"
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
            )}
          </div>
          
          {/* Desktop: Always Visible */}
          <div className="hidden sm:block">
            <h2 className="text-base sm:text-lg md:text-[20px] font-normal mb-3 sm:mb-4">My shopping preferences</h2>
            
            {/* Primary Selection */}
            <div className="flex items-center gap-4 sm:gap-6 mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <div 
                  onClick={() => handleShoppingPreferenceChange("women")}
                  className="w-5 h-5 rounded-full border border-white flex items-center justify-center cursor-pointer flex-shrink-0"
                >
                  {shoppingPreference === "women" && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                </div>
                <span className="text-[13px] sm:text-[15px] font-medium">Women</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <div 
                  onClick={() => handleShoppingPreferenceChange("men")}
                  className="w-5 h-5 rounded-full border border-white flex items-center justify-center cursor-pointer flex-shrink-0"
                >
                  {shoppingPreference === "men" && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                </div>
                <span className="text-[13px] sm:text-[15px] font-medium">Men</span>
              </label>
            </div>
            
            {/* Additional Preferences */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <div 
                  onClick={() => handleAdditionalPreferenceChange('mens', !additionalPreferences.mens)}
                  className="w-5 h-5 border border-[#bcbcbc] rounded-[3px] bg-black flex items-center justify-center cursor-pointer flex-shrink-0"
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
                  className="w-5 h-5 border border-[#bcbcbc] rounded-[3px] bg-black flex items-center justify-center cursor-pointer flex-shrink-0"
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
                  className="w-5 h-5 border border-[#bcbcbc] rounded-[3px] bg-black flex items-center justify-center cursor-pointer flex-shrink-0"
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
                  className="w-5 h-5 border border-[#bcbcbc] rounded-[3px] bg-black flex items-center justify-center cursor-pointer flex-shrink-0"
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
            <div className="flex flex-row gap-2 mb-4 sm:mb-6">
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter Your email"
                className="bg-black border border-[#ebebeb] rounded-full px-3 sm:px-4 py-2 sm:py-2.5 text-[11px] sm:text-[12px] flex-1 text-white placeholder-gray-500 outline-none focus:border-white"
              />
              <button className="bg-white text-black px-4 sm:px-8 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-[12px] font-normal uppercase tracking-wider hover:bg-gray-200 transition-colors whitespace-nowrap">
                JOIN
              </button>
            </div>
            
            {/* Mobile: Collapsible Dropdown */}
            <div className="sm:hidden">
              <button
                onClick={() => toggleSection('social')}
                className="flex justify-between items-center w-full text-base font-normal mb-3"
              >
                <span>Social</span>
                <svg
                  className={`w-5 h-5 transition-transform ${expandedSection === 'social' ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {expandedSection === 'social' && (
                <Link to="mailto:Contact@yoraa.in" className="text-[11px] sm:text-[12px] text-gray-300 underline hover:text-white block mb-4">
                  Contact@yoraa.in
                </Link>
              )}
            </div>
            
            {/* Desktop: Always Visible */}
            <div className="hidden sm:block">
              <h3 className="text-base sm:text-lg md:text-[20px] font-normal mb-2 sm:mb-3">Social</h3>
              <Link to="mailto:Contact@yoraa.in" className="text-[11px] sm:text-[12px] text-gray-300 underline hover:text-white">
                Contact@yoraa.in
              </Link>
            </div>
          </div>

          {/* Brand Section */}
          <div>
            {/* Mobile: Collapsible Dropdown */}
            <div className="sm:hidden">
              <button
                onClick={() => toggleSection('brand')}
                className="flex justify-between items-center w-full text-base font-normal mb-3"
              >
                <span>Brand</span>
                <svg
                  className={`w-5 h-5 transition-transform ${expandedSection === 'brand' ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {expandedSection === 'brand' && (
                <ul className="space-y-2 sm:space-y-2.5 text-[11px] sm:text-[12px] text-gray-300 mb-4">
                  <li><Link to="/about-us" className="hover:text-white transition-colors">About Us</Link></li>
                  <li><Link to="/contact-us" className="hover:text-white transition-colors">Contact Us</Link></li>
                  <li><a href="https://yoraa.app" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Terms & Conditions</a></li>
                  <li><a href="https://yoraa.co" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Privacy Policy</a></li>
                  <li><Link to="/feedback" className="hover:text-white transition-colors">Rate us</Link></li>
                </ul>
              )}
            </div>
            
            {/* Desktop: Always Visible */}
            <div className="hidden sm:block">
              <h3 className="text-base sm:text-lg md:text-[20px] font-normal mb-3 sm:mb-4">Brand</h3>
              <ul className="space-y-2 sm:space-y-2.5 text-[11px] sm:text-[12px] text-gray-300">
                <li><Link to="/about-us" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link to="/contact-us" className="hover:text-white transition-colors">Contact Us</Link></li>
                <li><a href="https://yoraa.app" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Terms & Conditions</a></li>
                <li><a href="https://yoraa.co" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><Link to="/feedback" className="hover:text-white transition-colors">Rate us</Link></li>
              </ul>
            </div>
          </div>

          {/* Client Services Section */}
          <div>
            {/* Mobile: Collapsible Dropdown */}
            <div className="sm:hidden">
              <button
                onClick={() => toggleSection('services')}
                className="flex justify-between items-center w-full text-base font-normal mb-3"
              >
                <span>CLIENT SERVICES</span>
                <svg
                  className={`w-5 h-5 transition-transform ${expandedSection === 'services' ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {expandedSection === 'services' && (
                <ul className="space-y-2 sm:space-y-2.5 text-[11px] sm:text-[12px] text-gray-300 mb-4">
                  <li><Link to="/refund-cancel" className="hover:text-white transition-colors">Refund And Cancel Policy</Link></li>
                  <li><Link to="/payment" className="hover:text-white transition-colors">Payment Policy</Link></li>
                  <li><Link to="/shipping-and-delivery" className="hover:text-white transition-colors">Shipping And Delivery Policy</Link></li>
                  <li><Link to="/faq" className="hover:text-white transition-colors">FAQs</Link></li>
                  <li><Link to="/order" className="hover:text-white transition-colors">Track Order</Link></li>
                  <li><Link to="/support" className="hover:text-white transition-colors">Support</Link></li>
                </ul>
              )}
            </div>
            
            {/* Desktop: Always Visible */}
            <div className="hidden sm:block">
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
          </div>

          {/* Stay Connected Section */}
          <div>
            {/* Mobile: Collapsible Dropdown */}
            <div className="sm:hidden">
              <button
                onClick={() => toggleSection('connected')}
                className="flex justify-between items-center w-full text-base font-normal mb-3"
              >
                <span>Stay Connected</span>
                <svg
                  className={`w-5 h-5 transition-transform ${expandedSection === 'connected' ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {expandedSection === 'connected' && (
                <div className="mb-4">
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
              <div className="space-y-3 mb-4 sm:mb-6">
                {/* Apple App Store */}
                <div className="flex flex-col gap-1">
                  <p className="text-[11px] sm:text-[12px] text-gray-300">Download on</p>
                  <svg width="28" height="34" viewBox="0 0 28 34" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M23.1148 17.6371C23.0761 13.4472 26.6335 11.4088 26.7961 11.3139C24.7815 8.45 21.6588 8.0587 20.5615 8.0275C17.9388 7.7584 15.3948 9.5576 14.0588 9.5576C12.6961 9.5576 10.6388 8.0535 8.42146 8.0977C5.56813 8.1406 2.89879 9.7513 1.43479 12.2525C-1.58654 17.3524 0.666794 24.8469 3.56146 28.9692C5.00946 30.9881 6.70146 33.2423 8.91613 33.163C11.0828 33.0759 11.8921 31.8162 14.5068 31.8162C17.0975 31.8162 17.8575 33.163 20.1161 33.1123C22.4415 33.0759 23.9055 31.0843 25.3028 29.0472C26.9761 26.7332 27.6481 24.4543 27.6748 24.3373C27.6201 24.3191 23.1588 22.659 23.1148 17.6371Z" fill="white"/>
                    <path d="M18.8481 5.3157C20.0135 3.8948 20.8108 1.9617 20.5895 0C18.9028 0.0728 16.7935 1.1375 15.5788 2.5272C14.5041 3.7518 13.5441 5.759 13.7921 7.6466C15.6868 7.7844 17.6321 6.7145 18.8481 5.3157Z" fill="white"/>
                  </svg>
                </div>

                {/* Google Play Store */}
                <div className="flex flex-col gap-1">
                  <p className="text-[11px] sm:text-[12px] text-gray-300">Get it on</p>
                  <svg width="31" height="34" viewBox="0 0 31 34" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0.617482 0.516264C0.226354 0.916014 0 1.53839 0 2.34439V31.0939C0 31.8999 0.226354 32.5223 0.617482 32.922L0.714017 33.0098L17.2146 16.906V16.5258L0.714017 0.422017L0.617482 0.516264Z" fill="url(#paint0_linear_7438_17473)"/>
                    <path d="M22.7089 22.2754L17.2148 16.9048V16.5245L22.7156 11.1539L22.8388 11.2238L29.3531 14.8426C31.2122 15.8696 31.2122 17.5596 29.3531 18.5931L22.8388 22.2055L22.7089 22.2754Z" fill="url(#paint1_linear_7438_17473)"/>
                    <path d="M22.8383 22.4902L17.2143 16.9994L0.617188 33.2055C1.23467 33.8392 2.24162 33.9156 3.38671 33.2819L22.8383 22.4902Z" fill="url(#paint2_linear_7438_17473)"/>
                    <path d="M22.8383 11.224L3.38671 0.432349C2.24162 -0.194901 1.23467 -0.118528 0.617188 0.515221L17.2143 16.7148L22.8383 11.224Z" fill="url(#paint3_linear_7438_17473)"/>
                    <defs>
                      <linearGradient id="paint0_linear_7438_17473" x1="15.7496" y1="31.3933" x2="-6.06129" y2="9.05392" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#00A0FF"/>
                        <stop offset="0.0066" stopColor="#00A1FF"/>
                        <stop offset="0.2601" stopColor="#00BEFF"/>
                        <stop offset="0.5122" stopColor="#00D2FF"/>
                        <stop offset="0.7604" stopColor="#00DFFF"/>
                        <stop offset="1" stopColor="#00E3FF"/>
                      </linearGradient>
                      <linearGradient id="paint1_linear_7438_17473" x1="31.774" y1="16.7128" x2="-0.444179" y2="16.7128" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#FFE000"/>
                        <stop offset="0.4087" stopColor="#FFBD00"/>
                        <stop offset="0.7754" stopColor="#FFA500"/>
                        <stop offset="1" stopColor="#FF9C00"/>
                      </linearGradient>
                      <linearGradient id="paint2_linear_7438_17473" x1="19.7801" y1="14.0144" x2="-9.79717" y2="-16.2796" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#FF3A44"/>
                        <stop offset="1" stopColor="#C31162"/>
                      </linearGradient>
                      <linearGradient id="paint3_linear_7438_17473" x1="-3.56066" y1="42.4858" x2="9.64693" y2="28.9583" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#32A071"/>
                        <stop offset="0.0685" stopColor="#2DA771"/>
                        <stop offset="0.4762" stopColor="#15CF74"/>
                        <stop offset="0.8009" stopColor="#06E775"/>
                        <stop offset="1" stopColor="#00F076"/>
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>
                </div>
              )}
            </div>
            
            {/* Desktop: Always Visible */}
            <div className="hidden sm:block">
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
              <div className="space-y-3 mb-4 sm:mb-6">
                {/* Apple App Store */}
                <div className="flex flex-col gap-1">
                  <p className="text-[11px] sm:text-[12px] text-gray-300">Download on</p>
                  <svg width="28" height="34" viewBox="0 0 28 34" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M23.1148 17.6371C23.0761 13.4472 26.6335 11.4088 26.7961 11.3139C24.7815 8.45 21.6588 8.0587 20.5615 8.0275C17.9388 7.7584 15.3948 9.5576 14.0588 9.5576C12.6961 9.5576 10.6388 8.0535 8.42146 8.0977C5.56813 8.1406 2.89879 9.7513 1.43479 12.2525C-1.58654 17.3524 0.666794 24.8469 3.56146 28.9692C5.00946 30.9881 6.70146 33.2423 8.91613 33.163C11.0828 33.0759 11.8921 31.8162 14.5068 31.8162C17.0975 31.8162 17.8575 33.163 20.1161 33.1123C22.4415 33.0759 23.9055 31.0843 25.3028 29.0472C26.9761 26.7332 27.6481 24.4543 27.6748 24.3373C27.6201 24.3191 23.1588 22.659 23.1148 17.6371Z" fill="white"/>
                    <path d="M18.8481 5.3157C20.0135 3.8948 20.8108 1.9617 20.5895 0C18.9028 0.0728 16.7935 1.1375 15.5788 2.5272C14.5041 3.7518 13.5441 5.759 13.7921 7.6466C15.6868 7.7844 17.6321 6.7145 18.8481 5.3157Z" fill="white"/>
                  </svg>
                </div>

                {/* Google Play Store */}
                <div className="flex flex-col gap-1">
                  <p className="text-[11px] sm:text-[12px] text-gray-300">Get it on</p>
                  <svg width="31" height="34" viewBox="0 0 31 34" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0.617482 0.516264C0.226354 0.916014 0 1.53839 0 2.34439V31.0939C0 31.8999 0.226354 32.5223 0.617482 32.922L0.714017 33.0098L17.2146 16.906V16.5258L0.714017 0.422017L0.617482 0.516264Z" fill="url(#paint0_linear_7438_17473_desktop)"/>
                    <path d="M22.7089 22.2754L17.2148 16.9048V16.5245L22.7156 11.1539L22.8388 11.2238L29.3531 14.8426C31.2122 15.8696 31.2122 17.5596 29.3531 18.5931L22.8388 22.2055L22.7089 22.2754Z" fill="url(#paint1_linear_7438_17473_desktop)"/>
                    <path d="M22.8383 22.4902L17.2143 16.9994L0.617188 33.2055C1.23467 33.8392 2.24162 33.9156 3.38671 33.2819L22.8383 22.4902Z" fill="url(#paint2_linear_7438_17473_desktop)"/>
                    <path d="M22.8383 11.224L3.38671 0.432349C2.24162 -0.194901 1.23467 -0.118528 0.617188 0.515221L17.2143 16.7148L22.8383 11.224Z" fill="url(#paint3_linear_7438_17473_desktop)"/>
                    <defs>
                      <linearGradient id="paint0_linear_7438_17473_desktop" x1="15.7496" y1="31.3933" x2="-6.06129" y2="9.05392" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#00A0FF"/>
                        <stop offset="0.0066" stopColor="#00A1FF"/>
                        <stop offset="0.2601" stopColor="#00BEFF"/>
                        <stop offset="0.5122" stopColor="#00D2FF"/>
                        <stop offset="0.7604" stopColor="#00DFFF"/>
                        <stop offset="1" stopColor="#00E3FF"/>
                      </linearGradient>
                      <linearGradient id="paint1_linear_7438_17473_desktop" x1="31.774" y1="16.7128" x2="-0.444179" y2="16.7128" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#FFE000"/>
                        <stop offset="0.4087" stopColor="#FFBD00"/>
                        <stop offset="0.7754" stopColor="#FFA500"/>
                        <stop offset="1" stopColor="#FF9C00"/>
                      </linearGradient>
                      <linearGradient id="paint2_linear_7438_17473_desktop" x1="19.7801" y1="14.0144" x2="-9.79717" y2="-16.2796" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#FF3A44"/>
                        <stop offset="1" stopColor="#C31162"/>
                      </linearGradient>
                      <linearGradient id="paint3_linear_7438_17473_desktop" x1="-3.56066" y1="42.4858" x2="9.64693" y2="28.9583" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#32A071"/>
                        <stop offset="0.0685" stopColor="#2DA771"/>
                        <stop offset="0.4762" stopColor="#15CF74"/>
                        <stop offset="0.8009" stopColor="#06E775"/>
                        <stop offset="1" stopColor="#00F076"/>
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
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

      {/* Country/Region Modal */}
      {showCountryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-5xl max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white z-10">
              <h2 className="text-2xl font-semibold">Choose your Country/Region</h2>
              <button
                onClick={() => {
                  setShowCountryModal(false);
                  setSearchQuery("");
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Search Box */}
            <div className="p-6 border-b bg-gray-50">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search by country, language, or currency..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                />
                <svg 
                  className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2"
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            {/* Modal Content - Scrollable */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              {filteredCountries.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-1">
                  {filteredCountries.map((country, index) => (
                    <button
                      key={`${country.code}-${country.language}-${index}`}
                      onClick={() => {
                        // Here you can add logic to save the selection
                        console.log('Selected:', country);
                        if (isAuthenticated) {
                          updateProfile({ 
                            preferredCountry: country.code,
                            preferredCurrency: country.currency,
                            preferredLanguage: country.language === 'English' ? 'en-GB' : 
                                              country.language === 'हिंदी' ? 'hi' :
                                              country.language === 'Español' ? 'es' :
                                              country.language === 'Français' ? 'fr' :
                                              country.language === 'Deutsch' ? 'de' : 'en-GB'
                          });
                        }
                        setShowCountryModal(false);
                        setSearchQuery("");
                      }}
                      className="text-left py-3 hover:bg-gray-100 transition-colors rounded px-3 group"
                    >
                      <div className="font-medium text-gray-900 group-hover:text-black">
                        {country.name} - {country.language}
                      </div>
                      <div className="text-sm text-gray-500">
                        {country.currency} {country.symbol}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No countries found matching &quot;{searchQuery}&quot;
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="border-t p-4 bg-gray-50 sticky bottom-0">
              <p className="text-sm text-gray-600 text-center">
                Choose a country or region. This affects the country you are billed in, availability of items, price and delivery options.
              </p>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};

export default Footer;
