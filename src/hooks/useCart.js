/**
 * useCart Hook - React Hook for Cart Management
 * 
 * Provides cart state and operations for React components
 * Supports both authenticated and guest users
 * 
 * Usage:
 * ```javascript
 * const { cart, loading, error, totals, addToCart, updateQuantity, removeItem, clearCart } = useCart();
 * ```
 */

import { useState, useEffect, useCallback } from 'react';
import * as cartService from '../services/cartService';

export function useCart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  /**
   * Fetch cart from API
   */
  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await cartService.getCart();
      setCart(response.data || []);
    } catch (err) {
      console.error('Error fetching cart:', err);
      setError(err.message);
      setCart([]);
    } finally {
      setLoading(false);
    }
  }, []);
  
  /**
   * Fetch cart on mount and when authentication changes
   */
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);
  
  /**
   * Add item to cart
   * @param {string} itemId - Product ID
   * @param {string} size - Size
   * @param {string} sku - SKU code
   * @param {number} quantity - Quantity (default: 1)
   * @returns {Promise<boolean>} Success status
   */
  const addToCart = async (itemId, size, sku, quantity = 1) => {
    try {
      setLoading(true);
      setError(null);
      await cartService.addToCart(itemId, size, sku, quantity);
      await fetchCart(); // Refresh cart
      // Notify global listeners (Header listens for this event)
      try {
        window.dispatchEvent(new Event('cartUpdated'));
      } catch (e) {
        console.warn('Could not dispatch cartUpdated event', e);
      }
      return true;
    } catch (err) {
      console.error('Error adding to cart:', err);
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Update item quantity
   * @param {string} itemId - Product ID
   * @param {string} size - Size
   * @param {number} quantity - New quantity
   * @returns {Promise<boolean>} Success status
   */
  const updateQuantity = async (itemId, size, quantity) => {
    try {
      setLoading(true);
      setError(null);
      await cartService.updateCartItem(itemId, size, quantity);
      await fetchCart(); // Refresh cart
      try {
        window.dispatchEvent(new Event('cartUpdated'));
      } catch (e) {
        console.warn('Could not dispatch cartUpdated event', e);
      }
      return true;
    } catch (err) {
      console.error('Error updating quantity:', err);
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Remove item from cart
   * @param {string} itemId - Product ID
   * @param {string} size - Size
   * @returns {Promise<boolean>} Success status
   */
  const removeItem = async (itemId, size) => {
    try {
      setLoading(true);
      setError(null);
      await cartService.removeFromCart(itemId, size);
      await fetchCart(); // Refresh cart
      try {
        window.dispatchEvent(new Event('cartUpdated'));
      } catch (e) {
        console.warn('Could not dispatch cartUpdated event', e);
      }
      return true;
    } catch (err) {
      console.error('Error removing item:', err);
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Clear entire cart
   * @returns {Promise<boolean>} Success status
   */
  const clearCart = async () => {
    try {
      setLoading(true);
      setError(null);
      await cartService.clearCart();
      setCart([]);
      try {
        window.dispatchEvent(new Event('cartUpdated'));
      } catch (e) {
        console.warn('Could not dispatch cartUpdated event', e);
      }
      return true;
    } catch (err) {
      console.error('Error clearing cart:', err);
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Check if item is in cart
   * @param {string} itemId - Product ID
   * @param {string} size - Size (optional)
   * @returns {boolean}
   */
  const isInCart = (itemId, size = null) => {
    return cartService.isItemInCart(cart, itemId, size);
  };
  
  /**
   * Find specific cart item
   * @param {string} itemId - Product ID
   * @param {string} size - Size
   * @returns {Object|null}
   */
  const findItem = (itemId, size) => {
    return cartService.findCartItem(cart, itemId, size);
  };
  
  /**
   * Calculate cart totals
   */
  const totals = cart ? cartService.calculateCartTotals(cart) : {
    totalItems: 0,
    subtotal: 0,
    totalSavings: 0,
    total: 0
  };
  
  return {
    // State
    cart,
    loading,
    error,
    totals,
    
    // Cart item count
    itemCount: totals.totalItems,
    
    // Operations
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    refreshCart: fetchCart,
    
    // Utilities
    isInCart,
    findItem
  };
}

/**
 * useCartTransfer Hook - Handle cart transfer after login
 * 
 * Usage:
 * ```javascript
 * const { transferCart, isTransferring } = useCartTransfer();
 * 
 * // After successful login
 * await transferCart();
 * ```
 */
export function useCartTransfer() {
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferError, setTransferError] = useState(null);
  
  const transferCart = async () => {
    try {
      setIsTransferring(true);
      setTransferError(null);
      const result = await cartService.transferGuestCart();
      return result.success;
    } catch (err) {
      console.error('Error transferring cart:', err);
      setTransferError(err.message);
      return false;
    } finally {
      setIsTransferring(false);
    }
  };
  
  return {
    transferCart,
    isTransferring,
    transferError
  };
}

export default useCart;
