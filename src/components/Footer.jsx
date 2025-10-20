import { useState } from "react";
import { Link } from "react-router";
import indiaFlag from "../assets/india.png";

const Footer = () => {
  const [selectedLanguage] = useState("English (United kingdom)");
  const [selectedCountry] = useState("India (USD $)");
  const [shoppingPreferences, setShoppingPreferences] = useState({
    women: false,
    men: false
  });
  const [additionalPreferences, setAdditionalPreferences] = useState({
    mens: false,
    women: false,
    boy: false,
    girls: false
  });
  const [email, setEmail] = useState("");

  return (
    <div className="max-w-[1920px] mx-auto px-4 sm:px-8 my-6">
      <div className="bg-black rounded-2xl p-6 sm:p-10 text-white">
      {/* Language and Region Section */}
      <div className="mb-6">
        <h2 className="text-[20px] font-normal mb-2">Language and region</h2>
        <p className="text-[12px] text-gray-300 mb-4 leading-tight">
          Choose the language you&apos;d like to browse the app in
        </p>
        
        <div className="flex items-center gap-3 mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="1.5"/>
            <path d="M12 3C12 3 8 7 8 12C8 17 12 21 12 21" stroke="white" strokeWidth="1.5"/>
            <path d="M12 3C12 3 16 7 16 12C16 17 12 21 12 21" stroke="white" strokeWidth="1.5"/>
            <path d="M3 12H21" stroke="white" strokeWidth="1.5"/>
            <path d="M5 8H19" stroke="white" strokeWidth="1.5"/>
            <path d="M5 16H19" stroke="white" strokeWidth="1.5"/>
          </svg>
          <span className="text-[15px] font-medium">{selectedLanguage}</span>
        </div>

        <hr className="border-gray-200 border-t mb-4" />

        <p className="text-[11px] text-gray-300 mb-3 leading-tight max-w-[646px]">
          Choose a country or region. This affects the country you are billed in, availability of items, price and delivery options.
        </p>

        <div className="flex items-center gap-3">
          <img src={indiaFlag} alt="India" className="w-5 h-4" />
          <span className="text-[15px] font-medium text-white">{selectedCountry}</span>
        </div>
      </div>

      <hr className="border-white border-t mb-6" />

      {/* Shopping Preferences and Additional Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Shopping Preferences */}
        <div>
          <h2 className="text-[20px] font-normal mb-4">My shopping preferences</h2>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <div 
                onClick={() => setShoppingPreferences({...shoppingPreferences, women: !shoppingPreferences.women})}
                className="w-[13px] h-[13px] rounded-full border border-white flex items-center justify-center cursor-pointer"
              >
                {shoppingPreferences.women && <div className="w-2 h-2 bg-white rounded-full"></div>}
              </div>
              <span className="text-[15px] font-medium">Women</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <div 
                onClick={() => setShoppingPreferences({...shoppingPreferences, men: !shoppingPreferences.men})}
                className="w-[13px] h-[13px] rounded-full border border-white flex items-center justify-center cursor-pointer"
              >
                {shoppingPreferences.men && <div className="w-2 h-2 bg-white rounded-full"></div>}
              </div>
              <span className="text-[15px] font-medium">Men</span>
            </label>
          </div>
        </div>

        {/* Additional Preferences */}
        <div>
          <h2 className="text-[20px] font-normal mb-4">Additional preferences</h2>
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="checkbox"
                checked={additionalPreferences.mens}
                onChange={(e) => setAdditionalPreferences({...additionalPreferences, mens: e.target.checked})}
                className="w-5 h-5 border border-[#bcbcbc] rounded bg-black accent-white"
              />
              <span className="text-[15px] font-medium">Mens</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="checkbox"
                checked={additionalPreferences.women}
                onChange={(e) => setAdditionalPreferences({...additionalPreferences, women: e.target.checked})}
                className="w-5 h-5 border border-[#bcbcbc] rounded bg-black accent-white"
              />
              <span className="text-[15px] font-medium">Women</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="checkbox"
                checked={additionalPreferences.boy}
                onChange={(e) => setAdditionalPreferences({...additionalPreferences, boy: e.target.checked})}
                className="w-5 h-5 border border-[#bcbcbc] rounded bg-black accent-white"
              />
              <span className="text-[15px] font-medium">Boy</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="checkbox"
                checked={additionalPreferences.girls}
                onChange={(e) => setAdditionalPreferences({...additionalPreferences, girls: e.target.checked})}
                className="w-5 h-5 border border-[#bcbcbc] rounded bg-black accent-white"
              />
              <span className="text-[15px] font-medium">Girls</span>
            </label>
          </div>
        </div>
      </div>

      <hr className="border-white border-t mb-6" />

      {/* Main Footer Content */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-6">
        {/* Newsletter Section */}
        <div>
          <p className="text-[12px] text-gray-300 mb-3 leading-tight">
            Subscribe to indulge in the exclusive updates and events.
          </p>
          <div className="flex gap-2 mb-6">
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter Your email"
              className="bg-black border border-[#ebebeb] rounded-full px-4 py-2.5 text-[12px] flex-1 text-white placeholder-gray-500 outline-none focus:border-white"
            />
            <button className="bg-white text-black px-8 py-2.5 rounded-full text-[12px] font-normal uppercase tracking-wider hover:bg-gray-200">
              JOIN
            </button>
          </div>
          
          <h3 className="text-[20px] font-normal mb-3">Social</h3>
          <Link to="mailto:Contact@yoraa.in" className="text-[12px] text-gray-300 underline hover:text-white">
            Contact@yoraa.in
          </Link>
        </div>

        {/* Brand Section */}
        <div>
          <h3 className="text-[20px] font-normal mb-4">Brand</h3>
          <ul className="space-y-2.5 text-[12px] text-gray-300">
            <li><Link to="/about-us" className="hover:text-white">About Us</Link></li>
            <li><Link to="/contact-us" className="hover:text-white">Contact Us</Link></li>
            <li><Link to="/terms" className="hover:text-white">Terms & Conditions</Link></li>
            <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link to="/rate" className="hover:text-white">Rate us</Link></li>
          </ul>
        </div>

        {/* Client Services Section */}
        <div>
          <h3 className="text-[20px] font-normal mb-4">CLIENT SERVICES</h3>
          <ul className="space-y-2.5 text-[12px] text-gray-300">
            <li><Link to="/refund-cancel" className="hover:text-white">Refund And Cancel Policy</Link></li>
            <li><Link to="/payment" className="hover:text-white">Payment Policy</Link></li>
            <li><Link to="/shipping-and-delivery" className="hover:text-white">Shipping And Delivery Policy</Link></li>
            <li><Link to="/faq" className="hover:text-white">FAQs</Link></li>
            <li><Link to="/order" className="hover:text-white">Track Order</Link></li>
            <li><Link to="/support" className="hover:text-white">Support</Link></li>
          </ul>
        </div>

        {/* Stay Connected Section */}
        <div>
          <h3 className="text-[20px] font-normal mb-4">Stay Connected</h3>
          <div className="flex items-center gap-2 mb-4">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 22H15C20 22 22 20 22 15V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 15.5C13.933 15.5 15.5 13.933 15.5 12C15.5 10.067 13.933 8.5 12 8.5C10.067 8.5 8.5 10.067 8.5 12C8.5 13.933 10.067 15.5 12 15.5Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M17.6361 7H17.6477" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="text-[12px] text-gray-300">join us on Instagram</span>
          </div>

          {/* App Download Buttons */}
          <div className="space-y-2 mb-6">
            <p className="text-[12px] text-gray-300">Download on</p>
            <p className="text-[12px] text-gray-300">Get it on</p>
          </div>

          {/* Features */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-[30px] h-[30px] border border-white"></div>
              <p className="text-[12px] font-bold">GLOBAL SHIPPING</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-[30px] h-[30px] border border-white"></div>
              <p className="text-[12px] font-bold text-[#e6e6e6]">RISK-FREE PURCHASE</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-[30px] h-[30px] border border-white"></div>
              <p className="text-[12px] font-bold">ONLINE ASSISTANCE</p>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <hr className="border-white border-t mb-4" />
      <p className="text-center text-[12px] font-medium text-gray-300">
        © 2025 YORA. All rights reserved.
      </p>
      </div>
    </div>
  );
};

export default Footer;
