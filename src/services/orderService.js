/**
 * Order Service
 * Handles order creation, tracking, and management
 */

import { orderAPI } from './apiEndpoints';
import api from './api';

/**
 * Get all user orders
 * @returns {Promise<Array>} - List of orders
 */
export const getUserOrders = async () => {
  try {
    console.log('📦 Fetching user orders...');
    const response = await orderAPI.getAll();
    console.log('✅ Orders fetched:', response.data);
    
    // Handle different response structures
    if (response.data.data) {
      return response.data.data;
    }
    if (response.data.orders) {
      return response.data.orders;
    }
    return response.data;
  } catch (error) {
    console.error('❌ Failed to fetch orders:', error);
    throw error;
  }
};

/**
 * Get order by ID
 * @param {string} orderId - Order ID
 * @returns {Promise<Object>} - Order details
 */
export const getOrderById = async (orderId) => {
  try {
    console.log('📦 Fetching order:', orderId);
    const response = await orderAPI.getById(orderId);
    console.log('✅ Order fetched:', response.data);
    
    if (response.data.data) {
      return response.data.data;
    }
    if (response.data.order) {
      return response.data.order;
    }
    return response.data;
  } catch (error) {
    console.error('❌ Failed to fetch order:', error);
    throw error;
  }
};

/**
 * Track shipment by AWB code
 * @param {string} awbCode - AWB tracking code
 * @returns {Promise<Object>} - Shipment tracking details
 */
export const trackShipment = async (awbCode) => {
  try {
    console.log('🚚 Tracking shipment:', awbCode);
    const response = await api.get(`/orders/track/${awbCode}`);
    console.log('✅ Tracking data:', response.data);
    
    return response.data;
  } catch (error) {
    console.error('❌ Failed to track shipment:', error);
    throw error;
  }
};

/**
 * Cancel order
 * UPDATED: Now matches backend endpoint POST /orders/cancel/:order_id
 * @param {string} orderId - Order ID
 * @param {string} reason - Optional cancellation reason
 * @returns {Promise<Object>} - Cancellation result
 */
export const cancelOrder = async (orderId, reason = null) => {
  try {
    console.log('❌ Cancelling order:', orderId, 'Reason:', reason);
    
    // Pass reason in request body to match backend expectations
    const response = await orderAPI.cancel(orderId, { reason });
    
    console.log('✅ Order cancelled:', response.data);
    
    // Handle different response structures
    if (response.data && response.data.message) {
      return {
        success: true,
        message: response.data.message,
        order: response.data.order
      };
    }
    
    return response.data;
  } catch (error) {
    console.error('❌ Failed to cancel order:', error);
    
    // Handle specific error cases from backend
    if (error.response) {
      const errorMessage = error.response.data?.error || 'Failed to cancel order';
      throw new Error(errorMessage);
    }
    
    throw new Error('Network error - please try again');
  }
};

/**
 * Request return/exchange
 * @param {string} orderId - Order ID
 * @param {Object} returnData - Return/exchange details
 * @returns {Promise<Object>} - Return request result
 */
export const requestReturn = async (orderId, returnData) => {
  try {
    console.log('🔄 Requesting return for order:', orderId, returnData);
    const response = await api.post(`/orders/${orderId}/return`, returnData);
    console.log('✅ Return requested:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to request return:', error);
    throw error;
  }
};

/**
 * Format order status for display
 * @param {string} status - Order status from backend
 * @returns {Object} - Formatted status with color and icon
 */
export const formatOrderStatus = (status) => {
  const statusMap = {
    'pending': {
      label: 'Order Pending',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      icon: '⏳'
    },
    'confirmed': {
      label: 'Order Confirmed',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      icon: '✓'
    },
    'processing': {
      label: 'Order Processing',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      icon: '⚙️'
    },
    'shipped': {
      label: 'Shipped',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      icon: '📦'
    },
    'out_for_delivery': {
      label: 'Out for Delivery',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      icon: '🚚'
    },
    'delivered': {
      label: 'Delivered',
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      icon: '✅'
    },
    'cancelled': {
      label: 'Cancelled',
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      icon: '❌'
    },
    'returned': {
      label: 'Returned',
      color: 'text-gray-600',
      bgColor: 'bg-gray-100',
      icon: '↩️'
    }
  };

  return statusMap[status.toLowerCase()] || statusMap['pending'];
};

/**
 * Format shipment status for display
 * @param {string} status - Shipment status from Shiprocket
 * @returns {Object} - Formatted status
 */
export const formatShipmentStatus = (status) => {
  const statusMap = {
    'NEW': { label: 'Order Placed', color: 'text-blue-600' },
    'AWB Assigned': { label: 'AWB Assigned', color: 'text-blue-600' },
    'Picked Up': { label: 'Picked Up', color: 'text-purple-600' },
    'In Transit': { label: 'In Transit', color: 'text-orange-600' },
    'Out for Delivery': { label: 'Out for Delivery', color: 'text-orange-600' },
    'Delivered': { label: 'Delivered', color: 'text-green-600' },
    'RTO': { label: 'Return to Origin', color: 'text-red-600' },
    'Cancelled': { label: 'Cancelled', color: 'text-red-600' }
  };

  return statusMap[status] || { label: status, color: 'text-gray-600' };
};

export default {
  getUserOrders,
  getOrderById,
  trackShipment,
  cancelOrder,
  requestReturn,
  formatOrderStatus,
  formatShipmentStatus
};
