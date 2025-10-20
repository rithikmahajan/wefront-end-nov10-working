# ⚠️ BACKEND ENDPOINT NEEDED: Promo Codes API

## Issue
The promo code feature is implemented on the frontend, but the backend endpoint is returning **404 Not Found**.

### Error Details
```
GET http://localhost:8001/api/promocodes/available 404 (Not Found)
```

## Current Workaround
✅ **Frontend is using mock data as fallback** until the backend endpoint is ready.

The frontend gracefully handles the 404 error and displays sample promo codes to maintain functionality.

---

## 📋 Backend Endpoints Required

### 1. Get Available Promo Codes
**Endpoint:** `GET /api/promocodes/available`

**Description:** Returns all currently active and valid promo codes.

**Request Headers:**
```http
Authorization: Bearer <token>
```

**Response Format:**
```json
{
  "success": true,
  "message": "Promo codes retrieved successfully",
  "data": [
    {
      "code": "YORAA30",
      "discountPercentage": 30,
      "description": "30% off on all orders",
      "minAmount": 1000,
      "maxDiscount": 5000,
      "validTill": "2025-12-31T23:59:59.000Z",
      "isActive": true,
      "usageLimit": 1000,
      "usedCount": 245
    },
    {
      "code": "SAVE500",
      "discountPercentage": 10,
      "description": "Flat ₹500 off on orders above ₹5000",
      "minAmount": 5000,
      "maxDiscount": 500,
      "validTill": "2025-11-30T23:59:59.000Z",
      "isActive": true,
      "usageLimit": 500,
      "usedCount": 123
    }
  ]
}
```

**Fields Explanation:**
- `code` (string, required): The promo code string (e.g., "YORAA30")
- `discountPercentage` (number, required): Discount percentage (1-100)
- `description` (string, optional): Human-readable description of the offer
- `minAmount` (number, optional): Minimum order amount required
- `maxDiscount` (number, optional): Maximum discount cap in rupees
- `validTill` (string, required): ISO date string for expiry
- `isActive` (boolean, required): Whether the promo is currently active
- `usageLimit` (number, optional): Maximum number of times promo can be used
- `usedCount` (number, optional): Current usage count

**Error Response:**
```json
{
  "success": false,
  "message": "No promo codes available",
  "data": []
}
```

---

### 2. Validate Promo Code
**Endpoint:** `POST /api/promocodes/validate`

**Description:** Validates a promo code and returns discount details.

**Request Headers:**
```http
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "code": "YORAA30",
  "amount": 16548.00
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "Promo code applied successfully",
  "data": {
    "code": "YORAA30",
    "discountPercentage": 30,
    "discountAmount": 4964.40,
    "finalAmount": 11583.60,
    "maxDiscount": 5000,
    "minAmount": 1000,
    "description": "30% off on all orders",
    "validTill": "2025-12-31T23:59:59.000Z"
  }
}
```

**Error Responses:**

1. **Invalid Code:**
```json
{
  "success": false,
  "message": "Invalid promo code",
  "error": "PROMO_CODE_NOT_FOUND"
}
```

2. **Expired Code:**
```json
{
  "success": false,
  "message": "Promo code has expired",
  "error": "PROMO_CODE_EXPIRED"
}
```

3. **Minimum Amount Not Met:**
```json
{
  "success": false,
  "message": "Minimum order amount not met. Required: ₹1000",
  "error": "MINIMUM_AMOUNT_NOT_MET",
  "data": {
    "minAmount": 1000,
    "currentAmount": 500
  }
}
```

4. **Usage Limit Reached:**
```json
{
  "success": false,
  "message": "Promo code usage limit reached",
  "error": "USAGE_LIMIT_REACHED"
}
```

---

## 🗄️ Database Schema Suggestion

### Table: `promo_codes`
```sql
CREATE TABLE promo_codes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  discount_percentage DECIMAL(5,2) NOT NULL,
  min_amount DECIMAL(10,2),
  max_discount DECIMAL(10,2),
  valid_from DATETIME NOT NULL,
  valid_till DATETIME NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  usage_limit INT,
  used_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_code (code),
  INDEX idx_active_valid (is_active, valid_till)
);
```

### Table: `promo_code_usage`
```sql
CREATE TABLE promo_code_usage (
  id INT PRIMARY KEY AUTO_INCREMENT,
  promo_code_id INT NOT NULL,
  user_id INT NOT NULL,
  order_id INT,
  discount_amount DECIMAL(10,2) NOT NULL,
  used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (promo_code_id) REFERENCES promo_codes(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (order_id) REFERENCES orders(id),
  INDEX idx_user_promo (user_id, promo_code_id)
);
```

---

## 🔧 Backend Implementation Guide

### Sample Node.js/Express Controller

```javascript
// controllers/promoCodeController.js

const getAvailablePromoCodes = async (req, res) => {
  try {
    const currentDate = new Date();
    
    const promoCodes = await PromoCode.findAll({
      where: {
        isActive: true,
        validFrom: { [Op.lte]: currentDate },
        validTill: { [Op.gte]: currentDate },
        [Op.or]: [
          { usageLimit: null },
          { usedCount: { [Op.lt]: Sequelize.col('usageLimit') } }
        ]
      },
      order: [['discountPercentage', 'DESC']]
    });
    
    res.json({
      success: true,
      message: 'Promo codes retrieved successfully',
      data: promoCodes
    });
  } catch (error) {
    console.error('Error fetching promo codes:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch promo codes',
      error: error.message
    });
  }
};

const validatePromoCode = async (req, res) => {
  try {
    const { code, amount } = req.body;
    const currentDate = new Date();
    
    // Find promo code
    const promoCode = await PromoCode.findOne({
      where: { code: code.toUpperCase() }
    });
    
    // Validation checks
    if (!promoCode) {
      return res.status(400).json({
        success: false,
        message: 'Invalid promo code',
        error: 'PROMO_CODE_NOT_FOUND'
      });
    }
    
    if (!promoCode.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Promo code is inactive',
        error: 'PROMO_CODE_INACTIVE'
      });
    }
    
    if (currentDate < promoCode.validFrom || currentDate > promoCode.validTill) {
      return res.status(400).json({
        success: false,
        message: 'Promo code has expired',
        error: 'PROMO_CODE_EXPIRED'
      });
    }
    
    if (promoCode.minAmount && amount < promoCode.minAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount not met. Required: ₹${promoCode.minAmount}`,
        error: 'MINIMUM_AMOUNT_NOT_MET',
        data: {
          minAmount: promoCode.minAmount,
          currentAmount: amount
        }
      });
    }
    
    if (promoCode.usageLimit && promoCode.usedCount >= promoCode.usageLimit) {
      return res.status(400).json({
        success: false,
        message: 'Promo code usage limit reached',
        error: 'USAGE_LIMIT_REACHED'
      });
    }
    
    // Calculate discount
    const discountAmount = Math.min(
      (amount * promoCode.discountPercentage) / 100,
      promoCode.maxDiscount || Infinity
    );
    const finalAmount = amount - discountAmount;
    
    res.json({
      success: true,
      message: 'Promo code applied successfully',
      data: {
        code: promoCode.code,
        discountPercentage: promoCode.discountPercentage,
        discountAmount: parseFloat(discountAmount.toFixed(2)),
        finalAmount: parseFloat(finalAmount.toFixed(2)),
        maxDiscount: promoCode.maxDiscount,
        minAmount: promoCode.minAmount,
        description: promoCode.description,
        validTill: promoCode.validTill
      }
    });
  } catch (error) {
    console.error('Error validating promo code:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to validate promo code',
      error: error.message
    });
  }
};

module.exports = {
  getAvailablePromoCodes,
  validatePromoCode
};
```

### Sample Routes

```javascript
// routes/promoCode.routes.js

const express = require('express');
const router = express.Router();
const { getAvailablePromoCodes, validatePromoCode } = require('../controllers/promoCodeController');
const { authenticateToken } = require('../middleware/auth');

router.get('/available', authenticateToken, getAvailablePromoCodes);
router.post('/validate', authenticateToken, validatePromoCode);

module.exports = router;
```

### Add to main app.js

```javascript
const promoCodeRoutes = require('./routes/promoCode.routes');
app.use('/api/promocodes', promoCodeRoutes);
```

---

## 🧪 Testing

### Test Data to Insert

```sql
INSERT INTO promo_codes (code, description, discount_percentage, min_amount, max_discount, valid_from, valid_till, is_active, usage_limit)
VALUES 
  ('YORAA30', '30% off on all orders', 30.00, 1000.00, 5000.00, NOW(), '2025-12-31 23:59:59', TRUE, 1000),
  ('SAVE500', 'Flat ₹500 off on orders above ₹5000', 10.00, 5000.00, 500.00, NOW(), '2025-11-30 23:59:59', TRUE, 500),
  ('FIRSTBUY', 'First time buyer discount - 20% off', 20.00, 2000.00, 3000.00, NOW(), '2025-12-25 23:59:59', TRUE, 200);
```

### cURL Test Commands

1. **Get Available Promo Codes:**
```bash
curl -X GET http://localhost:8001/api/promocodes/available \
  -H "Authorization: Bearer YOUR_TOKEN"
```

2. **Validate Promo Code:**
```bash
curl -X POST http://localhost:8001/api/promocodes/validate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "YORAA30",
    "amount": 16548.00
  }'
```

---

## ✅ Frontend Integration Status

✅ **Frontend is ready and waiting for backend!**

The frontend code:
- ✅ Fetches promo codes on page load
- ✅ Handles 404 errors gracefully (uses mock data)
- ✅ Displays promo codes in a beautiful UI
- ✅ Validates promo codes before applying
- ✅ Shows discount calculations
- ✅ Handles all error cases

**Once the backend endpoints are implemented, the frontend will automatically switch from mock data to real backend data!**

---

## 🚀 Priority
**Medium-High Priority**

The feature is functional with mock data, but should be connected to real backend soon for:
- Proper promo code management
- Usage tracking
- Admin controls
- Real-time updates

---

## 📞 Contact
If you need any clarification on the API contract or implementation, please reach out!

**Frontend Implementation By:** GitHub Copilot
**Date:** October 21, 2025
**Status:** ✅ Frontend Complete | ⏳ Waiting for Backend
