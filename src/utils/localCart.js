// Local storage utilities for guest cart management

const LOCAL_CART_KEY = 'guest_cart';

/**
 * Get guest cart from local storage
 * @returns {Array} Array of cart items
 */
export const getLocalCart = () => {
  try {
    const cartData = localStorage.getItem(LOCAL_CART_KEY);
    if (!cartData) return [];
    
    const cart = JSON.parse(cartData);
    return Array.isArray(cart) ? cart : [];
  } catch (error) {
    console.error('Error reading local cart:', error);
    return [];
  }
};

/**
 * Save guest cart to local storage
 * @param {Array} items - Array of cart items
 */
export const saveLocalCart = (items) => {
  try {
    localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(items));
    console.log('💾 Saved cart to local storage:', items);
  } catch (error) {
    console.error('Error saving local cart:', error);
  }
};

/**
 * Add item to local cart
 * @param {Object} item - Cart item to add
 * @returns {Array} Updated cart items
 */
export const addToLocalCart = (item) => {
  try {
    const cart = getLocalCart();
    
    // Check if item already exists in cart (same itemId and size)
    const existingItemIndex = cart.findIndex(
      (cartItem) => 
        cartItem.itemId === item.itemId && 
        cartItem.size === item.size
    );
    
    if (existingItemIndex > -1) {
      // Update quantity if item exists
      cart[existingItemIndex].quantity += item.quantity || 1;
    } else {
      // Add new item with timestamp
      cart.push({
        ...item,
        _id: item._id || `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        addedAt: new Date().toISOString()
      });
    }
    
    saveLocalCart(cart);
    return cart;
  } catch (error) {
    console.error('Error adding to local cart:', error);
    return getLocalCart();
  }
};

/**
 * Remove item from local cart
 * @param {String} itemId - ID of item to remove
 * @param {String} size - Size of item to remove
 * @returns {Array} Updated cart items
 */
export const removeFromLocalCart = (itemId, size) => {
  try {
    const cart = getLocalCart();
    const updatedCart = cart.filter(
      (item) => !(item.itemId === itemId && item.size === size)
    );
    saveLocalCart(updatedCart);
    return updatedCart;
  } catch (error) {
    console.error('Error removing from local cart:', error);
    return getLocalCart();
  }
};

/**
 * Update item quantity in local cart
 * @param {String} itemId - ID of item to update
 * @param {String} size - Size of item to update
 * @param {Number} quantity - New quantity
 * @returns {Array} Updated cart items
 */
export const updateLocalCartQuantity = (itemId, size, quantity) => {
  try {
    const cart = getLocalCart();
    const itemIndex = cart.findIndex(
      (item) => item.itemId === itemId && item.size === size
    );
    
    if (itemIndex > -1) {
      if (quantity <= 0) {
        // Remove item if quantity is 0 or less
        return removeFromLocalCart(itemId, size);
      }
      cart[itemIndex].quantity = quantity;
      saveLocalCart(cart);
    }
    
    return cart;
  } catch (error) {
    console.error('Error updating local cart quantity:', error);
    return getLocalCart();
  }
};

/**
 * Clear local cart
 */
export const clearLocalCart = () => {
  try {
    localStorage.removeItem(LOCAL_CART_KEY);
    console.log('🗑️ Cleared local cart');
  } catch (error) {
    console.error('Error clearing local cart:', error);
  }
};

/**
 * Check if item is in local cart
 * @param {String} itemId - ID of item to check
 * @param {String} size - Size of item to check
 * @returns {Boolean} True if item is in cart
 */
export const isInLocalCart = (itemId, size) => {
  try {
    const cart = getLocalCart();
    return cart.some(
      (item) => item.itemId === itemId && item.size === size
    );
  } catch (error) {
    console.error('Error checking local cart:', error);
    return false;
  }
};

/**
 * Get total items count in local cart
 * @returns {Number} Total number of items
 */
export const getLocalCartCount = () => {
  try {
    const cart = getLocalCart();
    return cart.reduce((total, item) => total + (item.quantity || 1), 0);
  } catch (error) {
    console.error('Error getting local cart count:', error);
    return 0;
  }
};

/**
 * Migrate local cart to backend (when user logs in)
 * @param {Function} cartAPI - Cart API instance
 * @returns {Promise} Promise that resolves when migration is complete
 */
export const migrateLocalCartToBackend = async (cartAPI) => {
  try {
    const localCart = getLocalCart();
    
    if (localCart.length === 0) {
      console.log('📦 No local cart items to migrate');
      return;
    }
    
    console.log('🔄 Migrating local cart to backend:', localCart);
    
    // Add each item to backend cart
    for (const item of localCart) {
      try {
        await cartAPI.add({
          itemId: item.itemId,
          size: item.size,
          sku: item.sku,
          quantity: item.quantity || 1
        });
      } catch (error) {
        console.error('❌ Error migrating item:', item, error);
      }
    }
    
    // Clear local cart after successful migration
    clearLocalCart();
    console.log('✅ Local cart migrated successfully');
  } catch (error) {
    console.error('❌ Error migrating local cart:', error);
  }
};
