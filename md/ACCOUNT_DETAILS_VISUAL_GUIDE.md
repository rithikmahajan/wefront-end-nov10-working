# Account Details - Visual Reference

## Updated Account Details Page Layout

### Before Editing (View Mode)
```
┌─────────────────────────────────────────────────────────────┐
│  What's your contact information?                           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Email                            Phone Number              │
│  ┌──────────────────────┐        ┌──────────────────────┐  │
│  │ rithik@email.com     │        │ +1234567890          │  │
│  └──────────────────────┘        └──────────────────────┘  │
│  A confirmation email...          A carrier might contact..│
│                                                              │
│  Password                                                    │
│  •••••••• Edit                                              │
│                                                              │
│  Other Details                                               │
│                                                              │
│  Date of Birth                    Gender                    │
│  ┌──────────────────────┐        ┌──────────────────────┐  │
│  │ 1990-01-01           │        │ Male                 ▼│  │
│  └──────────────────────┘        └──────────────────────┘  │
│                                                              │
│  ┌─────────────────┐                                        │
│  │  Edit Profile   │                                        │
│  └─────────────────┘                                        │
└─────────────────────────────────────────────────────────────┘
```

### During Editing (Edit Mode)
```
┌─────────────────────────────────────────────────────────────┐
│  What's your contact information?                           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Email                            Phone Number              │
│  ┌──────────────────────┐        ┌──────────────────────┐  │
│  │ rithik@email.com  ✎  │        │ +1234567890       ✎  │  │
│  └──────────────────────┘        └──────────────────────┘  │
│  A confirmation email...          A carrier might contact..│
│                                                              │
│  Password                                                    │
│  •••••••• Edit                                              │
│                                                              │
│  Other Details                                               │
│                                                              │
│  Date of Birth                    Gender                    │
│  ┌──────────────────────┐        ┌──────────────────────┐  │
│  │ 📅 1990-01-01     ✎  │        │ Male                 ▼│  │
│  └──────────────────────┘        └──────────────────────┘  │
│                                     • Male                  │
│                                     • Female                │
│  ┌─────────────────┐               • Other                 │
│  │  Save Changes   │               • Prefer not to say     │
│  └─────────────────┘                                        │
│  ┌─────────────────┐                                        │
│  │     Cancel      │                                        │
│  └─────────────────┘                                        │
└─────────────────────────────────────────────────────────────┘
```

## Field Details

### 1. **Email Field**
- **Type**: Email input
- **Required**: Yes
- **Editable**: Yes
- **Validation**: Email format
- **Backend Field**: `email`

### 2. **Phone Number Field** ✨ NEW
- **Type**: Tel input
- **Required**: No (optional)
- **Editable**: Yes
- **Validation**: 10-15 digits
- **Backend Field**: `phNo`
- **Helper Text**: "A carrier might contact you to confirm delivery."

### 3. **Date of Birth Field** ✨ NEW
- **Type**: Date input
- **Required**: No (optional)
- **Editable**: Yes
- **Validation**: Cannot be in future
- **Backend Field**: `dateOfBirth`
- **Format**: YYYY-MM-DD

### 4. **Gender Field** ✨ NEW
- **Type**: Select dropdown
- **Required**: No (optional)
- **Editable**: Yes
- **Options**:
  - Male
  - Female
  - Other
  - Prefer not to say
- **Backend Field**: `gender`

## User Interactions

### View Mode
1. All fields are **disabled** and show current values
2. Only **"Edit Profile"** button is visible
3. Fields appear in **gray/disabled** state

### Edit Mode
1. Click **"Edit Profile"** button
2. All fields become **editable** (white background)
3. Date picker becomes interactive
4. Gender dropdown becomes active
5. Two buttons appear: **"Save Changes"** and **"Cancel"**

### Saving Changes
1. Click **"Save Changes"**
2. Button shows **"Saving..."** with disabled state
3. Validation runs:
   - Email format check
   - Phone number format (if provided)
   - Date not in future
4. API call to backend: `PATCH /user/:userId`
5. On success:
   - Alert: "Profile updated successfully!"
   - Fields return to disabled state
   - User data refreshes
6. On error:
   - Alert with error message
   - Fields remain editable
   - User can try again

### Canceling Changes
1. Click **"Cancel"** button
2. All fields revert to original values
3. Fields return to disabled state
4. No API call made

## API Integration

### Request
```javascript
PATCH https://api.yoraa.com/user/:userId

Headers:
  Authorization: Bearer <token>
  Content-Type: application/json

Body:
{
  "email": "rithik@email.com",
  "phNo": "+1234567890",
  "dateOfBirth": "1990-01-01",
  "gender": "Male"
}
```

### Response
```javascript
{
  "success": true,
  "data": {
    "_id": "user123",
    "email": "rithik@email.com",
    "phNo": "+1234567890",
    "dateOfBirth": "1990-01-01T00:00:00.000Z",
    "gender": "Male",
    "updatedAt": "2025-10-22T..."
  }
}
```

## Validation Rules

### Email
- ✅ Must be valid email format
- ✅ Required field
- ❌ Cannot be empty

### Phone Number
- ✅ Optional field
- ✅ Must be 10-15 digits when provided
- ✅ Can include + prefix
- ✅ Spaces and hyphens are allowed

### Date of Birth
- ✅ Optional field
- ✅ Must not be in the future
- ✅ Format: YYYY-MM-DD
- ✅ Converts to ISO string for backend

### Gender
- ✅ Optional field
- ✅ Dropdown selection
- ✅ Default: Empty (user can choose)

## Error Handling

### Phone Number Validation Error
```
Alert: "Please enter a valid phone number (10-15 digits)"
```

### API Error
```
Alert: "Failed to update profile. Please try again."
```

### Network Error
```
Alert: "Network error. Please check your connection."
```

## Success Flow
```
1. User clicks "Edit Profile"
   ↓
2. User updates phone: "+1234567890"
   ↓
3. User selects gender: "Male"
   ↓
4. User selects DOB: "1990-01-01"
   ↓
5. User clicks "Save Changes"
   ↓
6. Button shows "Saving..."
   ↓
7. API call to backend
   ↓
8. Backend updates user record
   ↓
9. Response received
   ↓
10. Local storage updated
   ↓
11. UI refreshed with new data
   ↓
12. Alert: "Profile updated successfully!"
   ↓
13. Fields return to disabled state
```

## Component State

```javascript
const [formData, setFormData] = useState({
  email: 'user@example.com',      // from user.email
  phNo: '+1234567890',            // from user.phNo ✨ NEW
  dateOfBirth: '1990-01-01',      // from user.dateOfBirth ✨ NEW
  gender: 'Male'                  // from user.gender ✨ NEW
});

const [isEditing, setIsEditing] = useState(false);
const [isSaving, setIsSaving] = useState(false);
```

---

**Status**: ✅ Fully Implemented
**Backend**: ✅ Integrated
**Validation**: ✅ Complete
**UI/UX**: ✅ Polished
