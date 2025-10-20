/**
 * Password Management Service
 * Handles password reset and change operations
 * Last Updated: October 19, 2025
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001/api';

/**
 * Request password reset email
 * @param {string} email - User's email
 * @returns {Promise<Object>} Result
 */
export async function requestPasswordReset(email) {
  try {
    console.log('📧 Requesting password reset for:', email);
    
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to send reset email');
    }
    
    console.log('✅ Password reset email sent');
    return data;
  } catch (error) {
    console.error('❌ Password reset request error:', error);
    throw error;
  }
}

/**
 * Reset password with token
 * @param {string} token - Reset token from email
 * @param {string} newPassword - New password
 * @returns {Promise<Object>} Result
 */
export async function resetPassword(token, newPassword) {
  try {
    console.log('🔒 Resetting password...');
    
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ token, newPassword })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to reset password');
    }
    
    console.log('✅ Password reset successfully');
    return data;
  } catch (error) {
    console.error('❌ Password reset error:', error);
    throw error;
  }
}

/**
 * Change password for authenticated user
 * @param {string} currentPassword - Current password
 * @param {string} newPassword - New password
 * @returns {Promise<Object>} Result
 */
export async function changePassword(currentPassword, newPassword) {
  try {
    console.log('🔒 Changing password...');
    
    const token = localStorage.getItem('authToken') || 
                  localStorage.getItem('token') || 
                  localStorage.getItem('yoraa_auth_token');
    
    if (!token) {
      throw new Error('User not authenticated');
    }
    
    const response = await fetch(`${API_BASE_URL}/user/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ currentPassword, newPassword })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to change password');
    }
    
    console.log('✅ Password changed successfully');
    return data;
  } catch (error) {
    console.error('❌ Password change error:', error);
    throw error;
  }
}

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} Validation result with score and feedback
 */
export function validatePasswordStrength(password) {
  const result = {
    isValid: false,
    score: 0, // 0-4
    feedback: []
  };
  
  if (!password || password.length === 0) {
    result.feedback.push('Password is required');
    return result;
  }
  
  // Check length
  if (password.length < 8) {
    result.feedback.push('Password must be at least 8 characters');
  } else if (password.length >= 8) {
    result.score += 1;
  }
  
  // Check for lowercase
  if (!/[a-z]/.test(password)) {
    result.feedback.push('Password must contain lowercase letters');
  } else {
    result.score += 1;
  }
  
  // Check for uppercase
  if (!/[A-Z]/.test(password)) {
    result.feedback.push('Password must contain uppercase letters');
  } else {
    result.score += 1;
  }
  
  // Check for numbers
  if (!/\d/.test(password)) {
    result.feedback.push('Password must contain numbers');
  } else {
    result.score += 1;
  }
  
  // Check for special characters
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    result.feedback.push('Password should contain special characters');
  } else {
    result.score += 1;
  }
  
  // Consider valid if score >= 3
  result.isValid = result.score >= 3 && password.length >= 8;
  
  // Add positive feedback
  if (result.isValid) {
    if (result.score === 5) {
      result.feedback.unshift('💪 Very strong password!');
    } else if (result.score === 4) {
      result.feedback.unshift('👍 Strong password');
    } else {
      result.feedback.unshift('✓ Password meets requirements');
    }
  }
  
  return result;
}

/**
 * Check if passwords match
 * @param {string} password - Password
 * @param {string} confirmPassword - Confirm password
 * @returns {boolean} True if passwords match
 */
export function passwordsMatch(password, confirmPassword) {
  return password === confirmPassword;
}

export default {
  requestPasswordReset,
  resetPassword,
  changePassword,
  validatePasswordStrength,
  passwordsMatch
};
