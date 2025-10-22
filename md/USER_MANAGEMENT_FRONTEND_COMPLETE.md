# 👥 User Management - Frontend Implementation Complete

## 📋 Table of Contents
1. [Overview](#overview)
2. [User Service](#user-service)
3. [User Hook](#user-hook)
4. [User Components](#user-components)
5. [Usage Examples](#usage-examples)
6. [API Endpoints Reference](#api-endpoints-reference)
7. [Error Handling](#error-handling)
8. [Best Practices](#best-practices)

---

## 🎯 Overview

Complete frontend implementation for user management system with:
- ✅ User profile management
- ✅ Profile updates
- ✅ Location preferences
- ✅ FCM token registration
- ✅ Account linking
- ✅ Account deletion
- ✅ Role & verification checks
- ✅ React hooks integration

---

## 🔧 User Service

### Location
`/src/services/userService.js`

### Key Features

#### 1. Get User Profile
```javascript
import userService from '@/services/userService';

// Get current user profile
const userData = await userService.getProfile();
console.log(userData);
```

**Response:**
```json
{
  "_id": "65f8a9b1c2d3e4f5g6h7i8j9",
  "name": "John Doe",
  "email": "john@example.com",
  "phNo": "9876543210",
  "isVerified": true,
  "isPhoneVerified": true,
  "isEmailVerified": true,
  "isAdmin": false,
  "isProfile": true,
  "authProvider": "email",
  "preferredCountry": "IN",
  "preferredCurrency": "INR",
  "lastLoginAt": "2025-10-19T10:30:00.000Z",
  "createdAt": "2025-01-15T08:00:00.000Z"
}
```

---

#### 2. Update User Profile
```javascript
// Update current user's profile
const result = await userService.updateMyProfile({
  name: "John Smith",
  email: "john.smith@example.com",
  phNo: "9876543210"
});

console.log(result); // Updated user object
```

**Or update specific user (admin):**
```javascript
// Update specific user by ID
const result = await userService.updateProfile(userId, {
  name: "Updated Name",
  email: "new@example.com"
});
```

---

#### 3. Update Location Preferences
```javascript
// Update country and currency preferences
await userService.updateLocationPreferences({
  preferredCountry: "US",
  preferredCurrency: "USD"
});
```

**Supported Countries:**
- `IN` - India (INR)
- `US` - United States (USD)
- `GB` - United Kingdom (GBP)
- `CA` - Canada (CAD)
- `AU` - Australia (AUD)

---

#### 4. Register FCM Token (Push Notifications)
```javascript
// Register device for push notifications
await userService.registerFCMToken({
  fcmToken: "firebase-cloud-messaging-token",
  platform: "android" // or "ios"
});
```

---

#### 5. Link OAuth Provider
```javascript
import { getFirebaseToken } from '@/services/authService';

// Link Google/Apple account to existing account
const firebaseToken = await getFirebaseToken();

await userService.linkAuthProvider({
  idToken: firebaseToken
});
```

---

#### 6. Delete Account
```javascript
// Delete user account (requires confirmation)
const currentUser = getUserData();

await userService.deleteAccount(currentUser._id);

// Clear local storage and redirect
logoutUser();
window.location.href = '/';
```

---

#### 7. Get Verification Status
```javascript
// Check user verification status (works offline)
const status = userService.getVerificationStatus();

console.log(status);
/*
{
  isVerified: true,
  isPhoneVerified: true,
  isEmailVerified: true,
  isAdmin: false,
  authProvider: "email"
}
*/
```

---

#### 8. Check Profile Completeness
```javascript
// Check if profile has all required information
const isComplete = userService.isProfileComplete();

if (!isComplete) {
  console.log('Please complete your profile');
}
```

---

#### 9. Get User Role
```javascript
// Get user role
const role = userService.getUserRole();
console.log(role); // "admin" | "user" | "guest"
```

---

#### 10. Admin Functions

**Get All Users (Admin Only):**
```javascript
const allUsers = await userService.getAllUsers();
console.log(allUsers);
```

**Get Total User Count (Admin Only):**
```javascript
const response = await userService.getTotalUserCount();
console.log(response.data.totalUsers);
```

---

## ⚛️ User Hook

### Location
`/src/hooks/useUser.js`

### Basic Usage
```javascript
import useUser from '@/hooks/useUser';

function MyComponent() {
  const {
    user,
    loading,
    error,
    isAuthenticated,
    isAdmin,
    isVerified,
    updateProfile,
    refreshUser
  } = useUser();

  if (!isAuthenticated) {
    return <div>Please login</div>;
  }

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h1>Welcome, {user.name}!</h1>
      <p>Email: {user.email}</p>
      <p>Phone: {user.phNo}</p>
    </div>
  );
}
```

---

### Hook Return Values

```javascript
const {
  // User data
  user,              // Current user object
  loading,           // Loading state
  error,             // Error message
  
  // User state
  isAuthenticated,   // Is user logged in
  isAdmin,           // Is user admin
  isVerified,        // Is user verified
  userRole,          // User role ('admin' | 'user' | 'guest')
  verificationStatus,// Full verification status object
  isProfileComplete, // Is profile complete
  
  // User methods
  refreshUser,       // Refresh user data from backend
  updateProfile,     // Update user profile
  updateLocationPreferences, // Update location
  registerFCMToken,  // Register FCM token
  deleteAccount,     // Delete account
  linkProvider,      // Link OAuth provider
  
  // User info helpers
  userId,            // User ID
  userName,          // User name
  userEmail,         // User email
  userPhone,         // User phone
  authProvider       // Auth provider
} = useUser();
```

---

## 🧩 User Components

### Complete Profile Component

Location: `/src/components/UserProfileComponent.jsx`

**Usage:**
```javascript
import UserProfileComponent from '@/components/UserProfileComponent';

function ProfilePage() {
  return <UserProfileComponent />;
}
```

**Features:**
- ✅ View user profile
- ✅ Edit profile inline
- ✅ Update location preferences
- ✅ Verification status display
- ✅ Profile completeness indicator
- ✅ Account deletion
- ✅ Logout functionality
- ✅ Admin badge display
- ✅ Activity tracking

---

### Custom Profile Component Example

```javascript
import { useState } from 'react';
import useUser from '@/hooks/useUser';

function SimpleProfile() {
  const { user, updateProfile, loading } = useUser();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await updateProfile(formData);
    
    if (result.success) {
      alert('Profile updated!');
      setEditing(false);
    } else {
      alert('Update failed: ' + result.error);
    }
  };

  return (
    <div>
      <h1>{user?.name}</h1>
      
      {editing ? (
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            placeholder="Name"
          />
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            placeholder="Email"
          />
          <button type="submit" disabled={loading}>
            Save
          </button>
          <button type="button" onClick={() => setEditing(false)}>
            Cancel
          </button>
        </form>
      ) : (
        <div>
          <p>Name: {user?.name}</p>
          <p>Email: {user?.email}</p>
          <button onClick={() => setEditing(true)}>Edit</button>
        </div>
      )}
    </div>
  );
}
```

---

## 📝 Usage Examples

### Example 1: Profile Settings Component

```javascript
import useUser from '@/hooks/useUser';

function ProfileSettings() {
  const { 
    user, 
    updateProfile, 
    updateLocationPreferences,
    loading 
  } = useUser();

  const handleCountryChange = async (country, currency) => {
    const result = await updateLocationPreferences({
      preferredCountry: country,
      preferredCurrency: currency
    });

    if (result.success) {
      alert('Location updated!');
    }
  };

  return (
    <div>
      <h2>Location Preferences</h2>
      <p>Current: {user?.preferredCountry} ({user?.preferredCurrency})</p>
      
      <button onClick={() => handleCountryChange('IN', 'INR')}>
        🇮🇳 India
      </button>
      <button onClick={() => handleCountryChange('US', 'USD')}>
        🇺🇸 USA
      </button>
      <button onClick={() => handleCountryChange('GB', 'GBP')}>
        🇬🇧 UK
      </button>
    </div>
  );
}
```

---

### Example 2: Verification Status Banner

```javascript
import useUser from '@/hooks/useUser';

function VerificationBanner() {
  const { isVerified, verificationStatus } = useUser();

  if (isVerified) return null;

  return (
    <div className="banner banner-warning">
      <h3>⚠️ Account Not Verified</h3>
      {!verificationStatus.isEmailVerified && (
        <p>Please verify your email address</p>
      )}
      {!verificationStatus.isPhoneVerified && (
        <p>Please verify your phone number</p>
      )}
      <button>Verify Now</button>
    </div>
  );
}
```

---

### Example 3: Admin-Only Section

```javascript
import useUser from '@/hooks/useUser';

function AdminDashboard() {
  const { isAdmin, isAuthenticated } = useUser();

  if (!isAuthenticated) {
    return <div>Please login</div>;
  }

  if (!isAdmin) {
    return <div>Access denied. Admin only.</div>;
  }

  return (
    <div>
      <h1>Admin Dashboard</h1>
      {/* Admin content */}
    </div>
  );
}
```

---

### Example 4: Profile Completeness Prompt

```javascript
import useUser from '@/hooks/useUser';

function ProfilePrompt() {
  const { isProfileComplete, user } = useUser();

  if (isProfileComplete) return null;

  return (
    <div className="prompt">
      <h3>Complete Your Profile</h3>
      <p>Add more information to unlock all features</p>
      <ul>
        {!user?.name && <li>Add your name</li>}
        {!user?.email && <li>Add your email</li>}
        {!user?.phNo && <li>Add your phone number</li>}
      </ul>
      <button onClick={() => window.location.href = '/profile/edit'}>
        Complete Profile
      </button>
    </div>
  );
}
```

---

### Example 5: User Activity Display

```javascript
import useUser from '@/hooks/useUser';
import userService from '@/services/userService';

function UserActivity() {
  const { user } = useUser();
  const activity = userService.getUserActivity();

  return (
    <div>
      <h3>Account Activity</h3>
      <p>Member since: {new Date(user?.createdAt).toLocaleDateString()}</p>
      <p>Last login: {new Date(activity?.lastLoginAt).toLocaleString()}</p>
      {activity?.lastLogoutAt && (
        <p>Last logout: {new Date(activity.lastLogoutAt).toLocaleString()}</p>
      )}
    </div>
  );
}
```

---

## 🔌 API Endpoints Reference

### User Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/user/getUser` | Get current user profile | Yes |
| GET | `/user/:id` | Get user by ID | Yes |
| PATCH | `/user/:id` | Update user profile | Yes (Own or Admin) |
| GET | `/user/getAlluser` | Get all users | Yes (Admin) |
| DELETE | `/auth/delete-user/:id` | Delete user account | Yes (Own or Admin) |
| GET | `/auth/total-users` | Get total user count | Yes (Admin) |
| POST | `/auth/link-provider` | Link OAuth provider | Yes |

---

### Request Examples

#### Update Profile
```javascript
PATCH /api/user/65f8a9b1c2d3e4f5g6h7i8j9
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Smith",
  "email": "john.smith@example.com",
  "phNo": "9876543210",
  "preferredCountry": "IN",
  "preferredCurrency": "INR"
}
```

#### Register FCM Token
```javascript
PATCH /api/user/65f8a9b1c2d3e4f5g6h7i8j9
Authorization: Bearer <token>
Content-Type: application/json

{
  "fcmToken": "fcm-token-here",
  "platform": "android"
}
```

---

## ⚠️ Error Handling

### Common Errors

#### 1. Unauthorized (401)
```javascript
try {
  await userService.getProfile();
} catch (error) {
  if (error.status === 401) {
    // Token expired or invalid
    logoutUser();
    window.location.href = '/login';
  }
}
```

#### 2. Forbidden (403)
```javascript
try {
  await userService.updateProfile(otherUserId, data);
} catch (error) {
  if (error.status === 403) {
    alert('You can only update your own profile');
  }
}
```

#### 3. Not Found (404)
```javascript
try {
  await userService.getUserById(userId);
} catch (error) {
  if (error.status === 404) {
    alert('User not found');
  }
}
```

---

### Error Handling Pattern

```javascript
import useUser from '@/hooks/useUser';

function ProfileComponent() {
  const { user, error, loading, refreshUser } = useUser();

  // Loading state
  if (loading && !user) {
    return <div>Loading...</div>;
  }

  // Error state
  if (error) {
    return (
      <div className="error">
        <p>Error: {error}</p>
        <button onClick={refreshUser}>Retry</button>
      </div>
    );
  }

  // Success state
  return <div>Welcome, {user?.name}!</div>;
}
```

---

## ✅ Best Practices

### 1. Always Check Authentication
```javascript
const { isAuthenticated } = useUser();

if (!isAuthenticated) {
  return <Navigate to="/login" />;
}
```

### 2. Handle Loading States
```javascript
const { user, loading } = useUser();

if (loading && !user) {
  return <Spinner />;
}
```

### 3. Validate User Input
```javascript
const handleUpdate = async (data) => {
  if (!data.name || data.name.trim() === '') {
    alert('Name is required');
    return;
  }

  if (!data.email || !data.email.includes('@')) {
    alert('Valid email is required');
    return;
  }

  await updateProfile(data);
};
```

### 4. Show Verification Status
```javascript
const { isVerified } = useUser();

if (!isVerified) {
  return (
    <div className="warning-banner">
      Please verify your account to continue
    </div>
  );
}
```

### 5. Refresh User Data After Updates
```javascript
const { refreshUser, updateProfile } = useUser();

const handleUpdate = async (data) => {
  await updateProfile(data);
  await refreshUser(); // Sync with backend
};
```

### 6. Use Local Storage for Quick Checks
```javascript
// Use getUserData() for quick checks without API calls
import { getUserData } from '@/utils/auth';

const user = getUserData();

if (user?.isAdmin) {
  // Show admin UI immediately
}
```

### 7. Implement Confirmation for Destructive Actions
```javascript
const handleDelete = async () => {
  const confirmed = window.confirm(
    'Are you sure you want to delete your account?'
  );

  if (!confirmed) return;

  await deleteAccount();
};
```

### 8. Handle Token Expiration Gracefully
```javascript
try {
  await userService.getProfile();
} catch (error) {
  if (error.status === 401) {
    // Token expired
    logoutUser();
    alert('Session expired. Please login again.');
    window.location.href = '/login';
  }
}
```

---

## 🎯 Integration Checklist

- ✅ User service created (`/src/services/userService.js`)
- ✅ User hook created (`/src/hooks/useUser.js`)
- ✅ Profile component created (`/src/components/UserProfileComponent.jsx`)
- ✅ API endpoints updated (`/src/services/apiEndpoints.js`)
- ✅ Auth utilities working (`/src/utils/auth.js`)
- ✅ Error handling implemented
- ✅ Loading states handled
- ✅ Verification checks added
- ✅ Admin role checks added
- ✅ Location preferences supported
- ✅ FCM token registration supported
- ✅ Account linking supported
- ✅ Account deletion supported

---

## 🚀 Quick Start

1. **Import the hook:**
```javascript
import useUser from '@/hooks/useUser';
```

2. **Use in your component:**
```javascript
function MyComponent() {
  const { user, loading, updateProfile } = useUser();
  
  // Your component logic
}
```

3. **Update profile:**
```javascript
const result = await updateProfile({
  name: "New Name",
  email: "new@example.com"
});
```

4. **Check user status:**
```javascript
const { isAuthenticated, isAdmin, isVerified } = useUser();
```

---

## 📚 Related Documentation

- [Authentication System](./FRONTEND_AUTH_FIX_COMPLETE.md)
- [API Endpoints](./API_SETUP_README.md)
- [Quick Reference](./QUICK_REFERENCE.md)
- [Backend Integration](./BACKEND_API_INTEGRATION_COMPLETE.md)

---

**Last Updated:** October 19, 2025  
**Version:** 2.0  
**Status:** ✅ Complete & Production Ready  
**Maintained By:** Yoraa Frontend Team
