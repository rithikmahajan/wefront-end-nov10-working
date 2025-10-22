# Product Review - Quick Reference Guide

## 🚀 How to Use

### For Users
1. Navigate to any product page
2. Click "Write a Review" button
3. Rate the product:
   - **Size**: Too Small → Perfect → Too Big
   - **Comfort**: Uncomfortable → Comfortable
   - **Durability**: Non-Durable → Durable
   - **Star Rating**: 1-5 stars ⭐ (Required)
4. Write a comment (optional, max 500 chars)
5. Upload images (optional)
6. Click "Post Review"
7. Success! Redirects back to product page

### For Developers

#### Submit a Review
```javascript
import { reviewAPI } from '../services/apiEndpoints';

const reviewData = {
  productId: "66da55fe10585ff6694e83",
  rating: 5,              // Required: 1-5
  comment: "Great!",      // Optional
  sizeRating: 3,         // 1-5
  comfortRating: 4,      // 1-5
  durabilityRating: 5    // 1-5
};

await reviewAPI.create(reviewData);
```

#### Navigation
```javascript
// Go to review page
navigate(`/product-review/${productId}`);

// Back to product page
navigate(`/products/${productId}`);
```

## 📱 UI Components

### Rating Sliders
- **Type**: Interactive circles connected by line
- **Values**: 1-5
- **Default**: 3 (Perfect/Neutral)
- **Visual**: Selected = black filled, Others = white with black border

### Star Rating
- **Type**: 5 star buttons
- **Required**: Yes (button disabled if rating = 0)
- **Visual**: Yellow filled stars for selected rating

### Comment Box
- **Type**: Textarea
- **Max Length**: 500 characters
- **Shows**: Character counter
- **Optional**: Yes

### Image Upload
- **Allowed**: JPG, PNG, WebP
- **Max Size**: 5MB per file
- **Multiple**: Yes
- **Status**: Validation works, upload pending backend

## 🔧 API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/products/:id` | Fetch product details |
| GET | `/reviews/:productId` | Get all reviews |
| POST | `/reviews` | Submit new review |

## ⚠️ Error Codes

| Code | Message | Action |
|------|---------|--------|
| 401 | "Please login to submit a review" | Redirect to /login |
| 400 | Specific validation error | Show error message |
| 404 | "Product not found" | Show error toast |
| 500+ | "Failed to submit review" | Show generic error |

## ✅ Validation Rules

- ✅ Star rating is required (must be > 0)
- ✅ Comment max 500 characters
- ✅ Images must be JPG/PNG/WebP
- ✅ Image max size 5MB
- ✅ Product ID must be valid

## 🎨 Toast Notifications

```javascript
// Success
toast.success('Review submitted successfully!');

// Error
toast.error('Please select a star rating');

// Login required
toast.error('Please login to submit a review');
```

## 📊 Review Payload Example

```json
{
  "productId": "66da55fe10585ff6694e83",
  "rating": 5,
  "comment": "Amazing quality and comfort! Highly recommend.",
  "sizeRating": 3,
  "comfortRating": 5,
  "durabilityRating": 4
}
```

## 🔍 Testing

### Test Successful Review
```bash
1. Go to: http://localhost:5173/products/66da55fe10585ff6694e83
2. Click "Write a Review"
3. Select 5 stars
4. Fill all ratings
5. Add comment
6. Click "Post Review"
7. ✅ Should see success toast
8. ✅ Should redirect to product page
```

### Test Validation
```bash
1. Try to submit without star rating
   ✅ Should show: "Please select a star rating"

2. Try to type more than 500 chars
   ✅ Should stop at 500 characters

3. Try to upload non-image file
   ✅ Should show: "Please upload only images..."
```

## 🎯 Key Features

✅ Real-time character counter
✅ Loading states for all async operations
✅ Toast notifications for all actions
✅ Auto-redirect after success
✅ Comprehensive error handling
✅ Image validation (upload pending)
✅ Product info display in review form
✅ Smooth navigation flow
✅ Back button functionality

## 📁 Files

- `src/pages/ProductReview.jsx` - Main review page
- `src/services/apiEndpoints.js` - API configuration
- `src/App.jsx` - Route: `/product-review/:productId`

## 🚦 Status

| Feature | Status |
|---------|--------|
| Submit Review | ✅ Working |
| Rating Sliders | ✅ Working |
| Star Rating | ✅ Working |
| Comment Field | ✅ Working |
| Image Validation | ✅ Working |
| Image Upload | 🟡 Pending Backend |
| Error Handling | ✅ Working |
| Navigation | ✅ Working |
| Toast Notifications | ✅ Working |

---

**Last Updated**: October 22, 2025  
**Status**: Production Ready ✅
