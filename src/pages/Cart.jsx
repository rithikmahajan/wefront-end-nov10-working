import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { cartAPI, productAPI, wishlistAPI } from '../services/apiEndpoints';
import { addToWishlist, removeFromWishlist } from '../store/slices/wishlistSlice';
import cartpic from "../assets/cartpic.png"

// Suppress browser extension runtime errors
if (typeof window !== 'undefined') {
  const originalError = console.error;
  console.error = (...args) => {
    // Filter out extension-related errors
    if (args[0]?.toString().includes('message channel closed') || 
        args[0]?.toString().includes('runtime.lastError')) {
      return; // Suppress these specific errors
    }
    originalError.apply(console, args);
  };
}

const Cart = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [movingToWishlist, setMovingToWishlist] = useState({});
  
  // Get wishlist items from Redux store to check if item is already in wishlist
  const wishlistItems = useSelector((state) => state.wishlist.items);

  // Fetch cart items from backend
  const fetchCart = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🛒 Fetching cart from backend...');
      
      // Check if user is authenticated or guest
      const authToken = localStorage.getItem('authToken');
      const sessionId = localStorage.getItem('cart_session_id');
      
      console.log('🔍 DEBUG - Auth Status:');
      console.log('  - Auth Token:', authToken ? `EXISTS (${authToken.substring(0, 20)}...)` : 'NONE');
      console.log('  - Session ID:', sessionId || 'NONE');
      console.log('  - User Data:', localStorage.getItem('userData') ? 'EXISTS' : 'NONE');
      
      let response;
      if (authToken) {
        // Authenticated user - use /cart/user
        console.log('👤 Fetching cart for authenticated user');
        response = await cartAPI.get();
      } else if (sessionId) {
        // Guest user - use /cart/guest with sessionId
        console.log('👥 Fetching cart for guest user with sessionId:', sessionId);
        response = await cartAPI.get(sessionId);
      } else {
        // No auth and no session - empty cart
        console.log('⚠️ No auth token or session ID - empty cart');
        setItems([]);
        setLoading(false);
        return;
      }
      
      console.log('✅ Cart API Response:', response);
      console.log('✅ Response data:', response.data);
      console.log('✅ Response data.data:', response.data.data);
      console.log('✅ Response data.data type:', typeof response.data.data);
      console.log('✅ Response data.data isArray:', Array.isArray(response.data.data));
      
      // Extract cart data from response - handle multiple response structures
      let cartItems = [];
      
      if (response.data) {
        // Check if items are directly in response.data
        if (Array.isArray(response.data)) {
          cartItems = response.data;
        }
        // Check if items are in response.data.data (backend standard format)
        else if (response.data.data && Array.isArray(response.data.data)) {
          cartItems = response.data.data;
        }
        // Check if items are in response.data.items
        else if (response.data.items && Array.isArray(response.data.items)) {
          cartItems = response.data.items;
        }
        // Check if items are in response.data.data.items
        else if (response.data.data && response.data.data.items && Array.isArray(response.data.data.items)) {
          cartItems = response.data.data.items;
        }
        // Check if items are in response.data.cart.items
        else if (response.data.cart && response.data.cart.items && Array.isArray(response.data.cart.items)) {
          cartItems = response.data.cart.items;
        }
      }
      
      console.log('📦 Cart items found:', cartItems);
      
      if (!cartItems || cartItems.length === 0) {
        console.log('⚠️ No items in cart');
        setItems([]);
        setLoading(false);
        return;
      }
      
      // Transform backend data to component format
      const transformedItems = cartItems.map(item => {
        console.log('🔄 Transforming item:', item);
        console.log('🔍 FULL ITEM STRUCTURE:', JSON.stringify(item, null, 2));
        
        // Handle different possible structures for item data
        const productData = item.itemId || item.item || item.product || item;
        
        console.log('📦 Product Data Structure:', {
          hasItemId: !!item.itemId,
          hasItem: !!item.item,
          hasProduct: !!item.product,
          productDataKeys: Object.keys(productData),
          productData: productData
        });
        
        // ✅ FIX: Extract size and sku (not sizeId - it doesn't exist in schema)
        const sizeString = typeof item.size === 'string' ? item.size : (item.size?.size || 'N/A');
        const skuCode = item.sku || productData.sku || '';
        
        // ✅ ENHANCED FIX: Extract price with comprehensive fallback logic
        let itemPrice = 0;
        
        // Log available sizes
        console.log('📏 Available sizes:', productData.sizes);
        console.log('📏 Looking for size:', sizeString);
        
        // PRIORITY 1: Try to find size-specific pricing from the sizes array (MOST ACCURATE)
        if (productData.sizes && Array.isArray(productData.sizes)) {
          const sizeData = productData.sizes.find(s => 
            s.size === sizeString || 
            s.label === sizeString || 
            s.value === sizeString
          );
          if (sizeData) {
            console.log('✅ Found matching size data:', sizeData);
            itemPrice = sizeData.pricing?.salePrice || 
                       sizeData.pricing?.regularPrice || 
                       sizeData.salePrice ||
                       sizeData.regularPrice ||
                       sizeData.price || 
                       0;
            console.log('💰 Found size-specific price:', itemPrice, 'for size:', sizeString);
          } else {
            console.log('❌ No matching size found in sizes array');
          }
        }
        
        // PRIORITY 2: Check if there's a sizeId reference and get price from that
        if (!itemPrice && item.sizeId) {
          const sizeById = productData.sizes?.find(s => s._id === item.sizeId || s.id === item.sizeId);
          if (sizeById) {
            itemPrice = sizeById.pricing?.salePrice || 
                       sizeById.pricing?.regularPrice || 
                       sizeById.salePrice ||
                       sizeById.regularPrice ||
                       sizeById.price || 
                       0;
            console.log('💰 Found price by sizeId:', itemPrice);
          }
        }
        
        // PRIORITY 3: Try product-level prices
        if (!itemPrice) {
          itemPrice = productData.sellingPrice || 
                     productData.salePrice ||
                     productData.regularPrice ||
                     productData.price || 
                     productData.mrp ||
                     0;
          console.log('💰 Using product-level price:', itemPrice);
        }
        
        // PRIORITY 4: Last resort - use cart item price (may be outdated/incorrect)
        if (!itemPrice && item.price && item.price > 0) {
          itemPrice = item.price;
          console.log('⚠️ Using cart item price as fallback:', itemPrice);
        }
        
        console.log('💵 FINAL PRICE SELECTED:', itemPrice);
        
        if (!itemPrice || itemPrice === 0) {
          console.error('⚠️ WARNING: Price is 0 for item:', {
            itemName: productData.productName || productData.name,
            size: sizeString,
            availableFields: Object.keys(item),
            productDataFields: Object.keys(productData)
          });
        }
        
        console.log('📦 Final item data:', {
          name: productData.productName || productData.name,
          size: sizeString,
          price: itemPrice,
          quantity: item.quantity
        });
        
        return {
          id: item._id || item.id,
          cartItemId: item._id || item.id, // Backend cart item ID for updates/deletes
          itemId: productData._id || productData.id, // Product ID for API calls
          size: sizeString, // ✅ Size string for display and API calls
          sku: skuCode,     // ✅ SKU code for API calls
          name: productData.productName || productData.name || 'Product',
          subtitle: productData.shortDescription || productData.subtitle || '',
          color: item.color || productData.color || productData.colors?.[0] || '',
          price: itemPrice,
          quantity: item.quantity || 1,
          image: productData.images?.[0]?.url || productData.images?.[0] || productData.image || cartpic,
          stock: productData.sizes?.find(s => s.size === sizeString)?.stock || productData.stock || 99,
          availableSizes: productData.sizes || [] // Store all available sizes for size selector
        };
      });
      
      console.log('✅ Transformed cart items:', transformedItems);
      
      // ✅ CRITICAL FIX: If any items have 0 price, fetch full product details from /items API
      const itemsWithZeroPrice = transformedItems.filter(item => !item.price || item.price === 0);
      
      if (itemsWithZeroPrice.length > 0) {
        console.log('⚠️ Found items with zero price, fetching full product details...');
        console.log('Items with zero price:', itemsWithZeroPrice.map(i => ({ id: i.itemId, name: i.name })));
        
        try {
          // Get unique product IDs
          const productIds = [...new Set(itemsWithZeroPrice.map(item => item.itemId))];
          console.log('📦 Fetching products:', productIds);
          
          // Fetch full product details
          const productResponse = await productAPI.bulkFetch(productIds);
          console.log('✅ Product details fetched:', productResponse.data);
          
          const products = productResponse.data?.data || productResponse.data || [];
          
          // Update items with correct pricing
          const updatedItems = transformedItems.map(item => {
            if (!item.price || item.price === 0) {
              // Find the full product data
              const fullProduct = products.find(p => (p._id || p.id) === item.itemId);
              
              if (fullProduct) {
                console.log('🔄 Updating price for:', item.name);
                console.log('Full product data:', fullProduct);
                
                // Extract price from full product data
                let correctPrice = 0;
                
                // Try size-specific pricing first
                if (fullProduct.sizes && Array.isArray(fullProduct.sizes)) {
                  const sizeData = fullProduct.sizes.find(s => 
                    s.size === item.size || 
                    s.label === item.size || 
                    s.value === item.size
                  );
                  
                  if (sizeData) {
                    correctPrice = sizeData.pricing?.salePrice || 
                                 sizeData.pricing?.regularPrice || 
                                 sizeData.salePrice ||
                                 sizeData.regularPrice ||
                                 sizeData.price || 
                                 0;
                    console.log('💰 Found size-specific price from full product:', correctPrice);
                  }
                }
                
                // Fallback to product-level price
                if (!correctPrice) {
                  correctPrice = fullProduct.sellingPrice || 
                               fullProduct.salePrice ||
                               fullProduct.regularPrice ||
                               fullProduct.price || 
                               fullProduct.mrp ||
                               0;
                  console.log('💰 Using product-level price from full product:', correctPrice);
                }
                
                return {
                  ...item,
                  price: correctPrice,
                  // Also update product data for future reference
                  availableSizes: fullProduct.sizes || item.availableSizes
                };
              }
            }
            return item;
          });
          
          console.log('✅ Updated items with correct prices:', updatedItems);
          setItems(updatedItems);
        } catch (productErr) {
          console.error('❌ Error fetching product details:', productErr);
          // Still use the transformed items even if product fetch fails
          setItems(transformedItems);
        }
      } else {
        setItems(transformedItems);
      }
      
    } catch (err) {
      console.error('❌ Error fetching cart:', err);
      console.error('❌ Error details:', err.response?.data);
      
      // Check authentication status for error handling
      const authToken = localStorage.getItem('authToken');
      const sessionId = localStorage.getItem('cart_session_id');
      
      // Handle 404 for guest cart endpoint - backend doesn't support guest carts yet
      if (err.response?.status === 404 && sessionId && !authToken) {
        console.log('⚠️ Guest cart endpoint not available - showing empty cart');
        setItems([]);
        setError(null); // Don't show error for missing guest cart endpoint
      } else if (err.response?.status === 401) {
        // Unauthorized - clear cart and don't show error
        console.log('⚠️ Unauthorized - showing empty cart');
        setItems([]);
        setError(null);
      } else {
        setError(err.message || 'Failed to load cart');
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch cart items from backend on mount
  useEffect(() => {
    let isMounted = true; // Prevent state updates if component unmounts
    
    const loadCart = async () => {
      if (!isMounted) return;
      await fetchCart();
    };

    loadCart();
    
    // Cleanup function to prevent memory leaks
    return () => {
      isMounted = false;
    };
  }, []);

  // Listen for cart updates from other components
  useEffect(() => {
    const handleCartUpdate = () => {
      console.log('🔄 Cart update event received, refreshing cart...');
      fetchCart();
    };

    // Listen for custom cart update events
    window.addEventListener('cartUpdated', handleCartUpdate);
    
    // Cleanup event listener
    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
    };
  }, []);

  const updateQuantity = async (cartItemId, change) => {
    const item = items.find(i => i.cartItemId === cartItemId);
    if (!item) {
      console.error('❌ Item not found:', cartItemId);
      return;
    }

    const newQuantity = Math.max(1, item.quantity + change);
    
    // No change needed
    if (newQuantity === item.quantity) {
      return;
    }
    
    // Check stock limit
    if (item.stock > 0 && newQuantity > item.stock) {
      alert(`Only ${item.stock} items available in stock`);
      return;
    }
    
    // Store original items for rollback
    const originalItems = [...items];
    
    try {
      console.log('🔄 Updating quantity:', { 
        cartItemId, 
        itemId: item.itemId,
        size: item.size,
        sku: item.sku,
        currentQuantity: item.quantity,
        newQuantity 
      });
      
      // Optimistic UI update
      setItems(items.map(i => 
        i.cartItemId === cartItemId 
          ? { ...i, quantity: newQuantity }
          : i
      ));
      
      // Get session ID for guest users
      const authToken = localStorage.getItem('authToken');
      const sessionId = localStorage.getItem('cart_session_id');
      
      // ✅ FIX: Use size and sku instead of sizeId
      const updateData = {
        itemId: item.itemId, // Product ID
        size: item.size,     // ✅ Size string
        sku: item.sku,       // ✅ SKU code
        quantity: newQuantity
      };
      
      // Add sessionId for guest users
      if (!authToken && sessionId) {
        updateData.sessionId = sessionId;
      }
      
      const response = await cartAPI.update(updateData);
      
      console.log('✅ Quantity updated successfully:', response);
    } catch (err) {
      console.error('❌ Error updating quantity:', err);
      console.error('❌ Error details:', err.response?.data);
      
      // Revert to original state
      setItems(originalItems);
      
      // Show user-friendly error message
      const errorMsg = err.response?.data?.message || 'Failed to update quantity';
      alert(`${errorMsg}. Please try again.`);
    }
  };

  const removeItem = async (cartItemId) => {
    const item = items.find(i => i.cartItemId === cartItemId);
    if (!item) {
      console.error('❌ Item not found:', cartItemId);
      return;
    }
    
    // Store original items for rollback
    const originalItems = [...items];
    
    try {
      console.log('🗑️ Removing item:', {
        cartItemId,
        itemId: item.itemId,
        size: item.size,
        sku: item.sku,
        name: item.name
      });
      
      // Optimistic UI update
      setItems(items.filter(i => i.cartItemId !== cartItemId));
      
      // Get session ID for guest users
      const authToken = localStorage.getItem('authToken');
      const sessionId = localStorage.getItem('cart_session_id');
      
      // ✅ FIX: Use size and sku instead of sizeId
      const removeData = {
        itemId: item.itemId, // Product ID
        size: item.size,     // ✅ Size string
        sku: item.sku        // ✅ SKU code
      };
      
      // Add sessionId for guest users
      if (!authToken && sessionId) {
        removeData.sessionId = sessionId;
      }
      
      const response = await cartAPI.remove(removeData);
      
      console.log('✅ Item removed successfully:', response);
    } catch (err) {
      console.error('❌ Error removing item:', err);
      console.error('❌ Error details:', err.response?.data);
      
      // Revert to original state
      setItems(originalItems);
      
      // Show user-friendly error message
      const errorMsg = err.response?.data?.message || 'Failed to remove item';
      alert(`${errorMsg}. Please try again.`);
    }
  };

  const changeSize = async (cartItemId, newSize) => {
    const item = items.find(i => i.cartItemId === cartItemId);
    if (!item) {
      console.error('❌ Item not found:', cartItemId);
      return;
    }

    // Find the new size data to get price and sku
    const sizeData = item.availableSizes.find(s => 
      s.size === newSize || s.label === newSize || s.value === newSize
    );
    
    if (!sizeData) {
      console.error('❌ Size not found:', newSize);
      return;
    }

    const newPrice = sizeData.pricing?.salePrice || sizeData.pricing?.regularPrice || sizeData.price || 0;
    const newSku = sizeData.sku || item.sku;
    const newStock = sizeData.quantity || sizeData.stock || 99;
    
    // Store original items for rollback
    const originalItems = [...items];
    
    try {
      console.log('🔄 Changing size:', { 
        cartItemId, 
        itemId: item.itemId,
        oldSize: item.size,
        newSize: newSize,
        newSku: newSku,
        newPrice: newPrice
      });
      
      // Optimistic UI update
      setItems(items.map(i => 
        i.cartItemId === cartItemId 
          ? { ...i, size: newSize, sku: newSku, price: newPrice, stock: newStock }
          : i
      ));
      
      // Get session ID for guest users
      const authToken = localStorage.getItem('authToken');
      const sessionId = localStorage.getItem('cart_session_id');
      
      // Update cart item with new size
      const updateData = {
        itemId: item.itemId,
        size: newSize,
        sku: newSku,
        quantity: item.quantity
      };
      
      // Add sessionId for guest users
      if (!authToken && sessionId) {
        updateData.sessionId = sessionId;
      }
      
      const response = await cartAPI.update(updateData);
      
      console.log('✅ Size changed successfully:', response);
      
      // Refresh cart to get updated data from backend
      await fetchCart();
    } catch (err) {
      console.error('❌ Error changing size:', err);
      console.error('❌ Error details:', err.response?.data);
      
      // Revert to original state
      setItems(originalItems);
      
      // Show user-friendly error message
      const errorMsg = err.response?.data?.message || 'Failed to change size';
      alert(`${errorMsg}. Please try again.`);
    }
  };

  const handleCheckout = () => {
    // Validate cart before proceeding
    if (items.length === 0) {
      alert('Your cart is empty');
      return;
    }

    // ✅ FIX: Validate using size and sku instead of sizeId
    const invalidItems = items.filter(item => !item.itemId || !item.size || !item.sku);
    if (invalidItems.length > 0) {
      console.error('❌ Invalid items in cart:', invalidItems);
      alert('Some items in your cart are invalid. Please refresh the page.');
      return;
    }

    // Check if any items are out of stock
    const outOfStockItems = items.filter(item => item.stock === 0);
    if (outOfStockItems.length > 0) {
      const itemNames = outOfStockItems.map(i => i.name).join(', ');
      alert(`The following items are out of stock: ${itemNames}. Please remove them to continue.`);
      return;
    }

    console.log('✅ Proceeding to checkout with:', {
      itemCount: items.length,
      subtotal: subtotal
    });

    // Navigate to address page with cart data
    navigate('/address', { 
      state: { 
        cartItems: items,
        subtotal: subtotal
      } 
    });
  };

  // Handler for adding/removing item from wishlist
  const handleToggleWishlist = async (item) => {
    const productId = item.itemId;
    const cartItemId = item.cartItemId;
    
    // Check if user is authenticated
    const authToken = localStorage.getItem('authToken');
    if (!authToken) {
      toast.error('Please login to add items to wishlist');
      navigate('/login');
      return;
    }
    
    // Check if item is already in wishlist
    const isInWishlist = wishlistItems.some((wishlistItem) => {
      const wishlistItemId = wishlistItem.itemId?._id || wishlistItem.itemId || wishlistItem._id || wishlistItem.id;
      return wishlistItemId === productId;
    });
    
    try {
      setMovingToWishlist(prev => ({ ...prev, [cartItemId]: true }));
      
      if (isInWishlist) {
        // Remove from wishlist
        console.log('➖ Removing from wishlist:', { itemId: productId });
        
        await wishlistAPI.remove(productId);
        dispatch(removeFromWishlist(productId));
        
        // Dispatch event to notify other components
        window.dispatchEvent(new CustomEvent('wishlistUpdated'));
        
        toast.success('Removed from wishlist', {
          icon: '💔',
          duration: 2000,
        });
        
        console.log('✅ Removed from wishlist successfully');
      } else {
        // Add to wishlist and remove from cart
        console.log('➕ Adding to wishlist and removing from cart:', { itemId: productId, cartItemId });
        
        // Step 1: Add to wishlist
        const wishlistResponse = await wishlistAPI.add({ itemId: productId });
        console.log('✅ Added to wishlist:', wishlistResponse);
        
        // Update Redux store
        const wishlistItem = wishlistResponse.data?.data || wishlistResponse.data;
        const fullWishlistItem = {
          _id: wishlistItem._id || `temp_${Date.now()}`,
          itemId: wishlistItem.itemId || {
            _id: productId,
            itemName: item.name,
            images: item.image ? [{ url: item.image }] : [],
            salePrice: item.price,
            regularPrice: item.price
          },
          createdAt: wishlistItem.createdAt || new Date().toISOString()
        };
        
        dispatch(addToWishlist(fullWishlistItem));
        
        // Step 2: Remove from cart
        await cartAPI.remove(cartItemId);
        console.log('✅ Removed from cart:', cartItemId);
        
        // Update local state - remove item from cart
        setItems(prevItems => prevItems.filter(i => i.cartItemId !== cartItemId));
        
        // Dispatch events to notify other components
        window.dispatchEvent(new CustomEvent('wishlistUpdated'));
        window.dispatchEvent(new Event('cartUpdated'));
        
        toast.success('Moved to wishlist!', {
          icon: '❤️',
          duration: 2000,
        });
        
        console.log('✅ Item moved to wishlist successfully');
      }
    } catch (err) {
      console.error('❌ Error toggling wishlist:', err);
      console.error('❌ Error details:', err.response?.data);
      
      if (err.response?.status === 401) {
        toast.error('Please login to manage your wishlist');
        navigate('/login');
      } else if (err.response?.status === 409) {
        // Item already in wishlist - this should not happen as we check before API call
        // Just log it, don't show error to user
        console.log('ℹ️ Item already in wishlist, skipping...');
      } else {
        const errorMsg = err.response?.data?.message || 'Failed to update wishlist';
        toast.error(errorMsg);
      }
    } finally {
      setMovingToWishlist(prev => ({ ...prev, [cartItemId]: false }));
    }
  };

  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  // Loading state
  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto p-6">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading cart...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="max-w-[1280px] mx-auto p-6">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-red-600 mb-4">Error: {error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-black text-white rounded-full hover:bg-gray-800"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Empty cart state
  if (items.length === 0) {
    return (
      <div className="max-w-[1280px] mx-auto p-6">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-gray-600 mb-4">Your cart is empty</p>
            <button 
              onClick={() => window.location.href = '/'}
              className="px-6 py-2 bg-black text-white rounded-full hover:bg-gray-800"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 sm:py-6">
      {/* Cart Header */}
      <div className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-black">Shopping Cart</h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1">{totalItems} {totalItems === 1 ? 'item' : 'items'} in your cart</p>
      </div>
      
      <div className="rounded-lg shadow-[0px_4px_16px_rgba(17,17,26,0.1),_0px_8px_24px_rgba(17,17,26,0.1),_0px_16px_56px_rgba(17,17,26,0.1)] bg-white">
        <div className="flex flex-col lg:flex-row">
          {/* Cart Items Section */}
          <div className="flex-1 p-4 sm:p-6 md:p-8">{items.map((item, index) => (
              <div key={item.cartItemId}>
                <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 py-3">
                  {/* Product Image */}
                  <div className="w-full sm:w-28 md:w-32 h-32 sm:h-28 md:h-32 flex items-center justify-center overflow-hidden rounded-lg mx-auto sm:mx-0">
                    <img 
                      className='w-full h-full object-cover' 
                      src={item.image} 
                      alt={item.name}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = cartpic;
                      }}
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row justify-between items-start mb-2 gap-2">
                      <div className="flex-1">
                        <h3 className="text-sm sm:text-base font-medium text-black mb-1">
                          {item.name}
                        </h3>
                        <p className="text-[#757575] text-xs sm:text-sm mb-1">
                          {item.subtitle}
                        </p>
                        {item.color && (
                          <p className="text-[#757575] text-xs sm:text-sm mb-2 sm:mb-3">
                            {item.color}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-[#757575]">
                          {/* Size Selector */}
                          {item.availableSizes && item.availableSizes.length > 0 ? (
                            <div className="flex items-center gap-2">
                              <span>Size:</span>
                              <select
                                value={item.size}
                                onChange={(e) => changeSize(item.cartItemId, e.target.value)}
                                className="px-2 sm:px-3 py-1 border border-gray-300 rounded-md text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                              >
                                {item.availableSizes.map((sizeData) => {
                                  const sizeValue = sizeData.size || sizeData.label || sizeData.value;
                                  const isInStock = sizeData.quantity > 0 || sizeData.stock > 0;
                                  const sizePrice = sizeData.pricing?.salePrice || sizeData.pricing?.regularPrice || sizeData.price || 0;
                                  
                                  return (
                                    <option 
                                      key={sizeData.sku || sizeValue} 
                                      value={sizeValue}
                                      disabled={!isInStock}
                                    >
                                      {sizeValue} {sizePrice > 0 ? `(₹${sizePrice})` : ''} {!isInStock ? '(Out of stock)' : ''}
                                    </option>
                                  );
                                })}
                              </select>
                            </div>
                          ) : (
                            <span>Size {item.size}</span>
                          )}
                          
                          {item.stock > 0 && item.stock <= 5 && (
                            <span className="text-orange-500">Only {item.stock} left!</span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-black mb-1">
                          MRP: <span className='font-inter'>₹ {(item.price || 0).toFixed(2)}</span>
                        </p>
                      </div>
                    </div>

                    {/* Quantity and Actions */}
                    
                  </div>
                 
                </div>
             <div className="flex items-center justify-between mb-3">
  <div className="flex items-center gap-3">
    {/* Trash Button */}
    <button 
      onClick={() => removeItem(item.cartItemId)}
      className="w-10 h-10 border border-gray-300 rounded-xl flex items-center justify-center hover:bg-gray-50"
      title="Remove from cart"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M2.25 4.5H3.75H15.75" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M14.25 4.5V15C14.25 15.3978 14.092 15.7794 13.8107 16.0607C13.5294 16.342 13.1478 16.5 12.75 16.5H5.25C4.85218 16.5 4.47064 16.342 4.18934 16.0607C3.90804 15.7794 3.75 15.3978 3.75 15V4.5M6 4.5V3C6 2.60218 6.15804 2.22064 6.43934 1.93934C6.72064 1.65804 7.10218 1.5 7.5 1.5H10.5C10.8978 1.5 11.2794 1.65804 11.5607 1.93934C11.842 2.22064 12 2.60218 12 3V4.5" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </button>

    {/* Minus Button */}
    <button 
      onClick={() => updateQuantity(item.cartItemId, -1)}
      disabled={item.quantity <= 1}
      className="w-10 h-10 border border-gray-300 rounded-xl flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
      title="Decrease quantity"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M3.75 9H14.25" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </button>

    {/* Quantity Display */}
    <span className="text-lg font-medium text-center min-w-[20px]">
      {item.quantity}
    </span>

    {/* Plus Button */}
    <button 
      onClick={() => updateQuantity(item.cartItemId, 1)}
      disabled={item.stock > 0 && item.quantity >= item.stock}
      className="w-10 h-10 border border-gray-300 rounded-xl flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
      title="Increase quantity"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M9 3.75V14.25" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M3.75 9H14.25" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </button>

    {/* Heart Button - Add/Remove from Wishlist */}
    <button 
      onClick={() => handleToggleWishlist(item)}
      disabled={movingToWishlist[item.cartItemId]}
      className={`w-10 h-10 border rounded-xl flex items-center justify-center transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-110 active:scale-95 ${
        wishlistItems.some(w => (w.itemId?._id || w.itemId) === item.itemId)
          ? 'bg-red-500 border-red-500 shadow-lg shadow-red-200'
          : 'border-gray-300 hover:bg-gray-50 hover:border-red-300'
      }`}
      title={wishlistItems.some(w => (w.itemId?._id || w.itemId) === item.itemId) ? 'Remove from wishlist' : 'Move to wishlist'}
    >
      {movingToWishlist[item.cartItemId] ? (
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
      ) : (
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          width="18" 
          height="18" 
          viewBox="0 0 18 18" 
          fill="none"
          className={`transition-all duration-300 ${
            wishlistItems.some(w => (w.itemId?._id || w.itemId) === item.itemId) 
              ? 'scale-110 animate-pulse' 
              : ''
          }`}
        >
          <path 
            d="M2.07912 2.82912C0.30696 4.60128 0.306961 7.47451 2.07912 9.24667L8.95275 16.1203L8.99999 16.073L9.0473 16.1204L15.9209 9.24672C17.6931 7.47457 17.6931 4.60133 15.9209 2.82918C14.1488 1.05702 11.2755 1.05702 9.50338 2.82918L9.35361 2.97895C9.15834 3.17421 8.84176 3.17421 8.6465 2.97895L8.49667 2.82912C6.72451 1.05696 3.85127 1.05696 2.07912 2.82912Z" 
            stroke={wishlistItems.some(w => (w.itemId?._id || w.itemId) === item.itemId) ? '#FFFFFF' : '#14142B'}
            fill={wishlistItems.some(w => (w.itemId?._id || w.itemId) === item.itemId) ? '#FFFFFF' : 'none'}
            strokeWidth="1.5"
          />
        </svg>
      )}
    </button>
  </div>
</div>
                
                {/* Divider */}
                {index < items.length - 1 && (
                  <div className="border-t border-gray-200"></div>
                )}
              </div>
            ))}
          </div>

          {/* Order Summary Section */}
          <div className="lg:w-80  p-8 lg:rounded-r-lg">
            <h3 className="text-xl font-medium text-black mb-6">
              Order Summary
            </h3>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-[#8D8D8D]">
                <span >Subtotal</span>
                <span>₹ {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#8D8D8D]">
                <span>Delivery/Shipping</span>
                <span >Free</span>
              </div>
              <div className="border-t border-gray-300 pt-4">
                <div className="flex justify-between  font-semibold text-black">
                  <span>Total</span>
                  <span>₹ {subtotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <button 
              onClick={handleCheckout}
              className="w-full bg-black text-white py-3 rounded-full font-medium text-sm hover:bg-gray-800 transition-colors"
            >
              Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;