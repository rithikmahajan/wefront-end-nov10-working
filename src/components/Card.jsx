import { useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ToolTip from "./Tooltip";
import { wishlistAPI, cartAPI } from "../services/apiEndpoints";
import { addToWishlist, removeFromWishlist } from "../store/slices/wishlistSlice";

const Card = ({ source, product }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isAddingToWishlist, setIsAddingToWishlist] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [imageError, setImageError] = useState(false);
  
  // Check if item is in wishlist
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const isInWishlist = wishlistItems.some((item) => {
    const itemId = item.itemId?._id || item.itemId || item._id || item.id;
    return itemId === product?._id;
  });

  // Handle toggle wishlist (add or remove)
  const handleAddToWishlist = async (e) => {
    e.stopPropagation();
    
    if (!product || !product._id) {
      console.warn('Product data is missing');
      return;
    }

    // If already in wishlist, remove it
    if (isInWishlist) {
      try {
        setIsAddingToWishlist(true);
        console.log('➖ Removing from wishlist:', { itemId: product._id });
        
        await wishlistAPI.remove(product._id);
        
        dispatch(removeFromWishlist(product._id));
        
        // Dispatch custom event to notify Wishlist page
        window.dispatchEvent(new CustomEvent('wishlistUpdated'));
        
        console.log('✅ Removed from wishlist successfully');
      } catch (err) {
        console.error('❌ Error removing from wishlist:', err);
        
        if (err.response?.status === 401) {
          alert('Please login to manage your wishlist');
          navigate('/login');
        } else {
          alert('Failed to remove from wishlist. Please try again.');
        }
      } finally {
        setIsAddingToWishlist(false);
      }
      return;
    }

    // Add to wishlist
    try {
      setIsAddingToWishlist(true);
      console.log('➕ Adding to wishlist:', { itemId: product._id, product });
      
      const response = await wishlistAPI.add({ itemId: product._id });
      
      console.log('✅ Wishlist add response:', response);
      console.log('✅ Response.data:', response.data);
      
      // Update Redux store with the wishlist item
      const wishlistItem = response.data?.data || response.data;
      const fullWishlistItem = {
        _id: wishlistItem._id || `temp_${Date.now()}`,
        itemId: wishlistItem.itemId || product,
        createdAt: wishlistItem.createdAt || new Date().toISOString()
      };
      
      dispatch(addToWishlist(fullWishlistItem));
      
      // Dispatch custom event to notify Wishlist page
      window.dispatchEvent(new CustomEvent('wishlistUpdated'));
      
      console.log('✅ Added to wishlist successfully');
    } catch (err) {
      console.error('❌ Error adding to wishlist:', err);
      console.error('❌ Error response:', err.response?.data);
      
      if (err.response?.status === 401) {
        alert('Please login to add items to wishlist');
        navigate('/login');
      } else if (err.response?.status === 409) {
        // Item already in wishlist
        alert('Item is already in your wishlist');
      } else {
        const errorMsg = err.response?.data?.message || 'Failed to add to wishlist. Please try again.';
        alert(errorMsg);
      }
    } finally {
      setIsAddingToWishlist(false);
    }
  };

  // Handle add to cart
  const handleAddToCart = async (e) => {
    e.stopPropagation();
    
    if (!product || !product._id) {
      console.warn('Product data is missing');
      return;
    }

    // Check if product has sizes
    if (!product.sizes || product.sizes.length === 0) {
      alert('⚠️ Please select a size from product details page');
      navigate(`/products/${product._id}`);
      return;
    }

    try {
      setIsAddingToCart(true);
      
      // Get or create guest session ID
      let sessionId = localStorage.getItem('cart_session_id');
      const authToken = localStorage.getItem('authToken');
      
      if (!authToken && !sessionId) {
        sessionId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        localStorage.setItem('cart_session_id', sessionId);
      }
      
      // Use the first available size as default
      const defaultSize = product.sizes[0];
      
      // ✅ FIX: Use size and sku instead of sizeId
      const addData = {
        itemId: product._id,
        size: defaultSize.size,    // ✅ Size string
        sku: defaultSize.sku,      // ✅ SKU code
        quantity: 1
      };
      
      // Add sessionId for guest users
      if (!authToken && sessionId) {
        addData.sessionId = sessionId;
      }
      
      await cartAPI.add(addData);
      
      // Dispatch cart update event to refresh cart on Cart page
      window.dispatchEvent(new Event('cartUpdated'));
      
      alert('✅ Added to cart!');
    } catch (err) {
      console.error('❌ Error adding to cart:', err);
      if (err.response?.status === 401) {
        alert('Please login to add items to cart');
        navigate('/login');
      } else if (err.response?.status === 400) {
        const errorMsg = err.response?.data?.message || 'Invalid size or insufficient stock';
        alert(`⚠️ ${errorMsg}\n\nPlease go to product page to select a different size.`);
      } else {
        alert('Failed to add to cart. Please try again.');
      }
    } finally {
      setIsAddingToCart(false);
    }
  };

  return (
    <div>
      <div className="w-full max-w-[330px] mb-2 relative group">
        {imageError ? (
          <div className="rounded-xl w-full aspect-[3/4] bg-gray-100 flex items-center justify-center">
            <div className="text-center px-4">
              <svg 
                className="w-16 h-16 mx-auto mb-2 text-gray-400" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={1.5} 
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" 
                />
              </svg>
              <p className="text-gray-500 text-sm font-light">No Image Available</p>
            </div>
          </div>
        ) : (
          <img 
            className="rounded-xl object-cover w-full" 
            src={source} 
            alt="" 
            onError={() => setImageError(true)}
          />
        )}
        {/* "Desktop buttons" */}
        <div className="sm:block hidden">
        {isInWishlist ? (
          // Right side buttons (when in wishlist)
          <div className="flex flex-col items-center gap-4 top-4 right-3 absolute transition-all duration-500 opacity-0 translate-x-5 group-hover:opacity-100 group-hover:translate-x-0">
            <div className="relative">
              <ToolTip 
                tooltip="Remove from wishlist" 
                leftClass="-left-[175px]"
              >
                <button 
                  onClick={handleAddToWishlist}
                  disabled={isAddingToWishlist}
                  className={`flex justify-center items-center rounded-full w-10 h-10 disabled:opacity-50 shadow-md transition-all duration-300 transform bg-black text-white scale-110 ${isAddingToWishlist ? 'animate-pulse' : ''}`}
                >
                <svg
                  width="22"
                  height="17"
                  viewBox="0 0 22 17"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M16.8305 2.96814C17.1642 3.30188 17.4146 3.68329 17.5815 4.11237C17.7484 4.52955 17.8318 4.95863 17.8318 5.39964C17.8318 5.84064 17.7484 6.27569 17.5815 6.70478C17.4146 7.12195 17.1642 7.4974 16.8305 7.83114L10.6267 14.035L4.4228 7.83114C4.08906 7.4974 3.83875 7.12195 3.67189 6.70478C3.50503 6.27569 3.42159 5.84064 3.42159 5.39964C3.42159 4.95863 3.50503 4.52955 3.67189 4.11237C3.83875 3.68329 4.08906 3.30188 4.4228 2.96814C4.75653 2.63442 5.13198 2.38411 5.54915 2.21725C5.97823 2.05038 6.41327 1.96695 6.85428 1.96695C7.29529 1.96695 7.72438 2.05038 8.14155 2.21725C8.55871 2.38411 8.94013 2.63442 9.28578 2.96814L10.0903 3.77269C10.2333 3.92764 10.4121 4.0051 10.6267 4.0051C10.8412 4.0051 11.02 3.92764 11.163 3.77269L11.9676 2.96814C12.3132 2.63442 12.6946 2.38411 13.1118 2.21725C13.529 2.05038 13.9581 1.96695 14.3991 1.96695C14.8401 1.96695 15.2691 2.05038 15.6863 2.21725C16.1154 2.38411 16.4968 2.63442 16.8305 2.96814ZM17.9033 1.89543C17.4265 1.40674 16.8782 1.04322 16.2584 0.804837C15.6506 0.566455 15.0307 0.447266 14.3991 0.447266C13.7673 0.447266 13.1475 0.566455 12.5397 0.804837C11.9318 1.04322 11.3835 1.40674 10.8949 1.89543L10.6267 2.16361L10.3585 1.89543C9.8698 1.40674 9.32153 1.04322 8.71366 0.804837C8.10579 0.566455 7.486 0.447266 6.85428 0.447266C6.22257 0.447266 5.59683 0.566455 4.97703 0.804837C4.36915 1.04322 3.82684 1.40674 3.35008 1.89543C2.8614 2.3722 2.49191 2.92048 2.24161 3.54026C2.00322 4.14814 1.88403 4.76793 1.88403 5.39964C1.88403 6.03135 2.00322 6.6571 2.24161 7.2769C2.49191 7.88476 2.8614 8.42708 3.35008 8.90385L10.0903 15.6441C10.2333 15.7991 10.4121 15.8765 10.6267 15.8765C10.8412 15.8765 11.02 15.7991 11.163 15.6441L17.9033 8.90385C18.392 8.42708 18.7554 7.88476 18.9938 7.2769C19.2441 6.6571 19.3692 6.03135 19.3692 5.39964C19.3692 4.76793 19.2441 4.14814 18.9938 3.54026C18.7554 2.93239 18.392 2.38411 17.9033 1.89543Z"
                    fill="currentColor"
                  />
                </svg>
                </button>
              </ToolTip>
            </div>
            
            <div className="relative">
              <ToolTip tooltip="ADD TO BAG" leftClass="-left-[118px]">
                <button 
                  onClick={handleAddToCart}
                  disabled={isAddingToCart}
                  className="flex justify-center items-center bg-white rounded-full w-10 h-10 hover:bg-gray-100 disabled:opacity-50 shadow-md"
                >
                <svg
                  width="22"
                  height="17"
                  viewBox="0 0 22 17"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M14.4966 15.3465C14.2776 15.3465 14.0677 15.2593 13.9129 15.104C13.7581 14.9488 13.6711 14.7382 13.6711 14.5186H12.0203C12.0203 15.1773 12.2812 15.809 12.7456 16.2748C13.2099 16.7405 13.8398 17.0022 14.4966 17.0022C15.1533 17.0022 15.7832 16.7405 16.2476 16.2748C16.712 15.809 16.9729 15.1773 16.9729 14.5186H15.322C15.322 14.7382 15.235 14.9488 15.0802 15.104C14.9254 15.2593 14.7155 15.3465 14.4966 15.3465Z"
                    fill="#111111"
                  />
                  <path
                    d="M8.68791 15.3465C8.46899 15.3465 8.25904 15.2593 8.10424 15.104C7.94944 14.9488 7.86247 14.7382 7.86247 14.5186H6.20386C6.20386 14.8453 6.268 15.1687 6.39263 15.4704C6.51726 15.7722 6.69993 16.0464 6.93021 16.2773C7.16049 16.5083 7.43388 16.6915 7.73476 16.8165C8.03564 16.9415 8.35812 17.0058 8.68378 17.0058C9.00945 17.0058 9.33193 16.9415 9.63281 16.8165C9.93369 16.6915 10.2071 16.5083 10.4373 16.2773C10.6676 16.0464 10.8503 15.7722 10.9749 15.4704C11.0996 15.1687 11.1637 14.8453 11.1637 14.5186H9.51283C9.51283 14.7381 9.42594 14.9486 9.27125 15.1038C9.11656 15.2591 8.90674 15.3464 8.68791 15.3465Z"
                    fill="#111111"
                  />
                  <path
                    d="M19.4566 1.64987C19.4116 1.64219 19.366 1.63838 19.3204 1.63849H6.11341C5.89449 1.63849 5.68453 1.72571 5.52973 1.88096C5.37494 2.03621 5.28797 2.24678 5.28797 2.46633C5.28797 2.68589 5.37494 2.89646 5.52973 3.05171C5.68453 3.20696 5.89449 3.29418 6.11341 3.29418H18.3459L18.1277 4.60735L16.9705 11.5727H6.20266L3.39617 4.60735L1.72208 0.48882C1.63355 0.295071 1.47392 0.143029 1.27643 0.064345C1.07893 -0.0143396 0.858792 -0.0136042 0.661827 0.0663983C0.464862 0.1464 0.30625 0.299505 0.219008 0.493842C0.131767 0.688178 0.122618 0.908772 0.193466 1.1097L2.86634 7.68744L4.69056 12.5366C4.82521 12.9448 5.10328 13.2283 5.50465 13.2283H17.6695C17.865 13.2284 18.0542 13.159 18.2033 13.0323C18.3525 12.9056 18.452 12.7299 18.4841 12.5366L19.8017 4.60735L20.135 2.60241C20.171 2.38588 20.1197 2.16389 19.9925 1.98526C19.8653 1.80663 19.6725 1.68599 19.4566 1.64987Z"
                    fill="#111111"
                  />
                </svg>
                </button>
              </ToolTip>
            </div>
          </div>
        ) : (
          // Left side buttons (when not in wishlist)
          <div className="flex flex-col items-center gap-4 top-4 left-3 absolute transition-all duration-500 opacity-0 -translate-x-5 group-hover:opacity-100 group-hover:translate-x-0">
            <div className="relative">
              <ToolTip 
                tooltip="Add to wishlist" 
                leftClass="-left-[135px]"
              >
                <button 
                  onClick={handleAddToWishlist}
                  disabled={isAddingToWishlist}
                  className={`flex justify-center items-center rounded-full w-10 h-10 disabled:opacity-50 shadow-md transition-all duration-300 transform bg-white hover:bg-gray-100 hover:scale-105 ${isAddingToWishlist ? 'animate-pulse' : ''}`}
                >
                <svg
                  width="22"
                  height="17"
                  viewBox="0 0 22 17"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M16.8305 2.96814C17.1642 3.30188 17.4146 3.68329 17.5815 4.11237C17.7484 4.52955 17.8318 4.95863 17.8318 5.39964C17.8318 5.84064 17.7484 6.27569 17.5815 6.70478C17.4146 7.12195 17.1642 7.4974 16.8305 7.83114L10.6267 14.035L4.4228 7.83114C4.08906 7.4974 3.83875 7.12195 3.67189 6.70478C3.50503 6.27569 3.42159 5.84064 3.42159 5.39964C3.42159 4.95863 3.50503 4.52955 3.67189 4.11237C3.83875 3.68329 4.08906 3.30188 4.4228 2.96814C4.75653 2.63442 5.13198 2.38411 5.54915 2.21725C5.97823 2.05038 6.41327 1.96695 6.85428 1.96695C7.29529 1.96695 7.72438 2.05038 8.14155 2.21725C8.55871 2.38411 8.94013 2.63442 9.28578 2.96814L10.0903 3.77269C10.2333 3.92764 10.4121 4.0051 10.6267 4.0051C10.8412 4.0051 11.02 3.92764 11.163 3.77269L11.9676 2.96814C12.3132 2.63442 12.6946 2.38411 13.1118 2.21725C13.529 2.05038 13.9581 1.96695 14.3991 1.96695C14.8401 1.96695 15.2691 2.05038 15.6863 2.21725C16.1154 2.38411 16.4968 2.63442 16.8305 2.96814ZM17.9033 1.89543C17.4265 1.40674 16.8782 1.04322 16.2584 0.804837C15.6506 0.566455 15.0307 0.447266 14.3991 0.447266C13.7673 0.447266 13.1475 0.566455 12.5397 0.804837C11.9318 1.04322 11.3835 1.40674 10.8949 1.89543L10.6267 2.16361L10.3585 1.89543C9.8698 1.40674 9.32153 1.04322 8.71366 0.804837C8.10579 0.566455 7.486 0.447266 6.85428 0.447266C6.22257 0.447266 5.59683 0.566455 4.97703 0.804837C4.36915 1.04322 3.82684 1.40674 3.35008 1.89543C2.8614 2.3722 2.49191 2.92048 2.24161 3.54026C2.00322 4.14814 1.88403 4.76793 1.88403 5.39964C1.88403 6.03135 2.00322 6.6571 2.24161 7.2769C2.49191 7.88476 2.8614 8.42708 3.35008 8.90385L10.0903 15.6441C10.2333 15.7991 10.4121 15.8765 10.6267 15.8765C10.8412 15.8765 11.02 15.7991 11.163 15.6441L17.9033 8.90385C18.392 8.42708 18.7554 7.88476 18.9938 7.2769C19.2441 6.6571 19.3692 6.03135 19.3692 5.39964C19.3692 4.76793 19.2441 4.14814 18.9938 3.54026C18.7554 2.93239 18.392 2.38411 17.9033 1.89543Z"
                    fill="#111111"
                  />
                </svg>
                </button>
              </ToolTip>
            </div>
            
            <div className="relative">
              <ToolTip tooltip="ADD TO BAG" leftClass="-left-[118px]">
                <button 
                  onClick={handleAddToCart}
                  disabled={isAddingToCart}
                  className="flex justify-center items-center bg-white rounded-full w-10 h-10 hover:bg-gray-100 disabled:opacity-50 shadow-md"
                >
                <svg
                  width="22"
                  height="17"
                  viewBox="0 0 22 17"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M14.4966 15.3465C14.2776 15.3465 14.0677 15.2593 13.9129 15.104C13.7581 14.9488 13.6711 14.7382 13.6711 14.5186H12.0203C12.0203 15.1773 12.2812 15.809 12.7456 16.2748C13.2099 16.7405 13.8398 17.0022 14.4966 17.0022C15.1533 17.0022 15.7832 16.7405 16.2476 16.2748C16.712 15.809 16.9729 15.1773 16.9729 14.5186H15.322C15.322 14.7382 15.235 14.9488 15.0802 15.104C14.9254 15.2593 14.7155 15.3465 14.4966 15.3465Z"
                    fill="#111111"
                  />
                  <path
                    d="M8.68791 15.3465C8.46899 15.3465 8.25904 15.2593 8.10424 15.104C7.94944 14.9488 7.86247 14.7382 7.86247 14.5186H6.20386C6.20386 14.8453 6.268 15.1687 6.39263 15.4704C6.51726 15.7722 6.69993 16.0464 6.93021 16.2773C7.16049 16.5083 7.43388 16.6915 7.73476 16.8165C8.03564 16.9415 8.35812 17.0058 8.68378 17.0058C9.00945 17.0058 9.33193 16.9415 9.63281 16.8165C9.93369 16.6915 10.2071 16.5083 10.4373 16.2773C10.6676 16.0464 10.8503 15.7722 10.9749 15.4704C11.0996 15.1687 11.1637 14.8453 11.1637 14.5186H9.51283C9.51283 14.7381 9.42594 14.9486 9.27125 15.1038C9.11656 15.2591 8.90674 15.3464 8.68791 15.3465Z"
                    fill="#111111"
                  />
                  <path
                    d="M19.4566 1.64987C19.4116 1.64219 19.366 1.63838 19.3204 1.63849H6.11341C5.89449 1.63849 5.68453 1.72571 5.52973 1.88096C5.37494 2.03621 5.28797 2.24678 5.28797 2.46633C5.28797 2.68589 5.37494 2.89646 5.52973 3.05171C5.68453 3.20696 5.89449 3.29418 6.11341 3.29418H18.3459L18.1277 4.60735L16.9705 11.5727H6.20266L3.39617 4.60735L1.72208 0.48882C1.63355 0.295071 1.47392 0.143029 1.27643 0.064345C1.07893 -0.0143396 0.858792 -0.0136042 0.661827 0.0663983C0.464862 0.1464 0.30625 0.299505 0.219008 0.493842C0.131767 0.688178 0.122618 0.908772 0.193466 1.1097L2.86634 7.68744L4.69056 12.5366C4.82521 12.9448 5.10328 13.2283 5.50465 13.2283H17.6695C17.865 13.2284 18.0542 13.159 18.2033 13.0323C18.3525 12.9056 18.452 12.7299 18.4841 12.5366L19.8017 4.60735L20.135 2.60241C20.171 2.38588 20.1197 2.16389 19.9925 1.98526C19.8653 1.80663 19.6725 1.68599 19.4566 1.64987Z"
                    fill="#111111"
                  />
                </svg>
                </button>
              </ToolTip>
            </div>
          </div>
        )}
        </div>

        <div className="sm:hidden block">
        <div className="flex flex-col items-center gap-3 bottom-4 right-3 absolute">
          <div className="relative">
              <button 
                onClick={handleAddToWishlist}
                disabled={isAddingToWishlist}
                className={`flex justify-center items-center rounded-full w-10 h-10 disabled:opacity-50 shadow-md transition-all duration-300 transform ${
                  isInWishlist
                    ? "bg-black text-white scale-110"
                    : "bg-white"
                } ${isAddingToWishlist ? 'animate-pulse' : ''}`}
              >
              <svg
                width="22"
                height="17"
                viewBox="0 0 22 17"
                fill={isInWishlist ? "currentColor" : "none"}
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M16.8305 2.96814C17.1642 3.30188 17.4146 3.68329 17.5815 4.11237C17.7484 4.52955 17.8318 4.95863 17.8318 5.39964C17.8318 5.84064 17.7484 6.27569 17.5815 6.70478C17.4146 7.12195 17.1642 7.4974 16.8305 7.83114L10.6267 14.035L4.4228 7.83114C4.08906 7.4974 3.83875 7.12195 3.67189 6.70478C3.50503 6.27569 3.42159 5.84064 3.42159 5.39964C3.42159 4.95863 3.50503 4.52955 3.67189 4.11237C3.83875 3.68329 4.08906 3.30188 4.4228 2.96814C4.75653 2.63442 5.13198 2.38411 5.54915 2.21725C5.97823 2.05038 6.41327 1.96695 6.85428 1.96695C7.29529 1.96695 7.72438 2.05038 8.14155 2.21725C8.55871 2.38411 8.94013 2.63442 9.28578 2.96814L10.0903 3.77269C10.2333 3.92764 10.4121 4.0051 10.6267 4.0051C10.8412 4.0051 11.02 3.92764 11.163 3.77269L11.9676 2.96814C12.3132 2.63442 12.6946 2.38411 13.1118 2.21725C13.529 2.05038 13.9581 1.96695 14.3991 1.96695C14.8401 1.96695 15.2691 2.05038 15.6863 2.21725C16.1154 2.38411 16.4968 2.63442 16.8305 2.96814ZM17.9033 1.89543C17.4265 1.40674 16.8782 1.04322 16.2584 0.804837C15.6506 0.566455 15.0307 0.447266 14.3991 0.447266C13.7673 0.447266 13.1475 0.566455 12.5397 0.804837C11.9318 1.04322 11.3835 1.40674 10.8949 1.89543L10.6267 2.16361L10.3585 1.89543C9.8698 1.40674 9.32153 1.04322 8.71366 0.804837C8.10579 0.566455 7.486 0.447266 6.85428 0.447266C6.22257 0.447266 5.59683 0.566455 4.97703 0.804837C4.36915 1.04322 3.82684 1.40674 3.35008 1.89543C2.8614 2.3722 2.49191 2.92048 2.24161 3.54026C2.00322 4.14814 1.88403 4.76793 1.88403 5.39964C1.88403 6.03135 2.00322 6.6571 2.24161 7.2769C2.49191 7.88476 2.8614 8.42708 3.35008 8.90385L10.0903 15.6441C10.2333 15.7991 10.4121 15.8765 10.6267 15.8765C10.8412 15.8765 11.02 15.7991 11.163 15.6441L17.9033 8.90385C18.392 8.42708 18.7554 7.88476 18.9938 7.2769C19.2441 6.6571 19.3692 6.03135 19.3692 5.39964C19.3692 4.76793 19.2441 4.14814 18.9938 3.54026C18.7554 2.93239 18.392 2.38411 17.9033 1.89543Z"
                  fill={isInWishlist ? "currentColor" : "#111111"}
                />
              </svg>
              </button>
           
          </div>
          
          <div className="relative">
           
              <button 
                onClick={handleAddToCart}
                disabled={isAddingToCart}
                className="flex justify-center items-center bg-white rounded-full w-10 h-10 disabled:opacity-50"
              >
              <svg
                width="22"
                height="17"
                viewBox="0 0 22 17"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M14.4966 15.3465C14.2776 15.3465 14.0677 15.2593 13.9129 15.104C13.7581 14.9488 13.6711 14.7382 13.6711 14.5186H12.0203C12.0203 15.1773 12.2812 15.809 12.7456 16.2748C13.2099 16.7405 13.8398 17.0022 14.4966 17.0022C15.1533 17.0022 15.7832 16.7405 16.2476 16.2748C16.712 15.809 16.9729 15.1773 16.9729 14.5186H15.322C15.322 14.7382 15.235 14.9488 15.0802 15.104C14.9254 15.2593 14.7155 15.3465 14.4966 15.3465Z"
                  fill="#111111"
                />
                <path
                  d="M8.68791 15.3465C8.46899 15.3465 8.25904 15.2593 8.10424 15.104C7.94944 14.9488 7.86247 14.7382 7.86247 14.5186H6.20386C6.20386 14.8453 6.268 15.1687 6.39263 15.4704C6.51726 15.7722 6.69993 16.0464 6.93021 16.2773C7.16049 16.5083 7.43388 16.6915 7.73476 16.8165C8.03564 16.9415 8.35812 17.0058 8.68378 17.0058C9.00945 17.0058 9.33193 16.9415 9.63281 16.8165C9.93369 16.6915 10.2071 16.5083 10.4373 16.2773C10.6676 16.0464 10.8503 15.7722 10.9749 15.4704C11.0996 15.1687 11.1637 14.8453 11.1637 14.5186H9.51283C9.51283 14.7381 9.42594 14.9486 9.27125 15.1038C9.11656 15.2591 8.90674 15.3464 8.68791 15.3465Z"
                  fill="#111111"
                />
                <path
                  d="M19.4566 1.64987C19.4116 1.64219 19.366 1.63838 19.3204 1.63849H6.11341C5.89449 1.63849 5.68453 1.72571 5.52973 1.88096C5.37494 2.03621 5.28797 2.24678 5.28797 2.46633C5.28797 2.68589 5.37494 2.89646 5.52973 3.05171C5.68453 3.20696 5.89449 3.29418 6.11341 3.29418H18.3459L18.1277 4.60735L16.9705 11.5727H6.20266L3.39617 4.60735L1.72208 0.48882C1.63355 0.295071 1.47392 0.143029 1.27643 0.064345C1.07893 -0.0143396 0.858792 -0.0136042 0.661827 0.0663983C0.464862 0.1464 0.30625 0.299505 0.219008 0.493842C0.131767 0.688178 0.122618 0.908772 0.193466 1.1097L2.86634 7.68744L4.69056 12.5366C4.82521 12.9448 5.10328 13.2283 5.50465 13.2283H17.6695C17.865 13.2284 18.0542 13.159 18.2033 13.0323C18.3525 12.9056 18.452 12.7299 18.4841 12.5366L19.8017 4.60735L20.135 2.60241C20.171 2.38588 20.1197 2.16389 19.9925 1.98526C19.8653 1.80663 19.6725 1.68599 19.4566 1.64987Z"
                  fill="#111111"
                />
              </svg>
              </button>
           
          </div>
        </div>
        </div>




      </div>
      <p className="font-light">Faded Sand Vintage Jeans</p>
      <p className="font-light text-sm">Rs. 7,000</p>
    </div>
  );
};

Card.propTypes = {
  source: PropTypes.string,
  product: PropTypes.shape({
    _id: PropTypes.string,
    sizes: PropTypes.arrayOf(
      PropTypes.shape({
        _id: PropTypes.string,
        size: PropTypes.string,
        sku: PropTypes.string,
        stock: PropTypes.number,
        regularPrice: PropTypes.number,
        salePrice: PropTypes.number,
      })
    ),
  }),
};

export default Card;



