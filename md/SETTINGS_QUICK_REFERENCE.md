# Profile Settings - Quick Reference Guide

## 🚀 Quick Start

All profile and settings pages are **fully integrated with backend APIs**. Changes are saved automatically to the server.

---

## 📋 Available Settings Pages

### 1. Account Details
**Path:** Profile → Setting → Account Details  
**Features:**
- Update email address
- Update phone number
- Update date of birth
- Change gender
- Password management (edit button)

**API Call:**
```javascript
const { updateProfile } = useUser();
await updateProfile({
  email: "new@email.com",
  phNo: "+1234567890",
  dateOfBirth: "1990-01-01",
  gender: "Male"
});
```

---

### 2. Delivery Addresses
**Path:** Profile → Setting → Delivery addresses  
**Features:**
- Add new address
- Edit existing address
- Delete address
- Set default address
- Address validation

**API Calls:**
```javascript
// Get all addresses
const addresses = await getAllAddresses();

// Create new address
await createAddress({
  firstName: "John",
  lastName: "Doe",
  phone: "+1234567890",
  address: "123 Main St",
  city: "Mumbai",
  state: "Maharashtra",
  pin: "400001",
  country: "India"
});

// Update address
await updateAddress(addressId, updatedData);

// Delete address
await deleteAddress(addressId);

// Set as default
await setDefaultAddress(addressId);
```

---

### 3. Shop Preferences
**Path:** Profile → Setting → Shop Preferences  
**Features:**
- Select primary gender (Men/Women)
- Choose additional categories (Boy/Mens/Girls)

**API Call:**
```javascript
const { updateProfile } = useUser();
await updateProfile({
  shoppingPreference: {
    primaryGender: "Women",
    additionalCategories: ["Boy", "Mens"]
  }
});
```

---

### 4. Communication Preferences
**Path:** Profile → Setting → Communication preferences  
**Features:**
- Toggle email notifications
- Toggle SMS notifications

**API Call:**
```javascript
const { updateProfile } = useUser();
await updateProfile({
  emailOptIn: true,
  smsOptIn: true
});
```

---

### 5. Profile Visibility
**Path:** Profile → Setting → Profile visibility  
**Features:**
- Set profile visibility (Private/Social/Public)
- Location sharing preferences

**API Call:**
```javascript
const { updateProfile } = useUser();
await updateProfile({
  profileVisibility: "Social",
  locationSharing: "Share"
});
```

---

### 6. Linked Accounts
**Path:** Profile → Setting → Linked accounts  
**Features:**
- View primary sign-in method
- See connected OAuth providers
- Available providers: Google, Apple

**Data Structure:**
```javascript
user: {
  authProvider: "google",
  linkedProviders: ["apple"]
}
```

---

### 7. Language and Region
**Path:** Profile → Setting → Language and region  
**Features:**
- Select language (English, Hindi, Spanish, etc.)
- Choose country/region
- Set currency preference

**API Call:**
```javascript
const { updateProfile } = useUser();
await updateProfile({
  preferredLanguage: "en-GB",
  preferredCountry: "IN",
  preferredCurrency: "INR"
});
```

---

### 8. Delete Account
**Path:** Profile → Setting → Delete account  
**Features:**
- Two-step confirmation process
- Type "DELETE" to confirm
- Automatic logout after deletion

**API Call:**
```javascript
const { deleteAccount } = useUser();
const result = await deleteAccount();
if (result.success) {
  // User is logged out and redirected
}
```

---

## 🔧 Common Code Patterns

### Using the useUser Hook
```javascript
import useUser from '../hooks/useUser';

const MyComponent = () => {
  const { 
    user,              // Current user data
    loading,           // Loading state
    isAuthenticated,   // Auth status
    updateProfile,     // Update user profile
    refreshUser,       // Refresh user data
    deleteAccount      // Delete account
  } = useUser();

  // Your code here
};
```

### Updating User Profile
```javascript
const handleSave = async () => {
  try {
    setIsSaving(true);
    await updateProfile({
      // Your data here
      name: "New Name",
      email: "new@email.com"
    });
    alert('✅ Saved successfully!');
  } catch (error) {
    console.error('Error:', error);
    alert('❌ Failed to save');
  } finally {
    setIsSaving(false);
  }
};
```

### Managing Addresses
```javascript
import { 
  getAllAddresses, 
  createAddress, 
  updateAddress, 
  deleteAddress 
} from '../services/addressService';

// Get all addresses
const addresses = await getAllAddresses();

// Add new address
await createAddress(addressData);

// Update address
await updateAddress(addressId, newData);

// Delete address
await deleteAddress(addressId);
```

---

## 🎨 UI Patterns

### Loading States
```javascript
{loading ? (
  <div>Loading...</div>
) : (
  <div>Content</div>
)}
```

### Disabled Buttons
```javascript
<button 
  disabled={!isValid || isSaving}
  className={isValid ? 'bg-black' : 'bg-gray-300'}
>
  {isSaving ? 'Saving...' : 'Save'}
</button>
```

### Confirmation Dialogs
```javascript
const handleDelete = async () => {
  if (!window.confirm('Are you sure?')) return;
  
  await deleteAddress(addressId);
};
```

---

## 🔐 Backend Endpoints

| Feature | Method | Endpoint |
|---------|--------|----------|
| Get Profile | GET | `/user/profile` |
| Update Profile | PATCH | `/user/update-my-profile` |
| Delete Account | DELETE | `/auth/delete-user/:id` |
| Get Addresses | GET | `/address` |
| Create Address | POST | `/address` |
| Update Address | PATCH | `/address/:id` |
| Delete Address | DELETE | `/address/:id` |
| Set Default | PATCH | `/address/default/:id` |

---

## 🐛 Debugging Tips

### Check if user is authenticated
```javascript
const { isAuthenticated } = useUser();
console.log('Authenticated:', isAuthenticated);
```

### Check user data
```javascript
const { user } = useUser();
console.log('User:', user);
```

### Monitor API calls
1. Open DevTools → Network tab
2. Filter by "Fetch/XHR"
3. Check request/response data

### Check errors
- Look for red errors in console
- Check Network tab for failed requests
- Verify backend is running

---

## ✅ Checklist for Adding New Setting

- [ ] Create component in Profile.jsx
- [ ] Add to settingPages array
- [ ] Add to renderSettingPage switch
- [ ] Use useUser hook for data
- [ ] Implement save function with updateProfile()
- [ ] Add loading state
- [ ] Add error handling
- [ ] Test with backend
- [ ] Add to documentation

---

## 📞 Common Issues

### Issue: Changes not saving
**Solution:** Check network tab for API errors, verify backend is running

### Issue: User data not loading
**Solution:** Call `refreshUser()` or check authentication token

### Issue: 401 Unauthorized
**Solution:** User needs to log in again, token may be expired

### Issue: Address validation failing
**Solution:** Check all required fields are filled

---

## 🎯 Best Practices

1. **Always use try-catch** for API calls
2. **Show loading states** during operations
3. **Provide user feedback** (success/error messages)
4. **Validate data** before sending to backend
5. **Handle errors gracefully** (no disruptive alerts)
6. **Log errors to console** for debugging
7. **Refresh user data** after updates if needed

---

**Last Updated:** October 22, 2025  
**Status:** All features working with backend ✅
