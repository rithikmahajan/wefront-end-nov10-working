/**
 * User Profile Component Example
 * Complete implementation of user profile management
 * Last Updated: October 19, 2025
 */

import { useState, useEffect } from 'react';
import useUser from '../hooks/useUser';
import { logoutUser } from '../utils/auth';

/**
 * UserProfileComponent
 * Full-featured user profile with edit capabilities
 */
export const UserProfileComponent = () => {
  const {
    user,
    loading,
    error,
    isAuthenticated,
    isAdmin,
    isVerified,
    verificationStatus,
    isProfileComplete,
    updateProfile,
    updateLocationPreferences,
    refreshUser,
    deleteAccount
  } = useUser();

  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phNo: '',
    preferredCountry: 'IN',
    preferredCurrency: 'INR'
  });
  const [updateError, setUpdateError] = useState(null);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  // Load user data into form when editing starts
  useEffect(() => {
    if (user && editing) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phNo: user.phNo || '',
        preferredCountry: user.preferredCountry || 'IN',
        preferredCurrency: user.preferredCurrency || 'INR'
      });
    }
  }, [user, editing]);

  /**
   * Handle form input changes
   */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  /**
   * Handle profile update submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdateError(null);
    setUpdateSuccess(false);

    const result = await updateProfile(formData);

    if (result.success) {
      setUpdateSuccess(true);
      setEditing(false);
      setTimeout(() => setUpdateSuccess(false), 3000);
    } else {
      setUpdateError(result.error);
    }
  };

  /**
   * Handle location preferences update
   */
  const handleLocationUpdate = async (country, currency) => {
    const result = await updateLocationPreferences({
      preferredCountry: country,
      preferredCurrency: currency
    });

    if (result.success) {
      alert('Location preferences updated!');
    } else {
      alert('Failed to update location preferences');
    }
  };

  /**
   * Handle account deletion
   */
  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete your account? This action cannot be undone.'
    );

    if (confirmed) {
      const result = await deleteAccount();
      
      if (result.success) {
        alert('Account deleted successfully');
        window.location.href = '/';
      } else {
        alert('Failed to delete account: ' + result.error);
      }
    }
  };

  /**
   * Handle logout
   */
  const handleLogout = () => {
    logoutUser();
    window.location.href = '/login';
  };

  // Not authenticated
  if (!isAuthenticated) {
    return (
      <div className="profile-container">
        <div className="alert alert-warning">
          <h3>Please Login</h3>
          <p>You need to be logged in to view your profile.</p>
          <button onClick={() => window.location.href = '/login'}>
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading && !user) {
    return (
      <div className="profile-container">
        <div className="loading">Loading profile...</div>
      </div>
    );
  }

  // Error state
  if (error && !user) {
    return (
      <div className="profile-container">
        <div className="alert alert-error">
          <h3>Error Loading Profile</h3>
          <p>{error}</p>
          <button onClick={refreshUser}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      {/* Profile Header */}
      <div className="profile-header">
        <h1>My Profile</h1>
        <div className="profile-actions">
          <button onClick={refreshUser} disabled={loading}>
            Refresh
          </button>
          <button onClick={handleLogout} className="btn-secondary">
            Logout
          </button>
        </div>
      </div>

      {/* Success Message */}
      {updateSuccess && (
        <div className="alert alert-success">
          Profile updated successfully!
        </div>
      )}

      {/* Error Message */}
      {updateError && (
        <div className="alert alert-error">
          {updateError}
        </div>
      )}

      {/* Verification Status Banner */}
      {!isVerified && (
        <div className="alert alert-warning">
          <strong>⚠️ Account Not Verified</strong>
          <p>Please verify your email or phone number to access all features.</p>
        </div>
      )}

      {/* Profile Completeness Banner */}
      {!isProfileComplete && (
        <div className="alert alert-info">
          <strong>📝 Complete Your Profile</strong>
          <p>Add more information to improve your experience.</p>
        </div>
      )}

      {/* User Info Cards */}
      <div className="profile-content">
        {/* Basic Information */}
        <div className="profile-card">
          <div className="card-header">
            <h2>Basic Information</h2>
            {!editing && (
              <button onClick={() => setEditing(true)}>
                Edit
              </button>
            )}
          </div>

          {!editing ? (
            // View Mode
            <div className="profile-info">
              <div className="info-row">
                <label>Name:</label>
                <span>{user?.name || 'Not set'}</span>
              </div>
              <div className="info-row">
                <label>Email:</label>
                <span>{user?.email || 'Not set'}</span>
              </div>
              <div className="info-row">
                <label>Phone:</label>
                <span>{user?.phNo || 'Not set'}</span>
              </div>
              <div className="info-row">
                <label>Auth Provider:</label>
                <span className="badge">{user?.authProvider || 'email'}</span>
              </div>
              <div className="info-row">
                <label>Member Since:</label>
                <span>
                  {user?.createdAt 
                    ? new Date(user.createdAt).toLocaleDateString()
                    : 'Unknown'
                  }
                </span>
              </div>
            </div>
          ) : (
            // Edit Mode
            <form onSubmit={handleSubmit} className="profile-form">
              <div className="form-group">
                <label htmlFor="name">Full Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phNo">Phone Number *</label>
                <input
                  type="tel"
                  id="phNo"
                  name="phNo"
                  value={formData.phNo}
                  onChange={handleInputChange}
                  placeholder="9876543210"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="preferredCountry">Preferred Country</label>
                <select
                  id="preferredCountry"
                  name="preferredCountry"
                  value={formData.preferredCountry}
                  onChange={handleInputChange}
                >
                  <option value="IN">India</option>
                  <option value="US">United States</option>
                  <option value="GB">United Kingdom</option>
                  <option value="CA">Canada</option>
                  <option value="AU">Australia</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="preferredCurrency">Preferred Currency</label>
                <select
                  id="preferredCurrency"
                  name="preferredCurrency"
                  value={formData.preferredCurrency}
                  onChange={handleInputChange}
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="CAD">CAD ($)</option>
                  <option value="AUD">AUD ($)</option>
                </select>
              </div>

              <div className="form-actions">
                <button type="submit" disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setEditing(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Account Status */}
        <div className="profile-card">
          <h2>Account Status</h2>
          <div className="profile-info">
            <div className="info-row">
              <label>Account Type:</label>
              <span className={`badge ${isAdmin ? 'badge-admin' : 'badge-user'}`}>
                {isAdmin ? 'Admin' : 'User'}
              </span>
            </div>
            <div className="info-row">
              <label>Verified:</label>
              <span className={`badge ${verificationStatus.isVerified ? 'badge-success' : 'badge-warning'}`}>
                {verificationStatus.isVerified ? 'Yes' : 'No'}
              </span>
            </div>
            <div className="info-row">
              <label>Email Verified:</label>
              <span className={`badge ${verificationStatus.isEmailVerified ? 'badge-success' : 'badge-warning'}`}>
                {verificationStatus.isEmailVerified ? 'Yes' : 'No'}
              </span>
            </div>
            <div className="info-row">
              <label>Phone Verified:</label>
              <span className={`badge ${verificationStatus.isPhoneVerified ? 'badge-success' : 'badge-warning'}`}>
                {verificationStatus.isPhoneVerified ? 'Yes' : 'No'}
              </span>
            </div>
            <div className="info-row">
              <label>Profile Complete:</label>
              <span className={`badge ${isProfileComplete ? 'badge-success' : 'badge-warning'}`}>
                {isProfileComplete ? 'Yes' : 'No'}
              </span>
            </div>
            <div className="info-row">
              <label>Last Login:</label>
              <span>
                {user?.lastLoginAt 
                  ? new Date(user.lastLoginAt).toLocaleString()
                  : 'Unknown'
                }
              </span>
            </div>
          </div>
        </div>

        {/* Location Preferences */}
        <div className="profile-card">
          <h2>Location & Currency</h2>
          <div className="profile-info">
            <div className="info-row">
              <label>Country:</label>
              <span>{user?.preferredCountry || 'Not set'}</span>
            </div>
            <div className="info-row">
              <label>Currency:</label>
              <span>{user?.preferredCurrency || 'Not set'}</span>
            </div>
            <div className="info-row">
              <label>Last Updated:</label>
              <span>
                {user?.locationUpdatedAt 
                  ? new Date(user.locationUpdatedAt).toLocaleDateString()
                  : 'Never'
                }
              </span>
            </div>
          </div>
          
          <div className="quick-actions">
            <button onClick={() => handleLocationUpdate('IN', 'INR')}>
              🇮🇳 India (INR)
            </button>
            <button onClick={() => handleLocationUpdate('US', 'USD')}>
              🇺🇸 USA (USD)
            </button>
            <button onClick={() => handleLocationUpdate('GB', 'GBP')}>
              🇬🇧 UK (GBP)
            </button>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="profile-card danger-zone">
          <h2>Danger Zone</h2>
          <p className="warning-text">
            Once you delete your account, there is no going back. Please be certain.
          </p>
          <button 
            onClick={handleDeleteAccount}
            className="btn-danger"
            disabled={loading}
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserProfileComponent;
