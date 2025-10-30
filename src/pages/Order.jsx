import { useState, useEffect } from "react";
import CancelOrderModal from "../components/CancelOrderModal";
import { useNavigate } from "react-router";
import { getUserOrders, formatOrderStatus, trackShipment } from "../services/orderService";
import cartpic from "../assets/cartpic.png";

const Order = () => {

    
  const navigate = useNavigate();
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [trackingData, setTrackingData] = useState({}); // Store tracking data for each order
  const [loadingTracking, setLoadingTracking] = useState({}); // Track which orders are loading

  // Fetch user orders on component mount
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const userOrders = await getUserOrders();
        console.log('✅ Orders fetched:', userOrders);
        setOrders(userOrders || []);
        
        // Automatically fetch tracking data for orders with AWB codes
        if (userOrders && userOrders.length > 0) {
          fetchAllTrackingData(userOrders);
        }
      } catch (err) {
        console.error('❌ Failed to fetch orders:', err);
        setError(err.message || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
    
    // Auto-refresh orders every 30 seconds to get status updates
    const refreshInterval = setInterval(() => {
      fetchOrders();
    }, 30000);
    
    return () => clearInterval(refreshInterval);
  }, [refreshTrigger]);

  // Fetch tracking data for all orders with AWB codes
  const fetchAllTrackingData = async (ordersList) => {
    const ordersWithAwb = ordersList.filter(order => order.awb_code);
    
    if (ordersWithAwb.length === 0) {
      console.log('ℹ️ No orders with AWB codes to track');
      return;
    }

    console.log(`🚚 Fetching tracking data for ${ordersWithAwb.length} orders...`);

    // Fetch tracking data for each order
    for (const order of ordersWithAwb) {
      const orderId = order._id || order.id;
      
      setLoadingTracking(prev => ({ ...prev, [orderId]: true }));
      
      try {
        const tracking = await trackShipment(order.awb_code);
        console.log(`✅ Tracking data for order ${orderId}:`, tracking);
        
        const trackingInfo = tracking.data || tracking.tracking_data || tracking;
        
        setTrackingData(prev => ({
          ...prev,
          [orderId]: {
            currentStatus: trackingInfo.current_status || trackingInfo.shipment_status,
            etd: trackingInfo.etd || trackingInfo.edd,
            lastUpdate: trackingInfo.scans?.[trackingInfo.scans.length - 1],
            courierName: trackingInfo.courier_name,
            scansCount: trackingInfo.scans?.length || 0
          }
        }));
      } catch (err) {
        console.error(`❌ Failed to fetch tracking for order ${orderId}:`, err);
        // Don't show error to user, just skip tracking for this order
      } finally {
        setLoadingTracking(prev => ({ ...prev, [orderId]: false }));
      }
    }
  };

  // Handle order cancellation success
  const handleCancelSuccess = () => {
    setCancellingOrderId(null);
    setRefreshTrigger(prev => prev + 1); // Trigger refresh
  };

  const getStatusIcon = (status) => {
    const statusLower = (status || 'pending').toLowerCase();
    switch (statusLower) {
      case 'delivered':
        return (
          <div className="w-6 h-6 rounded-full bg-green-600 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        );
      case 'processing':
      case 'confirmed':
      case 'shipped':
        return (
          <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
          </div>
        );
      case 'cancelled':
        return (
          <div className="w-6 h-6 rounded-full bg-red-600 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </div>
        );
      default:
        return (
          <div className="w-6 h-6 rounded-full bg-gray-400 flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-full"></div>
          </div>
        );
    }
  };

  return (
    <>
    
    <div className="min-h-screen bg-gray-50 sm:bg-gray-100 py-4 sm:py-8">
      <div className="max-w-6xl mx-auto px-3 sm:px-4">
        {/* Main White Container */}
        <div className="bg-white rounded-lg sm:rounded-xl p-4 sm:p-6 md:p-8 shadow-[0px_4px_16px_rgba(17,17,26,0.1),_0px_8px_24px_rgba(17,17,26,0.1),_0px_16px_56px_rgba(17,17,26,0.1)]">
          {/* Header */}
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <div className="flex items-center">
              <button onClick={() => navigate('/')} className="mr-2 sm:mr-4 p-1.5 sm:p-2 hover:bg-gray-100 rounded-full transition-colors">
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="text-lg sm:text-xl md:text-2xl font-semibold text-gray-900">Track Order</h1>
            </div>
            
            <button 
              onClick={() => window.location.reload()}
              className="flex items-center space-x-1 sm:space-x-2 px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
              title="Refresh order status"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-8 sm:py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-gray-900 mx-auto mb-3 sm:mb-4"></div>
                <p className="text-sm sm:text-base text-gray-600">Loading your orders...</p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="flex items-center justify-center py-8 sm:py-12">
              <div className="text-center px-4">
                <p className="text-sm sm:text-base text-red-600 mb-3 sm:mb-4">{error}</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="px-4 sm:px-6 py-2 bg-black text-white text-sm sm:text-base rounded-full hover:bg-gray-800"
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && orders.length === 0 && (
            <div className="flex items-center justify-center py-8 sm:py-12">
              <div className="text-center px-4">
                <svg className="mx-auto h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 text-gray-400 mb-3 sm:mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">No orders yet</p>
                <button 
                  onClick={() => navigate('/')}
                  className="px-6 py-2 bg-black text-white rounded-full hover:bg-gray-800"
                >
                  Start Shopping
                </button>
              </div>
            </div>
          )}

          {/* Orders List */}
          {!loading && !error && orders.length > 0 && (
            <div className="space-y-6">
              {orders.map((order) => {
                // Handle different status field names from backend
                const orderStatus = order.orderStatus || order.order_status || order.status || 'pending';
                const status = formatOrderStatus(orderStatus);
                const firstItem = order.items && order.items[0];
                const orderId = order._id || order.id;
                const tracking = trackingData[orderId];
                const isLoadingTracking = loadingTracking[orderId];
                
                // Debug: Log order data to see available fields
                console.log('📦 Order Data:', {
                  id: orderId,
                  totalAmount: order.totalAmount,
                  total_amount: order.total_amount,
                  amount: order.amount,
                  order_total: order.order_total,
                  finalAmount: order.finalAmount,
                  allFields: Object.keys(order)
                });
                
                return (
                  <div
                    key={orderId}
                    className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50 transition-colors duration-200"
                  >
                    <div className="flex items-start space-x-4">
                      {/* Product Image */}
                      <div className="flex-shrink-0">
                        <img
                          src={firstItem?.image || cartpic}
                          alt={firstItem?.name || 'Order item'}
                          className="w-20 h-20 object-cover rounded-lg bg-gray-100"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = cartpic;
                          }}
                        />
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        {/* Status */}
                        <div className="flex items-center space-x-2 mb-2">
                          {getStatusIcon(orderStatus)}
                          <span className={`text-sm font-medium ${status.color}`}>
                            {status.label}
                          </span>
                          
                          {/* Real-time tracking status badge */}
                          {tracking && tracking.currentStatus && (
                            <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                              🚚 {tracking.currentStatus}
                            </span>
                          )}
                          
                          {isLoadingTracking && (
                            <span className="ml-2 text-xs text-gray-500 flex items-center">
                              <svg className="animate-spin h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Tracking...
                            </span>
                          )}
                        </div>

                        {/* Order Info */}
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          Order #{order.orderNumber || order._id?.substring(0, 8)}
                        </h3>
                        
                        {/* Order Date */}
                        {order.createdAt && (
                          <p className="text-xs text-gray-500 mb-2">
                            Placed on: {new Date(order.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        )}
                        
                        {/* Items Details */}
                        <div className="mb-2">
                          {firstItem && (
                            <>
                              <p className="text-gray-700 text-sm font-medium mb-1">
                                {firstItem.name || firstItem.productName || 'Product'}
                              </p>
                              <div className="flex items-center gap-3 text-xs text-gray-600">
                                {firstItem.size && (
                                  <span className="flex items-center">
                                    <span className="font-medium">Size:</span> {firstItem.size}
                                  </span>
                                )}
                                {firstItem.quantity && (
                                  <span className="flex items-center">
                                    <span className="font-medium">Qty:</span> {firstItem.quantity}
                                  </span>
                                )}
                                {firstItem.price && (
                                  <span className="flex items-center">
                                    <span className="font-medium">₹{firstItem.price}</span>
                                  </span>
                                )}
                              </div>
                            </>
                          )}
                          {order.items && order.items.length > 1 && (
                            <p className="text-gray-600 text-xs mt-1 font-medium">
                              +{order.items.length - 1} more {order.items.length === 2 ? 'item' : 'items'}
                            </p>
                          )}
                        </div>
                        
                        {/* Payment Details */}
                        <div className="bg-gray-50 rounded-lg p-3 mt-2 space-y-1">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">Subtotal:</span>
                            <span className="text-gray-900">₹{(order.subtotal || order.sub_total || order.totalAmount || order.total_amount || 0)?.toFixed(2)}</span>
                          </div>
                          {(order.discount || order.discount_amount) > 0 && (
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-600">Discount:</span>
                              <span className="text-green-600">-₹{(order.discount || order.discount_amount)?.toFixed(2)}</span>
                            </div>
                          )}
                          {(order.shippingCharges !== undefined || order.shipping_charges !== undefined) && (
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-600">Shipping:</span>
                              <span className="text-gray-900">
                                {(order.shippingCharges || order.shipping_charges) === 0 ? 'FREE' : `₹${(order.shippingCharges || order.shipping_charges)?.toFixed(2)}`}
                              </span>
                            </div>
                          )}
                          <div className="flex justify-between items-center text-base font-semibold pt-2 border-t border-gray-200">
                            <span className="text-gray-900">Total Paid:</span>
                            <span className="text-black">
                              ₹{(order.totalAmount || order.total_amount || order.finalAmount || order.final_amount || order.amount || order.order_total || 0)?.toFixed(2)}
                            </span>
                          </div>
                          {(order.paymentMethod || order.payment_method) && (
                            <div className="flex justify-between items-center text-xs pt-1">
                              <span className="text-gray-500">Payment Method:</span>
                              <span className="text-gray-700 capitalize">{order.paymentMethod || order.payment_method}</span>
                            </div>
                          )}
                        </div>
                        
                        {/* Real-time tracking information */}
                        {order.awb_code && (
                          <div className="mt-2 space-y-1">
                            <p className="text-xs text-gray-500">
                              AWB: {order.awb_code}
                            </p>
                            {tracking && (
                              <>
                                {tracking.courierName && (
                                  <p className="text-xs text-gray-500">
                                    Courier: {tracking.courierName}
                                  </p>
                                )}
                                {tracking.etd && (
                                  <p className="text-xs text-green-600 font-medium">
                                    Expected Delivery: {tracking.etd}
                                  </p>
                                )}
                                {tracking.lastUpdate && (
                                  <p className="text-xs text-gray-600">
                                    📍 {tracking.lastUpdate.activity || tracking.lastUpdate.current_status}
                                    {tracking.lastUpdate.location && ` - ${tracking.lastUpdate.location}`}
                                  </p>
                                )}
                                {tracking.scansCount > 0 && (
                                  <p className="text-xs text-blue-600">
                                    {tracking.scansCount} tracking updates available
                                  </p>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex-shrink-0 flex flex-col space-y-2">
                        {/* Track Order - Show for confirmed, processing, shipped, or delivered orders */}
                        {(['confirmed', 'processing', 'shipped', 'delivered'].includes(orderStatus.toLowerCase())) && (
                          <button 
                            onClick={() => {
                              if (order.awb_code) {
                                navigate('/track-order', { state: { awbCode: order.awb_code } });
                              } else {
                                // If no AWB code yet, still navigate to track order page
                                alert('Tracking information will be available soon. Your order is being processed.');
                              }
                            }} 
                            className="px-6 py-2 bg-black text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors flex items-center justify-center space-x-2"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                            </svg>
                            <span>Track Order</span>
                          </button>
                        )}
                        
                        {/* Cancel Order - Show for pending/confirmed orders */}
                        {(['pending', 'confirmed'].includes(orderStatus.toLowerCase())) && (
                          <button 
                            onClick={() => setCancellingOrderId(orderId)} 
                            className="px-6 py-2 bg-red-600 text-white text-sm font-medium rounded-full hover:bg-red-700 transition-colors"
                          >
                            Cancel Order
                          </button>
                        )}
                        
                        {/* Return/Exchange - Show for delivered orders */}
                        {orderStatus.toLowerCase() === 'delivered' && (
                          <>
                            <button className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors">
                              Return/Exchange
                            </button>
                            <button className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors">
                              Rate Product
                            </button>
                          </>
                        )}
                        
                        {/* View Details - Always show */}
                        <button
                          onClick={() => navigate(`/order/${orderId}`)}
                          className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
    <CancelOrderModal
  isOpen={cancellingOrderId !== null}
  orderData={orders.find(o => (o._id || o.id) === cancellingOrderId)}
  onClose={() => setCancellingOrderId(null)}
  onSuccess={handleCancelSuccess}
/>
    </>
  );
};

export default Order;