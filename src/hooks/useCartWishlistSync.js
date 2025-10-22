/**
 * Custom Hook for Syncing Cart & Wishlist with Backend
 * Fetches actual counts from backend APIs and updates Redux store
 * 
 * Usage: Call this hook in App.jsx or Header.jsx
 * Last Updated: October 21, 2025
 */

import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { cartAPI, wishlistAPI } from '../services/apiEndpoints';
import { setCartItems, setLoading as setCartLoading, setError as setCartError } from '../store/slices/cartSlice';
import { setWishlistItems, setLoading as setWishlistLoading, setError as setWishlistError } from '../store/slices/wishlistSlice';
import { isAuthenticated } from '../services/sessionService';

/**
 * Hook to sync cart and wishlist counts from backend
 * @param {Object} options - Configuration options
 * @param {boolean} options.fetchOnMount - Fetch data when component mounts (default: true)
 * @param {number} options.refetchInterval - Auto-refetch interval in ms (default: null, no auto-refetch)
 */
export const useCartWishlistSync = (options = {}) => {
  const {
    fetchOnMount = true,
    refetchInterval = null
  } = options;

  const dispatch = useDispatch();

  /**
   * Fetch cart items from backend
   */
  const fetchCart = async () => {
    // Only fetch cart if user is authenticated
    if (!isAuthenticated()) {
      console.log('⚠️ User not authenticated, skipping cart fetch');
      dispatch(setCartItems([]));
      return [];
    }

    try {
      console.log('🔄 Fetching cart from backend...');
      dispatch(setCartLoading(true));
      
      const response = await cartAPI.get();
      
      if (response.data && response.data.success !== false) {
        const cartData = response.data.data || response.data;
        const cartItems = cartData.items || cartData.cart?.items || [];
        
        console.log('✅ Cart fetched:', {
          itemCount: cartItems.length,
          totalItems: cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0)
        });

        // Update Redux store with cart items
        dispatch(setCartItems(cartItems));
        
        return cartItems;
      }
      
      dispatch(setCartItems([]));
      return [];
    } catch (error) {
      console.error('❌ Error fetching cart:', error);
      dispatch(setCartError(error.message || 'Failed to fetch cart'));
      // Don't throw error - cart might be empty or user not logged in
      return [];
    }
  };

  /**
   * Fetch wishlist items from backend
   */
  const fetchWishlist = async () => {
    // Only fetch wishlist if user is authenticated
    if (!isAuthenticated()) {
      console.log('⚠️ User not authenticated, skipping wishlist fetch');
      return [];
    }

    try {
      console.log('🔄 Fetching wishlist from backend...');
      dispatch(setWishlistLoading(true));
      
      const response = await wishlistAPI.get();
      
      if (response.data && response.data.success !== false) {
        const wishlistData = response.data.data || response.data;
        const wishlistItems = wishlistData.items || wishlistData.wishlist || wishlistData;
        
        console.log('✅ Wishlist fetched:', {
          itemCount: Array.isArray(wishlistItems) ? wishlistItems.length : 0
        });

        // Update Redux store
        dispatch(setWishlistItems(Array.isArray(wishlistItems) ? wishlistItems : []));
        
        return wishlistItems;
      }
      
      dispatch(setWishlistItems([]));
      return [];
    } catch (error) {
      console.error('❌ Error fetching wishlist:', error);
      dispatch(setWishlistError(error.message || 'Failed to fetch wishlist'));
      return [];
    }
  };

  /**
   * Fetch both cart and wishlist
   */
  const syncAll = async () => {
    console.log('🔄 Syncing cart and wishlist from backend...');
    await Promise.all([
      fetchCart(),
      fetchWishlist()
    ]);
  };

  // Fetch on mount
  useEffect(() => {
    if (fetchOnMount) {
      const sync = async () => {
        console.log('🔄 Syncing cart and wishlist from backend...');
        await Promise.all([
          fetchCart(),
          fetchWishlist()
        ]);
      };
      sync();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run on mount

  // Setup interval for auto-refetch if specified
  useEffect(() => {
    if (refetchInterval && refetchInterval > 0) {
      const intervalId = setInterval(() => {
        console.log('⏰ Auto-refetching cart and wishlist...');
        const sync = async () => {
          await Promise.all([
            fetchCart(),
            fetchWishlist()
          ]);
        };
        sync();
      }, refetchInterval);

      return () => clearInterval(intervalId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refetchInterval]);

  // Return functions that can be called manually
  return {
    fetchCart,
    fetchWishlist,
    syncAll
  };
};

export default useCartWishlistSync;
