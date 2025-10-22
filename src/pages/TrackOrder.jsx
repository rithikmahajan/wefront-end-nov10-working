import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { trackShipment } from '../services/orderService';

const TrackOrder = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [awbCode, setAwbCode] = useState('');
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Get AWB code from navigation state or URL params
  useEffect(() => {
    const stateAwbCode = location.state?.awbCode;
    const urlParams = new URLSearchParams(location.search);
    const paramAwbCode = urlParams.get('awb');
    
    if (stateAwbCode || paramAwbCode) {
      const code = stateAwbCode || paramAwbCode;
      setAwbCode(code);
      handleTrackOrder(code);
    }
  }, [location]);

  /**
   * Fetch tracking data from backend API
   */
  const handleTrackOrder = async (code = awbCode) => {
    if (!code || !code.trim()) {
      setError('Please enter a valid AWB/Tracking code');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log('🚚 Fetching tracking data for AWB:', code);
      const response = await trackShipment(code);
      
      console.log('✅ Tracking data received:', response);
      
      // Handle different response structures
      const data = response.data || response.tracking_data || response;
      setTrackingData(data);
      
    } catch (err) {
      console.error('❌ Failed to track shipment:', err);
      setError(
        err.response?.data?.message || 
        err.message || 
        'Failed to fetch tracking information. Please check your AWB code and try again.'
      );
      setTrackingData(null);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Format tracking activities into timeline steps
   */
  const formatTrackingSteps = () => {
    if (!trackingData || !trackingData.scans || trackingData.scans.length === 0) {
      return [];
    }

    return trackingData.scans.map((scan, index) => ({
      status: scan.current_status || scan.status,
      title: scan.activity || scan.current_status || 'Update',
      address: scan.location || scan.address || 'Location not available',
      date: scan.date || scan.timestamp,
      time: scan.time,
      isActive: index === trackingData.scans.length - 1, // Latest scan is active
      isCompleted: true
    }));
  };

  /**
   * Get product info from tracking data
   */
  const getProductInfo = () => {
    if (!trackingData) return null;

    return {
      name: trackingData.product_name || 'Order Item',
      description: trackingData.product_description || trackingData.courier_name || '',
      size: trackingData.product_size || '',
      image: trackingData.product_image || null,
      orderNumber: trackingData.order_id || trackingData.shipment_id || awbCode
    };
  };

  const orderSteps = formatTrackingSteps();
  const productInfo = getProductInfo();

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-md mx-auto">
        {/* Search Bar */}
        <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Track Your Order</h2>
          <div className="flex space-x-2">
            <input
              type="text"
              placeholder="Enter AWB/Tracking Code"
              value={awbCode}
              onChange={(e) => setAwbCode(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleTrackOrder()}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
            />
            <button
              onClick={() => handleTrackOrder()}
              disabled={loading}
              className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Tracking...' : 'Track'}
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
            <p className="text-gray-600">Fetching tracking information...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex items-start space-x-3">
              <svg className="w-6 h-6 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h3 className="text-red-800 font-semibold mb-1">Tracking Error</h3>
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Tracking Data Display */}
        {trackingData && !loading && (
          <>
            {/* Main Order Status Container */}
            <div className="bg-white rounded-lg shadow-lg mb-6">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="p-1 hover:bg-gray-100 rounded">
                  <svg xmlns="http://www.w3.org/2000/svg" width="9" height="13" viewBox="0 0 9 13" fill="none">
                    <path d="M7.6107 11.9875L1 6.49373L7.6107 1" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
                <div className="flex-1 text-center">
                  <p className="text-xs text-gray-500">AWB: {awbCode}</p>
                </div>
                <button onClick={() => navigate('/')} className="p-1 hover:bg-gray-100 rounded">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M19.5488 17.954C19.7602 18.1653 19.8789 18.452 19.8789 18.7509C19.8789 19.0497 19.7602 19.3364 19.5488 19.5477C19.3375 19.7591 19.0508 19.8778 18.752 19.8778C18.4531 19.8778 18.1664 19.7591 17.9551 19.5477L12.0029 13.5937L6.04883 19.5459C5.83748 19.7572 5.55084 19.8759 5.25195 19.8759C4.95307 19.8759 4.66642 19.7572 4.45508 19.5459C4.24373 19.3345 4.125 19.0479 4.125 18.749C4.125 18.4501 4.24373 18.1635 4.45508 17.9521L10.4091 11.9999L4.45695 6.04586C4.24561 5.83451 4.12688 5.54787 4.12688 5.24898C4.12688 4.9501 4.24561 4.66345 4.45695 4.45211C4.6683 4.24076 4.95494 4.12203 5.25383 4.12203C5.55271 4.12203 5.83936 4.24076 6.0507 4.45211L12.0029 10.4062L17.957 4.45117C18.1683 4.23983 18.4549 4.12109 18.7538 4.12109C19.0527 4.12109 19.3394 4.23983 19.5507 4.45117C19.762 4.66251 19.8808 4.94916 19.8808 5.24804C19.8808 5.54693 19.762 5.83358 19.5507 6.04492L13.5966 11.9999L19.5488 17.954Z" fill="#1A1A1A"/>
                  </svg>
                </button>
              </div>

              {/* Order Status Content */}
              <div className="p-6">
                {/* Package Icon and Status */}
                <div className="flex justify-center mb-6">
                  <div className="w-20 h-20 bg-gray-50 rounded-lg flex items-center justify-center">
                    <div className="text-gray-400">
                      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M9 1L5 5l4 4" />
                      </svg>
                    </div>
                  </div>
                </div>

                <h2 className="text-lg font-semibold text-center mb-2 text-gray-900">
                  {trackingData.current_status || 'Order Status'}
                </h2>
                
                {trackingData.etd && (
                  <p className="text-sm text-center text-gray-600 mb-6">
                    Expected Delivery: {trackingData.etd}
                  </p>
                )}

                {/* Status Timeline */}
                {orderSteps.length > 0 ? (
                  <div className="space-y-6">
                    {orderSteps.map((step, index) => (
                      <div key={index} className="flex items-start">
                        <div className="flex flex-col items-center mr-4">
                          <div className={`w-3 h-3 rounded-full border-2 ${
                            step.isCompleted 
                              ? 'bg-black border-black' 
                              : 'bg-white border-gray-300'
                          } ${step.isActive ? 'ring-4 ring-gray-200' : ''}`}></div>
                          {index < orderSteps.length - 1 && (
                            <div className="w-0.5 h-10 bg-gray-200 mt-2"></div>
                          )}
                        </div>
                        <div className="flex-1 pb-2">
                          <div className="flex justify-between items-start mb-1">
                            <h3 className={`font-medium text-sm ${
                              step.isActive ? 'text-black' : 'text-gray-900'
                            }`}>
                              {step.title}
                            </h3>
                            {step.time && (
                              <span className="text-xs text-gray-500">{step.time}</span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 leading-relaxed">
                            {step.address}
                          </p>
                          {step.date && (
                            <p className="text-xs text-gray-400 mt-1">{step.date}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No tracking information available yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Shipment Details Card */}
            {trackingData && (
              <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Shipment Details</h3>
                <div className="space-y-2 text-sm">
                  {trackingData.order_id && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Order ID:</span>
                      <span className="font-medium">{trackingData.order_id}</span>
                    </div>
                  )}
                  {trackingData.shipment_id && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Shipment ID:</span>
                      <span className="font-medium">{trackingData.shipment_id}</span>
                    </div>
                  )}
                  {trackingData.courier_name && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Courier:</span>
                      <span className="font-medium">{trackingData.courier_name}</span>
                    </div>
                  )}
                  {trackingData.awb_code && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">AWB Code:</span>
                      <span className="font-medium">{trackingData.awb_code}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* No Data State */}
        {!trackingData && !loading && !error && (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Track Your Order</h3>
            <p className="text-gray-600 text-sm">
              Enter your AWB/Tracking code above to see real-time tracking information
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrder;