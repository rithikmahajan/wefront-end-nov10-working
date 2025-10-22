import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ExternalLink, Ruler } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001/api';

const SizeChart = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  
  // State management
  const [product, setProduct] = useState(null);
  const [sizeChartData, setSizeChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unit, setUnit] = useState('inches'); // 'inches' or 'cm'
  const [imageLoaded, setImageLoaded] = useState(false);

  const FIGMA_LINK = 'https://www.figma.com/design/IpSbkzNdQaSYHeyCNBefrh/YORAA--rithik-mahajan-final-screens-with-try-on--Copy-?node-id=7289-14577&t=OHgoCrWa82SdHteZ-4';

  // Fetch product data and size chart
  useEffect(() => {
    const fetchProductData = async () => {
      if (!productId) {
        setError('Product ID is required');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Fetch product details
        const productResponse = await fetch(`${API_BASE_URL}/products/${productId}`);
        
        if (!productResponse.ok) {
          throw new Error(`Failed to fetch product: ${productResponse.status}`);
        }

        const productData = await productResponse.json();
        setProduct(productData);

        // Fetch size chart data for the product
        const sizeChartResponse = await fetch(`${API_BASE_URL}/products/${productId}/size-chart`);
        
        if (sizeChartResponse.ok) {
          const sizeChartInfo = await sizeChartResponse.json();
          setSizeChartData(sizeChartInfo);
        } else {
          // If specific endpoint doesn't exist, extract from product data
          if (productData.sizeChart || productData.sizes) {
            setSizeChartData({
              image: productData.sizeChartImage?.url || productData.sizeChart?.image,
              measurements: productData.sizeChart?.measurements || extractMeasurementsFromSizes(productData.sizes),
              sizes: productData.sizes || []
            });
          }
        }

        setLoading(false);
      } catch (err) {
        console.error('Error fetching size chart:', err);
        setError(err.message || 'Failed to load size chart data');
        setLoading(false);
      }
    };

    fetchProductData();
  }, [productId]);

  // Extract measurements from sizes array if available
  const extractMeasurementsFromSizes = (sizes) => {
    if (!sizes || sizes.length === 0) return [];

    const measurements = [];
    sizes.forEach(size => {
      if (size.measurements) {
        measurements.push({
          size: size.size,
          ...size.measurements
        });
      }
    });

    return measurements;
  };

  // Get measurements based on selected unit
  const getMeasurementValue = (measurement, field) => {
    if (!measurement) return '-';
    
    // If unit is inches, look for inch fields first, then convert cm if available
    if (unit === 'inches') {
      // Map cm fields to inch fields
      const inchFieldMap = {
        'fitWaist': 'toFitWaistIn',
        'inseamLength': 'inseamLengthIn',
        'chest': 'chestIn',
        'frontLength': 'frontLengthIn',
        'acrossShoulder': 'acrossShoulderIn'
      };
      
      const inchField = inchFieldMap[field] || `${field}In`;
      
      if (measurement[inchField] !== undefined && measurement[inchField] !== null) {
        return parseFloat(measurement[inchField]).toFixed(1);
      }
      
      // Fall back to cm field and convert
      const cmField = `${field}Cm`;
      if (measurement[cmField] !== undefined && measurement[cmField] !== null) {
        return (parseFloat(measurement[cmField]) / 2.54).toFixed(1);
      }
    } else {
      // If unit is cm, look for cm fields first
      const cmField = `${field}Cm`;
      
      if (measurement[cmField] !== undefined && measurement[cmField] !== null) {
        return parseFloat(measurement[cmField]).toFixed(1);
      }
      
      // Fall back to inch field and convert
      const inchFieldMap = {
        'fitWaist': 'toFitWaistIn',
        'inseamLength': 'inseamLengthIn',
        'chest': 'chestIn',
        'frontLength': 'frontLengthIn',
        'acrossShoulder': 'acrossShoulderIn'
      };
      
      const inchField = inchFieldMap[field] || `${field}In`;
      
      if (measurement[inchField] !== undefined && measurement[inchField] !== null) {
        return (parseFloat(measurement[inchField]) * 2.54).toFixed(1);
      }
    }
    
    return '-';
  };

  // Define measurement fields based on Figma design
  const measurementFields = [
    { key: 'fitWaist', label: 'Fit Waist' },
    { key: 'inseamLength', label: 'Inseam Length' },
    { key: 'chest', label: 'Chest' },
    { key: 'frontLength', label: 'Front Length' },
    { key: 'acrossShoulder', label: 'Across Shoulder' }
  ];

  // Toggle unit
  const toggleUnit = () => {
    setUnit(prevUnit => prevUnit === 'inches' ? 'cm' : 'inches');
  };

  // Navigate to Figma design
  const openFigmaDesign = () => {
    window.open(FIGMA_LINK, '_blank', 'noopener,noreferrer');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading size chart...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Error Loading Size Chart</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">Size Guide</h1>
                {product && (
                  <p className="text-sm text-gray-600 mt-1">{product.name || product.title}</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {/* Unit Toggle */}
              <div className="flex items-center bg-gray-100 rounded-lg p-1">
                <button
                  onClick={toggleUnit}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    unit === 'inches' 
                      ? 'bg-white text-gray-900 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Inches
                </button>
                <button
                  onClick={toggleUnit}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    unit === 'cm' 
                      ? 'bg-white text-gray-900 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  CM
                </button>
              </div>

              {/* Figma Link */}
              <button
                onClick={openFigmaDesign}
                className="flex items-center space-x-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span className="text-sm font-medium">View Design</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Size Chart Image */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Ruler className="w-5 h-5 mr-2" />
              Reference Image
            </h2>
            <div className="relative bg-gray-100 rounded-lg overflow-hidden" style={{ minHeight: '400px' }}>
              {sizeChartData?.image ? (
                <>
                  {!imageLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                    </div>
                  )}
                  <img
                    src={sizeChartData.image}
                    alt="Size Chart Reference"
                    className={`w-full h-auto transition-opacity duration-300 ${
                      imageLoaded ? 'opacity-100' : 'opacity-0'
                    }`}
                    onLoad={() => setImageLoaded(true)}
                    onError={(e) => {
                      console.error('Image failed to load');
                      e.target.style.display = 'none';
                      setImageLoaded(false);
                    }}
                  />
                </>
              ) : product?.sizeChartImage?.url ? (
                <>
                  {!imageLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                    </div>
                  )}
                  <img
                    src={product.sizeChartImage.url}
                    alt="Size Chart Reference"
                    className={`w-full h-auto transition-opacity duration-300 ${
                      imageLoaded ? 'opacity-100' : 'opacity-0'
                    }`}
                    onLoad={() => setImageLoaded(true)}
                    onError={(e) => {
                      console.error('Image failed to load');
                      e.target.style.display = 'none';
                    }}
                  />
                </>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                  <Ruler className="w-16 h-16 mb-2" />
                  <p>No size chart image available</p>
                </div>
              )}
            </div>
          </div>

          {/* Size Measurements Table */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Measurements ({unit === 'inches' ? 'Inches' : 'Centimeters'})
            </h2>
            
            {sizeChartData?.measurements && sizeChartData.measurements.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-200 px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Size
                      </th>
                      {measurementFields.map(field => (
                        <th key={field.key} className="border border-gray-200 px-4 py-3 text-left text-sm font-semibold text-gray-900">
                          {field.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sizeChartData.measurements.map((measurement, index) => (
                      <tr key={index} className="hover:bg-gray-50 transition-colors">
                        <td className="border border-gray-200 px-4 py-3 text-sm font-medium text-gray-900">
                          {measurement.size}
                        </td>
                        {measurementFields.map(field => (
                          <td key={field.key} className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
                            {getMeasurementValue(measurement, field.key)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : sizeChartData?.sizes && sizeChartData.sizes.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-200 px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Size
                      </th>
                      <th className="border border-gray-200 px-4 py-3 text-left text-sm font-semibold text-gray-900">
                        Stock
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sizeChartData.sizes.map((size, index) => (
                      <tr key={index} className="hover:bg-gray-50 transition-colors">
                        <td className="border border-gray-200 px-4 py-3 text-sm font-medium text-gray-900">
                          {size.size}
                        </td>
                        <td className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
                          {size.stock > 0 ? (
                            <span className="text-green-600 font-medium">In Stock ({size.stock})</span>
                          ) : (
                            <span className="text-red-600 font-medium">Out of Stock</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <p>No size measurements available for this product</p>
              </div>
            )}

            {/* Size Guide Tips */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="text-sm font-semibold text-gray-900 mb-2">📏 Measurement Tips</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Measure yourself while wearing light clothing</li>
                <li>• Keep the tape measure parallel to the floor</li>
                <li>• Take measurements at the fullest part of each area</li>
                <li>• If between sizes, we recommend sizing up</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Additional Product Information */}
        {product && (
          <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-600">Product Name</p>
                <p className="text-base font-medium text-gray-900">{product.name || product.title}</p>
              </div>
              {product.category && (
                <div>
                  <p className="text-sm text-gray-600">Category</p>
                  <p className="text-base font-medium text-gray-900">{product.category}</p>
                </div>
              )}
              {product.brand && (
                <div>
                  <p className="text-sm text-gray-600">Brand</p>
                  <p className="text-base font-medium text-gray-900">{product.brand}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SizeChart;
