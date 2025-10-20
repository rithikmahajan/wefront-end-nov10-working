# 🔧 Google OAuth Still Not Working - Advanced Troubleshooting

## Current Situation
You've added the redirect URIs to Google Cloud Console, but still seeing "Error 400: redirect_uri_mismatch"

---

## ✅ Quick Fixes to Try (In Order)

### 1. **Wait and Clear Cache** ⏰
Google Cloud changes can take up to **15 minutes** to propagate globally.

**Do this NOW:**
1. Close ALL browser windows/tabs with your app
2. Clear browser cache:
   - **Chrome:** `Cmd + Shift + Delete` → Select "All time" → Check "Cached images and files" → Clear
   - Or use **Incognito/Private window**
3. Wait 5-10 more minutes
4. Open http://localhost:5173 in a fresh window
5. Try Google Sign-in again

---

### 2. **Verify the Exact URIs in Google Cloud Console** 🔍

Go back to: https://console.cloud.google.com/apis/credentials

Click on **"yoraa-web-client-user-side"**

**VERIFY these EXACT URIs are listed (copy-paste to compare):**

```
https://yoraa-android-ios.firebaseapp.com/__/auth/handler
```

```
http://localhost:5173/__/auth/handler
```

**Common mistakes:**
- ❌ Missing the `__` (two underscores) before `/auth`
- ❌ Extra spaces at the end
- ❌ Using `https` for localhost (should be `http`)
- ❌ Wrong port number

---

### 3. **Check Which Redirect URI Your App Is Actually Using** 🔎

Open your browser's **Developer Console** (F12 or `Cmd + Option + I`)

Go to the **Console** tab

Look for the Firebase Config log - it should show:
```
🔥 Firebase Config:
  authDomain: yoraa-android-ios.firebaseapp.com
```

The redirect URI Firebase will use is:
```
https://[authDomain]/__/auth/handler
```

**Make sure this EXACT URI is in your Google Cloud Console!**

---

### 4. **Try Using Firebase's Default Domain** 🔄

Sometimes there's a mismatch. Let's ensure we're using the correct auth domain:

Your `.env.development` currently has:
```bash
VITE_FIREBASE_AUTH_DOMAIN=yoraa-android-ios.firebaseapp.com
```

This is correct, but let's verify it's loading. Check browser console for the Firebase Config log.

---

### 5. **Check if Google Sign-in is Enabled in Firebase** ⚙️

1. Go to: https://console.firebase.google.com/project/yoraa-android-ios/authentication/providers
2. Make sure **Google** sign-in method is **ENABLED**
3. Check the **Web SDK configuration** - it should show your client ID
4. If the client ID doesn't match `133733122921-g3f9l1865vk4bchuc8cmu7qpq9o8ukkk.apps.googleusercontent.com`, update it

---

### 6. **Nuclear Option: Hard Refresh Everything** 💥

```bash
# Stop server
pkill -f vite

# Clear Node modules cache
rm -rf node_modules/.vite

# Restart
npm run dev
```

Then:
1. Open browser in **Incognito/Private mode**
2. Go to http://localhost:5173
3. Try Google Sign-in

---

## 🔍 Debug: Check What's Actually Being Sent

Open browser DevTools → **Network** tab:

1. Click "Sign in with Google"
2. Look for requests to `accounts.google.com`
3. Find the request with `redirect_uri` parameter
4. Copy the EXACT `redirect_uri` value
5. **This is the URI you need to add to Google Cloud Console**

The redirect_uri should be:
```
https://yoraa-android-ios.firebaseapp.com/__/auth/handler
```

---

## 🎯 Alternative Solution: Create a New OAuth Client

If nothing works, create a fresh OAuth client:

1. Go to: https://console.cloud.google.com/apis/credentials
2. Click **"+ CREATE CREDENTIALS"** → **OAuth 2.0 Client ID**
3. Application type: **Web application**
4. Name: `yoraa-web-new`
5. Add Authorized redirect URIs:
   ```
   https://yoraa-android-ios.firebaseapp.com/__/auth/handler
   http://localhost:5173/__/auth/handler
   ```
6. Click **CREATE**
7. Copy the new Client ID
8. Go to Firebase Console → Authentication → Sign-in method → Google
9. Update the **Web SDK configuration** with the new Client ID
10. Wait 5 minutes and test

---

## 📋 Checklist: Have You Done All These?

- [ ] Added redirect URIs to Google Cloud Console
- [ ] Clicked SAVE in Google Cloud Console
- [ ] Waited at least 10 minutes since saving
- [ ] Cleared browser cache completely OR using Incognito
- [ ] Restarted dev server
- [ ] Verified authDomain in .env matches Firebase config
- [ ] Checked that Google sign-in is enabled in Firebase Console
- [ ] Verified the EXACT redirect URI format (with `__` - two underscores)

---

## 🆘 Still Not Working?

If you've done ALL of the above and it still doesn't work:

1. **Screenshot the error popup** - look for the "Request details" section
2. **Check browser console** for any Firebase errors
3. **Verify your Firebase project** - make sure you're using the correct project
4. **Check if there are multiple OAuth clients** - you might be editing the wrong one

---

## 💡 Expected Behavior When It Works

When everything is configured correctly:

1. Click "Sign in with Google"
2. A popup opens with Google account picker
3. You select an account
4. The popup closes
5. You're signed in to your app
6. No error messages!

---

## 🔐 Security Note

Make sure `.env.development` is in your `.gitignore`:

```bash
echo ".env.development" >> .gitignore
echo ".env.production" >> .gitignore
```

---

**Current Status:** Dev server restarted at http://localhost:5173
**Next Action:** Try steps 1-3 above in order 👆
