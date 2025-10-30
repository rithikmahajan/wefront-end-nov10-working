import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001/api';

const SizeChart = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  
  // State management
  // eslint-disable-next-line no-unused-vars
  const [product, setProduct] = useState(null);
  const [sizeChartData, setSizeChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unit, setUnit] = useState('cm'); // 'in' or 'cm'
  const [selectedSize, setSelectedSize] = useState(null);
  const [imageLoaded, setImageLoaded] = useState(false);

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
        console.log('Product data loaded:', productData);

        // Extract size chart data from product
        let imageUrl = null;
        let measurements = [];
        
        // Get image URL - check multiple possible locations
        if (productData.sizeChartImage?.url) {
          imageUrl = productData.sizeChartImage.url;
        } else if (productData.sizeChartImage && typeof productData.sizeChartImage === 'string') {
          imageUrl = productData.sizeChartImage;
        } else if (productData.sizeChart?.image?.url) {
          imageUrl = productData.sizeChart.image.url;
        } else if (productData.sizeChart?.image && typeof productData.sizeChart.image === 'string') {
          imageUrl = productData.sizeChart.image;
        }
        
        console.log('Size chart image URL:', imageUrl);
        
        // Get measurements from sizes array
        if (productData.sizes && Array.isArray(productData.sizes)) {
          console.log('Processing sizes:', productData.sizes);
          
          measurements = productData.sizes.map(sizeItem => {
            console.log('Size item:', sizeItem);
            
            // Create measurement object with all available fields
            const measurement = {
              size: sizeItem.size || sizeItem.name || 'N/A'
            };
            
            // Map all measurement fields
            const fields = [
              'toFitWaistCm', 'toFitWaistIn',
              'inseamLengthCm', 'inseamLengthIn',
              'chestCm', 'chestIn',
              'frontLengthCm', 'frontLengthIn',
              'acrossShoulderCm', 'acrossShoulderIn'
            ];
            
            fields.forEach(field => {
              if (sizeItem[field] !== undefined && sizeItem[field] !== null) {
                measurement[field] = sizeItem[field];
              }
            });
            
            console.log('Processed measurement:', measurement);
            return measurement;
          });
        }
        
        console.log('Final measurements array:', measurements);
        
        setSizeChartData({
          image: imageUrl,
          measurements: measurements,
          sizes: productData.sizes || []
        });

        setLoading(false);
      } catch (err) {
        console.error('Error fetching size chart:', err);
        setError(err.message || 'Failed to load size chart data');
        setLoading(false);
      }
    };

    fetchProductData();
  }, [productId]);

  // Get measurements based on selected unit
  const getMeasurementValue = (measurement, field) => {
    if (!measurement) return '-';
    
    // Map field names to backend field names based on unit
    // When unit is 'cm', use cm fields; when 'in', use in fields
    const fieldMapping = {
      'toFitWaist': unit === 'cm' ? 'toFitWaistCm' : 'toFitWaistIn',
      'inseamLength': unit === 'cm' ? 'inseamLengthCm' : 'inseamLengthIn',
      'chest': unit === 'cm' ? 'chestCm' : 'chestIn',
      'frontLength': unit === 'cm' ? 'frontLengthCm' : 'frontLengthIn',
      'acrossShoulder': unit === 'cm' ? 'acrossShoulderCm' : 'acrossShoulderIn'
    };
    
    const backendField = fieldMapping[field];
    
    // First try the exact backend field name
    if (measurement[backendField] !== undefined && measurement[backendField] !== null) {
      const value = parseFloat(measurement[backendField]);
      return isNaN(value) ? '-' : value.toFixed(1);
    }
    
    // Fallback: try camelCase without suffix
    const baseName = field.charAt(0).toLowerCase() + field.slice(1);
    if (measurement[baseName] !== undefined && measurement[baseName] !== null) {
      const value = parseFloat(measurement[baseName]);
      return isNaN(value) ? '-' : value.toFixed(1);
    }
    
    return '-';
  };

  // Get measurement fields from backend data
  const getMeasurementFields = () => {
    if (!sizeChartData?.measurements || sizeChartData.measurements.length === 0) {
      return [];
    }

    const firstMeasurement = sizeChartData.measurements[0];
    console.log('First measurement data:', firstMeasurement);
    console.log('Current unit:', unit);
    
    const fields = [];

    // Check which fields are available in the data and add them in order
    // to fit waist
    if (firstMeasurement.toFitWaistCm || firstMeasurement.toFitWaistIn) {
      fields.push({ 
        key: 'toFitWaist', 
        label: `to fit waist (${unit})` 
      });
    }
    
    // inseam length
    if (firstMeasurement.inseamLengthCm || firstMeasurement.inseamLengthIn) {
      fields.push({ 
        key: 'inseamLength', 
        label: `inseam length (${unit})` 
      });
    }
    
    // chest
    if (firstMeasurement.chestCm || firstMeasurement.chestIn) {
      fields.push({ 
        key: 'chest', 
        label: `chest (${unit})` 
      });
    }
    
    // front length
    if (firstMeasurement.frontLengthCm || firstMeasurement.frontLengthIn) {
      fields.push({ 
        key: 'frontLength', 
        label: `front length (${unit})` 
      });
    }
    
    // across shoulder
    if (firstMeasurement.acrossShoulderCm || firstMeasurement.acrossShoulderIn) {
      fields.push({ 
        key: 'acrossShoulder', 
        label: `across shoulder (${unit})` 
      });
    }

    console.log('Available measurement fields:', fields);
    return fields;
  };

  const measurementFields = getMeasurementFields();

  // Toggle unit
  const toggleUnit = (newUnit) => {
    setUnit(newUnit);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading size chart...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-8 max-w-md mx-4">
          <div className="text-center">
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
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      {/* Modal Overlay */}
      <div className="bg-white rounded-xl shadow-[0px_4px_120px_2px_rgba(0,0,0,0.25)] w-full max-w-[956px] max-h-[90vh] overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="relative bg-white px-6 py-5 border-b border-gray-100">
          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="absolute left-6 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          {/* Title */}
          <h1 className="text-xl font-medium text-center" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Size Guide
          </h1>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Content Area */}
          <div className="px-9 py-6">
            <div className="grid grid-cols-1 lg:grid-cols-[492px_1fr] gap-6">
                {/* Left Side - Size Table */}
                <div>
                  {/* Unit Toggle */}
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm text-black" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                      Select size in
                    </p>
                    <div className="bg-[#ededed] rounded-full p-0.5 flex items-center w-20">
                      <button
                        onClick={() => toggleUnit('in')}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                          unit === 'in' 
                            ? 'bg-black text-white border border-black' 
                            : 'bg-transparent text-black'
                        }`}
                        style={{ fontFamily: 'Montserrat, sans-serif' }}
                      >
                        in
                      </button>
                      <button
                        onClick={() => toggleUnit('cm')}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                          unit === 'cm' 
                            ? 'bg-black text-white border border-black' 
                            : 'bg-transparent text-black'
                        }`}
                        style={{ fontFamily: 'Montserrat, sans-serif' }}
                      >
                        cm
                      </button>
                    </div>
                  </div>

                  {/* Size Table */}
                  {sizeChartData?.measurements && sizeChartData.measurements.length > 0 ? (
                    <div className="border border-[#f2f2f2] overflow-x-auto">
                      {/* Table Header */}
                      <div className={`bg-black text-white grid h-11`} style={{
                        gridTemplateColumns: `80px repeat(${measurementFields.length}, minmax(100px, 1fr))`
                      }}>
                        <div className="px-4 py-3.5 text-xs font-semibold" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                          Size
                        </div>
                        {measurementFields.map((field) => (
                          <div key={field.key} className="px-2 py-3.5 text-xs font-semibold whitespace-nowrap" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                            {field.label}
                          </div>
                        ))}
                      </div>

                      {/* Table Rows */}
                      {sizeChartData.measurements.map((measurement, index) => (
                        <div
                          key={index}
                          className={`grid h-11 border-t border-[#f2f2f2] ${
                            selectedSize === measurement.size ? 'bg-[#f2f2f2]' : 'bg-white'
                          }`}
                          style={{
                            gridTemplateColumns: `80px repeat(${measurementFields.length}, minmax(100px, 1fr))`
                          }}
                        >
                          <div className="px-3 py-3 flex items-center">
                            <button
                              onClick={() => setSelectedSize(measurement.size)}
                              className="flex items-center space-x-3"
                            >
                              <div className={`w-3.5 h-3.5 rounded-full border border-black flex items-center justify-center ${
                                selectedSize === measurement.size ? 'bg-transparent' : 'bg-white'
                              }`}>
                                {selectedSize === measurement.size && (
                                  <div className="w-1.5 h-1.5 rounded-full bg-black"></div>
                                )}
                              </div>
                              <span className="text-base" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                                {measurement.size}
                              </span>
                            </button>
                          </div>
                          {measurementFields.map((field) => (
                            <div key={field.key} className="px-2 py-3 flex items-center justify-start text-base" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                              {getMeasurementValue(measurement, field.key)}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-gray-400 border border-[#f2f2f2] rounded-lg">
                      <p>No size measurements available</p>
                    </div>
                  )}
                </div>

                {/* Right Side - Reference Image */}
                <div className="bg-[#f2f2f2] flex items-center justify-center p-6 min-h-[320px] h-[320px] overflow-hidden">
                  {sizeChartData?.image && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      {!imageLoaded && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                        </div>
                      )}
                      <img
                        src={sizeChartData.image}
                        alt="Size Chart Reference"
                        className={`max-w-full max-h-full object-contain transition-opacity duration-300 ${
                          imageLoaded ? 'opacity-100' : 'opacity-0'
                        }`}
                        onLoad={() => setImageLoaded(true)}
                        onError={(e) => {
                          console.error('Image failed to load:', sizeChartData.image);
                          e.target.style.display = 'none';
                          setImageLoaded(false);
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SizeChart;
