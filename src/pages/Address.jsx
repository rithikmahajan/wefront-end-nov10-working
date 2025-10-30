import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import cartpic from "../assets/cartpic.png";
import { promoAPI, orderAPI, cartAPI } from '../services/apiEndpoints';
import { processPayment } from '../services/paymentService';
import { isAuthenticated } from '../services/sessionService';
import { getAllAddresses, createAddress, updateAddress, setDefaultAddress, deleteAddress } from '../services/addressService';
import Checkbox from '../components/ui/Checkbox';

const Address = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Get cart data from navigation state
  const [cartItems, setCartItems] = useState([]);
  const [subtotal, setSubtotal] = useState(0);

  useEffect(() => {
    // Check if cart data was passed from Cart page or Login page
    if (location.state?.cartItems && location.state?.subtotal !== undefined) {
      setCartItems(location.state.cartItems);
      
      // Log full cart item structure for debugging
      console.log('🔍 FULL CART ITEM DATA:', JSON.stringify(location.state.cartItems[0], null, 2));
      
      // Calculate subtotal from cart items (don't trust passed subtotal if it's invalid)
      const calculatedSubtotal = location.state.cartItems.reduce((sum, item) => {
        // Try multiple price fields to find the correct one
        const price = parseFloat(item.sale_price || item.salePrice || item.price || item.finalPrice || item.productPrice || 0);
        const quantity = parseInt(item.quantity || 1);
        
        console.log('🔍 Item Details:');
        console.log('   Name:', item.name || item.productName || 'Unknown');
        console.log('   sale_price:', item.sale_price);
        console.log('   salePrice:', item.salePrice);
        console.log('   price:', item.price);
        console.log('   finalPrice:', item.finalPrice);
        console.log('   productPrice:', item.productPrice);
        console.log('   ✅ Using price:', price);
        console.log('   Quantity:', quantity);
        console.log('   Subtotal:', price * quantity);
        
        return sum + (price * quantity);
      }, 0);
      
      // Always use calculated subtotal for safety
      setSubtotal(calculatedSubtotal);
      
      console.log('💰 Cart data received:');
      console.log('   Passed Subtotal:', location.state.subtotal);
      console.log('   Calculated Subtotal:', calculatedSubtotal);
      console.log('   Using Subtotal:', calculatedSubtotal);
      console.log('   Cart Items:', location.state.cartItems);
      
      // Restore saved form data if returning from login
      if (location.state?.savedFormData) {
        console.log('✅ Restoring saved form data from login redirect');
        setFormData(location.state.savedFormData);
      }
      
      // Restore promo code if any
      if (location.state?.savedPromo) {
        setSelectedPromo(location.state.savedPromo);
        setDiscount(location.state.savedDiscount || 0);
      }
      
      // Auto-submit payment if returning from login
      if (location.state?.autoSubmit && isAuthenticated()) {
        console.log('✅ Auto-submitting order after successful login...');
        
        // Wait a bit for state to settle, then trigger form submission
        setTimeout(() => {
          const form = document.querySelector('form');
          if (form) {
            form.requestSubmit();
          }
        }, 100);
      }
    } else {
      // If no data passed, redirect back to cart
      console.warn('⚠️ No cart data found, redirecting to cart page');
      navigate('/cart');
    }
  }, [location.state, navigate]);

  // Recalculate subtotal from cart items if it becomes invalid
  useEffect(() => {
    if (cartItems && cartItems.length > 0 && subtotal === 0) {
      const calculatedSubtotal = cartItems.reduce((sum, item) => {
        // Try multiple price fields to find the correct one
        const price = parseFloat(item.sale_price || item.price || item.finalPrice || 0);
        const quantity = parseInt(item.quantity || 1);
        return sum + (price * quantity);
      }, 0);
      
      console.log('🔄 Recalculated subtotal:', calculatedSubtotal);
      setSubtotal(calculatedSubtotal);
    }
  }, [cartItems, subtotal]);

  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    firstName: '',
    lastName: '',
    address: '',
    apartment: '',
    city: '',
    state: '',
    pin: '',
    country: '',
    deliveryType: 'free',
    sameAsDelivery: true,
    saveToProfile: false,
    agreeToTerms: false
  });

  const [showPromo, setShowPromo] = useState(false);
  const [promoCodes, setPromoCodes] = useState([]);
  const [loadingPromos, setLoadingPromos] = useState(false);
  const [selectedPromo, setSelectedPromo] = useState(null);
  const [promoInput, setPromoInput] = useState('');
  const [discount, setDiscount] = useState(0);
  const [placingOrder, setPlacingOrder] = useState(false);

  // Saved addresses state
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showAddNewAddress, setShowAddNewAddress] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null); // Track which address is being edited

  // Order summary state
  const [orderSummary, setOrderSummary] = useState({
    subtotal: 0,
    shipping: 0,
    tax: 0,
    discount: 0,
    total: 0
  });
  const [deliveryEstimate, setDeliveryEstimate] = useState({
    estimatedDelivery: 'Mon, 27 Mar - Wed, 12 Apr',
    minDays: 5,
    maxDays: 15
  });
  const [loadingSummary, setLoadingSummary] = useState(false);

  // Fetch available promo codes
  useEffect(() => {
    const fetchPromoCodes = async () => {
      try {
        setLoadingPromos(true);
        const response = await promoAPI.getAvailable();
        console.log('✅ Promo codes fetched from backend:', response.data);
        setPromoCodes(response.data.data || response.data || []);
      } catch (error) {
        console.warn('⚠️ Promo codes endpoint not available:', error.message);
        // Don't show error to user - promo codes are optional
        setPromoCodes([]);
      } finally {
        setLoadingPromos(false);
      }
    };

    fetchPromoCodes();
  }, []);

  // Fetch saved addresses
  useEffect(() => {
    const fetchSavedAddresses = async () => {
      if (!isAuthenticated()) {
        console.log('ℹ️ User not authenticated, skipping address fetch');
        setLoadingAddresses(false);
        setShowAddNewAddress(true);
        return;
      }

      try {
        setLoadingAddresses(true);
        const addresses = await getAllAddresses();
        console.log('✅ Saved addresses fetched:', addresses);
        setSavedAddresses(addresses || []);
        
        // Auto-select default address or first address
        // Backend uses type='current' instead of isDefault
        if (addresses && addresses.length > 0) {
          const defaultAddr = addresses.find(addr => addr.type === 'current') || addresses[0];
          setSelectedAddressId(defaultAddr._id || defaultAddr.id);
          
          // Pre-fill form with selected address (including email!)
          if (defaultAddr) {
            setFormData(prev => ({
              ...prev,
              firstName: defaultAddr.firstName || '',
              lastName: defaultAddr.lastName || '',
              email: defaultAddr.email || prev.email || '', // Added email!
              address: defaultAddr.address || '',
              apartment: defaultAddr.apartment || '',
              city: defaultAddr.city || '',
              state: defaultAddr.state || '',
              pin: defaultAddr.pin || defaultAddr.pinCode || '',
              country: defaultAddr.country || '',
              phone: defaultAddr.phone || defaultAddr.phoneNumber || ''
            }));
            console.log('✅ Auto-selected address and populated form:', defaultAddr);
          }
        } else {
          setShowAddNewAddress(true);
        }
      } catch (error) {
        console.error('❌ Failed to fetch saved addresses:', error);
        setShowAddNewAddress(true);
      } finally {
        setLoadingAddresses(false);
      }
    };

    fetchSavedAddresses();
  }, []);

  // Fetch order summary and delivery estimate
  useEffect(() => {
    const fetchOrderSummary = async () => {
      if (!cartItems || cartItems.length === 0) {
        console.log('⏭️ Skipping order summary calculation - cart is empty');
        return;
      }

      try {
        setLoadingSummary(true);
        
        console.log('📦 Calculating order summary for', cartItems.length, 'items');
        
        // Prepare cart items for API
        const items = cartItems.map(item => ({
          productId: item.id || item.productId || item.itemId,
          quantity: item.quantity || 1,
          size: item.size,
          sku: item.sku
        }));

        // Calculate order summary
        const summaryResponse = await orderAPI.calculateSummary({
          items,
          pinCode: formData.pin || undefined,
          promoCode: selectedPromo?.code || selectedPromo || undefined
        });

        console.log('✅ Order summary fetched:', summaryResponse.data);
        
        if (summaryResponse.data) {
          const summary = summaryResponse.data.data || summaryResponse.data;
          setOrderSummary({
            subtotal: summary.subtotal || subtotal,
            shipping: summary.shipping || 0,
            tax: summary.tax || 0,
            discount: summary.discount || discount,
            total: summary.total || (subtotal - discount)
          });
          
          // Update discount state if changed
          if (summary.discount !== undefined) {
            setDiscount(summary.discount);
          }
        }

        // Fetch delivery estimate if PIN code is available
        if (formData.pin && formData.pin.length >= 6) {
          try {
            const deliveryResponse = await orderAPI.getDeliveryEstimate({
              pinCode: formData.pin,
              items
            });

            console.log('✅ Delivery estimate fetched:', deliveryResponse.data);
            
            if (deliveryResponse.data) {
              const estimate = deliveryResponse.data.data || deliveryResponse.data;
              setDeliveryEstimate({
                estimatedDelivery: estimate.estimatedDelivery || estimate.deliveryDate || 'Mon, 27 Mar - Wed, 12 Apr',
                minDays: estimate.minDays || 5,
                maxDays: estimate.maxDays || 15
              });
            }
          } catch (deliveryError) {
            console.warn('⚠️ Delivery estimate not available:', deliveryError.message);
            // Keep default delivery estimate
          }
        }
      } catch (error) {
        console.warn('⚠️ Order summary endpoint not available:', error.message);
        // Fallback to client-side calculation
        setOrderSummary({
          subtotal: subtotal,
          shipping: 0,
          tax: 0,
          discount: discount,
          total: subtotal - discount
        });
      } finally {
        setLoadingSummary(false);
      }
    };

    fetchOrderSummary();
  }, [cartItems, selectedPromo, formData.pin, subtotal, discount]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Handle saveToProfile checkbox - save address immediately when checked
    if (name === 'saveToProfile' && checked && isAuthenticated()) {
      handleSaveAddressToProfile();
    }
  };

  // Save address to profile when checkbox is checked
  const handleSaveAddressToProfile = async () => {
    try {
      // Validate required fields
      const requiredFields = ['firstName', 'lastName', 'address', 'city', 'state', 'pin', 'country', 'phone'];
      const missingFields = requiredFields.filter(field => !formData[field] || formData[field].trim() === '');
      
      if (missingFields.length > 0) {
        console.log(`⚠️ Please fill in all required fields: ${missingFields.join(', ')}`);
        // Uncheck the saveToProfile checkbox
        setFormData(prev => ({ ...prev, saveToProfile: false }));
        return;
      }

      // Show loading state
      console.log('💾 Saving address to profile...');

      const newAddress = await createAddress({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        apartment: formData.apartment,
        city: formData.city,
        state: formData.state,
        pin: formData.pin,
        country: formData.country,
        type: savedAddresses.length === 0 ? 'current' : 'new',
        isDefault: savedAddresses.length === 0
      });

      console.log('✅ Address saved successfully:', newAddress);

      // Refresh saved addresses list
      const updatedAddresses = await getAllAddresses();
      setSavedAddresses(updatedAddresses);

      // Select the newly saved address
      const newAddressId = newAddress._id || newAddress.id;
      setSelectedAddressId(newAddressId);
      setShowAddNewAddress(false);

    } catch (error) {
      console.error('❌ Failed to save address:', error);
      console.log('Error:', error.response?.data?.message || 'Failed to save address. Please try again.');
      // Uncheck the saveToProfile checkbox on error
      setFormData(prev => ({ ...prev, saveToProfile: false }));
    }
  };

  // Handle saved address selection
  const handleSelectSavedAddress = (addressId) => {
    setSelectedAddressId(addressId);
    const selectedAddr = savedAddresses.find(addr => (addr._id || addr.id) === addressId);
    
    if (selectedAddr) {
      setFormData(prev => ({
        ...prev,
        firstName: selectedAddr.firstName || '',
        lastName: selectedAddr.lastName || '',
        email: selectedAddr.email || '',
        address: selectedAddr.address || '',
        apartment: selectedAddr.apartment || '',
        city: selectedAddr.city || '',
        state: selectedAddr.state || '',
        pin: selectedAddr.pin || selectedAddr.pinCode || '',
        country: selectedAddr.country || '',
        phone: selectedAddr.phone || selectedAddr.phoneNumber || ''
      }));
      setShowAddNewAddress(false);
      setEditingAddress(null); // Clear edit mode when selecting
    }
  };

  // Handle edit address
  const handleEditAddress = (address) => {
    setEditingAddress(address);
    setShowAddNewAddress(true);
    setSelectedAddressId(null); // Deselect current address
    
    // Pre-fill form with address data
    setFormData(prev => ({
      ...prev,
      firstName: address.firstName || '',
      lastName: address.lastName || '',
      email: address.email || '',
      address: address.address || '',
      apartment: address.apartment || '',
      city: address.city || '',
      state: address.state || '',
      pin: address.pin || address.pinCode || '',
      country: address.country || '',
      phone: address.phone || address.phoneNumber || ''
    }));
  };

  // Handle add new address
  const handleAddNewAddress = () => {
    setSelectedAddressId(null);
    setShowAddNewAddress(true);
    setFormData(prev => ({
      ...prev,
      firstName: '',
      lastName: '',
      address: '',
      apartment: '',
      city: '',
      state: '',
      pin: '',
      country: '',
      phone: ''
    }));
  };

  // Handle delete address
  const handleDeleteAddress = async (addressId) => {
    if (!window.confirm('Are you sure you want to delete this address?')) {
      return;
    }

    try {
      await deleteAddress(addressId);
      console.log('✅ Address deleted');
      
      // Refresh addresses list
      const updatedAddresses = savedAddresses.filter(addr => (addr._id || addr.id) !== addressId);
      setSavedAddresses(updatedAddresses);
      
      // If deleted address was selected, show add new address form
      if (selectedAddressId === addressId) {
        if (updatedAddresses.length > 0) {
          handleSelectSavedAddress(updatedAddresses[0]._id || updatedAddresses[0].id);
        } else {
          handleAddNewAddress();
        }
      }
    } catch (error) {
      console.error('❌ Failed to delete address:', error);
      console.log('Error: Failed to delete address. Please try again.');
    }
  };

  // Handle set as default
  const handleSetDefaultAddress = async (addressId) => {
    try {
      await setDefaultAddress(addressId);
      console.log('✅ Default address updated');
      
      // Update local state - Backend uses type='current' instead of isDefault
      setSavedAddresses(prev => prev.map(addr => ({
        ...addr,
        type: (addr._id || addr.id) === addressId ? 'current' : 'new',
        isDefault: (addr._id || addr.id) === addressId // Keep for compatibility
      })));
    } catch (error) {
      console.error('❌ Failed to set default address:', error);
      console.log('Error: Failed to set default address. Please try again.');
    }
  };

  // Handle save new address (or update existing)
  const handleSaveNewAddress = async () => {
    // Validate required fields
    if (!formData.firstName || !formData.lastName || !formData.address || 
        !formData.city || !formData.pin || !formData.country || !formData.phone) {
      console.log('⚠️ Please fill in all required fields');
      return;
    }

    // Check authentication
    if (!isAuthenticated()) {
      console.log('⚠️ Please login to save addresses');
      return;
    }

    try {
      const addressData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        apartment: formData.apartment,
        city: formData.city,
        state: formData.state,
        pin: formData.pin,
        country: formData.country,
        type: savedAddresses.length === 0 ? 'current' : 'new',
        isDefault: savedAddresses.length === 0
      };

      let savedAddress;
      
      if (editingAddress) {
        // Update existing address
        const addressId = editingAddress._id || editingAddress.id;
        savedAddress = await updateAddress(addressId, addressData);
        console.log('✅ Address updated:', savedAddress);
        
        // Update in saved addresses list
        setSavedAddresses(prev => prev.map(addr => 
          (addr._id || addr.id) === addressId 
            ? { ...savedAddress, _id: addressId }
            : addr
        ));
        
        console.log('✅ Address updated successfully!');
      } else {
        // Create new address
        savedAddress = await createAddress(addressData);
        console.log('✅ Address saved:', savedAddress);
        
        // Add to saved addresses list
        const addressWithId = { ...savedAddress, _id: savedAddress._id || savedAddress.id };
        setSavedAddresses(prev => [...prev, addressWithId]);
        
        console.log('✅ Address saved successfully!');
      }
      
      // Select the saved/updated address
      const addressId = savedAddress._id || savedAddress.id || editingAddress?._id || editingAddress?.id;
      setSelectedAddressId(addressId);
      setShowAddNewAddress(false);
      setEditingAddress(null);
      
    } catch (error) {
      console.error('❌ Failed to save address:', error);
      console.log('Error: Failed to save address. Please try again.');
    }
  };

  const handleApplyPromo = async (promoCode) => {
    try {
      const code = promoCode.code || promoCode;
      
      const response = await promoAPI.validate({
        code: code,
        amount: subtotal
      });
      
      if (response.data.success) {
        const discountAmount = response.data.data?.discountAmount || 0;
        setSelectedPromo(promoCode);
        setDiscount(discountAmount);
        console.log('✅ Promo code applied:', promoCode);
        console.log(`Promo code "${code}" applied successfully! You save ₹${discountAmount.toFixed(2)}`);
      } else {
        console.log('⚠️', response.data.message || 'Invalid or expired promo code');
      }
    } catch (error) {
      console.error('❌ Error applying promo code:', error);
      const errorMessage = error.response?.data?.message || 'Failed to apply promo code. Please try again.';
      console.log('Error:', errorMessage);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    // Prevent double submission
    if (placingOrder) {
      return;
    }

    // ✅ CHECK AUTHENTICATION FIRST
    if (!isAuthenticated()) {
      console.log('⚠️ User not authenticated, redirecting to login...');
      
      // Save current page state to return after login
      const returnUrl = '/address';
      const stateData = {
        cartItems,
        subtotal,
        formData,
        selectedPromo,
        discount
      };
      
      // Navigate to login with return information (no alert popup)
      navigate('/login', {
        state: {
          from: returnUrl,
          checkoutData: stateData,
          proceedToPayment: true // Flag to proceed directly to payment after login
        }
      });
      
      return;
    }

    // Validate required fields - skip if using saved address
    if (!selectedAddressId || showAddNewAddress) {
      // Only validate form fields if not using a saved address
      if (!formData.email || !formData.phone || !formData.firstName || 
          !formData.lastName || !formData.address || !formData.city || 
          !formData.pin || !formData.country) {
        console.log('⚠️ Please fill in all required fields');
        toast.error('Please fill in all required fields', {
          duration: 3000,
          position: 'top-center',
          icon: '⚠️',
        });
        return;
      }
    } else {
      // Using saved address - need at least email and phone from contact info
      if (!formData.email || !formData.phone) {
        console.log('⚠️ Please fill in email and phone number');
        toast.error('Please fill in email and phone number', {
          duration: 3000,
          position: 'top-center',
          icon: '⚠️',
        });
        return;
      }
    }

    if (!formData.agreeToTerms) {
      console.log('⚠️ Please agree to the Privacy Statement and Cookie Policy');
      toast.error('Please agree to the Privacy Statement and Cookie Policy', {
        duration: 4000,
        position: 'top-center',
        icon: '📋',
        style: {
          background: '#FEE2E2',
          color: '#991B1B',
          fontWeight: '500',
        },
      });
      return;
    }

    // Validate cart items
    if (!cartItems || cartItems.length === 0) {
      console.log('⚠️ Your cart is empty');
      toast.error('Your cart is empty', {
        duration: 3000,
        position: 'top-center',
        icon: '🛒',
      });
      navigate('/cart');
      return;
    }

    try {
      setPlacingOrder(true);

      // ✅ CRITICAL: Fetch fresh cart data from backend to ensure we have latest cart item IDs
      console.log('🔄 Fetching fresh cart data from backend...');
      let freshCartItems = [];
      try {
        const cartResponse = await cartAPI.get();
        console.log('📦 Raw cart response:', cartResponse);
        console.log('📦 Cart response data:', cartResponse.data);
        
        freshCartItems = cartResponse.data?.data?.items || cartResponse.data?.items || [];
        
        console.log('✅ Fresh cart data fetched:', freshCartItems);
        console.log('📊 Comparing cart data:');
        console.log('   Stale cart items (from state):', cartItems);
        console.log('   Fresh cart items (from backend):', freshCartItems);
      } catch (cartError) {
        console.error('⚠️ Failed to fetch fresh cart, using state cart:', cartError);
        freshCartItems = []; // Will fallback to cartItems
      }

      // Calculate total with discount
      const finalAmount = subtotal - discount;
      
      console.log('💰 Payment calculation DETAILED:');
      console.log('   Current subtotal state:', subtotal);
      console.log('   Current discount state:', discount);
      console.log('   Calculated finalAmount:', finalAmount);
      console.log('   Cart items:', cartItems);
      console.log('   Cart items count:', cartItems?.length);
      
      // Double-check subtotal calculation right before payment
      const verifySubtotal = cartItems.reduce((sum, item) => {
        const price = parseFloat(item.sale_price || item.price || item.finalPrice || 0);
        const quantity = parseInt(item.quantity || 1);
        console.log(`   Verify - Item: ${item.name}, Price: ${price}, Qty: ${quantity}, Total: ${price * quantity}`);
        return sum + (price * quantity);
      }, 0);
      console.log('   Verified subtotal:', verifySubtotal);
      
      // Use verified subtotal if current state is wrong
      const correctSubtotal = (subtotal > 0 && subtotal !== 1) ? subtotal : verifySubtotal;
      const correctFinalAmount = correctSubtotal - discount;
      
      console.log('   Using correct subtotal:', correctSubtotal);
      console.log('   Using correct finalAmount:', correctFinalAmount);

      // ✅ Use fresh cart items from backend (they have the correct cart item _ids)
      const itemsToTransform = freshCartItems.length > 0 ? freshCartItems : cartItems;
      console.log('📦 Using items for transformation:', itemsToTransform);

      // Transform cart items according to backend requirements
      // Backend expects: itemId = PRODUCT ID (not cart item ID)
      const transformedCartItems = itemsToTransform.map(item => {
        // itemId should be the PRODUCT's MongoDB ObjectId
        const productId = item.itemId || item.productId || item.product?._id || item.product || item.id;
        
        console.log('🔍 Transforming cart item:', {
          productId: productId,
          itemId: item.itemId,
          sku: item.sku,
          size: item.size,
          quantity: item.quantity,
          price: item.price || item.sale_price
        });

        return {
          itemId: productId,  // ✅ PRODUCT's database _id (backend validates against Product collection)
          sku: item.sku || `SKU_${productId}`,
          size: item.size || item.selectedSize || 'M',
          quantity: parseInt(item.quantity || 1),
          price: parseFloat(item.sale_price || item.price || item.finalPrice || 0),
          name: item.name || item.productName || item.product?.name || 'Product'
        };
      });

      console.log('🔄 Transformed cart items for backend:', transformedCartItems);
      console.log('🔄 Transformed cart items JSON:', JSON.stringify(transformedCartItems, null, 2));

      // Get address data - either from form or from selected saved address
      let addressData;
      let phoneNumber;
      
      if (selectedAddressId && !showAddNewAddress) {
        // Using saved address - find it in savedAddresses
        const selectedAddress = savedAddresses.find(addr => 
          (addr._id || addr.id) === selectedAddressId
        );
        
        if (!selectedAddress) {
          console.log('⚠️ Selected address not found');
          return;
        }
        
        // Use saved address data
        phoneNumber = selectedAddress.phone || selectedAddress.phoneNumber;
        // Add country code if needed
        if (phoneNumber && !phoneNumber.startsWith('+') && phoneNumber.length === 10) {
          phoneNumber = `+91${phoneNumber}`;
        }
        
        addressData = {
          firstName: selectedAddress.firstName,
          lastName: selectedAddress.lastName,
          email: formData.email || selectedAddress.email, // Use form email if provided
          phone: phoneNumber,
          address: selectedAddress.address,
          apartment: selectedAddress.apartment || '',
          city: selectedAddress.city,
          state: selectedAddress.state,
          pin: selectedAddress.pin || selectedAddress.pinCode,
          country: selectedAddress.country
        };
        
        console.log('📍 Using saved address:', selectedAddress);
      } else {
        // Using form data
        phoneNumber = formData.phone;
        // Add country code if needed
        if (phoneNumber && !phoneNumber.startsWith('+') && phoneNumber.length === 10) {
          phoneNumber = `+91${phoneNumber}`;
        }
        
        addressData = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: phoneNumber,
          address: formData.address,
          apartment: formData.apartment,
          city: formData.city,
          state: formData.state,
          pin: formData.pin,
          country: formData.country
        };
        
        console.log('📝 Using form address');
      }

      // Prepare order data for payment
      const orderData = {
        amount: correctFinalAmount, // Use the verified amount
        cart: transformedCartItems, // Use transformed cart items with all required fields
        staticAddress: addressData,
        promoCode: selectedPromo?.code || '',
        orderNotes: selectedPromo ? `Promo code applied: ${selectedPromo.code || selectedPromo}` : '',
        deliveryType: formData.deliveryType,
        saveToProfile: formData.saveToProfile
      };

      console.log('💳 Initiating payment flow...', orderData);

      // Note: Address is already saved if saveToProfile was checked
      // (it's saved immediately when checkbox is checked, not during order placement)
      // We just need to ensure we use the correct addressId if available
      if (selectedAddressId && !showAddNewAddress) {
        orderData.addressId = selectedAddressId;
      }

      // Process payment (Razorpay + Shiprocket)
      const orderResult = await processPayment(orderData);

      console.log('✅ Order placed successfully!', orderResult);

      // Navigate to order confirmation page
      navigate('/order-confirmation', {
        state: {
          order: orderResult.order,
          orderNumber: orderResult.orderNumber,
          orderId: orderResult.orderId,
          awb_code: orderResult.awb_code,
          courier_name: orderResult.courier_name,
          payment_id: orderResult.order?.razorpay_payment_id
        }
      });

    } catch (error) {
      console.error('❌ Error placing order:', error);
      
      // Handle different error scenarios
      let errorMessage = 'Failed to place order. Please try again.';
      
      if (error.code === 'PAYMENT_CANCELLED') {
        errorMessage = 'Payment was cancelled. Please try again when ready.';
        console.log('⚠️ User cancelled payment - no action needed');
      } else if (error.code === 'PAYMENT_INIT_ERROR') {
        errorMessage = 'Failed to initialize payment. Please check your connection and try again.';
        console.error('❌ Payment initialization failed:', error.message);
      } else if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
        errorMessage = 'Payment configuration error. Please contact support.';
        console.error('❌ Razorpay authentication error - check API keys');
      } else if (error.response) {
        errorMessage = error.response.data?.message || errorMessage;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      // Log errors instead of showing alerts
      if (error.code !== 'PAYMENT_CANCELLED') {
        console.log('❌ Error:', errorMessage);
      }
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto p-4 sm:p-6">
      <div className="rounded-lg shadow-[0px_4px_16px_rgba(17,17,26,0.1),_0px_8px_24px_rgba(17,17,26,0.1),_0px_16px_56px_rgba(17,17,26,0.1)] bg-white">
        <form onSubmit={handlePlaceOrder}>
          <div className="flex flex-col lg:flex-row">
          {/* Main Content */}
          <div className="flex-1 p-4 sm:p-6 md:p-8">
            {/* Back Button */}
            <button 
              type="button"
              onClick={() => navigate('/cart')}
              className="flex items-center text-black mb-4 sm:mb-6 hover:text-gray-600 text-sm sm:text-base"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              How would you like to get your order?
            </button>

            {/* Info Text */}
            <div className="text-xs sm:text-sm text-gray-600 mb-6 sm:mb-8 leading-relaxed">
              Customs regulation for India require a copy of the recipient&apos;s KYC. The address on the KYC needs to match the shipping address. Our courier will contact 
              you via a clone call to obtain a copy of your KYC. The KYC will be stored securely and used solely for the purpose of clearing customs (including sharing it 
              with customs officials) for all orders and returns. If your KYC does not match your shipping address, please click the link for more information. 
              <span className="text-blue-600 underline cursor-pointer">Learn More</span>
            </div>

            {/* Delivery Address Section */}
            <div className="mb-6 sm:mb-8">
              <h2 className="text-base sm:text-lg font-medium text-black mb-3 sm:mb-4">Delivery Address</h2>

              {loadingAddresses ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
                  <p className="mt-2 text-gray-500">Loading addresses...</p>
                </div>
              ) : (
                <>
                  {/* Add Address Button - Always show at the top */}
                  <button
                    type="button"
                    onClick={handleAddNewAddress}
                    className="w-full border-2 border-dashed border-gray-300 rounded-lg p-3 sm:p-4 mb-3 sm:mb-4 hover:border-gray-400 hover:bg-gray-50 transition-all flex items-center justify-center gap-2 text-gray-700 font-medium text-sm sm:text-base"
                  >
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add New Address
                  </button>

                  {/* Add New Address Form - Show when button is clicked */}
                  {showAddNewAddress && (
                    <div className="border border-gray-300 rounded-lg p-4 sm:p-6 bg-gray-50 mb-3 sm:mb-4">
                      <div className="flex items-center justify-between mb-3 sm:mb-4">
                        <h3 className="font-medium text-black text-sm sm:text-base">
                          {editingAddress 
                            ? 'Edit Address' 
                            : (savedAddresses.length === 0 ? 'Add Your First Address' : 'Add New Address')
                          }
                        </h3>
                        {savedAddresses.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowAddNewAddress(false);
                              setEditingAddress(null);
                              if (savedAddresses.length > 0) {
                                handleSelectSavedAddress(savedAddresses[0]._id || savedAddresses[0].id);
                              }
                            }}
                            className="text-xs sm:text-sm text-gray-600 hover:text-gray-800 flex items-center gap-1"
                          >
                            <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Cancel
                          </button>
                        )}
                      </div>

                      {/* Contact Information */}
                      <div className="mb-4 sm:mb-6">
                        <h3 className="text-sm sm:text-base font-medium text-black mb-2 sm:mb-3">Contact Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                          <div>
                            <input
                              type="email"
                              name="email"
                              placeholder="Email"
                              value={formData.email}
                              onChange={handleInputChange}
                              className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                            />
                            <p className="text-xs text-gray-500 mt-1">A confirmation email will be sent after checkout.</p>
                          </div>
                          <div>
                            <input
                              type="tel"
                              name="phone"
                              placeholder="Phone Number"
                              value={formData.phone}
                              onChange={handleInputChange}
                              className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                            />
                            <p className="text-xs text-gray-500 mt-1">A carrier might contact you to confirm delivery.</p>
                          </div>
                        </div>
                      </div>

                      {/* Name and Address Fields */}
                      <div className="mb-4 sm:mb-6">
                        <h3 className="text-sm sm:text-base font-medium text-black mb-2 sm:mb-3">Address Details</h3>
                        <div className="space-y-3 sm:space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                            <input
                              type="text"
                              name="firstName"
                              placeholder="First Name"
                              value={formData.firstName}
                              onChange={handleInputChange}
                              className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                            />
                            <input
                              type="text"
                              name="lastName"
                              placeholder="Last Name"
                              value={formData.lastName}
                              onChange={handleInputChange}
                              className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                            />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                            <input
                              type="text"
                              name="address"
                              placeholder="Address"
                              value={formData.address}
                              onChange={handleInputChange}
                              className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                            />
                            <input
                              type="text"
                              name="apartment"
                              placeholder="Apartment, suite"
                              value={formData.apartment}
                              onChange={handleInputChange}
                              className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                            />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                            <input
                              type="text"
                              name="city"
                              placeholder="City"
                              value={formData.city}
                              onChange={handleInputChange}
                              className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                            />
                            <div className="relative">
                              <select
                                name="state"
                                value={formData.state}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent appearance-none"
                              >
                                <option value="">Select State</option>
                                <option value="Andhra Pradesh">Andhra Pradesh</option>
                                <option value="Arunachal Pradesh">Arunachal Pradesh</option>
                                <option value="Assam">Assam</option>
                                <option value="Bihar">Bihar</option>
                                <option value="Chhattisgarh">Chhattisgarh</option>
                                <option value="Goa">Goa</option>
                                <option value="Gujarat">Gujarat</option>
                                <option value="Haryana">Haryana</option>
                                <option value="Himachal Pradesh">Himachal Pradesh</option>
                                <option value="Jharkhand">Jharkhand</option>
                                <option value="Karnataka">Karnataka</option>
                                <option value="Kerala">Kerala</option>
                                <option value="Madhya Pradesh">Madhya Pradesh</option>
                                <option value="Maharashtra">Maharashtra</option>
                                <option value="Manipur">Manipur</option>
                                <option value="Meghalaya">Meghalaya</option>
                                <option value="Mizoram">Mizoram</option>
                                <option value="Nagaland">Nagaland</option>
                                <option value="Odisha">Odisha</option>
                                <option value="Punjab">Punjab</option>
                                <option value="Rajasthan">Rajasthan</option>
                                <option value="Sikkim">Sikkim</option>
                                <option value="Tamil Nadu">Tamil Nadu</option>
                                <option value="Telangana">Telangana</option>
                                <option value="Tripura">Tripura</option>
                                <option value="Uttar Pradesh">Uttar Pradesh</option>
                                <option value="Uttarakhand">Uttarakhand</option>
                                <option value="West Bengal">West Bengal</option>
                                <option value="Andaman and Nicobar Islands">Andaman and Nicobar Islands</option>
                                <option value="Chandigarh">Chandigarh</option>
                                <option value="Dadra and Nagar Haveli and Daman and Diu">Dadra and Nagar Haveli and Daman and Diu</option>
                                <option value="Delhi">Delhi</option>
                                <option value="Jammu and Kashmir">Jammu and Kashmir</option>
                                <option value="Ladakh">Ladakh</option>
                                <option value="Lakshadweep">Lakshadweep</option>
                                <option value="Puducherry">Puducherry</option>
                              </select>
                              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                                </svg>
                              </div>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input
                              type="text"
                              name="pin"
                              placeholder="PIN Code"
                              value={formData.pin}
                              onChange={handleInputChange}
                              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                            />
                            <input
                              type="text"
                              name="country"
                              placeholder="Country"
                              value={formData.country}
                              onChange={handleInputChange}
                              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Save Address Button */}
                      {isAuthenticated() && (
                        <button
                          type="button"
                          onClick={handleSaveNewAddress}
                          className="w-full bg-black text-white py-3 px-4 rounded-md hover:bg-gray-800 transition-colors font-medium flex items-center justify-center gap-2"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          {editingAddress ? 'Update Address' : 'Save Address'}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Saved Addresses List - Show by default when not adding new */}
                  {savedAddresses.length > 0 && !showAddNewAddress && (
                    <div className="space-y-3 mb-4">
                      <p className="text-sm font-medium text-gray-700 mb-3">Saved Addresses:</p>
                      {savedAddresses.map((address) => {
                        const addressId = address._id || address.id;
                        const isSelected = selectedAddressId === addressId;
                        
                        return (
                          <div
                            key={addressId}
                            className={`border rounded-lg p-4 cursor-pointer transition-all ${
                              isSelected 
                                ? 'border-black bg-gray-50 ring-2 ring-black' 
                                : 'border-gray-300 hover:border-gray-400'
                            }`}
                            onClick={() => handleSelectSavedAddress(addressId)}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-start flex-1">
                                <input
                                  type="radio"
                                  name="selectedAddress"
                                  checked={isSelected}
                                  onChange={() => handleSelectSavedAddress(addressId)}
                                  className="w-4 h-4 mt-1 text-black border-gray-300 focus:ring-black"
                                />
                                <div className="ml-3 flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-medium text-black text-sm">
                                      {address.firstName} {address.lastName}
                                    </span>
                                    {(address.type === 'current' || address.isDefault) && (
                                      <span className="text-[10px] bg-black text-white px-2 py-0.5 rounded">
                                        Default
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-gray-700">
                                    {address.address}
                                    {address.apartment && `, ${address.apartment}`}
                                  </p>
                                  <p className="text-xs text-gray-700">
                                    {address.city}, {address.state} {address.pin || address.pinCode}
                                  </p>
                                  <p className="text-xs text-gray-700">{address.country}</p>
                                  {address.email && (
                                    <p className="text-xs text-gray-600 mt-1">
                                      Email: {address.email}
                                    </p>
                                  )}
                                  <p className="text-xs text-gray-600 mt-1">
                                    Phone: {address.phone || address.phoneNumber}
                                  </p>
                                  
                                  {/* Action buttons */}
                                  <div className="flex items-center gap-3 mt-2">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleEditAddress(address);
                                      }}
                                      className="text-[11px] text-green-600 hover:text-green-800 underline"
                                    >
                                      Edit
                                    </button>
                                    {!(address.type === 'current' || address.isDefault) && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleSetDefaultAddress(addressId);
                                        }}
                                        className="text-[11px] text-blue-600 hover:text-blue-800 underline"
                                      >
                                        Set as Default
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteAddress(addressId);
                                      }}
                                      className="text-[11px] text-red-600 hover:text-red-800 underline"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* No addresses message */}
                  {savedAddresses.length === 0 && !showAddNewAddress && (
                    <div className="text-center py-6 text-gray-500">
                      <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <p className="text-sm">No saved addresses yet</p>
                      <p className="text-xs mt-1">Click &quot;Add New Address&quot; to create one</p>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="text-xs text-gray-500 mb-6">
              All dates and prices are subject to change. Actual delivery options will be calculated at checkout.
            </div>

            {/* Billing Address */}
            <div className="mb-6">
              <h3 className="font-medium text-black mb-4">Billing address</h3>
              <div className="space-y-3">
                <label className="flex items-center cursor-pointer">
                  <Checkbox
                    id="sameAsDelivery"
                    name="sameAsDelivery"
                    checked={formData.sameAsDelivery}
                    onChange={handleInputChange}
                  />
                  <span className="ml-2 text-sm text-black">Same as delivery address</span>
                </label>

                {/* Only show "Save to profile" for new users (no saved addresses) */}
                {isAuthenticated() && savedAddresses.length === 0 && (
                  <label className="flex items-center cursor-pointer">
                    <Checkbox
                      id="saveToProfile"
                      name="saveToProfile"
                      checked={formData.saveToProfile}
                      onChange={handleInputChange}
                    />
                    <span className="ml-2 text-sm text-black">Save this address to my profile</span>
                  </label>
                )}

                <label className="flex items-start cursor-pointer">
                  <Checkbox
                    id="agreeToTerms"
                    name="agreeToTerms"
                    checked={formData.agreeToTerms}
                    onChange={handleInputChange}
                  />
                  <span className="ml-2 text-sm text-black">
                    I have read and consent to Yoraa in processing my information in accordance with the{' '}
                    <a href="https://yoraa.co" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline hover:text-blue-800">Privacy Statement</a> and{' '}
                    <a href="https://yoraa.co" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline hover:text-blue-800">Cookie Policy</a>
                  </span>
                </label>
              </div>
            </div>

            {/* Promo Code Section */}
            <div className="border-b border-gray-200 pb-6 mb-6">
              <button
                type="button"
                onClick={() => setShowPromo(!showPromo)}
                className="flex items-center justify-between w-full text-left"
              >
                <div className="flex items-center">
                  <span className="font-medium text-black">Have a Promo Code?</span>
                  <div className="ml-2 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                    Available Promos: {loadingPromos ? '...' : promoCodes.length}
                  </div>
                </div>
                <svg
                  className={`w-5 h-5 transform transition-transform ${showPromo ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showPromo && (
                <div className="mt-4 space-y-4">
                  {/* Manual Promo Code Input */}
                  <div className="p-4 border border-gray-300 rounded-lg">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Enter Promo Code
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                        placeholder="Enter code"
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black"
                      />
                      <button
                        type="button"
                        onClick={() => promoInput && handleApplyPromo(promoInput)}
                        className="px-6 py-2 bg-black text-white rounded-md hover:bg-gray-800 disabled:bg-gray-300"
                        disabled={!promoInput}
                      >
                        Apply
                      </button>
                    </div>
                  </div>

                  {/* Loading State */}
                  {loadingPromos && (
                    <div className="text-center py-4 text-gray-500">
                      Loading available promo codes...
                    </div>
                  )}

                  {/* Available Promo Codes from Backend */}
                  {!loadingPromos && promoCodes.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-gray-700">Available Promo Codes:</h4>
                      {promoCodes.map((promo, index) => (
                        <div key={index} className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-black transition-colors">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <div className="text-xl font-bold text-black">
                                {promo.discountPercentage || promo.discount}% OFF
                              </div>
                              <div className="text-sm font-mono text-gray-600 bg-gray-100 px-2 py-1 rounded inline-block mt-1">
                                {promo.code}
                              </div>
                            </div>
                            <div className="text-right">
                              {promo.minAmount && (
                                <div className="text-xs text-gray-500">
                                  Min: ₹{promo.minAmount}
                                </div>
                              )}
                              {promo.maxDiscount && (
                                <div className="text-xs text-gray-500">
                                  Max: ₹{promo.maxDiscount}
                                </div>
                              )}
                            </div>
                          </div>
                          {promo.description && (
                            <div className="text-xs text-gray-600 mb-2">
                              {promo.description}
                            </div>
                          )}
                          {promo.validTill && (
                            <div className="text-xs text-gray-500 mb-2">
                              Valid till: {new Date(promo.validTill).toLocaleDateString()}
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => handleApplyPromo(promo)}
                            className="w-full py-2 border border-black rounded-md text-black hover:bg-black hover:text-white transition-colors"
                          >
                            Apply Code
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* No Promo Codes Available */}
                  {!loadingPromos && promoCodes.length === 0 && (
                    <div className="text-center py-6 text-gray-500 border border-gray-200 rounded-lg">
                      <svg className="mx-auto h-12 w-12 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                      <p className="font-medium">No promo codes available</p>
                      <p className="text-sm mt-1">Check back later for exciting offers!</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Payment Methods */}
            <div className="flex flex-wrap gap-2 mb-6">
              <img src="/api/placeholder/40/25" alt="Visa" className="h-6" />
              <img src="/api/placeholder/40/25" alt="Mastercard" className="h-6" />
              <img src="/api/placeholder/40/25" alt="Maestro" className="h-6" />
              <img src="/api/placeholder/40/25" alt="American Express" className="h-6" />
              <img src="/api/placeholder/40/25" alt="PayPal" className="h-6" />
              <img src="/api/placeholder/40/25" alt="UPI" className="h-6" />
            </div>

            {/* Place Order Button */}
            <button 
              type="submit"
              disabled={placingOrder}
              className="w-full bg-black text-white py-4 rounded-full font-medium text-sm hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {placingOrder ? 'Processing...' : 'Place order'}
            </button>
          </div>

          {/* Order Summary Section */}
          <div className="lg:w-96 p-8 bg-gray-50 lg:rounded-r-lg">
            <h3 className="text-xl font-medium text-black mb-6">Order Summary</h3>
            
            {loadingSummary ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-black"></div>
                <p className="mt-2 text-sm text-gray-500">Calculating...</p>
              </div>
            ) : (
              <>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-black">
                    <span>Subtotal</span>
                    <span>₹ {(orderSummary.subtotal || subtotal).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-black">
                    <span>Delivery/Shipping</span>
                    <span>{orderSummary.shipping > 0 ? `₹ ${orderSummary.shipping.toFixed(2)}` : 'Free'}</span>
                  </div>
                  {orderSummary.tax > 0 && (
                    <div className="flex justify-between text-black">
                      <span>Tax</span>
                      <span>₹ {orderSummary.tax.toFixed(2)}</span>
                    </div>
                  )}
                  {(orderSummary.discount > 0 || discount > 0) && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount {selectedPromo && `(${selectedPromo.code || selectedPromo})`}</span>
                      <span>- ₹ {(orderSummary.discount || discount).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="border-t border-gray-300 pt-4">
                    <div className="flex justify-between font-semibold text-black text-lg">
                      <span>Total</span>
                      <span>₹ {(orderSummary.total || (subtotal - discount)).toFixed(2)}</span>
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {deliveryEstimate.estimatedDelivery}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      The total reflects the price of your order, including all duties and taxes
                    </div>
                  </div>
                </div>

                {/* Product Cards */}
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div key={item.id || item.cartItemId} className="flex gap-4 p-4 bg-white rounded-lg">
                      <div className="w-20 h-20 flex-shrink-0">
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
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm text-black mb-1 leading-tight">
                          {item.name}
                        </h4>
                        <p className="text-xs text-gray-600 mb-1">{item.subtitle}</p>
                        {item.color && (
                          <p className="text-xs text-gray-600 mb-1">{item.color}</p>
                        )}
                        <p className="text-xs text-gray-600 mb-1">Qty: {item.quantity}</p>
                        <p className="text-xs text-gray-600 mb-1">Size: {item.size}</p>
                        <p className="text-sm font-medium text-black">₹ {(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </form>
    </div>
    </div>
  );
};

export default Address;