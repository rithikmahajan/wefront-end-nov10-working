/**
 * Address Service
 * Handles address management operations
 * UPDATED: Oct 22, 2025 - Match backend field names and logic
 */

import { addressAPI } from './apiEndpoints';

/**
 * Get all user addresses
 * @returns {Promise<Array>} - List of addresses
 */
export const getAllAddresses = async () => {
  try {
    console.log('📍 Fetching user addresses...');
    const response = await addressAPI.getAll();
    console.log('✅ Addresses fetched:', response.data);
    
    // Backend returns: { success: true, data: [...], message: "..." }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    // Fallback for other response structures
    if (response.data.addresses) {
      return response.data.addresses;
    }
    return response.data.data || response.data || [];
  } catch (error) {
    console.error('❌ Failed to fetch addresses:', error);
    throw error;
  }
};

/**
 * Create new address
 * Maps frontend field names to backend expectations
 * @param {Object} addressData - Address information
 * @returns {Promise<Object>} - Created address
 */
export const createAddress = async (addressData) => {
  try {
    console.log('📍 Creating new address...');
    
    // Map frontend fields to backend fields
    const payload = {
      firstName: addressData.firstName,
      lastName: addressData.lastName,
      email: addressData.email,
      phone: addressData.phone || addressData.phoneNumber, // Backend expects 'phone' but stores as 'phoneNumber'
      address: addressData.address || addressData.addressLine1,
      apartment: addressData.apartment || addressData.addressLine2 || '',
      city: addressData.city,
      state: addressData.state,
      pinCode: addressData.pin || addressData.pinCode || addressData.pincode,
      country: addressData.country || 'India',
      type: addressData.isDefault ? 'current' : (addressData.type || 'new'), // Backend uses 'type' not 'isDefault'
      landmark: addressData.landmark || ''
    };
    
    console.log('📤 Sending payload:', payload);
    const response = await addressAPI.create(payload);
    console.log('✅ Address created:', response.data);
    
    // Backend returns: { success: true, data: {...}, message: "Address added successfully" }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    // Fallback for other response structures
    if (response.data.address) {
      return response.data.address;
    }
    return response.data.data || response.data;
  } catch (error) {
    console.error('❌ Failed to create address:', error);
    throw error;
  }
};

/**
 * Update existing address
 * Maps frontend field names to backend expectations
 * @param {string} id - Address ID
 * @param {Object} addressData - Updated address information
 * @returns {Promise<Object>} - Updated address
 */
export const updateAddress = async (id, addressData) => {
  try {
    console.log('📍 Updating address:', id);
    
    // Map frontend fields to backend fields
    const payload = {
      firstName: addressData.firstName,
      lastName: addressData.lastName,
      email: addressData.email,
      phone: addressData.phone || addressData.phoneNumber,
      address: addressData.address || addressData.addressLine1,
      apartment: addressData.apartment || addressData.addressLine2 || '',
      city: addressData.city,
      state: addressData.state,
      pinCode: addressData.pin || addressData.pinCode || addressData.pincode,
      country: addressData.country || 'India',
      type: addressData.isDefault ? 'current' : (addressData.type || 'new'),
      landmark: addressData.landmark || ''
    };
    
    const response = await addressAPI.update(id, payload);
    console.log('✅ Address updated:', response.data);
    
    // Backend returns: { success: true, data: {...}, message: "..." }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    // Fallback for other response structures
    if (response.data.address) {
      return response.data.address;
    }
    return response.data.data || response.data;
  } catch (error) {
    console.error('❌ Failed to update address:', error);
    throw error;
  }
};

/**
 * Delete address
 * @param {string} id - Address ID
 * @returns {Promise<void>}
 */
export const deleteAddress = async (id) => {
  try {
    console.log('📍 Deleting address:', id);
    const response = await addressAPI.delete(id);
    console.log('✅ Address deleted');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to delete address:', error);
    throw error;
  }
};

/**
 * Set default address
 * IMPORTANT: Backend doesn't have a dedicated /default endpoint
 * Instead, we update the address with type='current'
 * Backend only allows ONE address with type='current' per user
 * 
 * @param {string} id - Address ID
 * @returns {Promise<Object>} - Updated address
 */
export const setDefaultAddress = async (id) => {
  try {
    console.log('📍 Setting default address:', id);
    
    // Step 1: Get all addresses to find the one we want to set as default
    const addresses = await getAllAddresses();
    const targetAddress = addresses.find(addr => addr._id === id);
    
    if (!targetAddress) {
      throw new Error('Address not found');
    }
    
    // Step 2: Update other 'current' addresses to 'new' first
    // This prevents the "A current address already exists" error
    const currentAddresses = addresses.filter(
      addr => addr._id !== id && addr.type === 'current'
    );
    
    if (currentAddresses.length > 0) {
      console.log('📍 Removing current status from other addresses...');
      await Promise.all(
        currentAddresses.map(addr =>
          updateAddress(addr._id, {
            ...addr,
            type: 'new',
            isDefault: false
          })
        )
      );
    }
    
    // Step 3: Set the target address as current
    console.log('📍 Setting target address as current...');
    const updatedAddress = await updateAddress(id, {
      ...targetAddress,
      type: 'current',
      isDefault: true
    });
    
    console.log('✅ Default address set successfully');
    return updatedAddress;
  } catch (error) {
    console.error('❌ Failed to set default address:', error);
    throw error;
  }
};

/**
 * Validate address data
 * @param {Object} addressData - Address to validate
 * @returns {Object} - Validation result { isValid, errors }
 */
export const validateAddress = (addressData) => {
  const errors = {};
  
  if (!addressData.firstName || addressData.firstName.trim() === '') {
    errors.firstName = 'First name is required';
  }
  
  if (!addressData.lastName || addressData.lastName.trim() === '') {
    errors.lastName = 'Last name is required';
  }
  
  if (!addressData.address || addressData.address.trim() === '') {
    errors.address = 'Address is required';
  }
  
  if (!addressData.city || addressData.city.trim() === '') {
    errors.city = 'City is required';
  }
  
  if (!addressData.state || addressData.state.trim() === '') {
    errors.state = 'State is required';
  }
  
  if (!addressData.pin || addressData.pin.trim() === '') {
    errors.pin = 'PIN code is required';
  } else if (!/^\d{6}$/.test(addressData.pin)) {
    errors.pin = 'PIN code must be 6 digits';
  }
  
  if (!addressData.country || addressData.country.trim() === '') {
    errors.country = 'Country is required';
  }
  
  if (!addressData.phone || addressData.phone.trim() === '') {
    errors.phone = 'Phone number is required';
  } else if (!/^\d{10}$/.test(addressData.phone)) {
    errors.phone = 'Phone number must be 10 digits';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Format address for display
 * @param {Object} address - Address object
 * @returns {string} - Formatted address string
 */
export const formatAddressDisplay = (address) => {
  if (!address) return '';
  
  const parts = [
    address.address,
    address.apartment,
    address.city,
    address.state,
    address.pin || address.pinCode || address.zipCode,
    address.country
  ].filter(Boolean);
  
  return parts.join(', ');
};
