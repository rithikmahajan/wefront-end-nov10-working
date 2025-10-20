/**
 * Payment Service
 * Handles Razorpay payment integration for web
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
    if (!orderData.cart || orderData.cart.length === 0) {
      throw new Error('Cart is empty');
    }
    if (!orderData.staticAddress) {
      throw new Error('Delivery address is required');
    }

    // ✅ Match backend requirements exactly
    const requestPayload = {
      amount: orderData.amount, // Amount in INR (backend will convert to paise)
      currency: 'INR',
      cart: orderData.cart.map(item => ({
        itemId: item.itemId || item._id || item.id,  // Primary field: itemId
        id: item.itemId || item._id || item.id,      // Alternative field
        name: item.name,
        sku: item.sku || `SKU-${item.itemId || item._id || item.id}`,
        size: item.size,
        quantity: item.quantity,
        price: item.price
      })),
      staticAddress: {
        firstName: orderData.staticAddress.firstName,
        lastName: orderData.staticAddress.lastName,
        email: orderData.staticAddress.email,
        phoneNumber: orderData.staticAddress.phone, // ✅ Use phoneNumber (not phone)
        address: orderData.staticAddress.address,
        apartment: orderData.staticAddress.apartment || '',
        city: orderData.staticAddress.city,
        state: orderData.staticAddress.state,
        pinCode: orderData.staticAddress.pin, // ✅ Use pinCode (not pin)
        country: orderData.staticAddress.country || 'India',
        landmark: orderData.staticAddress.landmark || ''
      },
      deliveryOption: orderData.deliveryOption || 'standard',
      orderNotes: orderData.orderNotes || ''
    };

    console.log('📤 Sending payment request:', requestPayload);
    console.log('📦 Cart items:', JSON.stringify(requestPayload.cart, null, 2));
    console.log('📍 Address:', JSON.stringify(requestPayload.staticAddress, null, 2));

    const response = await paymentAPI.createOrder(requestPayload);

    console.log('✅ Razorpay order created:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to create Razorpay order:', error);
    console.error('❌ Error response:', error.response?.data);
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
      image: '/logo.png', // Your logo URL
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

    const response = await paymentAPI.verify({
      razorpay_order_id: paymentData.razorpay_order_id,
      razorpay_payment_id: paymentData.razorpay_payment_id,
      razorpay_signature: paymentData.razorpay_signature
    });

    console.log('✅ Payment verified successfully:', response.data);
    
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
    //     ...
    //   }
    // }
    
    if (!response.data.success) {
      throw new Error(response.data.message || 'Payment verification failed');
    }
    
    return response.data;
  } catch (error) {
    console.error('❌ Payment verification failed:', error);
    console.error('❌ Error response:', error.response?.data);
    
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
    // Step 1: Create Razorpay order
    const razorpayOrder = await createRazorpayOrder(orderData);

    // Step 2: Open Razorpay payment UI
    return new Promise((resolve, reject) => {
      initiateRazorpayPayment({
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount_paise || razorpayOrder.amount, // Use amount_paise if available
        address: orderData.staticAddress,
        
        onSuccess: async (paymentResponse) => {
          try {
            // Step 3: Verify payment (this also creates Shiprocket order in background)
            const verificationResult = await verifyPayment(paymentResponse);
            
            // Step 4: Clear cart ONLY after successful verification
            try {
              console.log('🗑️ Clearing cart after successful payment...');
              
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
              console.warn('⚠️ Failed to clear cart:', cartError);
            }
            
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
            reject(error);
          }
        },
        
        onError: (error) => {
          reject(error);
        }
      });
    });
  } catch (error) {
    console.error('❌ Payment process failed:', error);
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
