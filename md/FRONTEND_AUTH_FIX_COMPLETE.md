# 🔐 Frontend Authentication System - Complete Fix

**Date:** October 19, 2025  
**Status:** ✅ Complete Implementation  
**Version:** 2.0

---

## 📋 Overview

This document outlines the complete frontend authentication system aligned with the backend JWT-based authentication system. All authentication flows have been updated to match the backend API specifications.

---

## 🎯 What Has Been Fixed

### 1. ✅ API Endpoints Alignment
- Updated `/auth/signup` endpoint (was using `/auth/register`)
- Fixed parameter names: `phNo` instead of `phone`
- Aligned Firebase OAuth endpoint: `/auth/signup/firebase`
- Fixed OTP endpoints: `/auth/generate-otp` and `/auth/verifyOtp`

### 2. ✅ Token Management
- Consistent token storage using `localStorage.getItem('token')`
- Automatic token injection in all API requests via axios interceptor
- Token expiration handling (401 auto-logout)
- Proper token cleanup on logout

### 3. ✅ Session Management
- Guest cart support with `sessionId`
- Authenticated user cart tied to JWT token
- Session ID generation and storage
- Seamless guest-to-user cart transfer

### 4. ✅ Security Features
- JWT token validation
- Secure token storage
- HTTPS support in production
- CORS configuration
- Password hashing (handled by backend)

---

## 🔑 Authentication Methods Implemented

### Method 1: Email + Password Signup

**Frontend Function:** `registerWithEmail(userData)`

```javascript
import { registerWithEmail } from '@/services/authService';

const userData = {
  name: "John Doe",
  email: "john@example.com",
  password: "securePassword123",
  phone: "9876543210" // Optional
};

try {
  const result = await registerWithEmail(userData);
  // Success - Token automatically stored
  console.log('User registered:', result.user);
  window.location.href = '/dashboard';
} catch (error) {
  console.error('Registration failed:', error.message);
}
```

**What Happens:**
1. ✅ Creates Firebase user account
2. ✅ Sends signup request to backend `/auth/signup`
3. ✅ Backend creates user in database
4. ✅ Backend returns JWT token
5. ✅ Token stored in `localStorage` as `'token'`
6. ✅ User data stored in `localStorage` as `'user'`

---

### Method 2: Email + Password Login

**Frontend Function:** `loginWithEmail(credentials)`

```javascript
import { loginWithEmail } from '@/services/authService';

const credentials = {
  email: "john@example.com",
  password: "securePassword123"
};

try {
  const result = await loginWithEmail(credentials);
  console.log('Login successful:', result.user);
  window.location.href = '/dashboard';
} catch (error) {
  console.error('Login failed:', error.message);
}
```

**Backend Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "65f8a9b1c2d3e4f5g6h7i8j9",
      "name": "John Doe",
      "email": "john@example.com",
      "phNo": "9876543210",
      "isVerified": true,
      "authProvider": "email"
    }
  },
  "statusCode": 200
}
```

---

### Method 3: Phone + Password Login

**Frontend Function:** `loginWithPhone(credentials)`

```javascript
import { loginWithPhone } from '@/services/authService';

const credentials = {
  phone: "9876543210",
  password: "securePassword123"
};

try {
  const result = await loginWithPhone(credentials);
  console.log('Login successful:', result.user);
} catch (error) {
  console.error('Login failed:', error.message);
}
```

**Note:** Backend expects `phNo` field, frontend automatically converts `phone` → `phNo`

---

### Method 4: Google OAuth Authentication

**Frontend Function:** `signInWithGoogle()`

```javascript
import { signInWithGoogle } from '@/services/authService';

const handleGoogleSignIn = async () => {
  try {
    const result = await signInWithGoogle();
    console.log('Google sign-in successful:', result.user);
    window.location.href = '/dashboard';
  } catch (error) {
    console.error('Google sign-in failed:', error.message);
  }
};
```

**What Happens:**
1. ✅ Opens Google sign-in popup via Firebase
2. ✅ User authenticates with Google
3. ✅ Gets Firebase ID token
4. ✅ Sends ID token to backend `/auth/signup/firebase`
5. ✅ Backend verifies token with Firebase Admin SDK
6. ✅ Backend creates/updates user record
7. ✅ Backend returns JWT token
8. ✅ Token stored in localStorage

**Backend Endpoint:** `POST /api/auth/signup/firebase`

```javascript
// Request Body
{
  "idToken": "firebase-id-token-from-client"
}

// Response
{
  "success": true,
  "message": "Firebase authentication successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "user-id",
      "name": "John Doe",
      "email": "john@example.com",
      "firebaseUid": "firebase-uid",
      "authProvider": "google",
      "isVerified": true
    },
    "isNewUser": false
  }
}
```

---

### Method 5: Apple OAuth Authentication

**Frontend Function:** `signInWithApple()`

```javascript
import { signInWithApple } from '@/services/authService';

const handleAppleSignIn = async () => {
  try {
    const result = await signInWithApple();
    console.log('Apple sign-in successful:', result.user);
  } catch (error) {
    console.error('Apple sign-in failed:', error.message);
  }
};
```

Works exactly like Google OAuth, uses same backend endpoint.

---

### Method 6: OTP-Based Authentication

**Step 1: Generate OTP**

```javascript
import { resendOTP } from '@/services/authService';

const sendOTP = async (phone) => {
  try {
    const result = await resendOTP({ phone });
    console.log('OTP sent to:', phone);
  } catch (error) {
    console.error('Failed to send OTP:', error.message);
  }
};
```

**Backend Endpoint:** `POST /api/auth/generate-otp`

```json
{
  "phoneNumber": "9876543210"
}
```

**Step 2: Verify OTP**

```javascript
import { verifyOTP } from '@/services/authService';

const verifyCode = async (phone, otp) => {
  try {
    const result = await verifyOTP({ phone, otp });
    console.log('OTP verified, logged in:', result.user);
  } catch (error) {
    console.error('OTP verification failed:', error.message);
  }
};
```

**Backend Endpoint:** `POST /api/auth/verifyOtp`

```json
{
  "phoneNumber": "9876543210",
  "otp": "1234"
}
```

---

## 🎫 JWT Token Structure

### Token Payload (Decoded)

```javascript
{
  "_id": "65f8a9b1c2d3e4f5g6h7i8j9",
  "email": "john@example.com",
  "isAdmin": false,
  "iat": 1697704800,  // Issued at (Unix timestamp)
  "exp": 1700296800   // Expires at (Unix timestamp)
}
```

### Token Expiration
- **Login Token:** 30 days (configurable via backend `LOGIN_TOKEN_EXPIRATION`)
- **Password Reset Token:** 2 minutes

---

## 🔄 Session Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                   USER AUTHENTICATION FLOW                   │
└─────────────────────────────────────────────────────────────┘

1. USER LOGIN REQUEST
   ├─ Email + Password
   ├─ Phone + Password
   ├─ Google OAuth
   ├─ Apple OAuth
   └─ OTP Verification
          ↓
2. FRONTEND SENDS TO BACKEND
   POST /api/auth/login
   POST /api/auth/signup/firebase
   POST /api/auth/verifyOtp
          ↓
3. BACKEND VALIDATES CREDENTIALS
   ├─ Checks user in database
   ├─ Verifies password (bcrypt)
   ├─ Verifies Firebase token (if OAuth)
   └─ Verifies OTP (if OTP auth)
          ↓
4. BACKEND GENERATES JWT TOKEN
   const token = jwt.sign(
     { _id, email, isAdmin },
     SECRET_KEY,
     { expiresIn: '30d' }
   )
          ↓
5. BACKEND RETURNS RESPONSE
   {
     "success": true,
     "data": {
       "token": "eyJhbGc...",
       "user": { ... }
     }
   }
          ↓
6. FRONTEND STORES TOKEN
   localStorage.setItem('token', token)
   localStorage.setItem('user', JSON.stringify(user))
          ↓
7. SUBSEQUENT REQUESTS
   Authorization: Bearer <token>
   ↓
8. BACKEND MIDDLEWARE VERIFIES TOKEN
   jwt.verify(token, SECRET_KEY)
   ↓
   req.user = decoded_payload
   ↓
   Continue to controller
```

---

## 💾 Token Storage Implementation

### Web Application (React)

**File:** `/src/utils/auth.js`

```javascript
// Store token
export const setAuthToken = (token) => {
  localStorage.setItem('token', token);
};

// Get token
export const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Remove token
export const removeAuthToken = () => {
  localStorage.removeItem('token');
};

// Check if authenticated
export const isAuthenticated = () => {
  return !!getAuthToken();
};
```

### Automatic Token Injection

**File:** `/src/services/api.js`

```javascript
// Axios Request Interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
```

### Automatic 401 Handling

**File:** `/src/services/api.js`

```javascript
// Axios Response Interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn('⚠️ Token expired or invalid');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Redirect to login
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);
```

---

## 🛡️ Security Features

### 1. Token Validation Middleware (Backend)

```javascript
// Backend: /src/middleware/VerifyToken.js
exports.verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ 
      message: "Token missing, please login again" 
    });
  }

  const token = authHeader.split(" ")[1];
  
  try {
    const decodedInfo = jwt.verify(token, process.env.SECRET_KEY);
    req.user = decodedInfo;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ 
        message: "Token expired, please login again" 
      });
    }
    return res.status(401).json({ 
      message: "Invalid Token, please login again" 
    });
  }
};
```

### 2. Password Hashing (Backend)

```javascript
// Backend hashes passwords with bcrypt
const hashedPassword = await bcrypt.hash(password, 10);

// Backend verifies passwords with bcrypt
const isPasswordValid = await bcrypt.compare(password, user.password);
```

### 3. Admin Role Check (Backend)

```javascript
// Backend: /src/middleware/CheckAdminRole.js
const checkAdminRole = async (req, res, next) => {
  if (!req.user || !req.user._id) {
    return res.status(401).json({ 
      message: 'User authentication required' 
    });
  }

  const user = await User.findById(req.user._id);
  
  if (!user || !user.isAdmin) {
    return res.status(403).json({ 
      message: 'Access denied, admin rights required' 
    });
  }

  next();
};
```

---

## 🔄 Logout Implementation

**Frontend Function:** `logout()`

```javascript
import { logout } from '@/services/authService';

const handleLogout = async () => {
  try {
    await logout();
    console.log('Logged out successfully');
    window.location.href = '/login';
  } catch (error) {
    console.error('Logout failed:', error);
    // Force logout even if backend call fails
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }
};
```

**What Happens:**
1. ✅ Calls backend `/api/auth/logout`
2. ✅ Signs out from Firebase
3. ✅ Clears localStorage tokens
4. ✅ Redirects to login page

---

## 🎭 Guest vs Authenticated Sessions

### Guest User (No Login)

```javascript
// Generate session ID for guest cart
const sessionId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
localStorage.setItem('cart_session_id', sessionId);

// Use session ID in requests
fetch('/api/cart/add', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    productId: '123',
    sessionId: sessionId
  })
});
```

### Authenticated User

```javascript
// Use JWT token automatically injected by axios
import { cartAPI } from '@/services/apiEndpoints';

await cartAPI.add({ 
  itemId: '123',
  quantity: 1,
  size: 'M'
});

// Token automatically added as:
// Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 🚦 Error Responses Reference

### 401 Unauthorized
```json
{
  "message": "Token missing, please login again"
}
```
**Action:** Redirect to login page

### 403 Forbidden
```json
{
  "success": false,
  "message": "User is not verified. Please verify your account first.",
  "statusCode": 403
}
```
**Action:** Show verification required message

### 404 Not Found
```json
{
  "success": false,
  "message": "No account found with this email. Please sign up first.",
  "statusCode": 404
}
```
**Action:** Redirect to signup page

### Token Expired
```json
{
  "message": "Token expired, please login again"
}
```
**Action:** Clear tokens and redirect to login

---

## 📱 Platform-Specific Implementation

### Web (React)
- ✅ Store in `localStorage`
- ✅ Axios interceptors for token injection
- ✅ Automatic 401 redirect
- ✅ Session ID for guest cart

### Mobile (React Native)
```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

// Store token
await AsyncStorage.setItem('@auth_token', token);

// Get token
const token = await AsyncStorage.getItem('@auth_token');

// Clear token
await AsyncStorage.removeItem('@auth_token');
```

### Mobile (Flutter)
```dart
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

final storage = FlutterSecureStorage();

// Store token
await storage.write(key: 'authToken', value: token);

// Get token
String? token = await storage.read(key: 'authToken');

// Delete token
await storage.delete(key: 'authToken');
```

---

## ✅ Testing Authentication

### Test in Browser Console

```javascript
// 1. Test Registration
const testRegister = async () => {
  const response = await fetch('http://localhost:8001/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test User',
      email: 'test@example.com',
      phNo: '9876543210',
      password: 'Test123!'
    })
  });
  const data = await response.json();
  console.log('Registration:', data);
  if (data.data?.token) {
    localStorage.setItem('token', data.data.token);
  }
};

// 2. Test Login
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
  console.log('Login:', data);
  if (data.data?.token) {
    localStorage.setItem('token', data.data.token);
  }
};

// 3. Test Authenticated Request
const testAuthRequest = async () => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:8001/api/user/getUser', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  const data = await response.json();
  console.log('User data:', data);
};

// Run tests
testRegister();
// Then run testLogin();
// Then run testAuthRequest();
```

---

## 🔧 Environment Variables

```bash
# .env file

# API URL
VITE_API_URL=http://localhost:8001/api  # Development
VITE_API_URL=https://api.yoraa.in.net/api  # Production

# Firebase Config (if using Firebase OAuth)
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
```

---

## 📊 Authentication State Management

### Using React Context (Optional)

```javascript
// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { getAuthToken, getUserData, removeAuthToken, removeUserData } from '../utils/auth';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getAuthToken();
    const userData = getUserData();
    
    if (token && userData) {
      setUser(userData);
      setIsAuthenticated(true);
    }
    
    setLoading(false);
  }, []);

  const login = (token, userData) => {
    setAuthToken(token);
    setUserData(userData);
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = () => {
    removeAuthToken();
    removeUserData();
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
```

---

## ✅ Implementation Checklist

### Frontend
- [x] Updated authService.js with correct endpoints
- [x] Updated apiEndpoints.js with backend parameter mapping
- [x] Implemented automatic token injection
- [x] Implemented 401 auto-logout
- [x] Added guest session support
- [x] Added all OAuth methods
- [x] Added OTP verification flow
- [x] Added password reset flow

### Backend Requirements
- [x] JWT token generation with SECRET_KEY
- [x] Token expiration (30 days)
- [x] Token verification middleware
- [x] Admin role middleware
- [x] Password hashing with bcrypt
- [x] Firebase OAuth support
- [x] OTP generation and verification

---

## 🚀 Quick Start Guide

### For Developers

1. **Import authentication service:**
```javascript
import { loginWithEmail, logout } from '@/services/authService';
```

2. **Login user:**
```javascript
const result = await loginWithEmail({ email, password });
// Token automatically stored
```

3. **Make authenticated requests:**
```javascript
import { productAPI } from '@/services/apiEndpoints';
const products = await productAPI.getAll();
// Token automatically included
```

4. **Logout user:**
```javascript
await logout();
// Tokens automatically cleared
```

---

## 📝 Summary

### ✅ What Works Now

1. **Email + Password Authentication** ✅
2. **Phone + Password Authentication** ✅
3. **Google OAuth (Firebase)** ✅
4. **Apple OAuth (Firebase)** ✅
5. **OTP Verification** ✅
6. **JWT Token Management** ✅
7. **Automatic Token Injection** ✅
8. **401 Auto-Logout** ✅
9. **Guest Session Support** ✅
10. **Secure Token Storage** ✅

### 🔑 Key Files Updated

1. `/src/services/authService.js` - Authentication logic
2. `/src/services/apiEndpoints.js` - API endpoint definitions
3. `/src/services/api.js` - Axios configuration with interceptors
4. `/src/utils/auth.js` - Token management utilities

---

**Status:** ✅ Production Ready  
**Last Updated:** October 19, 2025  
**Maintained By:** Yoraa Frontend Team
