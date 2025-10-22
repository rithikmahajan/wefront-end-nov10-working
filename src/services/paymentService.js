/**
 * Payment Service
 * Handles Razorpay payment integration for web
 * 
 * PAYMENT FLOW:
 * 1. User clicks "Place Order" in Address.jsx
 * 2. processPayment() is called with order data
 * 3. createRazorpayOrder() calls POST /api/payment/create-order
 *    - Backend creates order in database with status "Pending"
 *    - Backend creates Razorpay order
 *    - Returns: { orderId, amount_paise, order: {...} }
 * 4. initiateRazorpayPayment() opens Razorpay payment dialog
 *    - User completes payment in Razorpay UI
 * 5. On payment success, verifyPayment() calls POST /api/payment/verify-payment
 *    - Backend verifies Razorpay signature
 *    - Updates order status to "Paid"
 *    - Deducts stock from inventory
 *    - Initiates Shiprocket order creation (async)
 *    - Returns: { success: true, orderId, order: {...} }
 * 6. Cart is cleared ONLY after verification succeeds
 * 7. User is redirected to order confirmation page
 * 
 * CRITICAL: Backend endpoints MUST be called in this order:
 * - /api/payment/create-order (BEFORE payment)
 * - /api/payment/verify-payment (AFTER payment success)
 * 
 * Updated: October 22, 2025
 */

import { paymentAPI, cartAPI } from './apiEndpoints';

/**
 * Load Razorpay script dynamically
 * @returns {Promise<boolean>}
 */
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    // Check if script already exists
    if (document.getElementById('razorpay-script')) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      console.log('✅ Razorpay script loaded successfully');
      resolve(true);
    };
    script.onerror = () => {
      console.error('❌ Failed to load Razorpay script');
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

/**
 * Create Razorpay order (Step 1)
 * @param {Object} orderData - Order details
 * @param {number} orderData.amount - Total amount in INR
 * @param {Array} orderData.cart - Cart items
 * @param {Object} orderData.staticAddress - Delivery address
 * @returns {Promise<Object>} - Razorpay order response
 */
export const createRazorpayOrder = async (orderData) => {
  try {
    console.log('💳 Creating Razorpay order...', orderData);

    // Validate required fields
    if (!orderData.amount || orderData.amount <= 0) {
      throw new Error('Invalid order amount');
    }
    // ⚠️ TEMPORARILY DISABLED: Allow empty cart - backend should fetch from user session
    // if (!orderData.cart || orderData.cart.length === 0) {
    //   throw new Error('Cart is empty');
    // }
    if (!orderData.staticAddress) {
      throw new Error('Delivery address is required');
    }

    console.log('✅ Validation passed - creating order via backend API');
    console.log('📤 POST /api/payment/create-order');

    // Cart items are already properly formatted from Address.jsx
    // Backend expects: itemId = Product ID, sku, size, quantity, price, name
    const backendCart = orderData.cart || [];
    
    console.log('� Cart items to send to backend:', backendCart);
    
    // Validate cart format
    if (backendCart.length > 0) {
      backendCart.forEach((item, index) => {
        console.log(`📦 Cart Item ${index + 1}:`, {
          itemId: item.itemId,
          sku: item.sku,
          size: item.size,
          quantity: item.quantity,
          price: item.price,
          name: item.name
        });
      });
    } else {
      console.log('⚠️ No cart items provided - backend should fetch from user session');
    }

    // Transform address to backend format
    const backendAddress = {
      firstName: orderData.staticAddress.firstName,
      lastName: orderData.staticAddress.lastName,
      email: orderData.staticAddress.email,
      phoneNumber: orderData.staticAddress.phone || orderData.staticAddress.phoneNumber,
      address: orderData.staticAddress.address,
      city: orderData.staticAddress.city,
      state: orderData.staticAddress.state,
      pinCode: orderData.staticAddress.pinCode || orderData.staticAddress.pin,  // ✅ Handle both pinCode and pin
      country: orderData.staticAddress.country || 'India',
      apartment: orderData.staticAddress.apartment || '',
      landmark: orderData.staticAddress.landmark || ''
    };

    console.log('📍 Address transformation:', {
      original: orderData.staticAddress,
      transformed: backendAddress
    });

    // Prepare payload for backend with correct field names
    const payload = {
      amount: orderData.amount,
      currency: 'INR',
      cart: backendCart,                    // ✅ Changed from "items"
      staticAddress: backendAddress,        // ✅ Changed from "deliveryAddress"
      deliveryOption: 'standard',           // ✅ Added
      promoCode: orderData.promoCode || '',
      orderNotes: orderData.orderNotes || ''
    };

    console.log('📦 Final Payload:', payload);
    console.log('📦 Payload JSON:', JSON.stringify(payload, null, 2));

    // Call backend endpoint with proper data
    const response = await paymentAPI.createOrder(payload);

    console.log('✅ Razorpay order created:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to create Razorpay order:', error);
    console.error('❌ Error response:', error.response?.data);
    console.error('❌ Full error response:', JSON.stringify(error.response?.data, null, 2));
    console.error('❌ Error status:', error.response?.status);
    console.error('❌ Error message:', error.response?.data?.error || error.response?.data?.message || error.message);
    
    // Handle specific backend error formats
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error(error.message || 'Failed to create payment order');
  }
};

/**
 * Initialize Razorpay payment UI
 * @param {Object} options - Payment options
 * @param {string} options.orderId - Razorpay order ID
 * @param {number} options.amount - Amount in paise
 * @param {Object} options.address - Customer address
 * @param {Function} options.onSuccess - Success callback
 * @param {Function} options.onError - Error callback
 */
export const initiateRazorpayPayment = async (options) => {
  try {
    // Load Razorpay script
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      throw new Error('Failed to load Razorpay SDK');
    }

    // Check if Razorpay is available
    if (!window.Razorpay) {
      throw new Error('Razorpay SDK not available');
    }

    // Get Razorpay key from environment variables
    // Development: Uses test key (rzp_test_...)
    // Production: Uses live key (rzp_live_...)
    const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY || 'rzp_live_VRU7ggfYLI7DWV';
    const isTestMode = razorpayKey.startsWith('rzp_test_');

    console.log('🔑 Razorpay Configuration:', {
      environment: import.meta.env.MODE,
      keyType: isTestMode ? 'TEST' : 'LIVE',
      keyPrefix: razorpayKey.substring(0, 12) + '...'
    });

    // ✅ Amount should already be in paise from backend
    // Backend returns amount_paise which we pass directly
    console.log('💰 Payment configuration:', {
      orderId: options.orderId,
      amount: options.amount,
      amountInRupees: options.amount / 100
    });

    const razorpayOptions = {
      key: razorpayKey, // ✅ Environment-based Razorpay key
      amount: options.amount, // ✅ Already in paise from backend (amount_paise)
      currency: 'INR',
      name: 'Yoraa Apparels',
      description: 'Yoraa Apparels Purchase',
      image: 'https://yoraa.in/logo.png', // Your logo URL (use HTTPS to avoid mixed content warning)
      order_id: options.orderId, // Razorpay order ID from backend
      
      // Pre-fill customer details
      prefill: {
        name: `${options.address.firstName} ${options.address.lastName}`,
        email: options.address.email,
        contact: options.address.phone
      },
      
      // Theme customization
      theme: {
        color: '#000000' // Black color to match Yoraa branding
      },
      
      // Handler for successful payment
      handler: function (response) {
        console.log('✅ Payment successful:', response);
        options.onSuccess({
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_signature: response.razorpay_signature
        });
      },
      
      // Modal configuration
      modal: {
        ondismiss: function () {
          console.log('⚠️ Payment modal closed by user');
          options.onError({
            code: 'PAYMENT_CANCELLED',
            message: 'Payment was cancelled by user'
          });
        }
      }
    };

    // Create and open Razorpay payment modal
    const razorpay = new window.Razorpay(razorpayOptions);
    
    // Handle payment failure
    razorpay.on('payment.failed', function (response) {
      console.error('❌ Payment failed:', response.error);
      options.onError({
        code: response.error.code,
        message: response.error.description,
        metadata: response.error.metadata
      });
    });

    // Open payment modal with error handling
    try {
      razorpay.open();
    } catch (openError) {
      console.error('❌ Error opening Razorpay modal:', openError);
      throw new Error('Failed to open payment gateway. Please try again.');
    }
  } catch (error) {
    console.error('❌ Error initiating Razorpay payment:', error);
    
    // Check for authentication errors
    if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
      options.onError({
        code: 'RAZORPAY_AUTH_ERROR',
        message: 'Invalid Razorpay credentials. Please contact support.'
      });
    } else {
      options.onError({
        code: 'PAYMENT_INIT_ERROR',
        message: error.message || 'Failed to initialize payment'
      });
    }
  }
};

/**
 * Verify payment and create order (Step 2)
 * @param {Object} paymentData - Payment verification data
 * @param {string} paymentData.razorpay_payment_id - Razorpay payment ID
 * @param {string} paymentData.razorpay_order_id - Razorpay order ID
 * @param {string} paymentData.razorpay_signature - Razorpay signature
 * @returns {Promise<Object>} - Verification response with order details
 */
export const verifyPayment = async (paymentData) => {
  try {
    console.log('🔐 Verifying payment...', {
      payment_id: paymentData.razorpay_payment_id,
      order_id: paymentData.razorpay_order_id
    });
    console.log('📤 POST /api/payment/verify-payment');

    const response = await paymentAPI.verify({
      razorpay_order_id: paymentData.razorpay_order_id,
      razorpay_payment_id: paymentData.razorpay_payment_id,
      razorpay_signature: paymentData.razorpay_signature
    });

    console.log('✅ Backend response received:', response.data);
    
    // Backend returns:
    // {
    //   success: true,
    //   message: "Payment verified successfully! Shipping processing in background.",
    //   orderId: "68f015d74ff24e193cc402a8",
    //   order: {
    //     _id: "68f015d74ff24e193cc402a8",
    //     order_number: "YRA456789",
    //     payment_status: "Paid",
    //     shipping_status: "PENDING",
    //     razorpay_payment_id: "pay_...",
    //     razorpay_order_id: "order_...",
    //     total_price: 1499,
    //     items: [...],
    //     address: {...}
    //   }
    // }
    
    if (!response.data.success) {
      console.error('❌ Payment verification failed:', response.data.message);
      throw new Error(response.data.message || 'Payment verification failed');
    }
    
    if (!response.data.order || !response.data.orderId) {
      console.error('❌ Invalid response - missing order data');
      throw new Error('Invalid response from backend - order not created');
    }

    console.log('✅ Payment verified successfully!');
    console.log('   MongoDB Order ID:', response.data.orderId);
    console.log('   Order Number:', response.data.order.order_number);
    console.log('   Payment Status:', response.data.order.payment_status);
    console.log('   Shipping Status:', response.data.order.shipping_status);
    
    return response.data;
  } catch (error) {
    console.error('❌ Payment verification failed');
    console.error('❌ Error details:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      endpoint: '/api/payment/verify-payment'
    });
    
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error(error.message || 'Payment verification failed');
  }
};

/**
 * Complete payment flow
 * @param {Object} orderData - Complete order data
 * @returns {Promise<Object>} - Final order with tracking details
 */
export const processPayment = async (orderData) => {
  try {
    console.log('🚀 Starting payment process...');
    console.log('📋 Order data:', {
      amount: orderData.amount,
      cartItemCount: orderData.cart?.length,
      hasAddress: !!orderData.staticAddress
    });

    // Step 1: Create Razorpay order
    console.log('📝 Step 1: Creating order in backend...');
    const razorpayOrder = await createRazorpayOrder(orderData);
    
    if (!razorpayOrder || !razorpayOrder.id) {
      throw new Error('Failed to create order - invalid response from backend');
    }

    console.log('✅ Order created:', {
      razorpay_order_id: razorpayOrder.id,
      amount_paise: razorpayOrder.amount_paise,
      mongodb_id: razorpayOrder.order?._id
    });

    // Step 2: Open Razorpay payment UI
    console.log('💳 Step 2: Opening Razorpay payment dialog...');
    
    return new Promise((resolve, reject) => {
      initiateRazorpayPayment({
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount_paise || razorpayOrder.amount, // Use amount_paise if available
        address: orderData.staticAddress,
        
        onSuccess: async (paymentResponse) => {
          try {
            console.log('✅ Payment completed by user');
            console.log('🔐 Step 3: Verifying payment with backend...');
            
            // Step 3: Verify payment (this also creates Shiprocket order in background)
            const verificationResult = await verifyPayment(paymentResponse);
            
            if (!verificationResult.success) {
              throw new Error(verificationResult.message || 'Payment verification failed');
            }

            console.log('✅ Payment verified successfully!');
            console.log('📦 Order details:', {
              orderId: verificationResult.orderId,
              orderNumber: verificationResult.order?.order_number,
              payment_status: verificationResult.order?.payment_status,
              shipping_status: verificationResult.order?.shipping_status
            });
            
            // Step 4: Clear cart ONLY after successful verification
            try {
              console.log('🗑️ Step 4: Clearing cart after successful payment...');
              
              // Clear backend cart
              const authToken = localStorage.getItem('authToken') || 
                               localStorage.getItem('token') || 
                               localStorage.getItem('yoraa_auth_token');
              
              if (authToken) {
                // Authenticated user - clear via API
                await cartAPI.clear();
                console.log('✅ Backend cart cleared');
              } else {
                // Guest user - clear session ID
                const sessionId = localStorage.getItem('cart_session_id');
                if (sessionId) {
                  await cartAPI.clear(sessionId);
                  localStorage.removeItem('cart_session_id');
                  console.log('✅ Guest cart cleared');
                }
              }
            } catch (cartError) {
              // Don't fail the payment if cart clearing fails
              console.warn('⚠️ Failed to clear cart (non-critical):', cartError);
            }
            
            console.log('✅ Payment process completed successfully!');
            
            // Return formatted response matching Address.jsx expectations
            resolve({
              success: true,
              orderId: verificationResult.orderId,
              orderNumber: verificationResult.order?.order_number || 'N/A',
              order: verificationResult.order,
              awb_code: verificationResult.order?.awb_code || null,
              courier_name: verificationResult.order?.courier_name || null,
              shipping_status: verificationResult.order?.shipping_status || 'PENDING',
              payment_id: paymentResponse.razorpay_payment_id
            });
          } catch (error) {
            console.error('❌ Error in payment success handler:', error);
            reject(error);
          }
        },
        
        onError: (error) => {
          console.error('❌ Payment error:', error);
          reject(error);
        }
      });
    });
  } catch (error) {
    console.error('❌ Payment process failed:', error);
    console.error('❌ Error details:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    throw error;
  }
};

/**
 * Get Razorpay public key from backend or environment
 * @returns {Promise<string>} - Razorpay key
 */
export const getRazorpayKey = async () => {
  try {
    const response = await paymentAPI.getKey();
    return response.data.key;
  } catch (error) {
    console.error('❌ Failed to get Razorpay key from backend:', error);
    // Return environment-based key as fallback
    const envKey = import.meta.env.VITE_RAZORPAY_KEY || 'rzp_live_VRU7ggfYLI7DWV';
    console.log('✅ Using environment Razorpay key:', envKey.substring(0, 12) + '...');
    return envKey;
  }
};

export default {
  createRazorpayOrder,
  initiateRazorpayPayment,
  verifyPayment,
  processPayment,
  getRazorpayKey,
  loadRazorpayScript
};
