# 🎯 Adding Redirect URIs to Google Cloud Console

## Your OAuth Client ID
- **Client ID:** `133733122921-g3f9l1865vk4bchuc8cmu7qpq9o8ukkk.apps.googleusercontent.com`
- **Name:** `yoraa-web-client-user-side`

---

## 📝 Step-by-Step Instructions

### 1. Click on "yoraa-web-client-user-side"
In the OAuth 2.0 Client IDs list, click on the **blue link** that says `yoraa-web-client-user-side`

### 2. You'll see the "Edit OAuth client" page

### 3. Scroll down to "Authorized redirect URIs" section

### 4. Click "+ ADD URI" button (three times, once for each URI)

Add these URIs **exactly** as shown (copy and paste):

#### URI 1 (Production - Firebase):
```
https://yoraa-android-ios.firebaseapp.com/__/auth/handler
```

#### URI 2 (Development - localhost:5173):
```
http://localhost:5173/__/auth/handler
```

#### URI 3 (Development - localhost:3000):
```
http://localhost:3000/__/auth/handler
```

### 5. Click "SAVE" at the bottom of the page

### 6. Wait 2-5 minutes for changes to propagate

---

## ✅ What Each URI Does

| URI | Purpose |
|-----|---------|
| `https://yoraa-android-ios.firebaseapp.com/__/auth/handler` | Handles OAuth redirects for Firebase Authentication |
| `http://localhost:5173/__/auth/handler` | Allows Google Sign-in to work on your Vite dev server |
| `http://localhost:3000/__/auth/handler` | Alternative dev server port (backup) |

---

## 🧪 After Saving - Test Your App

1. **Clear your browser cache** or open **Incognito/Private window**

2. Go to: http://localhost:5173

3. Click **"Sign in with Google"**

4. You should see the Google account picker popup

5. Select your account and sign in

6. ✨ **Success!** You should be signed in without the "redirect_uri_mismatch" error

---

## 🚨 Troubleshooting

### Still seeing the error?
- **Wait longer**: Google Cloud changes can take up to 10 minutes to propagate
- **Clear cache**: Clear all browser data or use Incognito mode
- **Check spelling**: Make sure the URIs are copied EXACTLY (note the `__` - two underscores)
- **Verify client**: Make sure you edited `yoraa-web-client-user-side` (Web application type)

### Error says "unauthorized_client"?
- Make sure Google Sign-in is enabled in Firebase Console
- Go to: https://console.firebase.google.com/project/yoraa-android-ios/authentication/providers
- Enable "Google" sign-in method

---

## 🌐 For Production Deployment

When you deploy your app (e.g., on Netlify, Vercel), add your production domain:

```
https://yourdomain.com/__/auth/handler
https://yourdomain.netlify.app/__/auth/handler
```

Replace `yourdomain` with your actual domain name.

---

## 📸 Visual Reference

The redirect URIs section should look like this after you add them:

```
Authorized redirect URIs
├─ https://yoraa-android-ios.firebaseapp.com/__/auth/handler
├─ http://localhost:5173/__/auth/handler
└─ http://localhost:3000/__/auth/handler
```

---

## ✨ Current Status

- ✅ Firebase credentials configured in `.env.development`
- ✅ Firebase credentials configured in `.env.production`
- ✅ Development server running at http://localhost:5173
- ⏳ **PENDING:** Add redirect URIs in Google Cloud Console
- ⏳ **PENDING:** Test Google Sign-in

---

**You're almost there!** Just add those three redirect URIs and you're done! 🚀
