/**
 * Address Service
 * Handles address management operations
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
    
    // Handle different response structures
    if (response.data.data) {
      return response.data.data;
    }
    if (response.data.addresses) {
      return response.data.addresses;
    }
    return response.data;
  } catch (error) {
    console.error('❌ Failed to fetch addresses:', error);
    throw error;
  }
};

/**
 * Create new address
 * @param {Object} addressData - Address information
 * @returns {Promise<Object>} - Created address
 */
export const createAddress = async (addressData) => {
  try {
    console.log('📍 Creating new address...');
    const response = await addressAPI.create(addressData);
    console.log('✅ Address created:', response.data);
    
    // Handle different response structures
    if (response.data.data) {
      return response.data.data;
    }
    if (response.data.address) {
      return response.data.address;
    }
    return response.data;
  } catch (error) {
    console.error('❌ Failed to create address:', error);
    throw error;
  }
};

/**
 * Update existing address
 * @param {string} id - Address ID
 * @param {Object} addressData - Updated address information
 * @returns {Promise<Object>} - Updated address
 */
export const updateAddress = async (id, addressData) => {
  try {
    console.log('📍 Updating address:', id);
    const response = await addressAPI.update(id, addressData);
    console.log('✅ Address updated:', response.data);
    
    // Handle different response structures
    if (response.data.data) {
      return response.data.data;
    }
    if (response.data.address) {
      return response.data.address;
    }
    return response.data;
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
 * @param {string} id - Address ID
 * @returns {Promise<Object>} - Updated address
 */
export const setDefaultAddress = async (id) => {
  try {
    console.log('📍 Setting default address:', id);
    const response = await addressAPI.setDefault(id);
    console.log('✅ Default address set');
    
    // Handle different response structures
    if (response.data.data) {
      return response.data.data;
    }
    if (response.data.address) {
      return response.data.address;
    }
    return response.data;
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
