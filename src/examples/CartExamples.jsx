/**
 * Cart Implementation Examples
 * 
 * This file contains example components demonstrating how to use the cart service
 * You can copy these patterns into your actual components
 */

import React, { useState } from 'react';
import { useCart } from '../hooks/useCart';
import * as cartService from '../services/cartService';

// ============================================
// Example 1: Product Card with Add to Cart
// ============================================

export function ProductCardExample({ product }) {
  const { addToCart, loading, isInCart } = useCart();
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  
  const handleAddToCart = async () => {
    // Validate before adding
    const validation = cartService.validateCartItem(product, selectedSize, quantity);
    
    if (!validation.valid) {
      alert(validation.error);
      return;
    }
    
    setAddingToCart(true);
    const success = await addToCart(
      product._id,
      selectedSize,
      validation.sizeData.sku,
      quantity
    );
    setAddingToCart(false);
    
    if (success) {
      alert('✅ Added to cart!');
      // Reset form
      setSelectedSize('');
      setQuantity(1);
    } else {
      alert('❌ Failed to add to cart');
    }
  };
  
  return (
    <div className="product-card">
      <img src={product.images?.[0]} alt={product.itemName} />
      <h3>{product.itemName}</h3>
      
      {/* Size selector */}
      <div className="size-selector">
        <label>Size:</label>
        <select 
          value={selectedSize} 
          onChange={(e) => setSelectedSize(e.target.value)}
          disabled={loading || addingToCart}
        >
          <option value="">Select Size</option>
          {product.sizes?.map((size) => (
            <option key={size.sku} value={size.size}>
              {size.size} - ₹{size.salePrice || size.regularPrice}
              {size.stock > 0 ? ` (${size.stock} left)` : ' (Out of stock)'}
            </option>
          ))}
        </select>
      </div>
      
      {/* Quantity selector */}
      <div className="quantity-selector">
        <label>Quantity:</label>
        <input
          type="number"
          min="1"
          max={product.sizes?.find(s => s.size === selectedSize)?.stock || 999}
          value={quantity}
          onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
          disabled={loading || addingToCart}
        />
      </div>
      
      {/* Add to cart button */}
      <button 
        onClick={handleAddToCart}
        disabled={loading || addingToCart || !selectedSize}
        className="btn-add-to-cart"
      >
        {addingToCart ? 'Adding...' : isInCart(product._id, selectedSize) ? 'Update Cart' : 'Add to Cart'}
      </button>
      
      {/* Show if already in cart */}
      {isInCart(product._id, selectedSize) && (
        <p className="in-cart-message">✓ Already in cart</p>
      )}
    </div>
  );
}

// ============================================
// Example 2: Cart Page with Full Cart Display
// ============================================

export function CartPageExample() {
  const { cart, loading, error, totals, updateQuantity, removeItem, clearCart } = useCart();
  const [processingItem, setProcessingItem] = useState(null);
  
  const handleQuantityChange = async (itemId, size, newQuantity) => {
    if (newQuantity < 1) return;
    
    setProcessingItem(`${itemId}-${size}`);
    await updateQuantity(itemId, size, newQuantity);
    setProcessingItem(null);
  };
  
  const handleRemoveItem = async (itemId, size) => {
    if (!confirm('Remove this item from cart?')) return;
    
    setProcessingItem(`${itemId}-${size}`);
    await removeItem(itemId, size);
    setProcessingItem(null);
  };
  
  const handleClearCart = async () => {
    if (!confirm('Clear entire cart?')) return;
    
    await clearCart();
  };
  
  if (loading && !cart) {
    return <div className="loading">Loading cart...</div>;
  }
  
  if (error) {
    return <div className="error">Error: {error}</div>;
  }
  
  if (!cart || cart.length === 0) {
    return (
      <div className="empty-cart">
        <h2>Your cart is empty</h2>
        <p>Start shopping to add items to your cart</p>
        <a href="/products" className="btn-continue-shopping">Continue Shopping</a>
      </div>
    );
  }
  
  return (
    <div className="cart-page">
      <div className="cart-header">
        <h1>Shopping Cart</h1>
        <span className="item-count">({totals.totalItems} items)</span>
      </div>
      
      {/* Cart Items */}
      <div className="cart-items">
        {cart.map((cartItem) => {
          const item = cartItem.item;
          const sizeData = item.sizes?.find(s => s.size === cartItem.size);
          const price = sizeData?.salePrice || sizeData?.regularPrice || 0;
          const regularPrice = sizeData?.regularPrice || price;
          const savings = regularPrice - price;
          const isProcessing = processingItem === `${item._id}-${cartItem.size}`;
          
          return (
            <div key={cartItem._id} className={`cart-item ${isProcessing ? 'processing' : ''}`}>
              {/* Product Image */}
              <div className="item-image">
                <img src={item.images?.[0]} alt={item.itemName} />
              </div>
              
              {/* Product Details */}
              <div className="item-details">
                <h3>{item.itemName}</h3>
                <p className="item-category">{item.itemCategory} / {item.itemSubcategory}</p>
                <p className="item-size">Size: <strong>{cartItem.size}</strong></p>
                <p className="item-sku">SKU: {cartItem.sku}</p>
                
                {/* Price */}
                <div className="item-price">
                  <span className="current-price">₹{price}</span>
                  {savings > 0 && (
                    <>
                      <span className="original-price">₹{regularPrice}</span>
                      <span className="savings">Save ₹{savings}</span>
                    </>
                  )}
                </div>
                
                {/* Stock info */}
                {sizeData && sizeData.stock < 5 && (
                  <p className="low-stock-warning">Only {sizeData.stock} left in stock!</p>
                )}
              </div>
              
              {/* Quantity Controls */}
              <div className="item-quantity">
                <label>Quantity:</label>
                <div className="quantity-controls">
                  <button
                    onClick={() => handleQuantityChange(item._id, cartItem.size, cartItem.quantity - 1)}
                    disabled={cartItem.quantity <= 1 || isProcessing}
                    className="btn-decrease"
                  >
                    -
                  </button>
                  <span className="quantity-value">{cartItem.quantity}</span>
                  <button
                    onClick={() => handleQuantityChange(item._id, cartItem.size, cartItem.quantity + 1)}
                    disabled={cartItem.quantity >= (sizeData?.stock || 0) || isProcessing}
                    className="btn-increase"
                  >
                    +
                  </button>
                </div>
              </div>
              
              {/* Item Total */}
              <div className="item-total">
                <p className="total-label">Total:</p>
                <p className="total-price">₹{price * cartItem.quantity}</p>
              </div>
              
              {/* Remove Button */}
              <button
                onClick={() => handleRemoveItem(item._id, cartItem.size)}
                disabled={isProcessing}
                className="btn-remove"
                title="Remove from cart"
              >
                🗑️ Remove
              </button>
            </div>
          );
        })}
      </div>
      
      {/* Cart Summary */}
      <div className="cart-summary">
        <h2>Order Summary</h2>
        
        <div className="summary-details">
          <div className="summary-row">
            <span>Subtotal ({totals.totalItems} items):</span>
            <span>₹{totals.subtotal}</span>
          </div>
          
          {totals.totalSavings > 0 && (
            <div className="summary-row savings">
              <span>Total Savings:</span>
              <span className="savings-amount">-₹{totals.totalSavings}</span>
            </div>
          )}
          
          <div className="summary-row shipping">
            <span>Shipping:</span>
            <span>Calculated at checkout</span>
          </div>
          
          <div className="summary-row total">
            <span>Total:</span>
            <span className="total-amount">₹{totals.total}</span>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="summary-actions">
          <button className="btn-checkout" onClick={() => window.location.href = '/checkout'}>
            Proceed to Checkout
          </button>
          
          <button className="btn-continue-shopping" onClick={() => window.location.href = '/products'}>
            Continue Shopping
          </button>
          
          <button className="btn-clear-cart" onClick={handleClearCart}>
            Clear Cart
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// Example 3: Cart Icon/Badge in Header
// ============================================

export function CartIconExample() {
  const { itemCount, loading } = useCart();
  
  return (
    <a href="/cart" className="cart-icon-link">
      <div className="cart-icon">
        🛒
        {itemCount > 0 && (
          <span className="cart-badge">{itemCount > 99 ? '99+' : itemCount}</span>
        )}
      </div>
      {loading && <span className="cart-loading">...</span>}
    </a>
  );
}

// ============================================
// Example 4: Login Handler with Cart Transfer
// ============================================

export async function handleLoginWithCartTransfer(email, password) {
  try {
    // 1. Perform login
    const response = await fetch('http://localhost:8001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        email, 
        password 
      })
    });
    
    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.message || 'Login failed');
    }
    
    // 2. Store token and user data
    localStorage.setItem('token', data.data.token);
    localStorage.setItem('yoraa_auth_token', data.data.token);
    localStorage.setItem('yoraa_user', JSON.stringify(data.data.user));
    
    // 3. Transfer guest cart to user account
    try {
      const transferResult = await cartService.transferGuestCart();
      if (transferResult.success) {
        console.log('✅ Cart transferred:', transferResult.data?.transferredItems || 0, 'items');
      }
    } catch (err) {
      console.error('⚠️ Cart transfer failed (non-critical):', err);
      // Don't block login if cart transfer fails
    }
    
    // 4. Redirect to home or previous page
    window.location.href = '/';
    
    return true;
  } catch (error) {
    console.error('❌ Login error:', error);
    alert(error.message);
    return false;
  }
}

// ============================================
// Example 5: Quick Add to Cart Button
// ============================================

export function QuickAddToCartButton({ productId, size, sku, className = '' }) {
  const { addToCart } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  
  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsAdding(true);
    const success = await addToCart(productId, size, sku, 1);
    setIsAdding(false);
    
    if (success) {
      // Show success notification
      showNotification('Added to cart!', 'success');
    } else {
      showNotification('Failed to add to cart', 'error');
    }
  };
  
  return (
    <button
      onClick={handleQuickAdd}
      disabled={isAdding}
      className={`quick-add-btn ${className}`}
      title="Add to cart"
    >
      {isAdding ? '...' : '🛒 Add'}
    </button>
  );
}

// Helper function for notifications
function showNotification(message, type = 'info') {
  // Implement your notification system here
  console.log(`[${type.toUpperCase()}] ${message}`);
}

// ============================================
// Example 6: Cart Item Mini Preview
// ============================================

export function CartMiniPreview() {
  const { cart, totals, loading } = useCart();
  
  if (loading) {
    return <div className="cart-mini-loading">Loading...</div>;
  }
  
  if (!cart || cart.length === 0) {
    return (
      <div className="cart-mini-empty">
        <p>Your cart is empty</p>
      </div>
    );
  }
  
  return (
    <div className="cart-mini-preview">
      <div className="cart-mini-header">
        <h3>Cart ({totals.totalItems} items)</h3>
      </div>
      
      <div className="cart-mini-items">
        {cart.slice(0, 3).map((cartItem) => {
          const item = cartItem.item;
          const sizeData = item.sizes?.find(s => s.size === cartItem.size);
          const price = sizeData?.salePrice || sizeData?.regularPrice || 0;
          
          return (
            <div key={cartItem._id} className="cart-mini-item">
              <img src={item.images?.[0]} alt={item.itemName} />
              <div className="item-info">
                <p className="item-name">{item.itemName}</p>
                <p className="item-details">Size: {cartItem.size} × {cartItem.quantity}</p>
                <p className="item-price">₹{price * cartItem.quantity}</p>
              </div>
            </div>
          );
        })}
        
        {cart.length > 3 && (
          <p className="more-items">+{cart.length - 3} more items</p>
        )}
      </div>
      
      <div className="cart-mini-footer">
        <div className="cart-mini-total">
          <span>Total:</span>
          <span>₹{totals.total}</span>
        </div>
        <a href="/cart" className="btn-view-cart">View Cart</a>
        <a href="/checkout" className="btn-checkout">Checkout</a>
      </div>
    </div>
  );
}

export default {
  ProductCardExample,
  CartPageExample,
  CartIconExample,
  handleLoginWithCartTransfer,
  QuickAddToCartButton,
  CartMiniPreview
};
