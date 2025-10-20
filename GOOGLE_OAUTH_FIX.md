# 🔧 Fixing Google OAuth Error 400: redirect_uri_mismatch

## Problem
You're seeing: **"Error 400: redirect_uri_mismatch"** when trying to sign in with Google.

## Root Cause
The redirect URI your app is using doesn't match what's configured in Google Cloud Console.

---

## ✅ SOLUTION

### Step 1: Get Your Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **yoraa-android-ios**
3. Click the ⚙️ gear icon → **Project settings**
4. Scroll down to **Your apps** section
5. Find your Web app or click **Add app** → **Web** if you haven't created one
6. Copy these values:
   - API Key
   - Auth Domain
   - Project ID
   - Storage Bucket
   - Messaging Sender ID
   - App ID

### Step 2: Update Your .env.development File

Replace the placeholder values in `.env.development` with your actual Firebase config:

```bash
VITE_FIREBASE_API_KEY=AIza...your-actual-key
VITE_FIREBASE_AUTH_DOMAIN=yoraa-android-ios.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=yoraa-android-ios
VITE_FIREBASE_STORAGE_BUCKET=yoraa-android-ios.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef
```

### Step 3: Configure Google Cloud Console

1. Go to [Google Cloud Console - Credentials](https://console.cloud.google.com/apis/credentials)
2. Select your project: **yoraa-android-ios**
3. Find your **OAuth 2.0 Client ID** (type: Web application)
4. Click **Edit** (pencil icon)
5. Under **Authorized redirect URIs**, add these:

   ```
   https://yoraa-android-ios.firebaseapp.com/__/auth/handler
   http://localhost:5173/__/auth/handler
   http://localhost:3000/__/auth/handler
   ```

6. Click **SAVE**

### Step 4: Restart Your Development Server

```bash
# Stop your current dev server (Ctrl+C)
npm run dev
# or
yarn dev
```

---

## 🧪 Test Your Fix

1. Open your app: http://localhost:5173
2. Click "Sign in with Google"
3. You should now see the Google sign-in popup without errors

---

## 📝 Additional Notes

### For Production Deployment

When you deploy to production (e.g., Netlify, Vercel):

1. Add your production domain to **Authorized redirect URIs**:
   ```
   https://your-domain.com/__/auth/handler
   https://your-domain.netlify.app/__/auth/handler
   ```

2. Update `.env.production` with the same Firebase config

3. Add environment variables in your hosting platform:
   - Netlify: Site settings → Environment variables
   - Vercel: Project settings → Environment Variables

### Common Issues

**Issue**: Still getting redirect_uri_mismatch
- **Solution**: Wait 5-10 minutes for Google Cloud changes to propagate
- Clear browser cache and cookies
- Try incognito/private browsing mode

**Issue**: Firebase config not loading
- **Solution**: Make sure your .env file starts with `VITE_` prefix
- Restart your dev server after changing .env files

**Issue**: "Firebase: Error (auth/configuration-not-found)"
- **Solution**: Verify your Firebase project ID is correct
- Check that you've enabled Google Sign-in in Firebase Console

---

## 🔐 Security Reminders

1. **Never commit** your actual Firebase API keys to Git
2. Add `.env.development` to `.gitignore`
3. Use environment variables in your CI/CD pipeline
4. Keep `.env.example` as a template with placeholder values

---

## 📚 Related Documentation

- [Firebase Auth Setup](https://firebase.google.com/docs/auth/web/google-signin)
- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
