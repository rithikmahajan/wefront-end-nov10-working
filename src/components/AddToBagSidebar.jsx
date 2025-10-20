import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { ChevronLeft } from 'lucide-react';

/**
 * AddToBagSidebar Component
 * Sidebar for adding wishlist items to cart with size and quantity selection
 * Based on Figma design: node-id=4253-12784
 */
const AddToBagSidebar = ({ isOpen, onClose, product, onAddToCart }) => {
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedQuantity, setSelectedQuantity] = useState(4); // Default quantity 4 as per Figma
  const [isAdding, setIsAdding] = useState(false);
  const [availableSizes, setAvailableSizes] = useState([]);
  const [showSizeChart, setShowSizeChart] = useState(false);

  // Parse product data to extract sizes and pricing
  useEffect(() => {
    if (!product) return;

    // Get product details from the nested structure
    const productData = product.item || product.itemId || product.product || product;
    
    console.log('📦 Product data for sidebar:', productData);

    // Extract available sizes from product
    let sizes = [];
    if (productData.sizes && Array.isArray(productData.sizes)) {
      sizes = productData.sizes.map(size => ({
        label: size.size || size.label || size.name,
        value: size.size || size.value,
        sku: size.sku || size.SKU,
        inStock: size.inStock !== false && size.quantity > 0,
        price: size.pricing?.salePrice || size.pricing?.regularPrice || size.price || productData.price
      }));
    } else {
      // If no sizes array, create default sizes
      sizes = [
        { label: 'S', value: 'S', sku: `${productData._id}-S`, inStock: true },
        { label: 'M', value: 'M', sku: `${productData._id}-M`, inStock: true },
        { label: 'L', value: 'L', sku: `${productData._id}-L`, inStock: true },
        { label: 'XL', value: 'XL', sku: `${productData._id}-XL`, inStock: true },
      ];
    }

    setAvailableSizes(sizes);
    
    // Select first available size by default
    const firstAvailable = sizes.find(s => s.inStock);
    if (firstAvailable) {
      setSelectedSize(firstAvailable);
    }
  }, [product]);

  const handleAddToCart = async () => {
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }

    if (selectedQuantity < 1) {
      alert('Please select a quantity');
      return;
    }

    setIsAdding(true);
    try {
      const productData = product.item || product.itemId || product.product || product;
      
      await onAddToCart({
        itemId: productData._id,
        size: selectedSize.value,
        sku: selectedSize.sku,
        quantity: selectedQuantity,
        wishlistItemId: product._id // Pass wishlist item ID for removal after adding
      });
      
      // Close sidebar after successful add
      onClose();
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert(error.message || 'Failed to add to cart');
    } finally {
      setIsAdding(false);
    }
  };

  // Don't render if not open or no product
  if (!isOpen || !product) return null;

  const productData = product.item || product.itemId || product.product || product;
  const productName = productData.name || productData.itemName || productData.title;
  const productPrice = productData.price || selectedSize?.price || 0;
  
  // Get product image and ensure it has a valid URL
  let productImage = productData.image || productData.images?.[0] || productData.thumbnail;
  
  // Convert to string if it's an object or array
  if (productImage && typeof productImage === 'object') {
    if (Array.isArray(productImage)) {
      productImage = productImage[0];
    } else if (productImage.url) {
      productImage = productImage.url;
    } else if (productImage.src) {
      productImage = productImage.src;
    }
  }
  
  // Ensure it's a string before checking
  if (typeof productImage === 'string') {
    // If image exists but doesn't start with http/https, add https://
    if (!productImage.startsWith('http://') && !productImage.startsWith('https://')) {
      // If it looks like a placeholder URL, add https://
      if (productImage.includes('placeholder.com') || productImage.includes('via.placeholder')) {
        productImage = 'https://' + productImage;
      }
    }
  }
  
  // Final fallback to placeholder
  if (!productImage || typeof productImage !== 'string') {
    productImage = 'https://via.placeholder.com/154x154?text=No+Image';
  }
  
  const productCategory = productData.category?.name || productData.categoryName || 'Product';

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black transition-opacity duration-300 z-40 ${
          isOpen ? 'opacity-50' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <div 
        className={`fixed right-0 top-0 h-full w-full sm:w-[473px] bg-white shadow-[0px_4px_120px_2px_rgba(0,0,0,0.25)] rounded-l-xl overflow-y-auto transition-transform duration-300 z-50 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white z-10 border-b border-gray-100">
          <div className="flex items-center justify-between px-5 py-5">
            <button
              onClick={onClose}
              className="flex items-center gap-2 text-gray-600 hover:text-black transition-colors"
            >
              <ChevronLeft size={24} />
            </button>
            
            <h2 className="text-xl font-semibold tracking-tight text-center flex-1">
              Add to bag
            </h2>
            
            <div className="w-6" /> {/* Spacer for centering */}
          </div>
        </div>

        {/* Product Info */}
        <div className="border-b border-gray-200 p-6">
          <div className="flex gap-4">
            {/* Product Image */}
            <div className="w-[154px] h-[154px] flex-shrink-0">
              <img
                src={productImage}
                alt={productName}
                className="w-full h-full object-cover rounded-lg"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/154x154?text=No+Image';
                }}
              />
            </div>

            {/* Product Details */}
            <div className="flex-1 flex flex-col justify-between text-sm">
              <div>
                <p className="font-medium text-black leading-tight mb-1">
                  {productName}
                </p>
                <p className="text-[#767676] text-sm mb-2">
                  {productCategory}
                </p>
                <p className="text-black font-medium">
                  Rs {productPrice.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quantity Selector */}
        <div className="px-9 py-6 border-b border-gray-100">
          <h3 className="text-xl font-medium text-center mb-6">Quantity</h3>
          
          <div className="flex flex-wrap gap-2.5 justify-center">
            <button
              onClick={() => setSelectedQuantity(null)}
              className={`px-4 py-4 rounded border text-base transition-all min-w-[70px] ${
                selectedQuantity === null
                  ? 'border-gray-200 bg-[#f6f6f6] text-[#bababa]'
                  : 'border-gray-200 bg-[#f6f6f6] text-[#bababa] hover:border-gray-300'
              }`}
            >
              Remove
            </button>
            
            {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
              <button
                key={num}
                onClick={() => setSelectedQuantity(num)}
                className={`px-4 py-4 rounded border text-base transition-all min-w-[50px] ${
                  selectedQuantity === num
                    ? 'border-black bg-white text-black'
                    : 'border-gray-200 bg-[#f6f6f6] text-[#bababa] hover:border-gray-300'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        {/* Size Selector */}
        <div className="px-9 py-6">
          <h3 className="text-xl font-medium text-center mb-6">Size</h3>
          
          <div className="flex flex-wrap gap-2.5 justify-center mb-4">
            {availableSizes.map((size) => (
              <button
                key={size.value}
                onClick={() => size.inStock && setSelectedSize(size)}
                disabled={!size.inStock}
                className={`px-4 py-4 rounded border text-base transition-all min-w-[140px] ${
                  selectedSize?.value === size.value
                    ? 'border-black bg-white text-black'
                    : size.inStock
                    ? 'border-gray-200 bg-white text-black hover:border-gray-300'
                    : 'border-gray-200 bg-[#f6f6f6] text-[#bababa] cursor-not-allowed opacity-50'
                }`}
              >
                {size.label}
              </button>
            ))}
          </div>

          <div className="text-center">
            <button
              onClick={() => setShowSizeChart(!showSizeChart)}
              className="text-sm font-medium text-black underline hover:no-underline"
            >
              Size Chart
            </button>
          </div>
        </div>

        {/* Size Chart (if shown) */}
        {showSizeChart && (
          <div className="px-9 pb-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium mb-3">Size Guide</h4>
              <div className="text-sm text-gray-600 space-y-2">
                <p>• S: Chest 36-38&quot;</p>
                <p>• M: Chest 38-40&quot;</p>
                <p>• L: Chest 40-42&quot;</p>
                <p>• XL: Chest 42-44&quot;</p>
              </div>
            </div>
          </div>
        )}

        {/* Add to Bag Button */}
        <div className="sticky bottom-0 bg-white px-9 py-6 border-t border-gray-100">
          <button
            onClick={handleAddToCart}
            disabled={isAdding || !selectedSize || !selectedQuantity}
            className={`w-full py-4 rounded-full text-base font-medium transition-all ${
              isAdding || !selectedSize || !selectedQuantity
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-black text-white hover:bg-gray-800'
            }`}
          >
            {isAdding ? (
              <span className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Adding...
              </span>
            ) : (
              'Move to Bag'
            )}
          </button>
        </div>
      </div>
    </>
  );
};

AddToBagSidebar.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  product: PropTypes.object,
  onAddToCart: PropTypes.func.isRequired,
};

export default AddToBagSidebar;
