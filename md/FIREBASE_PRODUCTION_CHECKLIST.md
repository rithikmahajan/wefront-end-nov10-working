# 🚀 Firebase SSO Production Deployment Checklist

## ✅ Pre-Deployment Checklist

### 1. Firebase Console Configuration
- [ ] **Add Authorized Domains**
  - Go to [Firebase Console > Authentication > Settings](https://console.firebase.google.com/project/yoraa-android-ios/authentication/settings)
  - Add: `yoraa.in.net`
  - Add: `www.yoraa.in.net` (if applicable)
  - Add: `api.yoraa.in.net` (if frontend hosted separately)
  
- [ ] **Google Sign-In Provider**
  - Go to Authentication > Sign-in method > Google
  - Verify OAuth redirect URIs include:
    - `https://yoraa-android-ios.firebaseapp.com/__/auth/handler`
    - `https://yoraa.in.net/__/auth/handler`
  
- [ ] **Apple Sign-In Provider**
  - Firebase: Enable Apple provider
  - Apple Developer Console:
    - Add Service ID
    - Add Return URLs:
      - `https://yoraa-android-ios.firebaseapp.com/__/auth/handler`
      - `https://yoraa.in.net/__/auth/handler`
  - Add Team ID and Key ID in Firebase
  
- [ ] **Phone Authentication**
  - Enable Phone provider
  - Configure reCAPTCHA v2
  - Add test phone numbers for testing
  
- [ ] **Email/Password (Optional)**
  - Enable if using email authentication
  - Configure password requirements

### 2. Backend (Contabo) Configuration

- [ ] **Firebase Admin SDK Setup**
  ```bash
  # Install Firebase Admin SDK on backend
  npm install firebase-admin
  ```
  
- [ ] **Environment Variables on Backend**
  ```bash
  FIREBASE_PROJECT_ID=yoraa-android-ios
  FIREBASE_CLIENT_EMAIL=your-service-account@yoraa-android-ios.iam.gserviceaccount.com
  FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
  ```
  
- [ ] **CORS Configuration**
  - Allow origin: `https://yoraa.in.net`
  - Allow methods: `GET, POST, PUT, DELETE, OPTIONS`
  - Allow headers: `Content-Type, Authorization`
  - Allow credentials: `true`
  
- [ ] **Auth Endpoints Working**
  - `POST /api/auth/google` - Google Sign-In
  - `POST /api/auth/apple` - Apple Sign-In
  - `POST /api/auth/phone/send-otp` - Send OTP
  - `POST /api/auth/phone/verify` - Verify OTP
  - `GET /api/auth/verify-token` - Verify Firebase token
  - `POST /api/auth/refresh` - Refresh token

### 3. Frontend Configuration

- [ ] **Environment Variables Set**
  - `.env.production` file configured
  - All VITE_FIREBASE_* variables set
  - `VITE_API_URL=https://api.yoraa.in.net/api`
  - `VITE_ENV=production`
  
- [ ] **Build Configuration**
  ```json
  // package.json
  {
    "scripts": {
      "build": "vite build",
      "build:prod": "vite build --mode production"
    }
  }
  ```
  
- [ ] **Firebase Config File**
  - Using environment variables
  - No hardcoded secrets
  - Proper error handling

### 4. Security

- [ ] **API Key Restrictions (Google Cloud Console)**
  - Go to [Google Cloud Console > Credentials](https://console.cloud.google.com/apis/credentials)
  - Select API key
  - Add Application restrictions:
    - HTTP referrers: `https://yoraa.in.net/*`
  - Add API restrictions:
    - Identity Toolkit API
    - Token Service API
  
- [ ] **Firebase Security Rules** (if using Firestore/Storage)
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
  
- [ ] **Environment Files in .gitignore**
  - `.env.production` in .gitignore
  - `.env.local` in .gitignore
  - No secrets in git history

### 5. Testing

- [ ] **Local Production Build Test**
  ```bash
  npm run build
  npm run preview
  ```
  
- [ ] **Test Google Sign-In**
  - Open browser console
  - Try Google Sign-In
  - Check for errors
  - Verify token received
  
- [ ] **Test Apple Sign-In**
  - Try Apple Sign-In
  - Verify email received
  - Check backend integration
  
- [ ] **Test Phone Auth**
  - Enter phone number
  - Receive OTP
  - Verify OTP
  - Login successful
  
- [ ] **Test Backend Integration**
  ```bash
  # Test Google auth endpoint
  curl -X POST https://api.yoraa.in.net/api/auth/google \
    -H "Content-Type: application/json" \
    -d '{"firebaseToken": "your-test-token"}'
  
  # Test CORS
  curl -H "Origin: https://yoraa.in.net" \
       -H "Access-Control-Request-Method: POST" \
       -H "Access-Control-Request-Headers: Content-Type, Authorization" \
       -X OPTIONS https://api.yoraa.in.net/api/auth/verify
  ```

### 6. Deployment

- [ ] **Build for Production**
  ```bash
  npm run build
  ```
  
- [ ] **Set Environment Variables on Hosting Platform**
  - Netlify: Site settings > Environment variables
  - Vercel: Project settings > Environment Variables
  - Custom: Set in server environment
  
- [ ] **Deploy to Production**
  ```bash
  # Example for Netlify
  netlify deploy --prod
  
  # Example for Vercel
  vercel --prod
  ```
  
- [ ] **Verify Deployment**
  - Visit production URL
  - Check console for errors
  - Test authentication flows

### 7. Monitoring & Analytics

- [ ] **Enable Firebase Analytics** (Optional)
  ```javascript
  import { getAnalytics } from "firebase/analytics";
  const analytics = getAnalytics(app);
  ```
  
- [ ] **Set Up Error Tracking**
  - Sentry, LogRocket, or similar
  - Track auth failures
  - Monitor API errors
  
- [ ] **Monitor Firebase Console**
  - Authentication > Users (track signups)
  - Authentication > Sign-in method (success rates)
  
- [ ] **Backend Logs**
  - Monitor auth endpoint logs
  - Track token verification failures
  - Monitor API response times

## 🧪 Testing Checklist

### Manual Testing

- [ ] Google Sign-In on desktop
- [ ] Google Sign-In on mobile
- [ ] Apple Sign-In on desktop
- [ ] Apple Sign-In on iOS
- [ ] Phone Auth with real number
- [ ] Email/Password login (if enabled)
- [ ] Token refresh
- [ ] Logout functionality

### Edge Cases

- [ ] Already logged-in user
- [ ] Cancelled auth popup
- [ ] Network error during auth
- [ ] Invalid phone number
- [ ] Expired OTP
- [ ] Popup blocked
- [ ] Invalid credentials

### Cross-Browser Testing

- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge
- [ ] Mobile Safari (iOS)
- [ ] Mobile Chrome (Android)

## 🚨 Rollback Plan

If something goes wrong:

1. **Revert to Previous Deployment**
   ```bash
   # Netlify
   netlify rollback
   
   # Vercel
   vercel rollback
   ```

2. **Switch to Development API**
   - Update environment variables
   - Point to staging backend

3. **Disable Problematic Provider**
   - Firebase Console > Authentication
   - Temporarily disable failing provider

## 📊 Success Metrics

Track these after deployment:

- [ ] Auth success rate > 95%
- [ ] Average auth time < 3 seconds
- [ ] No increase in error rate
- [ ] User feedback is positive
- [ ] No security alerts

## 🔗 Important Links

- **Firebase Console**: https://console.firebase.google.com/project/yoraa-android-ios
- **Google Cloud Console**: https://console.cloud.google.com/
- **Apple Developer**: https://developer.apple.com/account
- **Backend API**: https://api.yoraa.in.net/api
- **Production Site**: https://yoraa.in.net

## 📞 Emergency Contacts

- Backend Team: [Contact info]
- DevOps Team: [Contact info]
- Firebase Support: firebase.google.com/support

## ✅ Final Verification

Run this script before deploying:
```bash
bash verify-firebase-setup.sh
```

Expected output: All checks should pass ✅

---

**Date Created**: October 23, 2025
**Last Updated**: October 23, 2025
**Status**: Ready for production deployment
