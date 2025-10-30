import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import useUser from '../hooks/useUser';
import { useNavigate } from 'react-router';
import { wishlistAPI, recommendationAPI } from '../services/apiEndpoints';
import Card from '../components/Card';
import { getAllAddresses, createAddress, updateAddress, deleteAddress, setDefaultAddress, validateAddress } from '../services/addressService';
import { getUserOrders } from '../services/orderService';
import { logout } from '../services/authService';

// Simple Toast Notification Component
const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === 'success' ? 'bg-green-500' : 'bg-red-500';

  return (
    <div className={`fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-slide-in`}>
      <div className="flex items-center gap-2">
        <span>{type === 'success' ? '✅' : '❌'}</span>
        <span>{message}</span>
      </div>
    </div>
  );
};

Toast.propTypes = {
  message: PropTypes.string.isRequired,
  type: PropTypes.oneOf(['success', 'error']),
  onClose: PropTypes.func.isRequired,
};

const Profile = () => {
  const [activeTab, setActiveTab] = useState('Profile');
  const { user, loading, error, isAuthenticated, refreshUser } = useUser();
  const navigate = useNavigate();

  // Refresh user data when component mounts
  useEffect(() => {
    if (isAuthenticated) {
      refreshUser();
    } else {
      navigate('/login');
    }
  }, [isAuthenticated, navigate, refreshUser]);

  const tabs = ['Profile', 'Orders', 'Favourite', 'Inbox', 'Setting'];

  const handleEditClick = () => {
    setActiveTab('Setting');
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Profile':
        return <ProfileContent user={user} loading={loading} onEditClick={handleEditClick} />;
      case 'Orders':
        return <OrdersContent />;
      case 'Favourite':
        return <FavouriteContent />;
      case 'Inbox':
        return <InboxContent />;
      case 'Setting':
        return <SettingContent user={user} loading={loading} />;
      default:
        return <ProfileContent user={user} loading={loading} onEditClick={handleEditClick} />;
    }
  };

  return (
    <div className="max-h-full w-full relative z-0">
      {/* Main Container with Shadow */}
      <div className="max-w-6xl mx-auto bg-white shadow-[0px_4px_16px_rgba(17,17,26,0.1),_0px_8px_24px_rgba(17,17,26,0.1),_0px_16px_56px_rgba(17,17,26,0.1)] rounded-lg p-4 sm:p-6 md:p-8 m-4 sm:m-6 md:m-8 min-h-[600px]">
        
        {/* Tab Navigation */}
        <div className="flex justify-start sm:justify-center gap-4 sm:gap-6 md:gap-8 mb-6 sm:mb-8 border-b border-gray-200 overflow-x-auto pb-0">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 sm:pb-4 px-1 sm:px-2 text-sm sm:text-base md:text-lg font-medium transition-colors whitespace-nowrap ${
                activeTab === tab
                  ? 'text-black border-b-2 border-black'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {renderTabContent()}
      </div>
    </div>
  );
};

// Profile Tab Content
const ProfileContent = ({ user, loading, onEditClick }) => {
  const navigate = useNavigate();
  
  // States for dynamic recommendations
  const [newArrivals, setNewArrivals] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [forYouProducts, setForYouProducts] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState({
    newArrivals: true,
    trending: true,
    forYou: true
  });

  const handleSignOut = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Sign out error:', error);
      // Still navigate to login even if there's an error
      navigate('/login');
    }
  };

  // Fetch recommendations from backend
  useEffect(() => {
    const fetchRecommendations = async () => {
      console.log('🔄 Fetching recommendations...');
      
      try {
        // Fetch New Arrivals
        console.log('📥 Fetching new arrivals...');
        const newArrivalsResponse = await recommendationAPI.getNewArrivals({ limit: 6 });
        console.log('✅ New arrivals response:', newArrivalsResponse);
        console.log('📋 Full response data:', JSON.stringify(newArrivalsResponse.data, null, 2));
        
        // Check if backend says items exist but aren't returned
        const totalCount = newArrivalsResponse.data?.totalCount || 0;
        console.log(`🔢 Total items available: ${totalCount}`);
        
        // Try different possible data structures
        let newArrivalsData = [];
        if (newArrivalsResponse.data?.data?.items && Array.isArray(newArrivalsResponse.data.data.items)) {
          newArrivalsData = newArrivalsResponse.data.data.items;
        } else if (newArrivalsResponse.data?.items && Array.isArray(newArrivalsResponse.data.items)) {
          newArrivalsData = newArrivalsResponse.data.items;
        } else if (newArrivalsResponse.data?.data && Array.isArray(newArrivalsResponse.data.data)) {
          newArrivalsData = newArrivalsResponse.data.data;
        } else if (Array.isArray(newArrivalsResponse.data)) {
          newArrivalsData = newArrivalsResponse.data;
        }
        
        console.log('📦 New arrivals data:', newArrivalsData);
        
        if (totalCount > 0 && newArrivalsData.length === 0) {
          console.warn(`⚠️ Backend reports ${totalCount} items exist but returned empty array!`);
          console.warn('⚠️ This is a BACKEND BUG - items exist but are not being returned in the response');
        }
        
        setNewArrivals(newArrivalsData);
        setLoadingRecommendations(prev => ({ ...prev, newArrivals: false }));
      } catch (error) {
        console.error('❌ Error fetching new arrivals:', error);
        console.error('Error details:', error.response?.data || error.message);
        setNewArrivals([]); // Ensure empty array on error
        setLoadingRecommendations(prev => ({ ...prev, newArrivals: false }));
      }

      try {
        // Fetch Trending Products
        console.log('📥 Fetching trending products...');
        const trendingResponse = await recommendationAPI.getTrending({ limit: 6 });
        console.log('✅ Trending response:', trendingResponse);
        console.log('📋 Full response data:', JSON.stringify(trendingResponse.data, null, 2));
        
        // Check if backend says items exist but aren't returned
        const totalCount = trendingResponse.data?.totalCount || 0;
        console.log(`🔢 Total items available: ${totalCount}`);
        
        // Try different possible data structures
        let trendingData = [];
        if (trendingResponse.data?.data?.items && Array.isArray(trendingResponse.data.data.items)) {
          trendingData = trendingResponse.data.data.items;
        } else if (trendingResponse.data?.items && Array.isArray(trendingResponse.data.items)) {
          trendingData = trendingResponse.data.items;
        } else if (trendingResponse.data?.data && Array.isArray(trendingResponse.data.data)) {
          trendingData = trendingResponse.data.data;
        } else if (Array.isArray(trendingResponse.data)) {
          trendingData = trendingResponse.data;
        }
        
        console.log('📦 Trending data:', trendingData);
        
        if (totalCount > 0 && trendingData.length === 0) {
          console.warn(`⚠️ Backend reports ${totalCount} items exist but returned empty array!`);
          console.warn('⚠️ This is a BACKEND BUG - items exist but are not being returned in the response');
        }
        
        setTrendingProducts(trendingData);
        setLoadingRecommendations(prev => ({ ...prev, trending: false }));
      } catch (error) {
        console.error('❌ Error fetching trending products:', error);
        console.error('Error details:', error.response?.data || error.message);
        setTrendingProducts([]); // Ensure empty array on error
        setLoadingRecommendations(prev => ({ ...prev, trending: false }));
      }

      try {
        // Fetch For You Products
        console.log('📥 Fetching for you products...');
        const forYouResponse = await recommendationAPI.getForYou({ limit: 6 });
        console.log('✅ For you response:', forYouResponse);
        console.log('📋 Full response data:', JSON.stringify(forYouResponse.data, null, 2));
        
        // Check if backend says items exist but aren't returned
        const totalCount = forYouResponse.data?.totalCount || 0;
        console.log(`🔢 Total items available: ${totalCount}`);
        
        // Try different possible data structures
        let forYouData = [];
        if (forYouResponse.data?.data?.items && Array.isArray(forYouResponse.data.data.items)) {
          forYouData = forYouResponse.data.data.items;
        } else if (forYouResponse.data?.items && Array.isArray(forYouResponse.data.items)) {
          forYouData = forYouResponse.data.items;
        } else if (forYouResponse.data?.data && Array.isArray(forYouResponse.data.data)) {
          forYouData = forYouResponse.data.data;
        } else if (Array.isArray(forYouResponse.data)) {
          forYouData = forYouResponse.data;
        }
        
        console.log('📦 For you data:', forYouData);
        
        if (totalCount > 0 && forYouData.length === 0) {
          console.warn(`⚠️ Backend reports ${totalCount} items exist but returned empty array!`);
          console.warn('⚠️ This is a BACKEND BUG - items exist but are not being returned in the response');
        }
        
        setForYouProducts(forYouData);
        setLoadingRecommendations(prev => ({ ...prev, forYou: false }));
      } catch (error) {
        console.error('❌ Error fetching for you products:', error);
        console.error('Error details:', error.response?.data || error.message);
        setForYouProducts([]); // Ensure empty array on error
        setLoadingRecommendations(prev => ({ ...prev, forYou: false }));
      }
    };

    fetchRecommendations();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-lg text-gray-600">Loading profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-lg text-gray-600">No user data available</div>
      </div>
    );
  }

  // Format the member since date
  const memberSince = user?.createdAt 
    ? new Date(user.createdAt).getFullYear()
    : 'N/A';

  // Get username - use name or email prefix
  const username = user?.name || user?.email?.split('@')[0] || 'User';

  return (
    <div>
      {/* Profile Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start mb-6 sm:mb-8 gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold mb-2">{username}</h1>
          <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">Profile Display</p>
          <p className="text-sm sm:text-base text-gray-700 font-medium">Member since</p>
          <p className="text-sm sm:text-base text-gray-700 font-medium">{memberSince}</p>
        </div>
        <div className="flex flex-col gap-2 self-start sm:self-auto">
          <button 
            onClick={onEditClick}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
          >
            Edit
          </button>
          <button 
            onClick={handleSignOut}
            className="px-4 py-2 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* New Arrivals Section */}
      <div className="mb-6 sm:mb-8">
        <div className="flex justify-between items-center mb-4 sm:mb-6">
          <h2 className="text-lg sm:text-xl md:text-2xl font-medium">New Arrivals</h2>
        </div>
        
        {loadingRecommendations.newArrivals ? (
          <div className="flex justify-center items-center py-8">
            <div className="text-gray-600">Loading new arrivals...</div>
          </div>
        ) : !Array.isArray(newArrivals) || newArrivals.length === 0 ? (
          <div className="flex justify-center items-center py-8">
            <p className="text-gray-500">No new arrivals available</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
            {newArrivals.map((product) => (
              <Card key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* Trending Now Section */}
      <div className="mb-6 sm:mb-8">
        <div className="flex justify-between items-center mb-4 sm:mb-6">
          <h2 className="text-lg sm:text-xl md:text-2xl font-medium">Trending Now</h2>
        </div>
        
        {loadingRecommendations.trending ? (
          <div className="flex justify-center items-center py-8">
            <div className="text-gray-600">Loading trending products...</div>
          </div>
        ) : !Array.isArray(trendingProducts) || trendingProducts.length === 0 ? (
          <div className="flex justify-center items-center py-8">
            <p className="text-gray-500">No trending products available</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
            {trendingProducts.map((product) => (
              <Card key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* For You Section */}
      <div className="mb-6 sm:mb-8">
        <div className="flex justify-between items-center mb-4 sm:mb-6">
          <h2 className="text-lg sm:text-xl md:text-2xl font-medium">For You</h2>
        </div>
        
        {loadingRecommendations.forYou ? (
          <div className="flex justify-center items-center py-8">
            <div className="text-gray-600">Loading recommendations...</div>
          </div>
        ) : !Array.isArray(forYouProducts) || forYouProducts.length === 0 ? (
          <div className="flex justify-center items-center py-8">
            <p className="text-gray-500">No recommendations available</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
            {forYouProducts.map((product) => (
              <Card key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

ProfileContent.propTypes = {
  user: PropTypes.object,
  loading: PropTypes.bool,
  onEditClick: PropTypes.func.isRequired,
};

// Orders Tab Content
const OrdersContent = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const ordersData = await getUserOrders();
      setOrders(ordersData || []);
    } catch (err) {
      console.error('❌ Error fetching orders:', err);
      setError(err.message || 'Failed to fetch orders');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-8 sm:py-12">
        <h2 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8 text-left px-4 sm:px-0">Orders</h2>
        <div className="flex justify-center items-center h-48 sm:h-64">
          <div className="text-base sm:text-lg text-gray-600">Loading orders...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 sm:py-12">
        <h2 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8 text-left px-4 sm:px-0">Orders</h2>
        <div className="flex flex-col items-center justify-center h-48 sm:h-64 px-4">
          <p className="text-red-500 text-base sm:text-lg mb-4">{error}</p>
          <button
            onClick={fetchOrders}
            className="px-4 sm:px-6 py-2 bg-black text-white text-sm sm:text-base rounded hover:bg-gray-800"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="text-center py-8 sm:py-12">
        <h2 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8 text-left px-4 sm:px-0">Orders</h2>
        <div className="flex flex-col items-center justify-center h-48 sm:h-64 px-4">
          <p className="text-gray-500 text-base sm:text-lg">You don&apos;t have any orders yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 sm:py-12 px-2 sm:px-0">
      <h2 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8">Orders</h2>
      <div className="space-y-3 sm:space-y-4">
        {orders.map((order) => (
          <div
            key={order._id}
            className="border border-gray-200 rounded-lg p-4 sm:p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-0 mb-4">
              <div className="w-full sm:w-auto">
                <p className="text-xs sm:text-sm text-gray-500">Order ID</p>
                <p className="font-medium text-sm sm:text-base break-all sm:break-normal">{order.orderId || order._id}</p>
              </div>
              <div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    order.status === 'delivered'
                      ? 'bg-green-100 text-green-800'
                      : order.status === 'cancelled'
                      ? 'bg-red-100 text-red-800'
                      : order.status === 'shipped'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {order.status?.toUpperCase() || 'PENDING'}
                </span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-500">Date</p>
                <p className="font-medium">
                  {new Date(order.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Amount</p>
                <p className="font-medium">₹{(order.totalAmount || order.total_amount || order.finalAmount || order.final_amount || order.amount || order.order_total || 0)?.toFixed(2)}</p>
              </div>
            </div>

            {order.items && order.items.length > 0 && (
              <div className="border-t pt-4 mt-4">
                <p className="text-sm text-gray-500 mb-2">Items ({order.items.length})</p>
                <div className="space-y-2">
                  {order.items.slice(0, 3).map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span>{item.itemName || item.name || 'Product'}</span>
                      <span className="text-gray-500">Qty: {item.quantity || 1}</span>
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <p className="text-sm text-gray-500">
                      +{order.items.length - 3} more items
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// Favourite Tab Content
const FavouriteContent = () => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchWishlist();
    
    // Listen for wishlist updates
    const handleWishlistUpdate = () => {
      fetchWishlist();
    };
    
    window.addEventListener('wishlistUpdated', handleWishlistUpdate);
    return () => window.removeEventListener('wishlistUpdated', handleWishlistUpdate);
  }, []);

  const fetchWishlist = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('🔄 Fetching wishlist from backend...');
      const response = await wishlistAPI.get();
      console.log('📋 Wishlist response:', response);
      console.log('📋 Wishlist response.data:', response.data);
      
      // Handle different response structures from backend
      let items = [];
      
      if (response.data?.data?.items) {
        items = response.data.data.items;
        console.log('✅ Found items in data.data.items:', items.length);
      } else if (response.data?.items) {
        items = response.data.items;
        console.log('✅ Found items in data.items:', items.length);
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        items = response.data.data;
        console.log('✅ Found items in data.data (array):', items.length);
      } else if (Array.isArray(response.data)) {
        items = response.data;
        console.log('✅ Found items in data (array):', items.length);
      } else {
        console.log('⚠️ No items found in response');
      }
      
      console.log('📦 Final wishlist items:', items);
      setWishlistItems(items);
    } catch (err) {
      console.error('❌ Error fetching wishlist:', err);
      console.error('❌ Error response:', err.response);
      
      if (err.response?.status === 401) {
        setError('Please login to view your favourites');
      } else {
        setError(err.response?.data?.message || 'Failed to load wishlist');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveFromWishlist = async (itemId) => {
    try {
      await wishlistAPI.remove(itemId);
      // Refresh wishlist after removal
      fetchWishlist();
      alert('✅ Removed from wishlist');
    } catch (err) {
      console.error('❌ Error removing from wishlist:', err);
      alert(err.response?.data?.message || 'Failed to remove item');
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-8 text-left">Favourites</h2>
        <div className="flex flex-col items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
          <p className="text-gray-500 text-lg mt-4">Loading your favourites...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-8 text-left">Favourites</h2>
        <div className="flex flex-col items-center justify-center h-64">
          <p className="text-red-500 text-lg">⚠️ {error}</p>
          <button 
            onClick={fetchWishlist}
            className="mt-4 px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (wishlistItems.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-8 text-left">Favourites</h2>
        <div className="flex flex-col items-center justify-center h-64">
          <p className="text-gray-500 text-lg">Items need to be added to favourites to be saved here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-6 md:py-12">
      <h2 className="text-xl md:text-2xl font-bold mb-6 md:mb-8">Favourites ({wishlistItems.length})</h2>
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
        {wishlistItems.map((item) => {
          // Handle different data structures from backend
          const product = item.itemId || item;
          
          // Extract image URL
          const imageUrl = product?.images?.[0]?.url || product?.images?.[0] || '';
          
          console.log('🎨 Rendering wishlist item:', {
            itemId: item._id,
            productId: product._id,
            productName: product.itemName || product.productName,
            imageUrl
          });
          
          return (
            <div key={item._id || product._id} className="relative group">
              <Card 
                source={imageUrl} 
                product={product} 
              />
              {/* Remove button - only visible on hover */}
              <button
                onClick={() => handleRemoveFromWishlist(item._id)}
                className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-md hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100 z-10"
                title="Remove from favourites"
              >
                <svg 
                  className="w-4 h-4 md:w-5 md:h-5 text-red-500" 
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path 
                    fillRule="evenodd" 
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" 
                    clipRule="evenodd" 
                  />
                </svg>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Inbox Tab Content
const InboxContent = () => {
  return (
    <div className="py-12">
      <h2 className="text-2xl font-bold mb-8">Inbox</h2>
      <div className="space-y-4">
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-gray-700 font-medium mb-2">Manage account and services linked to your Yoraa account</p>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-gray-700 font-medium mb-1">Manage account and services linked to your Yoraa</p>
          <p className="text-gray-700 font-medium">account</p>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-gray-700 font-medium mb-1">Manage account and services linked</p>
          <p className="text-gray-700 font-medium">to your Yoraa account</p>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-gray-700 font-medium mb-1">Manage account and services linked</p>
          <p className="text-gray-700 font-medium">to your Yoraa account</p>
        </div>
      </div>
    </div>
  );
};

// Setting Tab Content
const SettingContent = ({ user, loading }) => {
  const [activeSettingPage, setActiveSettingPage] = useState('Account Details');

  const settingPages = [
    'Account Details',
    'Delivery addresses',
    'Shop Preferences',
    'Communication preferences',
    'Profile visibility',
    'Linked accounts',
    'Language and region',
    'Delete account'
  ];

  const renderSettingPage = () => {
    switch (activeSettingPage) {
      case 'Account Details':
        return <AccountDetailsPage user={user} loading={loading} />;
      case 'Delivery addresses':
        return <DeliveryAddressesPage />;
      case 'Shop Preferences':
        return <ShopPreferencesPage />;
      case 'Communication preferences':
        return <CommunicationPreferencesPage />;
      case 'Profile visibility':
        return <ProfileVisibilityPage user={user} />;
      case 'Linked accounts':
        return <LinkedAccountsPage />;
      case 'Language and region':
        return <LanguageRegionPage />;
      case 'Delete account':
        return <DeleteAccountPage />;
      default:
        return <AccountDetailsPage user={user} loading={loading} />;
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 py-4">
      {/* Left Navigation */}
      <div className="w-full lg:w-1/3 space-y-2">
        <div className="lg:hidden mb-4">
          <label className="block text-sm font-medium mb-2">Settings Menu</label>
          <select 
            value={activeSettingPage}
            onChange={(e) => setActiveSettingPage(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white"
          >
            {settingPages.map((page) => (
              <option key={page} value={page}>{page}</option>
            ))}
          </select>
        </div>
        <div className="hidden lg:block space-y-2">
          {settingPages.map((page) => (
            <button
              key={page}
              onClick={() => setActiveSettingPage(page)}
              className={`w-full text-left py-3 px-4 rounded transition-colors text-sm lg:text-base ${
                activeSettingPage === page
                  ? 'bg-gray-100 font-medium text-black'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      </div>

      {/* Right Content */}
      <div className="flex-1">
        {renderSettingPage()}
      </div>
    </div>
  );
};

SettingContent.propTypes = {
  user: PropTypes.object,
  loading: PropTypes.bool,
};

// Account Details Page
const AccountDetailsPage = ({ user }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const { updateProfile, refreshUser } = useUser();

  // Debug logging
  useEffect(() => {
    console.log('🔍 Edit Mode:', isEditing);
  }, [isEditing]);
  
  // Initialize form data with user data
  const [formData, setFormData] = useState({
    email: user?.email || '',
    phNo: user?.phNo || '',
    dateOfBirth: user?.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
    gender: user?.gender || ''
  });

  // Update form data when user data changes
  useEffect(() => {
    if (user) {
      setFormData({
        email: user?.email || '',
        phNo: user?.phNo || '',
        dateOfBirth: user?.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
        gender: user?.gender || ''
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate phone number
    if (formData.phNo && !/^\+?[1-9]\d{9,14}$/.test(formData.phNo.replace(/[\s-]/g, ''))) {
      setToastMessage('Please enter a valid phone number (10-15 digits)');
      setToastType('error');
      setShowToast(true);
      return;
    }
    
    try {
      setIsSaving(true);
      
      // Prepare data for update
      const updateData = {
        email: formData.email,
        phNo: formData.phNo,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender
      };
      
      console.log('📤 Updating profile with data:', updateData);
      
      // Update profile via API
      const result = await updateProfile(updateData);
      
      if (result.success) {
        // Refresh user data to get latest from backend
        await refreshUser();
        setIsEditing(false);
        setToastMessage('Profile updated successfully!');
        setToastType('success');
        setShowToast(true);
        console.log('✅ Profile updated successfully!');
      } else {
        throw new Error(result.error || 'Failed to update profile');
      }
    } catch (error) {
      console.error('❌ Error updating profile:', error);
      setToastMessage(error.message || 'Failed to update profile');
      setToastType('error');
      setShowToast(true);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      {showToast && (
        <Toast 
          message={toastMessage} 
          type={toastType} 
          onClose={() => setShowToast(false)} 
        />
      )}
      
      <h2 className="text-lg sm:text-xl font-semibold mb-4">What&apos;s your contact information?</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleInputChange}
              disabled={!isEditing}
              className="w-full px-3 py-2 border border-gray-300 rounded-md disabled:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-600"
              required
            />
            <p className="text-xs text-gray-500 mt-1">A confirmation email will be sent after checkout.</p>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Phone Number</label>
            <input
              type="tel"
              name="phNo"
              placeholder="Phone Number"
              value={formData.phNo}
              onChange={handleInputChange}
              disabled={!isEditing}
              className="w-full px-3 py-2 border border-gray-300 rounded-md disabled:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-600"
            />
            <p className="text-xs text-gray-500 mt-1">A carrier might contact you to confirm delivery.</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Password</label>
          <div className="flex items-center gap-2">
            <span className="text-lg">••••••••</span>
            <button type="button" className="text-sm text-gray-600 underline">Edit</button>
          </div>
        </div>

        <div>
          <div className="mb-3">
            <label className="text-sm font-medium">Other Details</label>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Date of Birth</label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleInputChange}
                disabled={!isEditing}
                max={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 border border-gray-300 rounded-md disabled:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-600"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Gender</label>
              <select 
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                disabled={!isEditing}
                className="w-full px-3 py-2 border border-gray-300 rounded-md disabled:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-600"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 mt-4">
          {!isEditing ? (
            <button 
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsEditing(true);
              }}
              className="px-6 py-2 bg-black text-white rounded-full font-medium hover:bg-gray-800 transition-colors"
            >
              Edit Profile
            </button>
          ) : (
            <>
              <button 
                type="submit"
                disabled={isSaving}
                className="px-6 py-2 bg-black text-white rounded-full font-medium hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
              <button 
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setFormData({
                    email: user?.email || '',
                    phNo: user?.phNo || '',
                    dateOfBirth: user?.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
                    gender: user?.gender || ''
                  });
                }}
                disabled={isSaving}
                className="px-6 py-2 border border-gray-300 rounded-full font-medium hover:bg-gray-50 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </form>
    </div>
  );
};

AccountDetailsPage.propTypes = {
  user: PropTypes.object,
};

// Delivery Addresses Page
const DeliveryAddressesPage = () => {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    address: '',
    apartment: '',
    city: '',
    state: '',
    pin: '',
    country: 'India',
    isDefault: false
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Fetch addresses on mount
  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const data = await getAllAddresses();
      setAddresses(data || []);
    } catch (error) {
      console.error('Failed to fetch addresses:', error);
      // Silently fail - don't show alert to user
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error for this field
    if (formErrors[name]) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    const validation = validateAddress(formData);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    try {
      setSubmitting(true);
      
      if (editingAddress) {
        // Update existing address
        await updateAddress(editingAddress._id || editingAddress.id, formData);
        alert('Address updated successfully!');
      } else {
        // Create new address
        await createAddress(formData);
        alert('Address added successfully!');
      }
      
      // Refresh addresses list
      await fetchAddresses();
      
      // Close modal and reset form
      setShowAddModal(false);
      setEditingAddress(null);
      setFormData({
        firstName: '',
        lastName: '',
        phone: '',
        email: '',
        address: '',
        apartment: '',
        city: '',
        state: '',
        pin: '',
        country: 'India',
        isDefault: false
      });
      setFormErrors({});
    } catch (error) {
      console.error('Failed to save address:', error);
      alert(error.response?.data?.message || 'Failed to save address. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (address) => {
    setEditingAddress(address);
    setFormData({
      firstName: address.firstName || '',
      lastName: address.lastName || '',
      phone: address.phone || '',
      email: address.email || '',
      address: address.address || '',
      apartment: address.apartment || '',
      city: address.city || '',
      state: address.state || '',
      pin: address.pin || address.pinCode || address.zipCode || '',
      country: address.country || 'India',
      isDefault: address.isDefault || false
    });
    setShowAddModal(true);
  };

  const handleDelete = async (addressId) => {
    if (!window.confirm('Are you sure you want to delete this address?')) {
      return;
    }

    try {
      await deleteAddress(addressId);
      alert('Address deleted successfully!');
      await fetchAddresses();
    } catch (error) {
      console.error('Failed to delete address:', error);
      alert(error.response?.data?.message || 'Failed to delete address. Please try again.');
    }
  };

  const handleSetDefault = async (addressId) => {
    try {
      await setDefaultAddress(addressId);
      alert('Default address updated!');
      await fetchAddresses();
    } catch (error) {
      console.error('Failed to set default address:', error);
      alert(error.response?.data?.message || 'Failed to set default address. Please try again.');
    }
  };

  const handleAddNew = () => {
    setEditingAddress(null);
    setFormData({
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      address: '',
      apartment: '',
      city: '',
      state: '',
      pin: '',
      country: 'India',
      isDefault: false
    });
    setFormErrors({});
    setShowAddModal(true);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-lg text-gray-600">Loading addresses...</div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-6">Saved Delivery Address</h2>
      
      {/* Address List */}
      {addresses.length === 0 ? (
        <div className="bg-gray-50 p-8 rounded-lg mb-4 text-center">
          <p className="text-gray-600 mb-4">No saved addresses yet</p>
          <p className="text-sm text-gray-500">Add your first delivery address to checkout faster</p>
        </div>
      ) : (
        <div className="space-y-4 mb-6">
          {addresses.map((address) => (
            <div 
              key={address._id || address.id} 
              className={`bg-gray-50 p-4 rounded-lg flex justify-between items-start ${
                address.isDefault ? 'border-2 border-black' : ''
              }`}
            >
              <div className="flex-1">
                {address.isDefault && (
                  <span className="inline-block bg-black text-white text-xs px-2 py-1 rounded mb-2">
                    Default
                  </span>
                )}
                <p className="font-medium">
                  {address.firstName} {address.lastName}
                </p>
                <p className="text-sm text-gray-600">{address.address}</p>
                {address.apartment && (
                  <p className="text-sm text-gray-600">{address.apartment}</p>
                )}
                <p className="text-sm text-gray-600">
                  {address.city}, {address.state} - {address.pin || address.pinCode || address.zipCode}
                </p>
                <p className="text-sm text-gray-600">{address.country}</p>
                <p className="text-sm text-gray-600 mt-1">
                  Phone: {address.phone}
                </p>
                {address.email && (
                  <p className="text-sm text-gray-600">{address.email}</p>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <button 
                  onClick={() => handleEdit(address)}
                  className="text-sm text-blue-600 hover:text-blue-800 underline"
                >
                  Edit
                </button>
                {!address.isDefault && (
                  <button 
                    onClick={() => handleSetDefault(address._id || address.id)}
                    className="text-sm text-green-600 hover:text-green-800 underline"
                  >
                    Set Default
                  </button>
                )}
                <button 
                  onClick={() => handleDelete(address._id || address.id)}
                  className="text-sm text-red-600 hover:text-red-800 underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Address Button */}
      <button 
        onClick={handleAddNew}
        className="bg-black text-white px-6 py-2 rounded-full hover:bg-gray-800 transition-colors"
      >
        Add Address
      </button>

      {/* Add/Edit Address Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-semibold mb-4">
              {editingAddress ? 'Edit Address' : 'Add New Address'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* First Name & Last Name */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg ${
                      formErrors.firstName ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.firstName && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.firstName}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg ${
                      formErrors.lastName ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.lastName && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.lastName}</p>
                  )}
                </div>
              </div>

              {/* Phone & Email */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Phone <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="10 digits"
                    className={`w-full px-3 py-2 border rounded-lg ${
                      formErrors.phone ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.phone && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.phone}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="House no, Building name, Street"
                  className={`w-full px-3 py-2 border rounded-lg ${
                    formErrors.address ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {formErrors.address && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.address}</p>
                )}
              </div>

              {/* Apartment */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Apartment, suite, etc. (optional)
                </label>
                <input
                  type="text"
                  name="apartment"
                  value={formData.apartment}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              {/* City, State, PIN */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg ${
                      formErrors.city ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.city && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.city}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    State <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg ${
                      formErrors.state ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.state && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.state}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    PIN Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="pin"
                    value={formData.pin}
                    onChange={handleInputChange}
                    placeholder="6 digits"
                    maxLength="6"
                    className={`w-full px-3 py-2 border rounded-lg ${
                      formErrors.pin ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.pin && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.pin}</p>
                  )}
                </div>
              </div>

              {/* Country */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Country <span className="text-red-500">*</span>
                </label>
                <select
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    formErrors.country ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="India">India</option>
                  <option value="USA">USA</option>
                  <option value="UK">UK</option>
                  <option value="Canada">Canada</option>
                  <option value="Australia">Australia</option>
                </select>
                {formErrors.country && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.country}</p>
                )}
              </div>

              {/* Set as Default */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={formData.isDefault}
                  onChange={handleInputChange}
                  className="mr-2"
                  id="isDefault"
                />
                <label htmlFor="isDefault" className="text-sm">
                  Set as default address
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-black text-white px-6 py-2 rounded-full hover:bg-gray-800 transition-colors disabled:bg-gray-400"
                >
                  {submitting ? 'Saving...' : (editingAddress ? 'Update Address' : 'Add Address')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingAddress(null);
                    setFormErrors({});
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Shop Preferences Page
const ShopPreferencesPage = () => {
  const { user, updateProfile } = useUser();
  const [selectedGender, setSelectedGender] = useState(user?.shoppingPreference?.primaryGender || 'Women');
  const [additionalPrefs, setAdditionalPrefs] = useState({
    Boy: user?.shoppingPreference?.additionalCategories?.includes('Boy') || false,
    Mens: user?.shoppingPreference?.additionalCategories?.includes('Mens') || false,
    Girls: user?.shoppingPreference?.additionalCategories?.includes('Girls') || false
  });
  const [isSaving, setIsSaving] = useState(false);

  // Update state when user data changes
  useEffect(() => {
    if (user?.shoppingPreference) {
      setSelectedGender(user.shoppingPreference.primaryGender || 'Women');
      setAdditionalPrefs({
        Boy: user.shoppingPreference.additionalCategories?.includes('Boy') || false,
        Mens: user.shoppingPreference.additionalCategories?.includes('Mens') || false,
        Girls: user.shoppingPreference.additionalCategories?.includes('Girls') || false
      });
    }
  }, [user]);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      
      // Convert additional preferences to array
      const additionalCategories = Object.entries(additionalPrefs)
        .filter(([_, checked]) => checked)
        .map(([pref]) => pref);
      
      // Update profile with shopping preferences
      await updateProfile({
        shoppingPreference: {
          primaryGender: selectedGender,
          additionalCategories
        }
      });
      
      alert('✅ Shopping preferences saved successfully!');
    } catch (error) {
      console.error('Failed to save shopping preferences:', error);
      alert('❌ Failed to save preferences. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-6">Shopping Preferences</h2>
      
      <div className="mb-6">
        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="gender"
              checked={selectedGender === 'Women'}
              onChange={() => setSelectedGender('Women')}
            />
            <span>Women</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="gender"
              checked={selectedGender === 'Men'}
              onChange={() => setSelectedGender('Men')}
            />
            <span>Men</span>
          </label>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="font-semibold mb-3">Additional preferences</h3>
        <div className="space-y-2">
          {Object.entries(additionalPrefs).map(([pref, checked]) => (
            <label key={pref} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => setAdditionalPrefs(prev => ({
                  ...prev,
                  [pref]: e.target.checked
                }))}
              />
              <span>{pref}</span>
            </label>
          ))}
        </div>
      </div>

      <button 
        onClick={handleSave}
        disabled={isSaving}
        className="bg-black text-white px-6 py-2 rounded-full hover:bg-gray-800 disabled:bg-gray-400 transition-colors"
      >
        {isSaving ? 'Saving...' : 'Save'}
      </button>
    </div>
  );
};

// Communication Preferences Page
const CommunicationPreferencesPage = () => {
  const { user, updateProfile } = useUser();
  const [emailOptIn, setEmailOptIn] = useState(user?.emailOptIn !== false); // Default true
  const [smsOptIn, setSmsOptIn] = useState(user?.smsOptIn !== false); // Default true
  const [isSaving, setIsSaving] = useState(false);

  // Update state when user data changes
  useEffect(() => {
    if (user) {
      setEmailOptIn(user.emailOptIn !== false);
      setSmsOptIn(user.smsOptIn !== false);
    }
  }, [user]);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      
      await updateProfile({
        emailOptIn,
        smsOptIn
      });
      
      alert('✅ Communication preferences saved successfully!');
    } catch (error) {
      console.error('Failed to save communication preferences:', error);
      alert('❌ Failed to save preferences. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-6">Communication Preferences</h2>
      
      <div className="mb-6">
        <h3 className="font-semibold mb-2">General Communication</h3>
        <p className="text-gray-600 mb-4">Get updates on your products offers and membership benefits</p>
        
        <div className="space-y-3">
          <label className="flex items-center gap-2">
            <input 
              type="checkbox" 
              checked={emailOptIn}
              onChange={(e) => setEmailOptIn(e.target.checked)}
            />
            <span className="text-sm">Yes, send me emails.</span>
          </label>
          
          <label className="flex items-center gap-2">
            <input 
              type="checkbox" 
              checked={smsOptIn}
              onChange={(e) => setSmsOptIn(e.target.checked)}
            />
            <span className="text-sm">Yes, send me SMS notifications.</span>
          </label>
        </div>
      </div>

      <button 
        onClick={handleSave}
        disabled={isSaving}
        className="bg-black text-white px-6 py-2 rounded-full hover:bg-gray-800 disabled:bg-gray-400 transition-colors"
      >
        {isSaving ? 'Saving...' : 'Save'}
      </button>
    </div>
  );
};

// Profile Visibility Page
const ProfileVisibilityPage = ({ user }) => {
  const { updateProfile } = useUser();
  const [profileVisibility, setProfileVisibility] = useState(user?.profileVisibility || 'Social');
  const [locationSharing, setLocationSharing] = useState(user?.locationSharing || 'Share');
  const [isSaving, setIsSaving] = useState(false);

  // Get username - use name or email prefix
  const username = user?.name || user?.email?.split('@')[0] || 'User';

  // Update state when user data changes
  useEffect(() => {
    if (user) {
      setProfileVisibility(user.profileVisibility || 'Social');
      setLocationSharing(user.locationSharing || 'Share');
    }
  }, [user]);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      
      await updateProfile({
        profileVisibility,
        locationSharing
      });
      
      alert('✅ Profile visibility saved successfully!');
    } catch (error) {
      console.error('Failed to save profile visibility:', error);
      alert('❌ Failed to save preferences. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Profile visibility</h2>
      <p className="text-gray-600 mb-4">Your Yoraa profile presents you on product reviews</p>
      
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <span className="font-medium">Profile Display</span>
          <span className="font-medium">{username}</span>
          <button className="px-4 py-1 border border-gray-300 rounded text-sm">Edit</button>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="font-semibold mb-2">Product Review Visibility</h3>
        <p className="text-sm text-gray-600 mb-4">
          Choose how you will appear on any product reviews you complete. Changing these settings will 
          also affect your visibility for connecting with friends on the YORAA Club and YORAA apps. Learn More
        </p>
        
        <div className="space-y-2 mb-4">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="visibility"
              checked={profileVisibility === 'Private'}
              onChange={() => setProfileVisibility('Private')}
            />
            <span className="text-sm">Private: Profile visible to only you</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="visibility"
              checked={profileVisibility === 'Social'}
              onChange={() => setProfileVisibility('Social')}
            />
            <span className="text-sm">Social: Profile visible to friends</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="visibility"
              checked={profileVisibility === 'Public'}
              onChange={() => setProfileVisibility('Public')}
            />
            <span className="text-sm">Public: Profile visible to everyone</span>
          </label>
        </div>

        <div className="mb-6">
          <h4 className="font-medium mb-2">Location Sharing</h4>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="location"
                checked={locationSharing === 'Share'}
                onChange={() => setLocationSharing('Share')}
              />
              <span className="text-sm">Share my location with friends only</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="location"
                checked={locationSharing === 'DontShare'}
                onChange={() => setLocationSharing('DontShare')}
              />
              <span className="text-sm">{`Don't share my location`}</span>
            </label>
          </div>
        </div>
      </div>

      <button 
        onClick={handleSave}
        disabled={isSaving}
        className="bg-black text-white px-6 py-2 rounded-full hover:bg-gray-800 disabled:bg-gray-400 transition-colors"
      >
        {isSaving ? 'Saving...' : 'Save'}
      </button>
    </div>
  );
};

ProfileVisibilityPage.propTypes = {
  user: PropTypes.object,
};

// Linked Accounts Page
const LinkedAccountsPage = () => {
  const { user, linkProvider } = useUser();
  const [linking, setLinking] = useState(false);
  const [linkError, setLinkError] = useState(null);

  // Get linked providers from user data
  const authProvider = user?.authProvider || 'email';
  const linkedProviders = user?.linkedProviders || [];

  // Available OAuth providers
  const availableProviders = [
    { 
      id: 'google', 
      name: 'Google', 
      icon: '🔵',
      description: 'Connect your Google account for easier sign in'
    },
    { 
      id: 'apple', 
      name: 'Apple', 
      icon: '🍎',
      description: 'Connect your Apple ID for secure sign in'
    }
  ];

  // Check if a provider is connected
  const isProviderConnected = (providerId) => {
    return authProvider === providerId || linkedProviders.includes(providerId);
  };

  // Handle linking OAuth provider
  const handleLinkProvider = async (providerId) => {
    setLinking(true);
    setLinkError(null);

    try {
      // Import Firebase auth functions
      const { auth, googleProvider, appleProvider, signInWithPopup } = await import('../firebase/FirebaseConfig');

      // Select the appropriate provider
      const provider = providerId === 'google' ? googleProvider : appleProvider;

      // 1. Sign in with the provider via Firebase popup
      const result = await signInWithPopup(auth, provider);
      const firebaseUser = result.user;

      // 2. Get Firebase ID token
      const idToken = await firebaseUser.getIdToken();

      // 3. Send to backend to link the provider
      const linkResult = await linkProvider(idToken);

      if (linkResult.success) {
        alert(`Successfully connected your ${providerId === 'google' ? 'Google' : 'Apple'} account!`);
      } else {
        throw new Error(linkResult.error || 'Failed to link account');
      }
    } catch (error) {
      console.error('Error linking provider:', error);
      setLinkError(error.message || `Failed to connect ${providerId === 'google' ? 'Google' : 'Apple'} account`);
      alert(error.message || `Failed to connect ${providerId === 'google' ? 'Google' : 'Apple'} account`);
    } finally {
      setLinking(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Linked Accounts</h2>
      <p className="text-gray-600 mb-6">Manage account and services linked to your Yoraa account</p>
      
      {/* Error message */}
      {linkError && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-800">{linkError}</p>
        </div>
      )}
      
      {/* Show primary auth provider */}
      <div className="mb-6">
        <h3 className="font-semibold mb-3">Primary Sign-in Method</h3>
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium capitalize">{authProvider === 'email' ? 'Email & Password' : authProvider}</p>
              <p className="text-sm text-gray-600">Your main sign-in method</p>
            </div>
            <span className="text-green-600 font-medium">Active</span>
          </div>
        </div>
      </div>

      {/* Show available OAuth providers */}
      <div>
        <h3 className="font-semibold mb-3">Available Connections</h3>
        <div className="space-y-3">
          {availableProviders.map((provider) => {
            const isConnected = isProviderConnected(provider.id);
            return (
              <div 
                key={provider.id}
                className="bg-gray-50 p-4 rounded-lg flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{provider.icon}</span>
                  <div>
                    <p className="font-medium">{provider.name}</p>
                    <p className="text-sm text-gray-600">{provider.description}</p>
                  </div>
                </div>
                <div>
                  {isConnected ? (
                    <span className="text-green-600 font-medium">Connected</span>
                  ) : (
                    <button 
                      className="px-4 py-2 border border-gray-300 rounded-full hover:bg-gray-100 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={() => handleLinkProvider(provider.id)}
                      disabled={linking}
                    >
                      {linking ? 'Connecting...' : 'Connect'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {linkedProviders.length === 0 && authProvider === 'email' && (
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            💡 Tip: Connect your Google or Apple account for a more convenient sign-in experience!
          </p>
        </div>
      )}
    </div>
  );
};

// Language and Region Page
const LanguageRegionPage = () => {
  const { user, updateProfile } = useUser();
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showRegionModal, setShowRegionModal] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(user?.preferredLanguage || 'en-GB');
  const [selectedCountry, setSelectedCountry] = useState(user?.preferredCountry || 'IN');
  const [selectedCurrency, setSelectedCurrency] = useState(user?.preferredCurrency || 'INR');
  const [isSaving, setIsSaving] = useState(false);

  // Language options
  const languages = {
    'en-GB': { name: 'English (United Kingdom)', flag: '🇬🇧' },
    'en-US': { name: 'English (United States)', flag: '🇺🇸' },
    'es': { name: 'Español', flag: '🇪🇸' },
    'fr': { name: 'Français', flag: '🇫🇷' },
    'de': { name: 'Deutsch', flag: '🇩🇪' },
    'hi': { name: 'हिंदी', flag: '🇮🇳' }
  };

  // Region/Currency options
  const regions = {
    'IN': { name: 'India', flag: '🇮🇳', currency: 'INR', symbol: '₹' },
    'US': { name: 'United States', flag: '🇺🇸', currency: 'USD', symbol: '$' },
    'GB': { name: 'United Kingdom', flag: '🇬🇧', currency: 'GBP', symbol: '£' },
    'CA': { name: 'Canada', flag: '🇨🇦', currency: 'CAD', symbol: '$' },
    'AU': { name: 'Australia', flag: '🇦🇺', currency: 'AUD', symbol: '$' }
  };

  // Update state when user data changes
  useEffect(() => {
    if (user) {
      setSelectedLanguage(user.preferredLanguage || 'en-GB');
      setSelectedCountry(user.preferredCountry || 'IN');
      setSelectedCurrency(user.preferredCurrency || 'INR');
    }
  }, [user]);

  const handleSaveLanguage = async (langCode) => {
    try {
      setIsSaving(true);
      await updateProfile({ preferredLanguage: langCode });
      setSelectedLanguage(langCode);
      setShowLanguageModal(false);
      alert('✅ Language preference saved!');
    } catch (error) {
      console.error('Failed to save language:', error);
      alert('❌ Failed to save language. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveRegion = async (countryCode) => {
    try {
      setIsSaving(true);
      const region = regions[countryCode];
      await updateProfile({ 
        preferredCountry: countryCode,
        preferredCurrency: region.currency
      });
      setSelectedCountry(countryCode);
      setSelectedCurrency(region.currency);
      setShowRegionModal(false);
      alert('✅ Region preference saved!');
    } catch (error) {
      console.error('Failed to save region:', error);
      alert('❌ Failed to save region. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const currentLanguage = languages[selectedLanguage] || languages['en-GB'];
  const currentRegion = regions[selectedCountry] || regions['IN'];

  return (
    <div>
      <h2 className="text-xl font-semibold mb-6">Language and region</h2>
      
      <div className="space-y-4">
        {/* Language Selection */}
        <div>
          <p className="text-sm text-gray-600 mb-2">{`Choose the language you'd like to browse the app in`}</p>
          <button
            onClick={() => setShowLanguageModal(true)}
            className="w-full flex items-center justify-between p-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm">{currentLanguage.flag}</span>
              <div className="text-left">
                <p className="font-medium">{currentLanguage.name}</p>
                <p className="text-sm text-gray-500">Language</p>
              </div>
            </div>
            <span>›</span>
          </button>
        </div>

        {/* Region Selection */}
        <div>
          <p className="text-sm text-gray-600 mb-2">
            Choose a country or region. This affects the country you are billed in, 
            availability of items, price and delivery options.
          </p>
          <button
            onClick={() => setShowRegionModal(true)}
            className="w-full flex items-center justify-between p-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm">{currentRegion.flag}</span>
              <div className="text-left">
                <p className="font-medium">{currentRegion.name} ({currentRegion.symbol} {currentRegion.currency})</p>
                <p className="text-sm text-gray-500">Region</p>
              </div>
            </div>
            <span>›</span>
          </button>
        </div>
      </div>

      {/* Language Modal */}
      {showLanguageModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">Select Language</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {Object.entries(languages).map(([code, lang]) => (
                <button
                  key={code}
                  onClick={() => handleSaveLanguage(code)}
                  disabled={isSaving}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                    selectedLanguage === code 
                      ? 'border-black bg-gray-50' 
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-xl">{lang.flag}</span>
                  <span className="font-medium">{lang.name}</span>
                  {selectedLanguage === code && <span className="ml-auto">✓</span>}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowLanguageModal(false)}
              className="mt-4 w-full px-4 py-2 border border-gray-300 rounded-full hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Region Modal */}
      {showRegionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">Select Region</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {Object.entries(regions).map(([code, region]) => (
                <button
                  key={code}
                  onClick={() => handleSaveRegion(code)}
                  disabled={isSaving}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                    selectedCountry === code 
                      ? 'border-black bg-gray-50' 
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-xl">{region.flag}</span>
                  <div className="flex-1 text-left">
                    <p className="font-medium">{region.name}</p>
                    <p className="text-sm text-gray-500">{region.symbol} {region.currency}</p>
                  </div>
                  {selectedCountry === code && <span className="ml-auto">✓</span>}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowRegionModal(false)}
              className="mt-4 w-full px-4 py-2 border border-gray-300 rounded-full hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Delete Account Page
const DeleteAccountPage = () => {
  const navigate = useNavigate();
  const { user, deleteAccount } = useUser();
  const [confirmDeletion, setConfirmDeletion] = useState(false);
  const [confirmTerms, setConfirmTerms] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    if (!confirmDeletion || !confirmTerms) {
      alert('Please confirm both checkboxes to proceed.');
      return;
    }

    const confirmMessage = `Are you absolutely sure you want to delete your account?\n\nThis action cannot be undone and will:\n- Permanently delete all your data\n- Remove your order history\n- Cancel any pending orders\n- Delete your wishlist and saved items\n\nType "DELETE" to confirm:`;
    
    const userInput = window.prompt(confirmMessage);
    
    if (userInput !== 'DELETE') {
      alert('Account deletion cancelled.');
      return;
    }

    try {
      setIsDeleting(true);
      
      const result = await deleteAccount();
      
      if (result.success) {
        alert('✅ Your account has been permanently deleted. You will be redirected to the home page.');
        navigate('/');
      } else {
        alert(`❌ Failed to delete account: ${result.error}`);
      }
    } catch (error) {
      console.error('Error deleting account:', error);
      alert('❌ An error occurred while deleting your account. Please try again or contact support.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-6">Delete account</h2>
      
      <div className="mb-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <h3 className="font-semibold text-red-800 mb-2">⚠️ Warning: This action is permanent</h3>
          <p className="text-sm text-red-700">
            Deleting your account will permanently remove all your data including orders, 
            wishlist, addresses, and preferences. This action cannot be undone.
          </p>
        </div>

        <h3 className="font-semibold mb-2">General Guideline</h3>
        <p className="text-gray-600 mb-4">Read deletion terms and conditions carefully.</p>
        
        <div className="space-y-3">
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={confirmDeletion}
              onChange={(e) => setConfirmDeletion(e.target.checked)}
              className="mt-1"
            />
            <span className="text-sm">Yes, proceed for account deletion</span>
          </label>
          
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={confirmTerms}
              onChange={(e) => setConfirmTerms(e.target.checked)}
              className="mt-1"
            />
            <span className="text-sm">
              I completely consent that I have gone through the terms and conditions very carefully and wish to delete my account.
            </span>
          </label>
        </div>
      </div>

      <button 
        onClick={handleDeleteAccount}
        disabled={!confirmDeletion || !confirmTerms || isDeleting}
        className={`px-6 py-2 rounded-full transition-colors ${
          confirmDeletion && confirmTerms && !isDeleting
            ? 'bg-red-600 text-white hover:bg-red-700'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
      >
        {isDeleting ? 'Deleting...' : 'Delete account'}
      </button>
    </div>
  );
};

export default Profile;