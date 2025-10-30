import { Link, useNavigate } from "react-router";
import PropTypes from "prop-types";
import { useState } from "react";
import { categoryAPI } from "../services/apiEndpoints";

const MenuSidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [subcategories, setSubcategories] = useState({});
  const [loading, setLoading] = useState({});

  // Fetch subcategories for a specific category
  const fetchSubcategories = async (categoryName) => {
    if (subcategories[categoryName]) {
      // Already fetched, just toggle
      setExpandedCategory(expandedCategory === categoryName ? null : categoryName);
      return;
    }

    try {
      setLoading({ ...loading, [categoryName]: true });
      
      // Fetch all categories
      const categoriesResponse = await categoryAPI.getAll();
      const categories = categoriesResponse.data?.data || categoriesResponse.data || [];
      
      // Find the matching category
      const category = categories.find(
        cat => cat.name.toLowerCase() === categoryName.toLowerCase()
      );

      if (category && category._id) {
        // Fetch all subcategories from API
        const subcategoriesResponse = await categoryAPI.getSubcategories();
        
        // Handle different response structures
        const allSubcategories = Array.isArray(subcategoriesResponse.data) 
          ? subcategoriesResponse.data 
          : subcategoriesResponse.data?.data || [];
        
        // Filter subcategories for this category
        const filteredSubcategories = allSubcategories.filter(
          sub => sub.categoryId === category._id
        );
        
        setSubcategories({ ...subcategories, [categoryName]: filteredSubcategories });
        setExpandedCategory(categoryName);
      }
    } catch (err) {
      console.error('Error fetching subcategories:', err);
    } finally {
      setLoading({ ...loading, [categoryName]: false });
    }
  };

  const handleCategoryClick = (categoryName) => {
    fetchSubcategories(categoryName);
  };

  const handleSubcategoryClick = (categoryName, subcategory) => {
    navigate(`/products?subcategoryId=${subcategory._id}&subcategoryName=${subcategory.name}&category=${categoryName}`);
    onClose();
  };

  return (
    <div
      className={`fixed sm:hidden inset-y-0 left-0 z-50 w-full bg-white shadow-lg transform transition-transform duration-300 ease-in-out ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="p-4 border-b flex justify-between items-center bg-black">
        <h2 className=" font-light text-white">Menu</h2>
        <button onClick={onClose} >
          <svg
            width="21"
            height="22"
            viewBox="0 0 21 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M5.17406 6.99512L9.58812 11.4092L5.17406 15.8232C5.00479 15.9925 4.92015 16.1911 4.92015 16.4189C4.92015 16.6468 5.00479 16.8389 5.17406 16.9951C5.33031 17.1644 5.52562 17.249 5.75999 17.249C5.99437 17.249 6.18968 17.1644 6.34593 16.9951L10.76 12.6006L15.1741 16.9951C15.3303 17.1644 15.5256 17.249 15.76 17.249C15.9944 17.249 16.1897 17.1644 16.3459 16.9951C16.5152 16.8389 16.5998 16.6468 16.5998 16.4189C16.5998 16.1911 16.5152 15.9925 16.3459 15.8232L11.9319 11.4092L16.3459 6.99512C16.5152 6.83887 16.5998 6.64681 16.5998 6.41895C16.5998 6.19108 16.5152 5.99251 16.3459 5.82324C16.1897 5.66699 15.9944 5.58887 15.76 5.58887C15.5256 5.58887 15.3303 5.66699 15.1741 5.82324L10.76 10.2373L6.34593 5.82324C6.18968 5.66699 5.99437 5.58887 5.75999 5.58887C5.52562 5.58887 5.33031 5.66699 5.17406 5.82324C5.00479 5.99251 4.92015 6.19108 4.92015 6.41895C4.92015 6.64681 5.00479 6.83887 5.17406 6.99512Z"
              fill="#999999"
            />
          </svg>
        </button>
      </div>
      <nav className="p-4 overflow-y-auto h-[calc(100vh-80px)]">
        <ul className="flex flex-col gap-4">
          <li>
            <Link
              to="/products"
              className="block text-lg font-medium hover:text-gray-600"
              onClick={onClose}
            >
              My
            </Link>
          </li>
          
          {/* Men Category with Subcategories */}
          <li>
            <div>
              <button
                onClick={() => handleCategoryClick('Men')}
                className="flex justify-between items-center w-full text-lg font-medium hover:text-gray-600"
              >
                <span>Men</span>
                <svg
                  className={`w-5 h-5 transition-transform ${expandedCategory === 'Men' ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {expandedCategory === 'Men' && (
                <ul className="mt-2 ml-4 space-y-2">
                  {loading.Men && (
                    <li className="text-sm text-gray-500">Loading...</li>
                  )}
                  {subcategories.Men?.map((subcategory) => (
                    <li key={subcategory._id}>
                      <button
                        onClick={() => handleSubcategoryClick('Men', subcategory)}
                        className="block text-sm hover:text-gray-600 capitalize"
                      >
                        {subcategory.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>

          {/* Women Category with Subcategories */}
          <li>
            <div>
              <button
                onClick={() => handleCategoryClick('Women')}
                className="flex justify-between items-center w-full text-lg font-medium hover:text-gray-600"
              >
                <span>Women</span>
                <svg
                  className={`w-5 h-5 transition-transform ${expandedCategory === 'Women' ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {expandedCategory === 'Women' && (
                <ul className="mt-2 ml-4 space-y-2">
                  {loading.Women && (
                    <li className="text-sm text-gray-500">Loading...</li>
                  )}
                  {subcategories.Women?.map((subcategory) => (
                    <li key={subcategory._id}>
                      <button
                        onClick={() => handleSubcategoryClick('Women', subcategory)}
                        className="block text-sm hover:text-gray-600 capitalize"
                      >
                        {subcategory.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>

          {/* Kids Category with Subcategories */}
          <li>
            <div>
              <button
                onClick={() => handleCategoryClick('Kids')}
                className="flex justify-between items-center w-full text-lg font-medium hover:text-gray-600"
              >
                <span>Kids</span>
                <svg
                  className={`w-5 h-5 transition-transform ${expandedCategory === 'Kids' ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {expandedCategory === 'Kids' && (
                <ul className="mt-2 ml-4 space-y-2">
                  {loading.Kids && (
                    <li className="text-sm text-gray-500">Loading...</li>
                  )}
                  {subcategories.Kids?.map((subcategory) => (
                    <li key={subcategory._id}>
                      <button
                        onClick={() => handleSubcategoryClick('Kids', subcategory)}
                        className="block text-sm hover:text-gray-600 capitalize"
                      >
                        {subcategory.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
          <li>
            <Link
              to="/products?sale=true"
              className="block text-lg font-medium hover:text-gray-600"
              onClick={onClose}
            >
              Sale
            </Link>
          </li>
          
          {/* Browse More Section with Subcategories */}
          <li>
            <div>
              <button
                onClick={() => setExpandedCategory(expandedCategory === 'BrowseMore' ? null : 'BrowseMore')}
                className="flex justify-between items-center w-full text-lg font-medium hover:text-gray-600"
              >
                <span>Browse More</span>
                <svg
                  className={`w-5 h-5 transition-transform ${expandedCategory === 'BrowseMore' ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {expandedCategory === 'BrowseMore' && (
                <ul className="mt-2 ml-4 space-y-2">
                  <li>
                    <Link
                      to="/browse/new-arrivals"
                      className="block text-sm hover:text-gray-600"
                      onClick={onClose}
                    >
                      🆕 New Arrivals
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/browse/trending"
                      className="block text-sm hover:text-gray-600"
                      onClick={onClose}
                    >
                      🔥 Trending Now
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/browse/for-you"
                      className="block text-sm hover:text-gray-600"
                      onClick={onClose}
                    >
                      ✨ For You
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/browse/frequently-bought"
                      className="block text-sm hover:text-gray-600"
                      onClick={onClose}
                    >
                      ⭐ Frequently Bought
                    </Link>
                  </li>
                </ul>
              )}
            </div>
          </li>
          
          <li className="border-t pt-6">
            <Link
              to="/profile"
              className="flex items-center gap-3 text-lg font-medium hover:text-gray-600"
              onClick={onClose}
            >
              <div>
              <svg
                width="17"
                height="17"
                viewBox="0 0 17 17"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M16.8927 15.7682C16.0329 14.3137 14.8061 13.1078 13.3338 12.27C11.8614 11.4322 10.1946 10.9914 8.49845 10.9914C6.80225 10.9914 5.13546 11.4322 3.66314 12.27C2.19082 13.1078 0.964024 14.3137 0.104236 15.7682C-0.00102398 15.9568 -0.027822 16.179 0.0295835 16.387C0.0566587 16.493 0.106188 16.592 0.174854 16.6774C0.243521 16.7627 0.329737 16.8325 0.427728 16.8821C0.554141 16.9534 0.697158 16.9903 0.842462 16.9894C0.986554 16.9954 1.12952 16.9616 1.25545 16.8917C1.38138 16.8218 1.48536 16.7185 1.5558 16.5933C2.26752 15.3886 3.2833 14.3898 4.50251 13.6958C5.72172 13.0018 7.10204 12.6367 8.50674 12.6367C9.91144 12.6367 11.2918 13.0018 12.511 13.6958C13.7302 14.3898 14.746 15.3886 15.4577 16.5933C15.5685 16.7806 15.7491 16.9169 15.9603 16.9725C16.1715 17.0281 16.3963 16.9986 16.5858 16.8903C16.6801 16.8403 16.7628 16.7711 16.8285 16.6872C16.8943 16.6034 16.9415 16.5067 16.9673 16.4035C16.998 16.298 17.0072 16.1874 16.9944 16.0783C16.9816 15.9692 16.947 15.8638 16.8927 15.7682Z"></path>
                <path d="M8.49966 10.2C9.83622 10.2002 11.1195 9.67091 12.0732 8.72594C13.027 7.78097 13.5752 6.49588 13.5997 5.14718C13.5997 3.78206 13.0623 2.47286 12.1059 1.50757C11.1495 0.542291 9.85226 0 8.49966 0C7.14705 0 5.84985 0.542291 4.89341 1.50757C3.93698 2.47286 3.39966 3.78206 3.39966 5.14718C3.42416 6.49588 3.97228 7.78097 4.92607 8.72594C5.87987 9.67091 7.1631 10.2002 8.49966 10.2ZM5.09966 5.14718C5.09966 4.2371 5.45787 3.3643 6.09549 2.72078C6.73312 2.07725 7.59792 1.71573 8.49966 1.71573C9.40139 1.71573 10.2662 2.07725 10.9038 2.72078C11.5414 3.3643 11.8997 4.2371 11.8997 5.14718C11.8997 6.05726 11.5414 6.93006 10.9038 7.57359C10.2662 8.21711 9.40139 8.57864 8.49966 8.57864C7.59792 8.57864 6.73312 8.21711 6.09549 7.57359C5.45787 6.93006 5.09966 6.05726 5.09966 5.14718Z"></path>
              </svg>
              </div>
              Profile
            </Link>
          </li>
          <li>
            <Link
              to="/wishlist"
              className="hover:text-gray-600 gap-3 flex items-center text-lg font-medium"
              onClick={onClose}
            >
               <svg
                  width="21"
                  height="17"
                  viewBox="0 0 14 13"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M11.7441 2.26562C11.9993 2.52083 12.1908 2.8125 12.3184 3.14062C12.446 3.45964 12.5098 3.78776 12.5098 4.125C12.5098 4.46224 12.446 4.79492 12.3184 5.12305C12.1908 5.44206 11.9993 5.72917 11.7441 5.98438L7 10.7285L2.25586 5.98438C2.00065 5.72917 1.80924 5.44206 1.68164 5.12305C1.55404 4.79492 1.49023 4.46224 1.49023 4.125C1.49023 3.78776 1.55404 3.45964 1.68164 3.14062C1.80924 2.8125 2.00065 2.52083 2.25586 2.26562C2.51107 2.01042 2.79818 1.81901 3.11719 1.69141C3.44531 1.5638 3.77799 1.5 4.11523 1.5C4.45247 1.5 4.7806 1.5638 5.09961 1.69141C5.41862 1.81901 5.71029 2.01042 5.97461 2.26562L6.58984 2.88086C6.69922 2.99935 6.83594 3.05859 7 3.05859C7.16406 3.05859 7.30078 2.99935 7.41016 2.88086L8.02539 2.26562C8.28971 2.01042 8.58138 1.81901 8.90039 1.69141C9.2194 1.5638 9.54753 1.5 9.88477 1.5C10.222 1.5 10.5501 1.5638 10.8691 1.69141C11.1973 1.81901 11.4889 2.01042 11.7441 2.26562ZM12.5645 1.44531C12.1999 1.07161 11.7806 0.79362 11.3066 0.611328C10.8418 0.429036 10.3678 0.337891 9.88477 0.337891C9.40169 0.337891 8.92773 0.429036 8.46289 0.611328C7.99805 0.79362 7.57878 1.07161 7.20508 1.44531L7 1.65039L6.79492 1.44531C6.42122 1.07161 6.00195 0.79362 5.53711 0.611328C5.07227 0.429036 4.59831 0.337891 4.11523 0.337891C3.63216 0.337891 3.15365 0.429036 2.67969 0.611328C2.21484 0.79362 1.80013 1.07161 1.43555 1.44531C1.06185 1.8099 0.779297 2.22917 0.587891 2.70312C0.405599 3.16797 0.314453 3.64193 0.314453 4.125C0.314453 4.60807 0.405599 5.08659 0.587891 5.56055C0.779297 6.02539 1.06185 6.4401 1.43555 6.80469L6.58984 11.959C6.69922 12.0775 6.83594 12.1367 7 12.1367C7.16406 12.1367 7.30078 12.0775 7.41016 11.959L12.5645 6.80469C12.9382 6.4401 13.2161 6.02539 13.3984 5.56055C13.5898 5.08659 13.6855 4.60807 13.6855 4.125C13.6855 3.64193 13.5898 3.16797 13.3984 2.70312C13.2161 2.23828 12.9382 1.81901 12.5645 1.44531Z"></path>
                </svg>
              Wishlist
            </Link>
          </li>
          
          {/* Help & Join Us Section */}
          <li className="border-t pt-4 mt-4">
            <Link
              to="/help"
              className="block text-lg font-medium hover:text-gray-600 mb-4"
              onClick={onClose}
            >
              Help
            </Link>
          </li>
          <li>
            <button
              className="block text-lg font-medium hover:text-gray-600 w-full text-left"
              onClick={onClose}
            >
              Join Us
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
};

MenuSidebar.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default MenuSidebar;
