import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import cartpic from "../assets/cartpic.png";

const OrderConfirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [orderData, setOrderData] = useState(null);

  useEffect(() => {
    // Check if order data was passed from Address page
    if (location.state) {
      setOrderData(location.state);
      console.log('✅ Order confirmation data:', location.state);
    } else {
      // If no data passed, redirect to orders page
      console.warn('⚠️ No order data found, redirecting to orders page');
      navigate('/orders');
    }
  }, [location.state, navigate]);

  if (!orderData) {
    return (
      <div className="max-w-[1280px] mx-auto p-4 sm:p-6">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-sm sm:text-base text-gray-600">Loading order details...</p>
          </div>
        </div>
      </div>
    );
  }

  const { order, orderNumber, awb_code, courier_name, payment_id } = orderData;

  return (
    <div className="max-w-[1280px] mx-auto p-4 sm:p-6">
      <div className="rounded-lg shadow-[0px_4px_16px_rgba(17,17,26,0.1),_0px_8px_24px_rgba(17,17,26,0.1),_0px_16px_56px_rgba(17,17,26,0.1)] bg-white p-4 sm:p-6 md:p-8">
        
        {/* Success Icon */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-green-100 rounded-full mb-3 sm:mb-4">
            <svg className="w-8 h-8 sm:w-10 sm:h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h1>
          <p className="text-sm sm:text-base text-gray-600">Thank you for shopping with Yoraa Apparels</p>
        </div>

        {/* Order Details */}
        <div className="max-w-2xl mx-auto">
          <div className="bg-gray-50 rounded-lg p-4 sm:p-6 mb-4 sm:mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <p className="text-xs sm:text-sm text-gray-600 mb-1">Order Number</p>
                <p className="text-base sm:text-lg font-semibold text-gray-900">{orderNumber}</p>
              </div>
              {payment_id && (
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 mb-1">Payment ID</p>
                  <p className="text-base sm:text-lg font-semibold text-gray-900">{payment_id}</p>
                </div>
              )}
              {awb_code && (
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 mb-1">Tracking Code</p>
                  <p className="text-base sm:text-lg font-semibold text-gray-900">{awb_code}</p>
                </div>
              )}
              {courier_name && (
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 mb-1">Courier Partner</p>
                  <p className="text-base sm:text-lg font-semibold text-gray-900">{courier_name}</p>
                </div>
              )}
            </div>
          </div>

          {/* Order Items */}
          {order?.items && order.items.length > 0 && (
            <div className="mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">Order Items</h2>
              <div className="space-y-3 sm:space-y-4">
                {order.items.map((item, index) => (
                  <div key={index} className="flex gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 rounded-lg">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0">
                      <img 
                        src={item.image} 
                        alt={item.name}
                        className="w-full h-full object-cover rounded"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = cartpic;
                        }}
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-sm sm:text-base text-gray-900">{item.name}</h3>
                      <p className="text-xs sm:text-sm text-gray-600">Size: {item.size}</p>
                      <p className="text-xs sm:text-sm text-gray-600">Quantity: {item.quantity}</p>
                      <p className="text-xs sm:text-sm font-medium text-gray-900">₹ {(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Delivery Address */}
          {order?.shippingAddress && (
            <div className="mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">Delivery Address</h2>
              <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                <p className="font-medium text-sm sm:text-base text-gray-900">
                  {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                </p>
                <p className="text-gray-600">{order.shippingAddress.addressLine1 || order.shippingAddress.address}</p>
                {order.shippingAddress.addressLine2 && (
                  <p className="text-gray-600">{order.shippingAddress.addressLine2}</p>
                )}
                <p className="text-gray-600">
                  {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.zipCode || order.shippingAddress.pinCode || order.shippingAddress.pin}
                </p>
                <p className="text-gray-600">{order.shippingAddress.country}</p>
                {order.shippingAddress.phone && (
                  <p className="text-gray-600 mt-2">Phone: {order.shippingAddress.phone}</p>
                )}
                {order.shippingAddress.email && (
                  <p className="text-gray-600">Email: {order.shippingAddress.email}</p>
                )}
              </div>
            </div>
          )}

          {/* Payment Summary */}
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Payment Summary</h2>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">Subtotal</span>
                <span className="text-gray-900">₹ {order?.subtotal?.toFixed(2) || '0.00'}</span>
              </div>
              {order?.shippingCharges > 0 && (
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Shipping</span>
                  <span className="text-gray-900">₹ {order.shippingCharges.toFixed(2)}</span>
                </div>
              )}
              {order?.taxAmount > 0 && (
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Tax</span>
                  <span className="text-gray-900">₹ {order.taxAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-gray-300 pt-2 mt-2">
                <div className="flex justify-between font-semibold text-lg">
                  <span className="text-gray-900">Total Paid</span>
                  <span className="text-gray-900">₹ {order?.totalAmount?.toFixed(2) || '0.00'}</span>
                </div>
              </div>
              <div className="mt-2">
                <span className="inline-block bg-green-100 text-green-800 text-sm px-3 py-1 rounded-full">
                  {order?.paymentStatus === 'paid' ? 'Payment Successful' : 'Payment Completed'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <button
              onClick={() => navigate('/orders')}
              className="flex-1 px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base bg-black text-white rounded-full font-medium hover:bg-gray-800 transition-colors"
            >
              View All Orders
            </button>
            {awb_code && (
              <button
                onClick={() => navigate('/track-order', { state: { awbCode: awb_code } })}
                className="flex-1 px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base border-2 border-black text-black rounded-full font-medium hover:bg-black hover:text-white transition-colors"
              >
                Track Order
              </button>
            )}
            <button
              onClick={() => navigate('/')}
              className="flex-1 px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base border-2 border-gray-300 text-gray-700 rounded-full font-medium hover:border-gray-400 hover:bg-gray-50 transition-colors"
            >
              Continue Shopping
            </button>
          </div>

          {/* Additional Info */}
          <div className="mt-6 sm:mt-8 p-3 sm:p-4 bg-blue-50 rounded-lg">
            <div className="flex items-start">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 mr-2 sm:mr-3 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h3 className="font-semibold text-sm sm:text-base text-blue-900 mb-1">What&apos;s Next?</h3>
                <ul className="text-xs sm:text-sm text-blue-800 space-y-1">
                  <li>• You will receive a confirmation email shortly</li>
                  <li>• Your order will be processed and shipped within 1-2 business days</li>
                  <li>• Track your order using the tracking code provided above</li>
                  <li>• For any queries, contact our support team</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
