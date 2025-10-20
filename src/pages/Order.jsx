import { useState, useEffect } from "react";
import CancelOrderModal from "../components/CancelOrderModal";
import { useNavigate } from "react-router";
import { getUserOrders, formatOrderStatus } from "../services/orderService";
import cartpic from "../assets/cartpic.png";

const Order = () => {

    
  const navigate = useNavigate();
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch user orders on component mount
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const userOrders = await getUserOrders();
        console.log('✅ Orders fetched:', userOrders);
        setOrders(userOrders || []);
      } catch (err) {
        console.error('❌ Failed to fetch orders:', err);
        setError(err.message || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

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
    
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Main White Container */}
        <div className="bg-white rounded-xl p-8 shadow-[0px_4px_16px_rgba(17,17,26,0.1),_0px_8px_24px_rgba(17,17,26,0.1),_0px_16px_56px_rgba(17,17,26,0.1)]">
          {/* Header */}
          <div className="flex items-center mb-8">
            <button onClick={() => navigate('/')} className="mr-4 p-2 hover:bg-gray-100 rounded-full transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-2xl font-semibold text-gray-900">Track Order</h1>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading your orders...</p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <p className="text-red-600 mb-4">{error}</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="px-6 py-2 bg-black text-white rounded-full hover:bg-gray-800"
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && orders.length === 0 && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <svg className="mx-auto h-24 w-24 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <p className="text-gray-600 mb-4">No orders yet</p>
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
                const status = formatOrderStatus(order.orderStatus || order.status || 'pending');
                const firstItem = order.items && order.items[0];
                
                return (
                  <div
                    key={order._id || order.id}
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
                          {getStatusIcon(order.orderStatus || order.status)}
                          <span className={`text-sm font-medium ${status.color}`}>
                            {status.label}
                          </span>
                        </div>

                        {/* Order Info */}
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          Order #{order.orderNumber || order._id?.substring(0, 8)}
                        </h3>
                        {firstItem && (
                          <>
                            <p className="text-gray-600 text-sm mb-1">
                              {firstItem.name}
                            </p>
                            <p className="text-gray-500 text-xs mb-1">
                              Size: {firstItem.size}
                            </p>
                          </>
                        )}
                        {order.items && order.items.length > 1 && (
                          <p className="text-gray-500 text-xs">
                            +{order.items.length - 1} more {order.items.length === 2 ? 'item' : 'items'}
                          </p>
                        )}
                        <p className="text-sm font-medium text-gray-900 mt-2">
                          Total: ₹ {order.totalAmount?.toFixed(2) || '0.00'}
                        </p>
                        {order.awb_code && (
                          <p className="text-xs text-gray-500 mt-1">
                            Tracking: {order.awb_code}
                          </p>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex-shrink-0 flex flex-col space-y-2">
                        {(order.orderStatus === 'delivered' || order.status === 'delivered') && (
                          <>
                            <button 
                              onClick={() => navigate('/track-order', { state: { awbCode: order.awb_code } })} 
                              className="px-6 py-2 bg-black text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors"
                            >
                              Track Order
                            </button>
                            <button className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-full transition-colors">
                              Return/Exchange
                            </button>
                            <button className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-full transition-colors">
                              Rate your product
                            </button>
                          </>
                        )}
                        
                        {(order.orderStatus === 'shipped' || order.orderStatus === 'confirmed' || order.orderStatus === 'processing' || order.status === 'processing') && (
                          <button 
                            onClick={() => navigate('/track-order', { state: { awbCode: order.awb_code } })} 
                            className="px-6 py-2 bg-black text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors"
                          >
                            Track Order
                          </button>
                        )}
                        
                        {(order.orderStatus === 'pending' || order.orderStatus === 'confirmed') && (
                          <button 
                            onClick={() => setCancellingOrderId(order._id || order.id)} 
                            className="px-6 py-2 bg-black text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors"
                          >
                            Cancel Request
                          </button>
                        )}
                        
                        <button
                          onClick={() => navigate(`/order/${order._id || order.id}`)}
                          className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-full transition-colors"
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
/>
    </>
  );
};

export default Order;