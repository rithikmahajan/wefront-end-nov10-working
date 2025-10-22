# 🎯 User Management Quick Reference Card

## 🚀 Quick Start

```javascript
// Import the hook
import useUser from '@/hooks/useUser';

// Use in component
function MyComponent() {
  const { user, loading, updateProfile } = useUser();
  
  if (loading) return <div>Loading...</div>;
  if (!user) return <div>Please login</div>;
  
  return <div>Welcome, {user.name}!</div>;
}
```

---

## 📖 useUser Hook API

### User Data
```javascript
const { 
  user,              // Current user object
  loading,           // Boolean: loading state
  error,             // String: error message
} = useUser();
```

### User Status
```javascript
const {
  isAuthenticated,   // Boolean: is logged in
  isAdmin,           // Boolean: is admin
  isVerified,        // Boolean: is verified
  userRole,          // String: 'admin' | 'user' | 'guest'
  isProfileComplete  // Boolean: profile complete
} = useUser();
```

### User Methods
```javascript
const {
  refreshUser,       // () => Promise - Refresh user data
  updateProfile,     // (data) => Promise - Update profile
  updateLocationPreferences, // (prefs) => Promise
  registerFCMToken,  // (token, platform) => Promise
  deleteAccount,     // () => Promise
  linkProvider       // (idToken) => Promise
} = useUser();
```

### User Info
```javascript
const {
  userId,            // String: user ID
  userName,          // String: user name
  userEmail,         // String: user email
  userPhone,         // String: user phone
  authProvider       // String: auth provider
} = useUser();
```

---

## 🔧 userService API

### Get Profile
```javascript
import userService from '@/services/userService';

const user = await userService.getProfile();
```

### Update Profile
```javascript
// Update current user
await userService.updateMyProfile({
  name: "New Name",
  email: "new@example.com",
  phNo: "9876543210"
});

// Or update specific user (admin)
await userService.updateProfile(userId, data);
```

### Location Preferences
```javascript
await userService.updateLocationPreferences({
  preferredCountry: "US",
  preferredCurrency: "USD"
});
```

### FCM Token
```javascript
await userService.registerFCMToken({
  fcmToken: "firebase-token",
  platform: "android" // or "ios"
});
```

### User Info
```javascript
// Get verification status
const status = userService.getVerificationStatus();

// Check profile completeness
const isComplete = userService.isProfileComplete();

// Get user role
const role = userService.getUserRole();
```

### Admin Functions
```javascript
// Get all users
const users = await userService.getAllUsers();

// Get total count
const response = await userService.getTotalUserCount();
console.log(response.data.totalUsers);
```

---

## 🌐 API Endpoints

### User Endpoints
```javascript
GET    /user/getUser              // Get current user
GET    /user/:id                  // Get user by ID
PATCH  /user/:id                  // Update user
GET    /user/getAlluser           // Get all users (admin)
DELETE /auth/delete-user/:id      // Delete account
GET    /auth/total-users          // Get user count (admin)
POST   /auth/link-provider        // Link OAuth provider
```

### Request Headers
```javascript
{
  'Authorization': 'Bearer <token>',
  'Content-Type': 'application/json'
}
```

---

## 📝 Common Patterns

### Update Profile
```javascript
const { updateProfile } = useUser();

const handleUpdate = async (e) => {
  e.preventDefault();
  
  const result = await updateProfile({
    name: formData.name,
    email: formData.email,
    phNo: formData.phone
  });
  
  if (result.success) {
    alert('Profile updated!');
  }
};
```

### Check Authentication
```javascript
const { isAuthenticated } = useUser();

if (!isAuthenticated) {
  return <Navigate to="/login" />;
}
```

### Admin Check
```javascript
const { isAdmin } = useUser();

if (!isAdmin) {
  return <div>Access denied</div>;
}
```

### Verification Check
```javascript
const { isVerified } = useUser();

if (!isVerified) {
  return (
    <div className="warning">
      Please verify your account
    </div>
  );
}
```

### Location Switcher
```javascript
const { updateLocationPreferences } = useUser();

const setLocation = async (country, currency) => {
  await updateLocationPreferences({
    preferredCountry: country,
    preferredCurrency: currency
  });
};

// Usage
<button onClick={() => setLocation('IN', 'INR')}>
  🇮🇳 India
</button>
```

---

## ⚠️ Error Handling

### With Hook
```javascript
const { user, error, refreshUser } = useUser();

if (error) {
  return (
    <div>
      <p>Error: {error}</p>
      <button onClick={refreshUser}>Retry</button>
    </div>
  );
}
```

### With Service
```javascript
try {
  await userService.getProfile();
} catch (error) {
  if (error.status === 401) {
    // Token expired
    logoutUser();
    window.location.href = '/login';
  } else {
    alert(error.message);
  }
}
```

---

## 🎨 UI Examples

### Profile Card
```javascript
const { user } = useUser();

<div className="profile-card">
  <h2>{user?.name}</h2>
  <p>{user?.email}</p>
  <p>{user?.phNo}</p>
  <span className={user?.isAdmin ? 'admin-badge' : 'user-badge'}>
    {user?.isAdmin ? 'Admin' : 'User'}
  </span>
</div>
```

### Verification Badge
```javascript
const { verificationStatus } = useUser();

{verificationStatus.isVerified ? (
  <span className="badge-success">✓ Verified</span>
) : (
  <span className="badge-warning">⚠ Unverified</span>
)}
```

### Edit Form
```javascript
const { user, updateProfile } = useUser();
const [formData, setFormData] = useState({
  name: user?.name || '',
  email: user?.email || ''
});

const handleSubmit = async (e) => {
  e.preventDefault();
  await updateProfile(formData);
};

<form onSubmit={handleSubmit}>
  <input
    value={formData.name}
    onChange={(e) => setFormData({...formData, name: e.target.value})}
  />
  <button type="submit">Save</button>
</form>
```

---

## 🔐 Security

### Token Storage
```javascript
import { getAuthToken, setAuthToken, removeAuthToken } from '@/utils/auth';

// Get token
const token = getAuthToken();

// Set token
setAuthToken('jwt-token-here');

// Remove token
removeAuthToken();
```

### User Data Storage
```javascript
import { getUserData, setUserData, removeUserData } from '@/utils/auth';

// Get user data
const user = getUserData();

// Set user data
setUserData(userObject);

// Remove user data
removeUserData();
```

### Logout
```javascript
import { logoutUser } from '@/utils/auth';

// Complete logout
logoutUser();
window.location.href = '/login';
```

---

## 📱 Platform Support

### Web (React)
```javascript
// Use localStorage
localStorage.setItem('token', token);
const token = localStorage.getItem('token');
```

### Mobile (React Native)
```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

await AsyncStorage.setItem('@auth_token', token);
const token = await AsyncStorage.getItem('@auth_token');
```

### Flutter
```dart
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

final storage = FlutterSecureStorage();
await storage.write(key: 'token', value: token);
```

---

## 🧪 Testing

### Test Page
```bash
# Open test page in browser
open test-user-management.html
```

### Manual Test
```javascript
// 1. Login
const response = await fetch('https://api.yoraa.in.net/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'test@example.com', password: 'password' })
});
const { data } = await response.json();
localStorage.setItem('token', data.token);

// 2. Get profile
const user = await userService.getProfile();
console.log(user);

// 3. Update profile
await userService.updateMyProfile({ name: 'New Name' });
```

---

## 📚 Files Reference

```
/src/services/userService.js        - User API service
/src/hooks/useUser.js               - React hook
/src/components/UserProfileComponent.jsx - Profile component
/src/services/apiEndpoints.js       - API endpoints
/src/utils/auth.js                  - Auth utilities
test-user-management.html           - Testing interface
USER_MANAGEMENT_FRONTEND_COMPLETE.md - Full documentation
```

---

## ✅ Checklist

Before using in production:

- [ ] Import useUser hook
- [ ] Check authentication status
- [ ] Handle loading states
- [ ] Handle error states
- [ ] Implement logout functionality
- [ ] Add verification checks
- [ ] Test on all platforms
- [ ] Verify API endpoints
- [ ] Check HTTPS in production
- [ ] Implement proper error logging

---

**Last Updated:** October 19, 2025  
**Quick Reference v2.0**
