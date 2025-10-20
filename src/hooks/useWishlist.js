import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { wishlistAPI } from '../services/apiEndpoints';
import { addToWishlist, removeFromWishlist } from '../store/slices/wishlistSlice';

/**
 * Custom hook for wishlist operations
 * Provides methods to add/remove items from wishlist with API integration
 */
export const useWishlist = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const dispatch = useDispatch();

  /**
   * Add item to wishlist
   * @param {Object} item - Item to add (with itemId or product details)
   * @returns {Promise<boolean>} Success status
   */
  const addToWishlistHandler = async (item) => {
    try {
      setLoading(true);
      setError(null);
      
      // Call API to add item
      const response = await wishlistAPI.add({ 
        itemId: item._id || item.id || item.itemId 
      });
      
      // Update Redux store
      dispatch(addToWishlist(response.data?.data || item));
      
      return true;
    } catch (err) {
      console.error('Error adding to wishlist:', err);
      const errorMsg = err.response?.data?.message || 'Failed to add to wishlist';
      setError(errorMsg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Remove item from wishlist
   * @param {string} itemId - Item ID to remove
   * @returns {Promise<boolean>} Success status
   */
  const removeFromWishlistHandler = async (itemId) => {
    try {
      setLoading(true);
      setError(null);
      
      // Call API to remove item
      await wishlistAPI.remove(itemId);
      
      // Update Redux store
      dispatch(removeFromWishlist(itemId));
      
      return true;
    } catch (err) {
      console.error('Error removing from wishlist:', err);
      const errorMsg = err.response?.data?.message || 'Failed to remove from wishlist';
      setError(errorMsg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Toggle item in wishlist (add if not present, remove if present)
   * @param {Object} item - Item to toggle
   * @param {boolean} isInWishlist - Current wishlist status
   * @returns {Promise<boolean>} Success status
   */
  const toggleWishlist = async (item, isInWishlist) => {
    if (isInWishlist) {
      return await removeFromWishlistHandler(item._id || item.id);
    } else {
      return await addToWishlistHandler(item);
    }
  };

  return {
    loading,
    error,
    addToWishlist: addToWishlistHandler,
    removeFromWishlist: removeFromWishlistHandler,
    toggleWishlist
  };
};

export default useWishlist;
