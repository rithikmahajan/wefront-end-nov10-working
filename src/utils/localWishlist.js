/**
 * Local Wishlist Management for Guest Users
 * Stores wishlist items in localStorage before authentication
 * Last Updated: October 24, 2025
 */

const LOCAL_WISHLIST_KEY = 'yoraa_guest_wishlist';

/**
 * Get all items from local wishlist
 * @returns {Array} Array of wishlist items
 */
export const getLocalWishlist = () => {
  try {
    const items = localStorage.getItem(LOCAL_WISHLIST_KEY);
    return items ? JSON.parse(items) : [];
  } catch (error) {
    console.error('Error reading local wishlist:', error);
    return [];
  }
};

/**
 * Add item to local wishlist
 * @param {Object} product - Product object to add
 * @returns {Array} Updated wishlist
 */
export const addToLocalWishlist = (product) => {
  try {
    const wishlist = getLocalWishlist();
    
    // Check if item already exists
    const exists = wishlist.find(item => 
      (item.itemId?._id || item.itemId || item._id) === (product._id || product.id)
    );
    
    if (!exists) {
      const wishlistItem = {
        _id: `local_${Date.now()}`,
        itemId: product,
        createdAt: new Date().toISOString(),
        isLocal: true // Flag to identify local items
      };
      
      wishlist.push(wishlistItem);
      localStorage.setItem(LOCAL_WISHLIST_KEY, JSON.stringify(wishlist));
      
      // Dispatch event for UI updates
      window.dispatchEvent(new CustomEvent('localWishlistUpdated', { 
        detail: { action: 'add', item: wishlistItem } 
      }));
    }
    
    return wishlist;
  } catch (error) {
    console.error('Error adding to local wishlist:', error);
    return getLocalWishlist();
  }
};

/**
 * Remove item from local wishlist
 * @param {string} itemId - Product ID to remove
 * @returns {Array} Updated wishlist
 */
export const removeFromLocalWishlist = (itemId) => {
  try {
    let wishlist = getLocalWishlist();
    
    wishlist = wishlist.filter(item => {
      const id = item.itemId?._id || item.itemId || item._id;
      return id !== itemId;
    });
    
    localStorage.setItem(LOCAL_WISHLIST_KEY, JSON.stringify(wishlist));
    
    // Dispatch event for UI updates
    window.dispatchEvent(new CustomEvent('localWishlistUpdated', { 
      detail: { action: 'remove', itemId } 
    }));
    
    return wishlist;
  } catch (error) {
    console.error('Error removing from local wishlist:', error);
    return getLocalWishlist();
  }
};

/**
 * Check if item is in local wishlist
 * @param {string} itemId - Product ID to check
 * @returns {boolean} True if item exists
 */
export const isInLocalWishlist = (itemId) => {
  const wishlist = getLocalWishlist();
  return wishlist.some(item => {
    const id = item.itemId?._id || item.itemId || item._id;
    return id === itemId;
  });
};

/**
 * Clear all items from local wishlist
 */
export const clearLocalWishlist = () => {
  try {
    localStorage.removeItem(LOCAL_WISHLIST_KEY);
    window.dispatchEvent(new CustomEvent('localWishlistUpdated', { 
      detail: { action: 'clear' } 
    }));
  } catch (error) {
    console.error('Error clearing local wishlist:', error);
  }
};

/**
 * Get local wishlist count
 * @returns {number} Number of items in local wishlist
 */
export const getLocalWishlistCount = () => {
  return getLocalWishlist().length;
};

/**
 * Merge local wishlist with server wishlist after login
 * @param {Function} apiAddFunction - API function to add items to server
 * @returns {Promise<Object>} Result with success/failure counts
 */
export const syncLocalWishlistToServer = async (apiAddFunction) => {
  const localItems = getLocalWishlist();
  
  if (localItems.length === 0) {
    return { success: 0, failed: 0, total: 0 };
  }
  
  console.log(`🔄 Syncing ${localItems.length} local wishlist items to server...`);
  
  const results = {
    success: 0,
    failed: 0,
    total: localItems.length
  };
  
  for (const item of localItems) {
    try {
      const productId = item.itemId?._id || item.itemId;
      if (productId) {
        await apiAddFunction({ itemId: productId });
        results.success++;
        console.log(`✅ Synced item: ${productId}`);
      }
    } catch (error) {
      console.error('❌ Failed to sync item:', error);
      results.failed++;
    }
  }
  
  // Clear local wishlist after successful sync
  if (results.success > 0) {
    clearLocalWishlist();
    console.log(`✅ Synced ${results.success}/${results.total} items to server`);
  }
  
  return results;
};
