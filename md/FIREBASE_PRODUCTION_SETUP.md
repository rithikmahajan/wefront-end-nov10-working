# Firebase SSO Authentication - Production Setup Guide

## 🔥 Firebase Configuration Status
✅ **Firebase SDK**: Already installed (`firebase: ^11.1.0`)
✅ **Environment Variables**: Already configured
✅ **Firebase Config File**: Already set up

## 📋 Current Configuration

### Project Details
- **Project ID**: `yoraa-android-ios`
- **Project Number**: `133733122921`
- **Web API Key**: `AIzaSyDrzngj26Irpf7vLI8MaA_70VVaT56XmS8`
- **App ID**: `1:133733122921:web:2d177abff9fb94ef35b3f8`

### Backend API
- **Production URL**: `https://api.yoraa.in.net/api`
- **Hosted on**: Contabo

## 🚀 Steps to Enable Production SSO

### 1. Add Authorized Domains in Firebase Console

You need to add your production domain(s) to the authorized domains list:

1. Go to [Firebase Console](https://console.firebase.google.com/project/yoraa-android-ios/authentication/settings)
2. Click on **Settings** tab (⚙️ gear icon)
3. Scroll down to **Authorized domains**
4. Click **Add domain** and add:
   - `yoraa.in.net` (your main domain)
   - `www.yoraa.in.net` (if using www)
   - `api.yoraa.in.net` (your backend domain)
   - Any other domains/subdomains you'll deploy to

**Important**: Without adding these domains, SSO will fail in production with CORS errors!

### 2. Configure OAuth Redirect URIs

For each authentication provider, you need to configure redirect URIs:

#### **Google Sign-In**
1. Go to **Authentication** > **Sign-in method**
2. Click on **Google** provider
3. Ensure these redirect URIs are whitelisted:
   ```
   https://yoraa.in.net/__/auth/handler
   https://www.yoraa.in.net/__/auth/handler
   ```

#### **Apple Sign-In**
1. Go to **Authentication** > **Sign-in method**
2. Click on **Apple** provider
3. Add redirect URIs:
   ```
   https://yoraa-android-ios.firebaseapp.com/__/auth/handler
   ```
4. In [Apple Developer Console](https://developer.apple.com/account/resources/identifiers/list):
   - Go to your Service ID
   - Add Return URLs:
     ```
     https://yoraa.in.net/__/auth/handler
     https://yoraa-android-ios.firebaseapp.com/__/auth/handler
     ```

#### **Phone Authentication**
1. Go to **Authentication** > **Sign-in method**
2. Enable **Phone** provider
3. Ensure reCAPTCHA is enabled for your domain

### 3. Update Firebase Console Settings

#### Enable Required Auth Providers
Make sure these are enabled in Firebase Console:
- ✅ Google
- ✅ Apple
- ✅ Phone
- ✅ Email/Password (if needed)

#### Configure OAuth Consent Screen
1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials/consent)
2. Select your project: `yoraa-android-ios`
3. Add authorized domains:
   - `yoraa.in.net`
4. Add test users (for testing phase)
5. Submit for verification (for production use)

### 4. Backend Integration Checklist

Ensure your Contabo backend has these endpoints working:

```javascript
// Required endpoints for SSO
POST /api/auth/google         // Google Sign-In
POST /api/auth/apple          // Apple Sign-In
POST /api/auth/phone/send-otp // Phone OTP
POST /api/auth/phone/verify   // Phone Verification
GET  /api/auth/verify-token   // Token Verification
```

#### Backend Firebase Admin SDK Setup
Your backend should have Firebase Admin SDK initialized:

```javascript
// backend/config/firebase.js
const admin = require('firebase-admin');

admin.initializeApp({
  credential: admin.credential.cert({
    projectId: "yoraa-android-ios",
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL
  })
});

// Verify Firebase token
async function verifyToken(idToken) {
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    return decodedToken;
  } catch (error) {
    throw new Error('Invalid token');
  }
}
```

### 5. CORS Configuration on Backend

Your Contabo backend needs proper CORS settings:

```javascript
// backend/middleware/cors.js
const cors = require('cors');

const allowedOrigins = [
  'http://localhost:5173',        // Local development
  'https://yoraa.in.net',         // Production
  'https://www.yoraa.in.net',     // Production with www
];

app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

## 🔐 Security Considerations

### 1. Environment Variables
Never commit `.env.production` to git. Use your hosting platform's environment variables:

```bash
# On your production server/Netlify/Vercel
VITE_API_URL=https://api.yoraa.in.net/api
VITE_FIREBASE_API_KEY=AIzaSyDrzngj26Irpf7vLI8MaA_70VVaT56XmS8
VITE_FIREBASE_AUTH_DOMAIN=yoraa-android-ios.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=yoraa-android-ios
VITE_FIREBASE_STORAGE_BUCKET=yoraa-android-ios.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=133733122921
VITE_FIREBASE_APP_ID=1:133733122921:web:2d177abff9fb94ef35b3f8
VITE_FIREBASE_MEASUREMENT_ID=G-HXS9N6W9D4
```

### 2. Firebase Security Rules
Update Firestore/Storage security rules if using them:

```javascript
// Firestore rules
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### 3. API Key Restrictions
In [Google Cloud Console](https://console.cloud.google.com/apis/credentials):
1. Click on your API key
2. Add **Application restrictions**:
   - HTTP referrers (web sites)
   - Add: `yoraa.in.net/*`
3. Add **API restrictions**:
   - Identity Toolkit API
   - Token Service API

## 🧪 Testing Production Setup

### 1. Test Google Sign-In
```javascript
// In browser console on production site
const auth = getAuth();
const provider = new GoogleAuthProvider();
signInWithPopup(auth, provider)
  .then((result) => {
    console.log('✅ Google Sign-In Success:', result.user);
    return result.user.getIdToken();
  })
  .then((token) => {
    console.log('🎫 Firebase Token:', token);
    // Send to your backend
    return fetch('https://api.yoraa.in.net/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firebaseToken: token })
    });
  })
  .catch((error) => {
    console.error('❌ Error:', error);
  });
```

### 2. Test Apple Sign-In
```javascript
// Similar to Google, but with Apple provider
const provider = new OAuthProvider('apple.com');
signInWithPopup(auth, provider)
  .then(/* same as above */)
  .catch(console.error);
```

### 3. Test Phone Authentication
```javascript
const recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
  size: 'invisible'
});

signInWithPhoneNumber(auth, '+1234567890', recaptchaVerifier)
  .then((confirmationResult) => {
    console.log('✅ OTP Sent');
    const code = prompt('Enter OTP:');
    return confirmationResult.confirm(code);
  })
  .then((result) => {
    console.log('✅ Phone Auth Success:', result.user);
  })
  .catch(console.error);
```

## 🐛 Common Issues & Solutions

### Issue 1: "auth/unauthorized-domain"
**Solution**: Add your domain to Authorized domains in Firebase Console

### Issue 2: "auth/popup-blocked"
**Solution**: Ensure popups are allowed, or use redirect method instead:
```javascript
import { signInWithRedirect, getRedirectResult } from 'firebase/auth';

// Trigger sign-in
signInWithRedirect(auth, provider);

// On redirect back, get result
getRedirectResult(auth)
  .then((result) => {
    if (result) {
      console.log('User:', result.user);
    }
  });
```

### Issue 3: CORS Errors
**Solution**: 
1. Verify backend CORS configuration
2. Check that credentials are included in requests
3. Ensure preflight requests are handled

### Issue 4: "auth/network-request-failed"
**Solution**: 
1. Check Firebase service status
2. Verify API key is correct
3. Check network connectivity
4. Verify no firewall/proxy blocking

## 📱 Mobile Considerations

If you're planning to use this in mobile apps (React Native, Flutter, etc.):

1. **iOS**: Add URL scheme in `Info.plist`
   ```xml
   <key>CFBundleURLTypes</key>
   <array>
     <dict>
       <key>CFBundleURLSchemes</key>
       <array>
         <string>com.googleusercontent.apps.133733122921-XXXXX</string>
       </array>
     </dict>
   </array>
   ```

2. **Android**: Add intent filter in `AndroidManifest.xml`
   ```xml
   <intent-filter>
     <action android:name="android.intent.action.VIEW" />
     <category android:name="android.intent.category.DEFAULT" />
     <category android:name="android.intent.category.BROWSABLE" />
     <data android:scheme="com.googleusercontent.apps.133733122921-XXXXX" />
   </intent-filter>
   ```

## 🚀 Deployment Checklist

- [ ] Add production domain to Firebase authorized domains
- [ ] Configure OAuth redirect URIs for all providers
- [ ] Set up CORS on backend
- [ ] Configure environment variables on hosting platform
- [ ] Test Google Sign-In on production
- [ ] Test Apple Sign-In on production
- [ ] Test Phone Auth on production
- [ ] Verify backend token validation
- [ ] Set up Firebase Analytics (optional)
- [ ] Configure API key restrictions
- [ ] Set up monitoring/error tracking

## 📞 Support Resources

- **Firebase Console**: https://console.firebase.google.com/project/yoraa-android-ios
- **Firebase Docs**: https://firebase.google.com/docs/auth/web/google-signin
- **Apple Sign-In**: https://firebase.google.com/docs/auth/web/apple
- **Phone Auth**: https://firebase.google.com/docs/auth/web/phone-auth

## 🎯 Next Steps

1. **Immediate**: Add your production domain to Firebase authorized domains
2. **Today**: Test SSO on staging environment
3. **This week**: Deploy to production with monitoring
4. **Ongoing**: Monitor auth metrics in Firebase Console

---

**Status**: ✅ Configuration file ready | ⚠️ Needs domain authorization in Firebase Console
**Last Updated**: October 23, 2025
