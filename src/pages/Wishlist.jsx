import { useState, useEffect, useCallback } from "react";
import PropTypes from "prop-types";
import { useDispatch } from "react-redux";
import { wishlistAPI, cartAPI } from "../services/apiEndpoints";
import { removeFromWishlist, setWishlistItems } from "../store/slices/wishlistSlice";
import AddToBagSidebar from "../components/AddToBagSidebar";

const Wishlist = () => {
  const [wishlistItems, setLocalWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0); // For forcing refresh
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const dispatch = useDispatch();

  const fetchWishlist = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Fetching wishlist from API...');
      const response = await wishlistAPI.get();
      
      console.log('📦 Wishlist API Response:', response);
      console.log('📦 Response.data:', response.data);
      
      // Parse response data - handle multiple possible structures (from mobile app)
      let items = [];
      
      // Try all possible response structures (from mobile app documentation)
      if (response.data?.data?.items) {
        console.log('📍 Found at: data.data.items');
        items = response.data.data.items;
      } else if (response.data?.items) {
        console.log('📍 Found at: data.items');
        items = response.data.items;
      } else if (response.data?.data?.wishlist) {
        console.log('📍 Found at: data.data.wishlist');
        items = response.data.data.wishlist;
      } else if (response.data?.wishlist) {
        console.log('📍 Found at: data.wishlist');
        items = response.data.wishlist;
      } else if (response.data?.data?.products) {
        console.log('📍 Found at: data.data.products');
        items = response.data.data.products;
      } else if (response.data?.products) {
        console.log('📍 Found at: data.products');
        items = response.data.products;
      } else if (Array.isArray(response.data?.data)) {
        console.log('📍 Found at: data.data (array)');
        items = response.data.data;
      } else if (Array.isArray(response.data)) {
        console.log('📍 Found at: data (array)');
        items = response.data;
      }
      
      // Ensure items is always an array
      if (!Array.isArray(items)) {
        console.warn('⚠️ Wishlist data is not an array:', items);
        items = [];
      }
      
      console.log('✅ Parsed wishlist items:', items);
      console.log('✅ Number of items:', items.length);
      
      // Log the structure of items for debugging
      if (items.length > 0) {
        console.log('🔍 First item keys:', Object.keys(items[0]));
        console.log('🔍 First item data:', items[0]);
      }
      
      // According to mobile app docs, items come with full product data
      // The response includes: _id, itemId, name, price, image, description
      // We don't need to fetch additional product details
      
      setLocalWishlistItems(items);
      // Sync with Redux store
      dispatch(setWishlistItems(items));
      
      console.log('✅ Wishlist state updated successfully');
    } catch (err) {
      console.error('❌ Error fetching wishlist:', err);
      console.error('❌ Error response:', err.response);
      setError(err.response?.data?.message || 'Failed to load wishlist');
      setLocalWishlistItems([]);
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // Fetch wishlist on component mount and when refreshKey changes
  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist, refreshKey]);

  // Auto-refresh when window gains focus (user comes back to tab)
  useEffect(() => {
    const handleFocus = () => {
      console.log('🔄 Window focused - refreshing wishlist');
      fetchWishlist();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [fetchWishlist]);

  // Listen for custom wishlist update events
  useEffect(() => {
    const handleWishlistUpdate = () => {
      console.log('🔄 Wishlist update event - refreshing');
      setRefreshKey(prev => prev + 1);
    };

    window.addEventListener('wishlistUpdated', handleWishlistUpdate);
    return () => window.removeEventListener('wishlistUpdated', handleWishlistUpdate);
  }, []);

  const handleRemoveItem = async (itemId) => {
    try {
      await wishlistAPI.remove(itemId);
      // Update local state
      setLocalWishlistItems(prev => prev.filter(item => item._id !== itemId));
      // Update Redux store
      dispatch(removeFromWishlist(itemId));
    } catch (err) {
      console.error('Error removing item:', err);
      alert(err.response?.data?.message || 'Failed to remove item');
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Are you sure you want to clear all items from your wishlist?')) {
      return;
    }

    try {
      // Remove all items one by one
      await Promise.all(
        wishlistItems.map(item => wishlistAPI.remove(item._id))
      );
      setLocalWishlistItems([]);
      // Clear Redux store
      wishlistItems.forEach(item => dispatch(removeFromWishlist(item._id)));
    } catch (err) {
      console.error('Error clearing wishlist:', err);
      alert('Failed to clear wishlist');
    }
  };

  const handleMoveToCart = async (item) => {
    // Open sidebar for size/quantity selection
    setSelectedProduct(item);
    setSidebarOpen(true);
  };

  const handleAddToCartFromSidebar = async (cartData) => {
    try {
      console.log('Adding to cart:', cartData);
      
      // Add to cart via API
      await cartAPI.add({
        itemId: cartData.itemId,
        size: cartData.size,
        sku: cartData.sku,
        quantity: cartData.quantity
      });

      // Remove from wishlist
      if (cartData.wishlistItemId) {
        await wishlistAPI.remove(cartData.wishlistItemId);
        setLocalWishlistItems(prev => prev.filter(i => i._id !== cartData.wishlistItemId));
        dispatch(removeFromWishlist(cartData.wishlistItemId));
      }

      // Success - log to console
      console.log('✅ Item successfully moved to cart!');
      
      // Refresh cart (dispatch event)
      window.dispatchEvent(new Event('cartUpdated'));
      
    } catch (err) {
      console.error('Error adding to cart:', err);
      throw new Error(err.response?.data?.message || 'Failed to add item to cart');
    }
  };

  if (loading) {
    return (
      <div className="max-h-full w-full flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your wishlist...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-h-full w-full flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={fetchWishlist}
            className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!Array.isArray(wishlistItems) || wishlistItems.length === 0) {
    return (
      <div className="max-h-full w-full flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <svg 
            className="mx-auto mb-4" 
            xmlns="http://www.w3.org/2000/svg" 
            width="80" 
            height="80" 
            viewBox="0 0 20 20" 
            fill="none"
          >
            <path 
              d="M10.0005 17.5L16.9818 10.4188C17.7144 9.68612 18.126 8.69242 18.126 7.65628C18.126 6.62014 17.7144 5.62644 16.9818 4.89378C16.2491 4.16112 15.2554 3.74951 14.2193 3.74951C13.1831 3.74951 12.1894 4.16112 11.4568 4.89378L10.0005 6.25003L8.54427 4.89378C7.8116 4.16112 6.8179 3.74951 5.78176 3.74951C4.74563 3.74951 3.75193 4.16112 3.01926 4.89378C2.2866 5.62644 1.875 6.62014 1.875 7.65628C1.875 8.69242 2.2866 9.68612 3.01926 10.4188L10.0005 17.5Z" 
              stroke="#999" 
              strokeWidth="2"
              strokeLinecap="round" 
              strokeLinejoin="round"
            />
          </svg>
          <h2 className="text-xl font-semibold mb-2">Your Wishlist is Empty</h2>
          <p className="text-gray-600">Start adding items to your wishlist!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-h-full w-full">
      {/* Add to Bag Sidebar */}
      <AddToBagSidebar
        isOpen={sidebarOpen}
        onClose={() => {
          setSidebarOpen(false);
          setSelectedProduct(null);
        }}
        product={selectedProduct}
        onAddToCart={handleAddToCartFromSidebar}
      />

      {/* Main Content: Sidebar + Products */}
      <div className="flex flex-col p-6 mx-4 rounded-lg shadow-[0px_4px_16px_rgba(17,17,26,0.1),_0px_8px_24px_rgba(17,17,26,0.1),_0px_16px_56px_rgba(17,17,26,0.1)]">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-semibold">
            Wishlist ({wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'})
          </h1>
          <div className="font-light text-sm flex gap-4">
            <button 
              onClick={handleClearAll}
              className="text-[#CA3327] hover:underline"
            >
              CLEAR ALL
            </button>
          </div>
        </div>
        
        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistItems.map((item) => (
            <div key={item._id} className="col-span-1">
              <Card 
                item={item} 
                onRemove={handleRemoveItem}
                onMoveToCart={handleMoveToCart}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

function Card({ item, onRemove, onMoveToCart }) {
  const [isRemoving, setIsRemoving] = useState(false);
  const [isMoving, setIsMoving] = useState(false);

  const handleRemove = async () => {
    setIsRemoving(true);
    try {
      await onRemove(item._id);
    } catch (err) {
      console.error('Error removing item:', err);
    } finally {
      setIsRemoving(false);
    }
  };

  const handleMoveToCart = async () => {
    setIsMoving(true);
    try {
      await onMoveToCart(item);
    } catch (err) {
      console.error('Error moving to cart:', err);
    } finally {
      setIsMoving(false);
    }
  };

  // Log the entire item for debugging
  console.log('🔍 Wishlist Item Full Data:', {
    item: item,
    itemKeys: Object.keys(item)
  });

  // IMPORTANT: Backend returns product data in the 'item' field!
  // Structure: { _id, user, item: { product data }, createdAt, updatedAt }
  // The 'item' field contains the full product details
  
  const product = item.item || item.itemId || item.product || item;
  
  console.log('📦 Product Data:', {
    product: product,
    productKeys: product ? Object.keys(product) : null,
    _id: product?._id,
    itemName: product?.itemName,
    name: product?.name,
    price: product?.price,
    image: product?.image,
    images: product?.images
  });

  // Get image URL - According to mobile app docs, the API returns 'image' field
  let imageUrl = null;
  
  // Method 1: Direct image field (from mobile app docs)
  if (product.image) {
    imageUrl = product.image;
  }
  // Method 2: Images array (fallback)
  else if (product.images && Array.isArray(product.images) && product.images.length > 0) {
    const firstImage = product.images[0];
    if (typeof firstImage === 'string') {
      imageUrl = firstImage;
    } else if (firstImage?.url) {
      imageUrl = firstImage.url;
    } else if (firstImage?.src) {
      imageUrl = firstImage.src;
    }
  }
  // Method 3: Other possible fields
  else if (product.imageUrl) {
    imageUrl = product.imageUrl;
  } else if (product.thumbnail) {
    imageUrl = product.thumbnail;
  }

  console.log('🖼️ Image URL:', imageUrl);

  // Get product name - According to mobile app docs, the API returns 'name' field
  const productName = product.name || product.itemName || product.title || product.productName;
  
  console.log('📝 Product Name:', productName);

  // Get price - According to mobile app docs, the API returns 'price' field
  let price = null;
  
  // Method 1: Direct price field (from mobile app docs)
  if (product.price) {
    price = product.price;
  }
  // Method 2: Pricing object (fallback for other structures)
  else if (product.pricing) {
    price = product.pricing.salePrice || product.pricing.regularPrice || product.pricing.price || product.pricing.amount;
  }
  // Method 3: Sizes array
  else if (product.sizes && Array.isArray(product.sizes) && product.sizes.length > 0) {
    const firstSize = product.sizes[0];
    console.log('📏 First Size:', firstSize);
    if (firstSize.pricing) {
      price = firstSize.pricing.salePrice || firstSize.pricing.regularPrice || firstSize.pricing.price;
    } else {
      price = firstSize.salePrice || firstSize.regularPrice || firstSize.price;
    }
  }
  // Method 4: Other price fields
  else {
    price = product.salePrice || product.regularPrice || product.amount;
  }

  console.log('💰 Price:', price);

  // Final validation - show detailed error if missing data
  if (!imageUrl) {
    console.error('❌ MISSING IMAGE URL for item:', {
      itemId: item._id,
      product: product,
      allKeys: Object.keys(product)
    });
  }
  
  if (!productName) {
    console.error('❌ MISSING PRODUCT NAME for item:', {
      itemId: item._id,
      product: product,
      allKeys: Object.keys(product)
    });
  }
  
  if (!price || price <= 0) {
    console.error('❌ MISSING OR INVALID PRICE for item:', {
      itemId: item._id,
      product: product,
      pricing: product.pricing,
      sizes: product.sizes,
      allKeys: Object.keys(product)
    });
  }

  // Show debug card if data is missing
  const hasValidData = imageUrl && productName && price && price > 0;

  if (!hasValidData) {
    return (
      <div className="flex flex-col">
        <div className="w-full flex flex-col relative bg-red-50 border-2 border-red-300 rounded-lg p-4">
          <h3 className="text-red-600 font-bold mb-2">⚠️ Missing Product Data</h3>
          <div className="text-xs text-gray-700 space-y-1">
            <p><strong>Item ID:</strong> {item._id}</p>
            <p><strong>Available fields:</strong> {Object.keys(item).join(', ')}</p>
            <hr className="my-2"/>
            <p>• Image: {imageUrl ? '✅' : '❌ Missing'}</p>
            <p>• Name: {productName || '❌ Missing'}</p>
            <p>• Price: {price ? `₹${price}` : '❌ Missing'}</p>
            <hr className="my-2"/>
            <p className="text-red-500"><strong>Backend Issue:</strong></p>
            <p className="text-xs">The backend is not returning the product details in the wishlist response.</p>
            <p className="text-xs mt-1">Open browser console (F12) and run the debug script to see the exact response structure.</p>
          </div>
          <button
            onClick={handleRemove}
            className="mt-3 px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
          >
            Remove Invalid Item
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="w-full flex flex-col relative bg-[#F5F5F5] rounded-lg overflow-hidden">
        <img 
          className="w-full h-auto object-cover" 
          src={imageUrl} 
          alt={productName}
          onError={(e) => {
            console.error('Failed to load image:', imageUrl);
            e.target.parentElement.innerHTML = `
              <div class="p-4 text-center text-red-600">
                <p>Image failed to load</p>
                <p class="text-xs">${imageUrl}</p>
              </div>
            `;
          }}
        />
        
        {/* Remove from Wishlist Button */}
        <button
          onClick={handleRemove}
          disabled={isRemoving}
          className="absolute top-3 right-3 hover:scale-110 transition-transform disabled:opacity-50"
          title="Remove from wishlist"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <g clipPath="url(#clip0_760_8957)">
              <path 
                d="M10.0005 17.5L16.9818 10.4188C17.7144 9.68612 18.126 8.69242 18.126 7.65628C18.126 6.62014 17.7144 5.62644 16.9818 4.89378C16.2491 4.16112 15.2554 3.74951 14.2193 3.74951C13.1831 3.74951 12.1894 4.16112 11.4568 4.89378L10.0005 6.25003L8.54427 4.89378C7.8116 4.16112 6.8179 3.74951 5.78176 3.74951C4.74563 3.74951 3.75193 4.16112 3.01926 4.89378C2.2866 5.62644 1.875 6.62014 1.875 7.65628C1.875 8.69242 2.2866 9.68612 3.01926 10.4188L10.0005 17.5Z" 
                stroke={isRemoving ? "#999" : "#FF0000"} 
                fill={isRemoving ? "#999" : "#FF0000"}
                strokeLinecap="round" 
                strokeLinejoin="round"
              />
            </g>
            <defs>
              <clipPath id="clip0_760_8957">
                <rect width="20" height="20" fill="white"/>
              </clipPath>
            </defs>
          </svg>
        </button>
        
        {/* Move to Cart Button */}
        <button
          onClick={handleMoveToCart}
          disabled={isMoving}
          className="absolute bottom-3 right-3 hover:scale-110 transition-transform disabled:opacity-50 bg-white rounded-full p-2"
          title="Move to cart"
        >
          {isMoving ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="19" viewBox="0 0 16 19" fill="none">
              <path d="M13.9043 5.45386L14.54 18.3552H0.524414L1.16113 5.45386H13.9043Z" stroke="#14142B"/>
              <path d="M4.10937 8.06365L4.10938 4.42382C4.10938 3.51577 4.4701 2.64491 5.11219 2.00281C5.75428 1.36072 6.62514 1 7.5332 1C8.44125 1 9.31212 1.36072 9.95421 2.00281C10.5963 2.64491 10.957 3.51577 10.957 4.42382V8.06365" stroke="#14142B"/>
            </svg>
          )}
        </button>
      </div>
      
      <h1 className="text-xs text-center mt-3 mb-1 font-medium">{productName}</h1>
      <p className="text-center text-sm font-bold">₹ {price.toLocaleString()}</p>
    </div>
  );
}

Card.propTypes = {
  item: PropTypes.object.isRequired,
  onRemove: PropTypes.func.isRequired,
  onMoveToCart: PropTypes.func.isRequired
};

export default Wishlist;