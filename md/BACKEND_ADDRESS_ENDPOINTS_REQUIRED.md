# Backend Address Endpoints Required ⚠️

## 🚨 Critical Issue
The frontend address functionality is complete, but the backend API endpoints are **not implemented** and returning **404 errors**.

---

## 📋 Required Backend Endpoints

### 1. Get All Addresses
**Endpoint:** `GET /api/address`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "address_id_1",
      "userId": "user_id",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "phone": "+919876543210",
      "address": "123 Main Street",
      "apartment": "Apt 4B",
      "city": "Mumbai",
      "state": "Maharashtra",
      "pin": "400001",
      "country": "India",
      "isDefault": true,
      "createdAt": "2025-10-22T10:30:00Z",
      "updatedAt": "2025-10-22T10:30:00Z"
    }
  ]
}
```

---

### 2. Create New Address
**Endpoint:** `POST /api/address`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "+919876543210",
  "address": "123 Main Street",
  "apartment": "Apt 4B",
  "city": "Mumbai",
  "state": "Maharashtra",
  "pin": "400001",
  "country": "India",
  "isDefault": false
}
```

**Response:**
```json
{
  "success": true,
  "message": "Address created successfully",
  "data": {
    "_id": "new_address_id",
    "userId": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+919876543210",
    "address": "123 Main Street",
    "apartment": "Apt 4B",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pin": "400001",
    "country": "India",
    "isDefault": false,
    "createdAt": "2025-10-22T10:30:00Z",
    "updatedAt": "2025-10-22T10:30:00Z"
  }
}
```

---

### 3. Set Default Address
**Endpoint:** `PUT /api/address/:addressId/default`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Default address updated successfully",
  "data": {
    "_id": "address_id",
    "isDefault": true
  }
}
```

**Note:** This should automatically set all other addresses for this user to `isDefault: false`

---

### 4. Delete Address
**Endpoint:** `DELETE /api/address/:addressId`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Address deleted successfully"
}
```

**Error Response (if default address):**
```json
{
  "success": false,
  "message": "Cannot delete default address. Please set another address as default first."
}
```

---

### 5. Update Address (Optional but Recommended)
**Endpoint:** `PUT /api/address/:addressId`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe Updated",
  "email": "john@example.com",
  "phone": "+919876543210",
  "address": "456 New Street",
  "apartment": "Apt 5C",
  "city": "Mumbai",
  "state": "Maharashtra",
  "pin": "400002",
  "country": "India"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Address updated successfully",
  "data": {
    "_id": "address_id",
    "userId": "user_id",
    // ... updated fields
  }
}
```

---

## 🗄️ Database Schema

### Address Model/Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (reference to User),
  firstName: String (required),
  lastName: String (required),
  email: String (required),
  phone: String (required),
  address: String (required),
  apartment: String (optional),
  city: String (required),
  state: String (required),
  pin: String (required),
  country: String (required),
  isDefault: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

### Indexes
```javascript
{
  userId: 1,
  isDefault: 1
}
```

---

## 🔐 Authentication & Authorization

All address endpoints require:
1. **Valid JWT token** in Authorization header
2. **User must be authenticated** (verify token)
3. **User can only access their own addresses** (filter by userId from token)

---

## ✅ Validation Rules

### Required Fields:
- `firstName` - String, min 2 chars
- `lastName` - String, min 2 chars
- `email` - Valid email format
- `phone` - Valid phone number (10+ digits)
- `address` - String, min 5 chars
- `city` - String, min 2 chars
- `state` - String, min 2 chars
- `pin` - String, 6 digits for India
- `country` - String, min 2 chars

### Optional Fields:
- `apartment` - String

---

## 🛡️ Business Logic

### When Creating Address:
1. Validate all required fields
2. Extract `userId` from JWT token
3. If this is the user's **first address**, automatically set `isDefault: true`
4. If user wants this as default, set all other addresses to `isDefault: false`

### When Setting Default Address:
1. Verify address belongs to authenticated user
2. Set target address to `isDefault: true`
3. Set all other user's addresses to `isDefault: false`

### When Deleting Address:
1. Verify address belongs to authenticated user
2. **Don't allow deletion if it's the only address**
3. If deleting default address, make another address default automatically

---

## 🧪 Error Handling

### Common Error Responses:

**401 Unauthorized:**
```json
{
  "success": false,
  "message": "Authentication required"
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "message": "Access denied. This address belongs to another user."
}
```

**404 Not Found:**
```json
{
  "success": false,
  "message": "Address not found"
}
```

**400 Bad Request:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "firstName": "First name is required",
    "pin": "PIN code must be 6 digits"
  }
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "message": "Server error occurred"
}
```

---

## 📊 Current Frontend Integration

### Frontend Files Using Address APIs:
1. **`src/pages/Address.jsx`** - Main checkout page with address selection
2. **`src/services/addressService.js`** - API service layer
3. **`src/services/apiEndpoints.js`** - API endpoint definitions

### API Calls Made:
```javascript
// Get all addresses
GET http://localhost:8001/api/address

// Create address
POST http://localhost:8001/api/address

// Set default
PUT http://localhost:8001/api/address/:id/default

// Delete address
DELETE http://localhost:8001/api/address/:id
```

---

## 🚀 Implementation Priority

### High Priority (Blocking Checkout):
1. ✅ `GET /api/address` - Get all addresses
2. ✅ `POST /api/address` - Create new address
3. ✅ `PUT /api/address/:id/default` - Set default address

### Medium Priority (Better UX):
4. ✅ `DELETE /api/address/:id` - Delete address
5. ⚠️ `PUT /api/address/:id` - Update address (optional)

---

## 📝 Testing Checklist

After implementation, test:

- [ ] User can create first address (auto-set as default)
- [ ] User can create multiple addresses
- [ ] User can select saved address during checkout
- [ ] User can set any address as default
- [ ] Only one address is default at a time
- [ ] User can delete non-default addresses
- [ ] Cannot delete if it's the only address
- [ ] Addresses are filtered by userId (security)
- [ ] All validation rules work correctly
- [ ] Error messages are clear and helpful

---

## 🔗 Related Endpoints

### Also Required (Currently 404):
**`GET /api/promocodes/available`** - Get available promo codes

Expected Response:
```json
{
  "success": true,
  "data": [
    {
      "code": "SAVE20",
      "discountPercentage": 20,
      "description": "Get 20% off on all orders",
      "minAmount": 1000,
      "maxDiscount": 500,
      "validTill": "2025-12-31T23:59:59Z"
    }
  ]
}
```

---

## 📞 Contact Backend Team

Please implement these endpoints at your earliest convenience. The frontend is **ready and waiting** for these APIs.

### Current Status:
- ✅ Frontend Implementation: **100% Complete**
- ❌ Backend Implementation: **0% Complete**
- 🚫 Feature Status: **Blocked - Cannot Save/Load Addresses**

### Impact:
- Users cannot save addresses
- Users must re-enter address on every order
- Poor user experience
- Checkout conversion will be affected

---

## 📸 Screenshots of Current Errors

```
❌ GET http://localhost:8001/api/address 404 (Not Found)
❌ POST http://localhost:8001/api/address 404 (Not Found)
❌ GET http://localhost:8001/api/promocodes/available 404 (Not Found)
```

---

## ✨ What Works After Implementation

Once these endpoints are implemented, users will be able to:

1. ✅ **Save Multiple Addresses** - Store shipping addresses for future orders
2. ✅ **Quick Checkout** - Select from saved addresses instead of re-entering
3. ✅ **Set Default Address** - One-click checkout with preferred address
4. ✅ **Manage Addresses** - Add, delete, and update saved addresses
5. ✅ **Secure Access** - Only see and manage their own addresses
6. ✅ **Apply Promo Codes** - Use available promotional discounts

---

## 🎯 Expected Timeline

Please provide an estimated timeline for implementation:
- [ ] Day 1: Database schema + models
- [ ] Day 2: CRUD endpoints + validation
- [ ] Day 3: Testing + security review
- [ ] Day 4: Deployment + integration testing

---

**Document Created:** October 22, 2025
**Status:** ⚠️ Waiting for Backend Implementation
**Priority:** 🔴 HIGH - Blocking Production Deployment
