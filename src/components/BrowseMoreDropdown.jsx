import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router";

const BrowseMoreDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Define all recommendation categories
  const recommendationCategories = [
    { 
      id: 'new-arrivals', 
      label: 'New Arrivals',
      subtitle: 'Fresh picks just for you' 
    },
    { 
      id: 'trending', 
      label: 'Trending Now',
      subtitle: "What's hot right now" 
    },
    { 
      id: 'for-you', 
      label: 'For You',
      subtitle: 'Handpicked recommendations' 
    },
    { 
      id: 'frequently-bought', 
      label: 'Frequently Bought',
      subtitle: 'Popular combinations' 
    }
  ];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleOptionClick = (type) => {
    setIsOpen(false);
    navigate(`/browse/${type}`);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <li
        className="hover:text-[#909090] hover:cursor-pointer flex items-center gap-1"
        onClick={() => setIsOpen(!isOpen)}
      >
        Browse More
        <svg
          className={`w-3 h-3 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </li>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          <ul className="py-2">
            {recommendationCategories.map((category) => (
              <li
                key={category.id}
                className="px-4 py-3 hover:bg-gray-100 cursor-pointer transition-colors border-b last:border-b-0"
                onClick={() => handleOptionClick(category.id)}
              >
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-gray-900">{category.label}</span>
                  <span className="text-xs text-gray-500 mt-0.5">{category.subtitle}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default BrowseMoreDropdown;
