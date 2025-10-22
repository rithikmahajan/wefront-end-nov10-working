# 🚨 URGENT: Wishlist API Issue - Backend Team

## Issue Summary
**Endpoint**: `POST /wishlist/add` and `GET /wishlist`  
**Status**: Items added but not retrieved  
**Priority**: HIGH - Core functionality broken

## Problem
1. User adds item to wishlist → API returns `200 OK` ✅
2. User navigates to wishlist page → API returns `200 OK` with empty array ❌

## Evidence

### Frontend Logs
```javascript
// Adding item to wishlist
➕ Adding to wishlist: { itemId: "670f73c5e3fa7fc34b2a2950" }
✅ Wishlist add response: { status: 200, data: { success: true } }

// Getting wishlist
📥 API Response: 200 /wishlist
📦 Wishlist API Response: { 
  data: { 
    success: true, 
    data: []  // ❌ EMPTY ARRAY
  } 
}
```

## Test Steps to Reproduce

### 1. Direct API Test
```bash
# Set your token
TOKEN="your_actual_token_here"

# Step 1: Add item to wishlist
curl -X POST https://api.yoraa.in.net/api/wishlist/add \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"itemId": "670f73c5e3fa7fc34b2a2950"}'

# Expected: { "success": true, "message": "Added", "data": {...} }
# Check if "data" object has the created wishlist item

# Step 2: Get wishlist
curl -X GET https://api.yoraa.in.net/api/wishlist \
  -H "Authorization: Bearer $TOKEN"

# Expected: { "success": true, "data": [{ itemId: {...}, ... }] }
# Actual: { "success": true, "data": [] }  ← PROBLEM
```

### 2. Frontend Test
Open: `test-wishlist-quick.html` in browser  
- Paste token
- Click "Run Full Test"
- Share results

## Root Cause (Suspected)

### Most Likely Issues:

#### 1. Database Not Saving
```javascript
// ❌ Wrong - Not awaiting save
router.post('/wishlist/add', async (req, res) => {
  Wishlist.create({ userId: req.user._id, itemId: req.body.itemId });
  res.json({ success: true }); // Returns before DB saves!
});

// ✅ Correct
router.post('/wishlist/add', async (req, res) => {
  const item = await Wishlist.create({ 
    userId: req.user._id, 
    itemId: req.body.itemId 
  });
  res.json({ success: true, data: item });
});
```

#### 2. User ID Mismatch
```javascript
// When adding to wishlist
console.log('Adding for user:', req.user._id);
// Outputs: 670f73c5e3fa7fc34b2a2950

// When getting wishlist
console.log('Fetching for user:', req.user._id);
// Outputs: 670f73c5e3fa7fc34b2a2950

// Are they the same? Check your auth middleware
```

#### 3. Wrong Query
```javascript
// ❌ Wrong field name
const items = await Wishlist.find({ user: req.user._id });

// ✅ Correct
const items = await Wishlist.find({ userId: req.user._id });
```

## Backend Debug Checklist

### In `POST /wishlist/add` endpoint:
```javascript
router.post('/wishlist/add', async (req, res) => {
  try {
    console.log('🔍 ADD - User ID:', req.user._id);
    console.log('🔍 ADD - Item ID:', req.body.itemId);
    
    const wishlistItem = await Wishlist.create({
      userId: req.user._id,
      itemId: req.body.itemId,
      createdAt: new Date()
    });
    
    console.log('✅ Created wishlist item:', wishlistItem);
    
    // Verify it was saved
    const verify = await Wishlist.findById(wishlistItem._id);
    console.log('✅ Verification:', verify ? 'Saved' : 'NOT SAVED!');
    
    return res.json({ 
      success: true, 
      data: wishlistItem 
    });
  } catch (error) {
    console.error('❌ Error adding to wishlist:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});
```

### In `GET /wishlist` endpoint:
```javascript
router.get('/wishlist', async (req, res) => {
  try {
    console.log('🔍 GET - User ID:', req.user._id);
    
    // Check total count in DB
    const totalCount = await Wishlist.countDocuments({ userId: req.user._id });
    console.log('🔍 GET - Total items in DB for this user:', totalCount);
    
    // Get all wishlist items for debugging
    const allItems = await Wishlist.find({ userId: req.user._id });
    console.log('🔍 GET - Raw items:', allItems);
    
    // Populate with product details
    const items = await Wishlist.find({ userId: req.user._id })
      .populate('itemId')
      .sort({ createdAt: -1 });
    
    console.log('✅ Populated items:', items);
    
    return res.json({ 
      success: true, 
      data: items,
      debug: {
        userId: req.user._id,
        totalCount,
        populated: items.length
      }
    });
  } catch (error) {
    console.error('❌ Error getting wishlist:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});
```

## Database Verification

### Check MongoDB directly:
```javascript
// In MongoDB shell or Compass
db.wishlists.find().pretty()

// Check for your user's items
db.wishlists.find({ 
  userId: ObjectId("your_user_id_here") 
}).pretty()

// Count items
db.wishlists.countDocuments({ 
  userId: ObjectId("your_user_id_here") 
})
```

## Schema Verification

### Make sure Wishlist schema is correct:
```javascript
const wishlistSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  itemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item', // or 'Product' - check your model name
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Important: Create index to prevent duplicates
wishlistSchema.index({ userId: 1, itemId: 1 }, { unique: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);
```

## Expected Response Format

### ADD Response (POST /wishlist/add)
```json
{
  "success": true,
  "message": "Item added to wishlist",
  "data": {
    "_id": "671234567890abcdef123456",
    "userId": "670f73c5e3fa7fc34b2a2950",
    "itemId": "670f73c5e3fa7fc34b2a2951",
    "createdAt": "2025-10-19T10:30:00.000Z"
  }
}
```

### GET Response (GET /wishlist)
```json
{
  "success": true,
  "data": [
    {
      "_id": "671234567890abcdef123456",
      "userId": "670f73c5e3fa7fc34b2a2950",
      "itemId": {
        "_id": "670f73c5e3fa7fc34b2a2951",
        "name": "Nike Air Max",
        "price": 129.99,
        "images": ["url1", "url2"],
        "category": "shoes"
      },
      "createdAt": "2025-10-19T10:30:00.000Z"
    }
  ]
}
```

## Quick Fix Test

### Temporarily add this to see what's happening:
```javascript
router.get('/wishlist/debug', async (req, res) => {
  const user = req.user;
  const allWishlists = await Wishlist.find({}).limit(10);
  const userWishlist = await Wishlist.find({ userId: user._id });
  
  return res.json({
    user: {
      id: user._id,
      email: user.email
    },
    allWishlists,
    userWishlist,
    userWishlistCount: userWishlist.length
  });
});
```

Then call: `GET /wishlist/debug`

## Common Mongoose Mistakes

### 1. Not using ObjectId correctly
```javascript
// ❌ Wrong
const items = await Wishlist.find({ userId: req.user._id.toString() });

// ✅ Correct
const items = await Wishlist.find({ userId: req.user._id });
```

### 2. Transaction not committed
```javascript
// If using transactions, make sure to commit
const session = await mongoose.startSession();
session.startTransaction();
try {
  const item = await Wishlist.create([{ ... }], { session });
  await session.commitTransaction(); // ← Don't forget this!
} finally {
  session.endSession();
}
```

### 3. Soft delete conflict
```javascript
// Check if you have soft delete enabled
const items = await Wishlist.find({ 
  userId: req.user._id,
  deleted: { $ne: true } // Include this if using soft delete
});
```

## Action Items

- [ ] Add debug logs to both endpoints (see examples above)
- [ ] Check MongoDB directly for saved items
- [ ] Verify user ID is consistent between add and get
- [ ] Test with curl commands
- [ ] Check if using transactions (and committing them)
- [ ] Verify schema field names match queries
- [ ] Test `/wishlist/debug` endpoint
- [ ] Share logs with frontend team

## Contact
Frontend developer: [Your contact]  
Test file: `test-wishlist-quick.html`  
Documentation: `WISHLIST_DEBUG_GUIDE.md`

---

**Created**: October 19, 2025  
**Status**: INVESTIGATING  
**Impact**: HIGH - Users cannot see their wishlist items
