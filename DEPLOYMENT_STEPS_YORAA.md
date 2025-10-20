# 🚀 Deploy Yoraa.in to Production - Step by Step

## ✅ Completed Steps

### 1. Build Verification ✅
- ✅ Project builds successfully with `npm run build`
- ✅ All assets compiled correctly
- ✅ No critical build errors

### 2. Git Repository ✅
- ✅ All changes committed to GitHub
- ✅ Repository: `rithikmahajan/yoraa-web-main-oct-19`
- ✅ Branch: `main`
- ✅ Latest commit: "Deploy to yoraa.in - Backend API integration complete"

---

## 🎯 Next Steps - Deploy to Netlify

### Step 1: Connect to Netlify (2 minutes)

1. **Go to Netlify Dashboard**
   - Visit: https://app.netlify.com/
   - Log in with your account (or create one)

2. **Import Your Project**
   - Click **"Add new site"** → **"Import an existing project"**
   - Choose **"Deploy with GitHub"**
   - Authorize Netlify to access your GitHub account
   - Select repository: `rithikmahajan/yoraa-web-main-oct-19`

3. **Configure Build Settings**
   ```
   Branch to deploy: main
   Build command: npm run build
   Publish directory: dist
   ```

4. **Click "Deploy site"**

---

### Step 2: Add Environment Variables (3 minutes)

In Netlify Dashboard → **Site settings** → **Environment variables** → **Add a variable**

Add these variables one by one:

```bash
VITE_API_URL=https://api.yoraa.in.net/api
VITE_ENV=production

# Firebase Configuration
VITE_FIREBASE_API_KEY=AIzaSyDrzngj26Irpf7vLI8MaA_70VVaT56XmS8
VITE_FIREBASE_AUTH_DOMAIN=yoraa-android-ios.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=yoraa-android-ios
VITE_FIREBASE_STORAGE_BUCKET=yoraa-android-ios.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=133733122921
VITE_FIREBASE_APP_ID=1:133733122921:web:2d177abff9fb94ef35b3f8
VITE_FIREBASE_MEASUREMENT_ID=G-HXS9N6W9D4

# App Configuration
VITE_APP_NAME=Yoraa.in
VITE_APP_VERSION=1.0.0
```

**After adding all variables:**
- Go to **Deploys** → Click **"Trigger deploy"** → **"Clear cache and deploy site"**

---

### Step 3: Configure Custom Domain yoraa.in (5 minutes)

#### A. In Netlify Dashboard

1. Go to **Domain settings** → **Add domain alias**
2. Add domain: `yoraa.in`
3. Add another domain: `www.yoraa.in`
4. Netlify will show DNS configuration needed

#### B. Configure DNS at Your Domain Registrar

Go to your domain registrar (GoDaddy, Namecheap, etc.) and add these DNS records:

**For root domain (yoraa.in):**
```
Type: A Record
Name: @
Value: 75.2.60.5
TTL: 3600
```

**For www subdomain:**
```
Type: CNAME
Name: www
Value: [your-netlify-site].netlify.app
TTL: 3600
```

**Example:**
If your Netlify site is `yoraa-web-main.netlify.app`, use that as the CNAME value.

---

### Step 4: Update Firebase Settings (2 minutes)

1. **Go to Firebase Console**
   - Visit: https://console.firebase.google.com/
   - Select project: `yoraa-android-ios`

2. **Add Authorized Domains**
   - Go to **Authentication** → **Settings** → **Authorized domains**
   - Click **"Add domain"**
   - Add: `yoraa.in`
   - Add: `www.yoraa.in`

---

### Step 5: Update Google OAuth Settings (3 minutes)

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Select your project

2. **Update OAuth Client**
   - Go to **APIs & Services** → **Credentials**
   - Click on your OAuth 2.0 Client ID

3. **Add Authorized JavaScript Origins**
   ```
   https://yoraa.in
   https://www.yoraa.in
   ```

4. **Add Authorized Redirect URIs**
   ```
   https://yoraa.in/__/auth/handler
   https://www.yoraa.in/__/auth/handler
   ```

5. Click **"Save"**

---

### Step 6: Enable HTTPS (Automatic)

Netlify automatically provides free SSL certificates via Let's Encrypt:
- Wait 1-2 minutes after domain verification
- HTTPS will be enabled automatically
- Certificate auto-renews

---

## 🎉 Deployment Complete!

### Verification Checklist

After DNS propagates (5-30 minutes), verify:

- [ ] Visit https://yoraa.in - site loads
- [ ] Visit https://www.yoraa.in - site loads
- [ ] Test Google Sign-In
- [ ] Test Phone Authentication
- [ ] Test product browsing
- [ ] Test cart functionality
- [ ] Test API connection to backend
- [ ] Check browser console for errors
- [ ] Test on mobile device

---

## 📊 Deployment Timeline

| Step | Time | Status |
|------|------|--------|
| Build & Push to GitHub | 2 min | ✅ Complete |
| Connect to Netlify | 2 min | ⏳ Pending |
| Add Environment Variables | 3 min | ⏳ Pending |
| Configure Domain | 5 min | ⏳ Pending |
| Update Firebase | 2 min | ⏳ Pending |
| Update Google OAuth | 3 min | ⏳ Pending |
| DNS Propagation | 5-30 min | ⏳ Pending |

**Total Time:** ~15-40 minutes

---

## 🔧 Your Configuration Summary

- **Repository:** https://github.com/rithikmahajan/yoraa-web-main-oct-19
- **Branch:** main
- **Build Command:** `npm run build`
- **Publish Directory:** `dist`
- **Framework:** React + Vite
- **Backend API:** https://api.yoraa.in.net/api
- **Domain:** yoraa.in
- **SSL:** Automatic (Let's Encrypt)

---

## 📞 Need Help?

- Netlify Docs: https://docs.netlify.com/
- Firebase Docs: https://firebase.google.com/docs
- DNS Help: Check your registrar's documentation

---

## 🎯 Quick Access Links

After deployment, bookmark these:

- **Live Site:** https://yoraa.in
- **Netlify Dashboard:** https://app.netlify.com/
- **Firebase Console:** https://console.firebase.google.com/
- **Google Cloud Console:** https://console.cloud.google.com/
- **GitHub Repo:** https://github.com/rithikmahajan/yoraa-web-main-oct-19

---

**Generated:** October 19, 2025
**Status:** Ready to deploy! 🚀
