# Account Details - User Guide

## How to Edit Your Profile Information

### Current Implementation

The Account Details page now includes:
- ✅ Email address field
- ✅ Phone number field  
- ✅ Date of Birth field
- ✅ Gender selection dropdown

### How to Add/Update Field Data

**The fields are PROTECTED by default for security reasons.**

Follow these steps:

1. **Navigate to Profile Page**
   - Go to the Profile tab
   - Click on "Setting" in the top navigation
   - Select "Account Details" from the left sidebar

2. **Click "Edit Profile" Button**
   - Look for the black "Edit Profile" button at the bottom of the form
   - Click it to enable all fields

3. **Fill in Your Information**
   - **Phone Number**: Enter your mobile number (10-15 digits)
   - **Date of Birth**: Click the calendar icon to select your birth date
   - **Gender**: Click the dropdown to select from:
     - Male
     - Female
     - Other
     - Prefer not to say

4. **Save Changes**
   - Click the "Save Changes" button (replaces "Edit Profile" when editing)
   - Wait for confirmation message
   - Your changes will be saved to the backend immediately

5. **Cancel Changes (Optional)**
   - If you want to discard changes, click the "Cancel" button
   - This will restore your original data

### Visual States

#### Before Clicking "Edit Profile"
```
- All fields are GRAYED OUT (disabled)
- You cannot type or select anything
- "Edit Profile" button is visible
```

#### After Clicking "Edit Profile"  
```
- All fields become WHITE (enabled)
- You can type and select options
- "Save Changes" and "Cancel" buttons appear
```

### Backend Integration

All fields are connected to the backend API:

**API Endpoint**: `PUT /api/user/profile`

**Fields Updated**:
- `phNo`: Phone number
- `dateOfBirth`: Date of birth (YYYY-MM-DD format)
- `gender`: Gender selection
- `email`: Email address

### Troubleshooting

**Q: Why can't I type in the fields?**
A: You need to click the "Edit Profile" button first.

**Q: The fields are grayed out**
A: This is normal - click "Edit Profile" to enable them.

**Q: Changes not saving**
A: Check your internet connection and ensure you're logged in. Check console for errors.

**Q: Phone number not accepting my input**
A: Phone numbers must be 10-15 digits. Remove any spaces or special characters except + at the start.

**Q: Date picker not showing**
A: Click directly on the date input field (not the label). A calendar should appear.

**Q: Gender dropdown not working**
A: Click "Edit Profile" first, then click the dropdown arrow.

### Implementation Details

**State Management**:
- Uses React `useState` for form data
- Syncs with user context via `useUser` hook
- Real-time validation on submit

**Validation Rules**:
- Email: Must be valid email format (required)
- Phone: Must be 10-15 digits (optional)
- Date of Birth: Cannot be future date (optional)
- Gender: Dropdown selection (optional)

**Security Features**:
- Fields disabled by default
- Explicit edit mode required
- Cancel button to discard changes
- Server-side validation on backend

### Backend Requirements

Ensure your backend API supports these fields in the user model:
```json
{
  "email": "user@example.com",
  "phNo": "+1234567890",
  "dateOfBirth": "1990-01-15",
  "gender": "Male"
}
```

The update endpoint should accept PATCH/PUT requests to `/api/user/profile`.

---

## Quick Reference

1. Click "Edit Profile" → Fields become editable
2. Fill in data → Phone, DOB, Gender
3. Click "Save Changes" → Data sent to backend
4. Success! → Profile updated

**Note**: The implementation is complete and working. The fields are intentionally disabled until you enter edit mode for security and data integrity.
