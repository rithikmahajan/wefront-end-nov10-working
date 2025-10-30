import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import ToolTip from "./Tooltip";
import AddToWishlistModal from "./AddToWishlistModal";
import AddToBagModal from "./AddToBagModal";
import { Link, useLocation, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import {
  addToWishlist,
  removeFromWishlist,
} from "../store/slices/wishlistSlice";
import { wishlistAPI, cartAPI } from "../services/apiEndpoints";
import { isAuthenticated } from "../utils/auth";
import { 
  addToLocalWishlist, 
  removeFromLocalWishlist, 
  isInLocalWishlist 
} from "../utils/localWishlist";

const ProductCard = ({ imgUrl, name, price, id, size, product }) => {
  const [isAddingToWishlist, setIsAddingToWishlist] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [showWishlistModal, setShowWishlistModal] = useState(false);
  const [wishlistModalSuccess, setWishlistModalSuccess] = useState(false);
  const [localWishlistState, setLocalWishlistState] = useState(false);
  const [showBagModal, setShowBagModal] = useState(false);
  const [bagModalSuccess, setBagModalSuccess] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const isUserAuthenticated = isAuthenticated();
  
  // Check both Redux wishlist (authenticated) and local wishlist (guest)
  const isInReduxWishlist = wishlistItems.some((item) => {
    const itemId = item.itemId?._id || item.itemId || item._id || item.id;
    return itemId === id;
  });
  const isInWishlist = isUserAuthenticated ? isInReduxWishlist : (isInLocalWishlist(id) || localWishlistState);
  const isWishlistPage = location.pathname === "/wishlist";

  // Listen for local wishlist updates
  useEffect(() => {
    const handleLocalWishlistUpdate = () => {
      setLocalWishlistState(isInLocalWishlist(id));
    };
    
    // Initial check
    handleLocalWishlistUpdate();
    
    // Listen for updates
    window.addEventListener('localWishlistUpdated', handleLocalWishlistUpdate);
    
    return () => {
      window.removeEventListener('localWishlistUpdated', handleLocalWishlistUpdate);
    };
  }, [id]);


  const handleAddToCart = async () => {
    if (!product || !id) {
      console.warn('Product data is missing');
      return;
    }

    // Check if product has sizes
    if (!product.sizes || product.sizes.length === 0) {
      alert('⚠️ Please select a size from product details page');
      navigate(`/products/${id}`);
      return;
    }

    try {
      // Show modal with loading state
      setShowBagModal(true);
      setBagModalSuccess(false);
      setIsAddingToCart(true);
      
      // Get or create guest session ID
      let sessionId = localStorage.getItem('cart_session_id');
      const authToken = localStorage.getItem('authToken');
      
      if (!authToken && !sessionId) {
        sessionId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        localStorage.setItem('cart_session_id', sessionId);
      }
      
      // Use the first available size as default or the passed size
      const defaultSize = product.sizes[0];
      const selectedSize = size || defaultSize.size;
      const sizeData = product.sizes.find(s => s.size === selectedSize) || defaultSize;
      
      // Prepare data for cart API
      const addData = {
        itemId: id,
        size: sizeData.size,
        sku: sizeData.sku,
        quantity: 1
      };
      
      // Add sessionId for guest users
      if (!authToken && sessionId) {
        addData.sessionId = sessionId;
      }
      
      console.log('➕ Adding to cart via API:', addData);
      
      // Make API call to add to cart
      await cartAPI.add(addData);
      
      // Show success state
      setBagModalSuccess(true);
      
      // Dispatch cart update event to refresh cart on Cart page
      window.dispatchEvent(new Event('cartUpdated'));
      
      console.log('✅ Added to cart successfully');
      
    } catch (err) {
      console.error('❌ Error adding to cart:', err);
      
      // Close modal on error
      setShowBagModal(false);
      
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

  const handleWishlistClick = async () => {
    if (isWishlistPage) {
      // Remove from wishlist (on wishlist page)
      try {
        if (isUserAuthenticated) {
          await wishlistAPI.remove(id);
          dispatch(removeFromWishlist(id));
        } else {
          removeFromLocalWishlist(id);
          setLocalWishlistState(false);
        }
      } catch (err) {
        console.error('Error removing from wishlist:', err);
        if (err.response?.status !== 401) {
          alert('Failed to remove from wishlist');
        }
      }
    } else if (isInWishlist) {
      // Remove from wishlist (toggle off on product pages)
      if (isAddingToWishlist) return; // Prevent double clicks
      
      try {
        setIsAddingToWishlist(true);
        
        if (isUserAuthenticated) {
          // Authenticated user - remove via API
          console.log('➖ Removing from wishlist via API:', { itemId: id });
          
          await wishlistAPI.remove(id);
          dispatch(removeFromWishlist(id));
          window.dispatchEvent(new CustomEvent('wishlistUpdated'));
          
          console.log('✅ Removed from wishlist successfully');
        } else {
          // Guest user - remove from local storage
          console.log('➖ Removing from local favorites:', { itemId: id });
          
          removeFromLocalWishlist(id);
          setLocalWishlistState(false);
          
          console.log('✅ Removed from local favorites successfully');
        }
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
    } else {
      // Add to wishlist (authenticated) or favorites (guest)
      if (isAddingToWishlist) return; // Prevent double clicks
      
      try {
        // Show modal with loading state
        setShowWishlistModal(true);
        setWishlistModalSuccess(false);
        setIsAddingToWishlist(true);
        
        if (isUserAuthenticated) {
          // Authenticated user - add via API
          console.log('➕ Adding to wishlist via API:', { itemId: id });
          
          const response = await wishlistAPI.add({ itemId: id });
          
          console.log('✅ Added to wishlist successfully:', response);
          console.log('✅ API response data:', response.data);
          
          // The backend returns the created wishlist item
          const wishlistItem = response.data?.data || response.data;
          
          // Create the wishlist item with full product structure
          const fullWishlistItem = {
            _id: wishlistItem._id || `temp_${Date.now()}`,
            itemId: wishlistItem.itemId || {
              _id: id,
              itemName: name,
              images: imgUrl,
              sizes: size ? [{ size, price }] : [],
              salePrice: price,
              regularPrice: price,
              ...product
            },
            createdAt: wishlistItem.createdAt || new Date().toISOString()
          };
          
          console.log('📦 Adding to Redux store:', fullWishlistItem);
          dispatch(addToWishlist(fullWishlistItem));
          window.dispatchEvent(new CustomEvent('wishlistUpdated'));
          console.log('✅ Wishlist updated successfully');
          
          // Show success state in modal
          setWishlistModalSuccess(true);
        } else {
          // Guest user - add to local storage
          console.log('➕ Adding to local favorites:', { itemId: id });
          
          const productData = {
            _id: id,
            itemName: name,
            images: imgUrl,
            sizes: size ? [{ size, price }] : [],
            salePrice: price,
            regularPrice: price,
            ...product
          };
          
          addToLocalWishlist(productData);
          setLocalWishlistState(true);
          console.log('✅ Added to local favorites successfully');
          
          // Show success state in modal
          setWishlistModalSuccess(true);
        }
      } catch (err) {
        console.error('❌ Error adding to wishlist:', err);
        console.error('❌ Error response:', err.response?.data);
        
        // Close modal on error
        setShowWishlistModal(false);
        
        // For authenticated users, handle API errors
        if (isUserAuthenticated) {
          if (err.response?.status === 409) {
            // Item already in wishlist
            console.log('⚠️ Item already in wishlist');
            alert('This item is already in your wishlist');
          } else {
            alert('Failed to add to wishlist. Please try again.');
          }
        } else {
          alert('Failed to add to favorites. Please try again.');
        }
      } finally {
        setIsAddingToWishlist(false);
      }
    }
  };

  const getWishlistTooltip = () => {
    if (isWishlistPage) return "Remove from favorites";
    if (isInWishlist) return "Remove from favorites";
    return isUserAuthenticated ? "Add to wishlist" : "Add to favorites";
  };

  return (
    <div className="w-[200px] md:w-[250px] lg:w-[340px]">
      <div className="w-[200px] md:w-[250px] lg:w-[340px] h-[300px] md:h-[400px] lg:h-[500px] mb-2 relative group">
        <Link to={`/products/${id}`}>
          <img
         className="rounded-xl h-full w-full object-cover object-center"
            src={imgUrl[0]}
            alt=""
          />
        </Link>
        {/* "Desktop buttons" */}
        <div className=" xl:block hidden">
          <div className="flex flex-col items-center gap-2 top-4 right-3 absolute transition-all duration-500 opacity-0 translate-x-5 group-hover:opacity-100 group-hover:translate-x-0">
            <div className="relative">
              <ToolTip
                tooltip={getWishlistTooltip()}
                leftClass={`${
                  isWishlistPage || isInWishlist ? "-left-[180px]" : "-left-[140px]"
                } `}
              >
                <button
                  onClick={handleWishlistClick}
                  disabled={isAddingToWishlist}
                  className={`flex justify-center items-center rounded-full w-10 h-10 transition-all duration-300 transform ${
                    isInWishlist
                      ? "bg-black text-white scale-110"
                      : "bg-white hover:bg-black hover:text-white hover:scale-105"
                  } ${isAddingToWishlist ? 'animate-pulse' : ''}`}
                >
                  {isWishlistPage ? (
                    // X icon for remove on wishlist page
                    <svg
                      width="14"
                      height="13"
                      viewBox="0 0 14 13"
                      fill="currentColor"
                      xmlns="http://www.w3.org/2000/svg"
                      className="transition-transform duration-300"
                    >
                      <path d="M3.27515 4.47314L5.92358 7.12158L3.27515 9.77002C3.17358 9.87158 3.1228 9.99072 3.1228 10.1274C3.1228 10.2642 3.17358 10.3794 3.27515 10.4731C3.3689 10.5747 3.48608 10.6255 3.62671 10.6255C3.76733 10.6255 3.88452 10.5747 3.97827 10.4731L6.62671 7.83643L9.27515 10.4731C9.3689 10.5747 9.48608 10.6255 9.62671 10.6255C9.76733 10.6255 9.88452 10.5747 9.97827 10.4731C10.0798 10.3794 10.1306 10.2642 10.1306 10.1274C10.1306 9.99072 10.0798 9.87158 9.97827 9.77002L7.32983 7.12158L9.97827 4.47314C10.0798 4.37939 10.1306 4.26416 10.1306 4.12744C10.1306 3.99072 10.0798 3.87158 9.97827 3.77002C9.88452 3.67627 9.76733 3.62939 9.62671 3.62939C9.48608 3.62939 9.3689 3.67627 9.27515 3.77002L6.62671 6.41846L3.97827 3.77002C3.88452 3.67627 3.76733 3.62939 3.62671 3.62939C3.48608 3.62939 3.3689 3.67627 3.27515 3.77002C3.17358 3.87158 3.1228 3.99072 3.1228 4.12744C3.1228 4.26416 3.17358 4.37939 3.27515 4.47314Z" />
                    </svg>
                  ) : (
                    // Heart icon - filled when in wishlist, outline when not
                    <svg
                      width="22"
                      height="17"
                      viewBox="0 0 22 17"
                      fill={isInWishlist ? "currentColor" : "none"}
                      xmlns="http://www.w3.org/2000/svg"
                      className="transition-all duration-300"
                    >
                      <path 
                        d="M16.8305 2.96814C17.1642 3.30188 17.4146 3.68329 17.5815 4.11237C17.7484 4.52955 17.8318 4.95863 17.8318 5.39964C17.8318 5.84064 17.7484 6.27569 17.5815 6.70478C17.4146 7.12195 17.1642 7.4974 16.8305 7.83114L10.6267 14.035L4.4228 7.83114C4.08906 7.4974 3.83875 7.12195 3.67189 6.70478C3.50503 6.27569 3.42159 5.84064 3.42159 5.39964C3.42159 4.95863 3.50503 4.52955 3.67189 4.11237C3.83875 3.68329 4.08906 3.30188 4.4228 2.96814C4.75653 2.63442 5.13198 2.38411 5.54915 2.21725C5.97823 2.05038 6.41327 1.96695 6.85428 1.96695C7.29529 1.96695 7.72438 2.05038 8.14155 2.21725C8.55871 2.38411 8.94013 2.63442 9.28578 2.96814L10.0903 3.77269C10.2333 3.92764 10.4121 4.0051 10.6267 4.0051C10.8412 4.0051 11.02 3.92764 11.163 3.77269L11.9676 2.96814C12.3132 2.63442 12.6946 2.38411 13.1118 2.21725C13.529 2.05038 13.9581 1.96695 14.3991 1.96695C14.8401 1.96695 15.2691 2.05038 15.6863 2.21725C16.1154 2.38411 16.4968 2.63442 16.8305 2.96814ZM17.9033 1.89543C17.4265 1.40674 16.8782 1.04322 16.2584 0.804837C15.6506 0.566455 15.0307 0.447266 14.3991 0.447266C13.7673 0.447266 13.1475 0.566455 12.5397 0.804837C11.9318 1.04322 11.3835 1.40674 10.8949 1.89543L10.6267 2.16361L10.3585 1.89543C9.8698 1.40674 9.32153 1.04322 8.71366 0.804837C8.10579 0.566455 7.486 0.447266 6.85428 0.447266C6.22257 0.447266 5.59683 0.566455 4.97703 0.804837C4.36915 1.04322 3.82684 1.40674 3.35008 1.89543C2.8614 2.3722 2.49191 2.92048 2.24161 3.54026C2.00322 4.14814 1.88403 4.76793 1.88403 5.39964C1.88403 6.03135 2.00322 6.6571 2.24161 7.2769C2.49191 7.88476 2.8614 8.42708 3.35008 8.90385L10.0903 15.6441C10.2333 15.7991 10.4121 15.8765 10.6267 15.8765C10.8412 15.8765 11.02 15.7991 11.163 15.6441L17.9033 8.90385C18.392 8.42708 18.7554 7.88476 18.9938 7.2769C19.2441 6.6571 19.3692 6.03135 19.3692 5.39964C19.3692 4.76793 19.2441 4.14814 18.9938 3.54026C18.7554 2.93239 18.392 2.38411 17.9033 1.89543Z" 
                        fill={isInWishlist ? "currentColor" : "none"}
                        stroke={isInWishlist ? "currentColor" : "#111111"}
                        strokeWidth={isInWishlist ? "0" : "0.5"}
                      />
                    </svg>
                  )}
                </button>
              </ToolTip>
            </div>

            <div className="relative">
              <ToolTip tooltip="ADD TO BAG" leftClass="-left-[118px]">
                <button
                  onClick={handleAddToCart}
                  disabled={isAddingToCart}
                  className="flex justify-center items-center bg-white rounded-full w-10 h-10 hover:bg-black hover:text-white disabled:opacity-50"
                >
                  <svg
                    width="22"
                    height="17"
                    viewBox="0 0 22 17"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M14.4966 15.3465C14.2776 15.3465 14.0677 15.2593 13.9129 15.104C13.7581 14.9488 13.6711 14.7382 13.6711 14.5186H12.0203C12.0203 15.1773 12.2812 15.809 12.7456 16.2748C13.2099 16.7405 13.8398 17.0022 14.4966 17.0022C15.1533 17.0022 15.7832 16.7405 16.2476 16.2748C16.712 15.809 16.9729 15.1773 16.9729 14.5186H15.322C15.322 14.7382 15.235 14.9488 15.0802 15.104C14.9254 15.2593 14.7155 15.3465 14.4966 15.3465Z" />
                    <path d="M8.68791 15.3465C8.46899 15.3465 8.25904 15.2593 8.10424 15.104C7.94944 14.9488 7.86247 14.7382 7.86247 14.5186H6.20386C6.20386 14.8453 6.268 15.1687 6.39263 15.4704C6.51726 15.7722 6.69993 16.0464 6.93021 16.2773C7.16049 16.5083 7.43388 16.6915 7.73476 16.8165C8.03564 16.9415 8.35812 17.0058 8.68378 17.0058C9.00945 17.0058 9.33193 16.9415 9.63281 16.8165C9.93369 16.6915 10.2071 16.5083 10.4373 16.2773C10.6676 16.0464 10.8503 15.7722 10.9749 15.4704C11.0996 15.1687 11.1637 14.8453 11.1637 14.5186H9.51283C9.51283 14.7381 9.42594 14.9486 9.27125 15.1038C9.11656 15.2591 8.90674 15.3464 8.68791 15.3465Z" />
                    <path d="M19.4566 1.64987C19.4116 1.64219 19.366 1.63838 19.3204 1.63849H6.11341C5.89449 1.63849 5.68453 1.72571 5.52973 1.88096C5.37494 2.03621 5.28797 2.24678 5.28797 2.46633C5.28797 2.68589 5.37494 2.89646 5.52973 3.05171C5.68453 3.20696 5.89449 3.29418 6.11341 3.29418H18.3459L18.1277 4.60735L16.9705 11.5727H6.20266L3.39617 4.60735L1.72208 0.48882C1.63355 0.295071 1.47392 0.143029 1.27643 0.064345C1.07893 -0.0143396 0.858792 -0.0136042 0.661827 0.0663983C0.464862 0.1464 0.30625 0.299505 0.219008 0.493842C0.131767 0.688178 0.122618 0.908772 0.193466 1.1097L2.86634 7.68744L4.69056 12.5366C4.82521 12.9448 5.10328 13.2283 5.50465 13.2283H17.6695C17.865 13.2284 18.0542 13.159 18.2033 13.0323C18.3525 12.9056 18.452 12.7299 18.4841 12.5366L19.8017 4.60735L20.135 2.60241C20.171 2.38588 20.1197 2.16389 19.9925 1.98526C19.8653 1.80663 19.6725 1.68599 19.4566 1.64987Z" />
                  </svg>
                </button>
              </ToolTip>
            </div>
          </div>
        </div>

        {/* "Mobile buttons" */}
        <div className=" xl:hidden block">
          <div className="flex flex-col items-center gap-2 bottom-6 right-3 absolute ">
            <div className="relative">
              <button
                onClick={handleWishlistClick}
                className={`flex justify-center items-center  rounded-full w-10 h-10  ${
                  isInWishlist
                    ? "bg-black text-white"
                    : " bg-white hover:bg-black hover:text-white "
                }`}
              >
                {isWishlistPage ? (
                  <svg
                    width="14"
                    height="13"
                    viewBox="0 0 14 13"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M3.27515 4.47314L5.92358 7.12158L3.27515 9.77002C3.17358 9.87158 3.1228 9.99072 3.1228 10.1274C3.1228 10.2642 3.17358 10.3794 3.27515 10.4731C3.3689 10.5747 3.48608 10.6255 3.62671 10.6255C3.76733 10.6255 3.88452 10.5747 3.97827 10.4731L6.62671 7.83643L9.27515 10.4731C9.3689 10.5747 9.48608 10.6255 9.62671 10.6255C9.76733 10.6255 9.88452 10.5747 9.97827 10.4731C10.0798 10.3794 10.1306 10.2642 10.1306 10.1274C10.1306 9.99072 10.0798 9.87158 9.97827 9.77002L7.32983 7.12158L9.97827 4.47314C10.0798 4.37939 10.1306 4.26416 10.1306 4.12744C10.1306 3.99072 10.0798 3.87158 9.97827 3.77002C9.88452 3.67627 9.76733 3.62939 9.62671 3.62939C9.48608 3.62939 9.3689 3.67627 9.27515 3.77002L6.62671 6.41846L3.97827 3.77002C3.88452 3.67627 3.76733 3.62939 3.62671 3.62939C3.48608 3.62939 3.3689 3.67627 3.27515 3.77002C3.17358 3.87158 3.1228 3.99072 3.1228 4.12744C3.1228 4.26416 3.17358 4.37939 3.27515 4.47314Z" />
                  </svg>
                ) : (
                  <svg
                    width="22"
                    height="17"
                    viewBox="0 0 22 17"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M16.8305 2.96814C17.1642 3.30188 17.4146 3.68329 17.5815 4.11237C17.7484 4.52955 17.8318 4.95863 17.8318 5.39964C17.8318 5.84064 17.7484 6.27569 17.5815 6.70478C17.4146 7.12195 17.1642 7.4974 16.8305 7.83114L10.6267 14.035L4.4228 7.83114C4.08906 7.4974 3.83875 7.12195 3.67189 6.70478C3.50503 6.27569 3.42159 5.84064 3.42159 5.39964C3.42159 4.95863 3.50503 4.52955 3.67189 4.11237C3.83875 3.68329 4.08906 3.30188 4.4228 2.96814C4.75653 2.63442 5.13198 2.38411 5.54915 2.21725C5.97823 2.05038 6.41327 1.96695 6.85428 1.96695C7.29529 1.96695 7.72438 2.05038 8.14155 2.21725C8.55871 2.38411 8.94013 2.63442 9.28578 2.96814L10.0903 3.77269C10.2333 3.92764 10.4121 4.0051 10.6267 4.0051C10.8412 4.0051 11.02 3.92764 11.163 3.77269L11.9676 2.96814C12.3132 2.63442 12.6946 2.38411 13.1118 2.21725C13.529 2.05038 13.9581 1.96695 14.3991 1.96695C14.8401 1.96695 15.2691 2.05038 15.6863 2.21725C16.1154 2.38411 16.4968 2.63442 16.8305 2.96814ZM17.9033 1.89543C17.4265 1.40674 16.8782 1.04322 16.2584 0.804837C15.6506 0.566455 15.0307 0.447266 14.3991 0.447266C13.7673 0.447266 13.1475 0.566455 12.5397 0.804837C11.9318 1.04322 11.3835 1.40674 10.8949 1.89543L10.6267 2.16361L10.3585 1.89543C9.8698 1.40674 9.32153 1.04322 8.71366 0.804837C8.10579 0.566455 7.486 0.447266 6.85428 0.447266C6.22257 0.447266 5.59683 0.566455 4.97703 0.804837C4.36915 1.04322 3.82684 1.40674 3.35008 1.89543C2.8614 2.3722 2.49191 2.92048 2.24161 3.54026C2.00322 4.14814 1.88403 4.76793 1.88403 5.39964C1.88403 6.03135 2.00322 6.6571 2.24161 7.2769C2.49191 7.88476 2.8614 8.42708 3.35008 8.90385L10.0903 15.6441C10.2333 15.7991 10.4121 15.8765 10.6267 15.8765C10.8412 15.8765 11.02 15.7991 11.163 15.6441L17.9033 8.90385C18.392 8.42708 18.7554 7.88476 18.9938 7.2769C19.2441 6.6571 19.3692 6.03135 19.3692 5.39964C19.3692 4.76793 19.2441 4.14814 18.9938 3.54026C18.7554 2.93239 18.392 2.38411 17.9033 1.89543Z" />
                  </svg>
                )}
              </button>
            </div>

            <div className="relative">
              <button
                onClick={handleAddToCart}
                disabled={isAddingToCart}
                className="flex justify-center items-center bg-white rounded-full w-10 h-10 hover:bg-black hover:text-white disabled:opacity-50"
              >
                <svg
                  width="22"
                  height="17"
                  viewBox="0 0 22 17"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M14.4966 15.3465C14.2776 15.3465 14.0677 15.2593 13.9129 15.104C13.7581 14.9488 13.6711 14.7382 13.6711 14.5186H12.0203C12.0203 15.1773 12.2812 15.809 12.7456 16.2748C13.2099 16.7405 13.8398 17.0022 14.4966 17.0022C15.1533 17.0022 15.7832 16.7405 16.2476 16.2748C16.712 15.809 16.9729 15.1773 16.9729 14.5186H15.322C15.322 14.7382 15.235 14.9488 15.0802 15.104C14.9254 15.2593 14.7155 15.3465 14.4966 15.3465Z" />
                  <path d="M8.68791 15.3465C8.46899 15.3465 8.25904 15.2593 8.10424 15.104C7.94944 14.9488 7.86247 14.7382 7.86247 14.5186H6.20386C6.20386 14.8453 6.268 15.1687 6.39263 15.4704C6.51726 15.7722 6.69993 16.0464 6.93021 16.2773C7.16049 16.5083 7.43388 16.6915 7.73476 16.8165C8.03564 16.9415 8.35812 17.0058 8.68378 17.0058C9.00945 17.0058 9.33193 16.9415 9.63281 16.8165C9.93369 16.6915 10.2071 16.5083 10.4373 16.2773C10.6676 16.0464 10.8503 15.7722 10.9749 15.4704C11.0996 15.1687 11.1637 14.8453 11.1637 14.5186H9.51283C9.51283 14.7381 9.42594 14.9486 9.27125 15.1038C9.11656 15.2591 8.90674 15.3464 8.68791 15.3465Z" />
                  <path d="M19.4566 1.64987C19.4116 1.64219 19.366 1.63838 19.3204 1.63849H6.11341C5.89449 1.63849 5.68453 1.72571 5.52973 1.88096C5.37494 2.03621 5.28797 2.24678 5.28797 2.46633C5.28797 2.68589 5.37494 2.89646 5.52973 3.05171C5.68453 3.20696 5.89449 3.29418 6.11341 3.29418H18.3459L18.1277 4.60735L16.9705 11.5727H6.20266L3.39617 4.60735L1.72208 0.48882C1.63355 0.295071 1.47392 0.143029 1.27643 0.064345C1.07893 -0.0143396 0.858792 -0.0136042 0.661827 0.0663983C0.464862 0.1464 0.30625 0.299505 0.219008 0.493842C0.131767 0.688178 0.122618 0.908772 0.193466 1.1097L2.86634 7.68744L4.69056 12.5366C4.82521 12.9448 5.10328 13.2283 5.50465 13.2283H17.6695C17.865 13.2284 18.0542 13.159 18.2033 13.0323C18.3525 12.9056 18.452 12.7299 18.4841 12.5366L19.8017 4.60735L20.135 2.60241C20.171 2.38588 20.1197 2.16389 19.9925 1.98526C19.8653 1.80663 19.6725 1.68599 19.4566 1.64987Z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
      <Link to={`/products/${id}`}>
        <p className="font-light hover:text-gray-600 transition-all duration-500">
          {name}
        </p>
      </Link>
      <div className="flex items-center gap-2">
        {(() => {
          // Extract regular and sale prices from product
          const regularPrice = product?.sizes?.[0]?.regularPrice || product?.regularPrice || price;
          const salePrice = product?.sizes?.[0]?.salePrice || product?.salePrice || price;
          const hasDiscount = regularPrice > salePrice;

          return (
            <>
              {hasDiscount && (
                <span className="text-sm text-gray-900 line-through">
                  ₹{regularPrice.toLocaleString('en-IN')}
                </span>
              )}
              <span className={`text-sm font-semibold ${hasDiscount ? 'text-white bg-[#DC2626] px-2 py-0.5 rounded-sm' : 'text-gray-900'}`}>
                ₹{salePrice.toLocaleString('en-IN')}
              </span>
            </>
          );
        })()}
      </div>
      
      {/* Add to Wishlist Modal */}
      <AddToWishlistModal
        isOpen={showWishlistModal}
        isLoading={isAddingToWishlist && !wishlistModalSuccess}
        isSuccess={wishlistModalSuccess}
        productName={name}
        productImage={imgUrl && imgUrl[0]}
        onClose={() => {
          setShowWishlistModal(false);
          setWishlistModalSuccess(false);
        }}
      />
      
      {/* Add to Bag Modal */}
      <AddToBagModal
        isOpen={showBagModal}
        isLoading={isAddingToCart && !bagModalSuccess}
        isSuccess={bagModalSuccess}
        productName={name}
        onClose={() => {
          setShowBagModal(false);
          setBagModalSuccess(false);
        }}
      />
    </div>
  );
};

ProductCard.propTypes = {
  imgUrl: PropTypes.array.isRequired,
  name: PropTypes.string.isRequired,
  price: PropTypes.number.isRequired,
  id: PropTypes.string.isRequired,
  size: PropTypes.string,
  product: PropTypes.object,
};

export default ProductCard;
