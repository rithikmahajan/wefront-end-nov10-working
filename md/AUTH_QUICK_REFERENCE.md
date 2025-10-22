# 🚀 Authentication System - Quick Reference Guide

**Last Updated:** October 19, 2025

---

## 📌 Quick Links

- [Complete Documentation](./FRONTEND_AUTH_FIX_COMPLETE.md)
- [Test Page](./test-auth-system.html)
- [Login Component Example](./src/components/LoginPage.jsx)

---

## 🔑 Import Authentication Functions

```javascript
// Import all auth methods
import { 
  loginWithEmail, 
  loginWithPhone, 
  signInWithGoogle, 
  signInWithApple,
  verifyOTP,
  resendOTP,
  logout 
} from '@/services/authService';

// Import auth utilities
import { 
  isAuthenticated, 
  getUserData, 
  getAuthToken,
  isAdmin,
  isVerified 
} from '@/utils/auth';
```

---

## 🎯 Common Use Cases

### 1. Email + Password Login

```javascript
const handleLogin = async (email, password) => {
  try {
    const result = await loginWithEmail({ email, password });
    console.log('✅ Logged in:', result.user);
    // Token automatically stored in localStorage
    navigate('/dashboard');
  } catch (error) {
    console.error('❌ Login failed:', error.message);
  }
};
```

### 2. Phone + Password Login

```javascript
const handlePhoneLogin = async (phone, password) => {
  try {
    const result = await loginWithPhone({ phone, password });
    console.log('✅ Logged in:', result.user);
    navigate('/dashboard');
  } catch (error) {
    console.error('❌ Login failed:', error.message);
  }
};
```

### 3. Google OAuth Login

```javascript
const handleGoogleLogin = async () => {
  try {
    const result = await signInWithGoogle();
    console.log('✅ Google login:', result.user);
    navigate('/dashboard');
  } catch (error) {
    console.error('❌ Google login failed:', error.message);
  }
};
```

### 4. OTP Authentication

```javascript
// Step 1: Send OTP
const sendOTP = async (phone) => {
  try {
    await resendOTP({ phone });
    console.log('✅ OTP sent');
    setShowOTPInput(true);
  } catch (error) {
    console.error('❌ OTP send failed:', error.message);
  }
};

// Step 2: Verify OTP
const verifyCode = async (phone, otp) => {
  try {
    const result = await verifyOTP({ phone, otp });
    console.log('✅ OTP verified:', result.user);
    navigate('/dashboard');
  } catch (error) {
    console.error('❌ Verification failed:', error.message);
  }
};
```

### 5. Check Authentication Status

```javascript
import { isAuthenticated, getUserData } from '@/utils/auth';

// Check if logged in
if (isAuthenticated()) {
  console.log('User is logged in');
  const user = getUserData();
  console.log('User:', user);
}
```

### 6. Logout

```javascript
import { logout } from '@/services/authService';

const handleLogout = async () => {
  try {
    await logout();
    console.log('✅ Logged out');
    navigate('/login');
  } catch (error) {
    console.error('❌ Logout failed:', error);
    // Force logout anyway
    localStorage.clear();
    navigate('/login');
  }
};
```

### 7. Protected Route Component

```javascript
import { Navigate } from 'react-router-dom';
import { isAuthenticated } from '@/utils/auth';

const ProtectedRoute = ({ children }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Usage in App.jsx
<Route path="/dashboard" element={
  <ProtectedRoute>
    <Dashboard />
  </ProtectedRoute>
} />
```

### 8. Admin-Only Route

```javascript
import { Navigate } from 'react-router-dom';
import { isAuthenticated, isAdmin } from '@/utils/auth';

const AdminRoute = ({ children }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdmin()) {
    return <Navigate to="/unauthorized" replace />;
  }
  return children;
};
```

### 9. Make Authenticated API Request

```javascript
import { productAPI } from '@/services/apiEndpoints';

// Token automatically included via axios interceptor
const fetchProducts = async () => {
  try {
    const response = await productAPI.getAll({ page: 1, limit: 20 });
    console.log('Products:', response.data);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### 10. Manual API Request with Token

```javascript
const token = localStorage.getItem('token');

fetch('http://localhost:8001/api/user/getUser', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(res => res.json())
.then(data => console.log(data));
```

---

## 🔐 Backend API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login with email/phone |
| POST | `/api/auth/signup/firebase` | OAuth (Google/Apple) |
| POST | `/api/auth/generate-otp` | Send OTP to phone |
| POST | `/api/auth/verifyOtp` | Verify OTP code |
| POST | `/api/auth/logout` | Logout user |
| POST | `/api/auth/refresh-token` | Refresh JWT token |

### Request Examples

**Signup:**
```javascript
POST /api/auth/signup
{
  "name": "John Doe",
  "email": "john@example.com",
  "phNo": "9876543210",
  "password": "securePassword123"
}
```

**Email Login:**
```javascript
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Phone Login:**
```javascript
POST /api/auth/login
{
  "phNo": "9876543210",
  "password": "securePassword123"
}
```

**Firebase OAuth:**
```javascript
POST /api/auth/signup/firebase
{
  "idToken": "firebase-id-token-from-client"
}
```

**Generate OTP:**
```javascript
POST /api/auth/generate-otp
{
  "phoneNumber": "9876543210"
}
```

**Verify OTP:**
```javascript
POST /api/auth/verifyOtp
{
  "phoneNumber": "9876543210",
  "otp": "1234"
}
```

---

## 📦 Response Format

### Success Response

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "user-id",
      "name": "John Doe",
      "email": "john@example.com",
      "phNo": "9876543210",
      "isVerified": true,
      "isAdmin": false,
      "authProvider": "email"
    }
  },
  "statusCode": 200
}
```

### Error Response

```json
{
  "success": false,
  "message": "Invalid credentials",
  "statusCode": 401
}
```

---

## 🎭 JWT Token Structure

```javascript
// Decoded token payload
{
  "_id": "user-id",
  "email": "john@example.com",
  "isAdmin": false,
  "iat": 1697704800,  // Issued at
  "exp": 1700296800   // Expires at (30 days)
}
```

---

## 💾 Token Storage

### Store Token
```javascript
localStorage.setItem('token', token);
```

### Get Token
```javascript
const token = localStorage.getItem('token');
```

### Remove Token
```javascript
localStorage.removeItem('token');
```

### All Storage Keys (Backward Compatible)
- `token` (primary)
- `authToken`
- `yoraa_auth_token`
- `user` (user data)
- `userData`
- `yoraa_user`

---

## 🚦 Error Codes

| Code | Message | Action |
|------|---------|--------|
| 401 | Token expired/invalid | Redirect to login |
| 403 | User not verified | Show verification message |
| 404 | User not found | Redirect to signup |
| 500 | Server error | Show error message |

---

## 🧪 Testing

### Test in Browser Console

```javascript
// 1. Test Login
const testLogin = async () => {
  const response = await fetch('http://localhost:8001/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'test@example.com',
      password: 'Test123!'
    })
  });
  const data = await response.json();
  console.log(data);
  if (data.data?.token) {
    localStorage.setItem('token', data.data.token);
  }
};

testLogin();

// 2. Test Authenticated Request
const testAuth = async () => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:8001/api/user/getUser', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  const data = await response.json();
  console.log(data);
};

testAuth();
```

### Use Test Page

1. Open `test-auth-system.html` in browser
2. Test all authentication methods
3. View token and responses
4. Debug issues

---

## 🛠️ Troubleshooting

### Issue: Token not being sent

**Solution:**
```javascript
// Check if token exists
const token = localStorage.getItem('token');
console.log('Token:', token);

// Check axios interceptor is working
import api from '@/services/api';
console.log('API config:', api.defaults);
```

### Issue: 401 Unauthorized

**Solution:**
```javascript
// Verify token format
const token = localStorage.getItem('token');
console.log('Token starts with Bearer?', token?.startsWith('Bearer'));

// Should NOT include 'Bearer' in storage, only in header
// Wrong: localStorage.setItem('token', 'Bearer eyJhbG...')
// Correct: localStorage.setItem('token', 'eyJhbG...')
```

### Issue: CORS Error

**Solution:**
- Backend must allow `http://localhost:5173` (Vite dev server)
- Backend must include `Authorization` in `Access-Control-Allow-Headers`
- Backend should set `credentials: true` if using cookies

---

## ✅ Checklist for Implementation

### Frontend
- [ ] Import auth functions from `@/services/authService`
- [ ] Create login/signup forms
- [ ] Handle form submission with try/catch
- [ ] Store token on successful login
- [ ] Redirect after successful authentication
- [ ] Show error messages to user
- [ ] Implement protected routes
- [ ] Add logout functionality
- [ ] Test all authentication methods

### Backend Verification
- [ ] `/api/auth/signup` endpoint working
- [ ] `/api/auth/login` accepts email OR phNo
- [ ] `/api/auth/signup/firebase` accepts idToken
- [ ] JWT tokens being issued correctly
- [ ] Token expiration set to 30 days
- [ ] CORS configured properly
- [ ] OTP endpoints working

---

## 📚 Additional Resources

- **Full Documentation:** [FRONTEND_AUTH_FIX_COMPLETE.md](./FRONTEND_AUTH_FIX_COMPLETE.md)
- **API Endpoints:** [src/services/apiEndpoints.js](./src/services/apiEndpoints.js)
- **Auth Service:** [src/services/authService.js](./src/services/authService.js)
- **Auth Utils:** [src/utils/auth.js](./src/utils/auth.js)
- **Test Page:** [test-auth-system.html](./test-auth-system.html)
- **Login Example:** [src/components/LoginPage.jsx](./src/components/LoginPage.jsx)

---

## 🆘 Need Help?

### Common Questions

**Q: How do I check if a user is logged in?**
```javascript
import { isAuthenticated } from '@/utils/auth';
if (isAuthenticated()) {
  // User is logged in
}
```

**Q: How do I get current user data?**
```javascript
import { getUserData } from '@/utils/auth';
const user = getUserData();
console.log(user.name, user.email);
```

**Q: How do I make an authenticated API call?**
```javascript
import { productAPI } from '@/services/apiEndpoints';
// Token automatically included
const products = await productAPI.getAll();
```

**Q: Token expired, what to do?**
```javascript
// Interceptor automatically redirects to login on 401
// Manual handling:
if (error.response?.status === 401) {
  localStorage.clear();
  window.location.href = '/login';
}
```

---

**Status:** ✅ Production Ready  
**Last Updated:** October 19, 2025  
**Maintained By:** Yoraa Frontend Team
