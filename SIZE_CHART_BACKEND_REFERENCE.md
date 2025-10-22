# Size Chart Backend API Reference - Quick Guide

## 🚨 URGENT: Required Fields for Dynamic Size Chart

### Data Structure Needed

Each product's size chart must include measurements in **BOTH** units (CM and Inches):

```javascript
{
  size: "S" | "M" | "L" | "XL" | "XXL",
  
  // Centimeter fields
  fitWaistCm: Number,
  inseamLengthCm: Number,
  chestCm: Number,
  frontLengthCm: Number,
  acrossShoulderCm: Number,
  
  // Inch fields (note: fit waist uses "toFitWaistIn")
  toFitWaistIn: Number,      // Special naming!
  inseamLengthIn: Number,
  chestIn: Number,
  frontLengthIn: Number,
  acrossShoulderIn: Number
}
```

### ⚠️ Important Field Names

**CM Fields:**
- `fitWaistCm`
- `inseamLengthCm`
- `chestCm`
- `frontLengthCm`
- `acrossShoulderCm`

**Inch Fields:**
- `toFitWaistIn` ← **Note: "toFit" prefix, not "fit"**
- `inseamLengthIn`
- `chestIn`
- `frontLengthIn`
- `acrossShoulderIn`

---

## Sample API Response

```json
{
  "_id": "67123abc456def",
  "name": "Premium Cotton Casual Shirt",
  "category": "Shirts",
  "brand": "YORAA",
  
  "sizeChartImage": {
    "url": "https://cdn.yoraa.com/size-charts/shirt-reference.jpg",
    "publicId": "sizecharts/shirt123"
  },
  
  "sizeChart": {
    "image": "https://cdn.yoraa.com/size-charts/shirt-reference.jpg",
    "measurements": [
      {
        "size": "S",
        "fitWaistCm": 71.0,
        "inseamLengthCm": 76.0,
        "chestCm": 91.0,
        "frontLengthCm": 66.0,
        "acrossShoulderCm": 41.0,
        "toFitWaistIn": 28.0,
        "inseamLengthIn": 30.0,
        "chestIn": 36.0,
        "frontLengthIn": 26.0,
        "acrossShoulderIn": 16.0
      },
      {
        "size": "M",
        "fitWaistCm": 76.0,
        "inseamLengthCm": 78.0,
        "chestCm": 97.0,
        "frontLengthCm": 68.0,
        "acrossShoulderCm": 43.0,
        "toFitWaistIn": 30.0,
        "inseamLengthIn": 30.5,
        "chestIn": 38.0,
        "frontLengthIn": 27.0,
        "acrossShoulderIn": 17.0
      },
      {
        "size": "L",
        "fitWaistCm": 81.0,
        "inseamLengthCm": 80.0,
        "chestCm": 102.0,
        "frontLengthCm": 70.0,
        "acrossShoulderCm": 45.0,
        "toFitWaistIn": 32.0,
        "inseamLengthIn": 31.5,
        "chestIn": 40.0,
        "frontLengthIn": 27.5,
        "acrossShoulderIn": 17.5
      },
      {
        "size": "XL",
        "fitWaistCm": 86.0,
        "inseamLengthCm": 82.0,
        "chestCm": 107.0,
        "frontLengthCm": 72.0,
        "acrossShoulderCm": 47.0,
        "toFitWaistIn": 34.0,
        "inseamLengthIn": 32.5,
        "chestIn": 42.0,
        "frontLengthIn": 28.5,
        "acrossShoulderIn": 18.5
      },
      {
        "size": "XXL",
        "fitWaistCm": 91.0,
        "inseamLengthCm": 84.0,
        "chestCm": 112.0,
        "frontLengthCm": 74.0,
        "acrossShoulderCm": 49.0,
        "toFitWaistIn": 36.0,
        "inseamLengthIn": 33.0,
        "chestIn": 44.0,
        "frontLengthIn": 29.0,
        "acrossShoulderIn": 19.5
      }
    ]
  }
}
```

---

## MongoDB Schema

```javascript
const mongoose = require('mongoose');

const sizeChartMeasurementSchema = new mongoose.Schema({
  size: {
    type: String,
    required: true,
    enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL']
  },
  
  // Measurements in centimeters (cm)
  fitWaistCm: { type: Number },
  inseamLengthCm: { type: Number },
  chestCm: { type: Number },
  frontLengthCm: { type: Number },
  acrossShoulderCm: { type: Number },
  
  // Measurements in inches (in)
  toFitWaistIn: { type: Number },  // Note: toFitWaistIn not fitWaistIn
  inseamLengthIn: { type: Number },
  chestIn: { type: Number },
  frontLengthIn: { type: Number },
  acrossShoulderIn: { type: Number }
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: String,
  brand: String,
  
  sizeChartImage: {
    url: String,
    publicId: String
  },
  
  sizeChart: {
    image: String,  // Reference image URL
    measurements: [sizeChartMeasurementSchema]
  }
  
  // ... other product fields
});

module.exports = mongoose.model('Product', productSchema);
```

---

## Conversion Formula

If you need to convert between units:

```javascript
// Inches to Centimeters
const cm = inches * 2.54;

// Centimeters to Inches  
const inches = cm / 2.54;
```

### Example:
```javascript
// 28 inches = 71.12 cm
28 * 2.54 = 71.12

// 71 cm = 27.95 inches
71 / 2.54 = 27.95
```

---

## API Endpoints Required

### 1. Get Product (with size chart)
```
GET /api/products/:productId
```

### 2. Get Size Chart Only (Optional)
```
GET /api/products/:productId/size-chart
```

**Response:**
```json
{
  "image": "https://cdn.yoraa.com/size-chart.jpg",
  "measurements": [...]
}
```

---

## Testing Data

Use this sample data for testing:

### Men's Shirt - Size Chart
```json
[
  {
    "size": "S",
    "fitWaistCm": 71, "toFitWaistIn": 28,
    "inseamLengthCm": 76, "inseamLengthIn": 30,
    "chestCm": 91, "chestIn": 36,
    "frontLengthCm": 66, "frontLengthIn": 26,
    "acrossShoulderCm": 41, "acrossShoulderIn": 16
  },
  {
    "size": "M",
    "fitWaistCm": 76, "toFitWaistIn": 30,
    "inseamLengthCm": 78, "inseamLengthIn": 30.5,
    "chestCm": 97, "chestIn": 38,
    "frontLengthCm": 68, "frontLengthIn": 27,
    "acrossShoulderCm": 43, "acrossShoulderIn": 17
  },
  {
    "size": "L",
    "fitWaistCm": 81, "toFitWaistIn": 32,
    "inseamLengthCm": 80, "inseamLengthIn": 31.5,
    "chestCm": 102, "chestIn": 40,
    "frontLengthCm": 70, "frontLengthIn": 27.5,
    "acrossShoulderCm": 45, "acrossShoulderIn": 17.5
  },
  {
    "size": "XL",
    "fitWaistCm": 86, "toFitWaistIn": 34,
    "inseamLengthCm": 82, "inseamLengthIn": 32.5,
    "chestCm": 107, "chestIn": 42,
    "frontLengthCm": 72, "frontLengthIn": 28.5,
    "acrossShoulderCm": 47, "acrossShoulderIn": 18.5
  },
  {
    "size": "XXL",
    "fitWaistCm": 91, "toFitWaistIn": 36,
    "inseamLengthCm": 84, "inseamLengthIn": 33,
    "chestCm": 112, "chestIn": 44,
    "frontLengthCm": 74, "frontLengthIn": 29,
    "acrossShoulderCm": 49, "acrossShoulderIn": 19.5
  }
]
```

---

## Validation Rules

1. **At least one unit** must be provided for each measurement
2. **Size** must be one of: XS, S, M, L, XL, XXL, XXXL
3. **Measurements** should be positive numbers
4. **Image URL** should be a valid HTTPS URL
5. **Decimal places** - Use 1 decimal place for precision

---

## Common Mistakes to Avoid

❌ **Wrong:**
```javascript
{
  size: "M",
  fitWaistIn: 30,  // Should be "toFitWaistIn"
  ...
}
```

✅ **Correct:**
```javascript
{
  size: "M",
  toFitWaistIn: 30,  // Note: "toFit" prefix
  ...
}
```

---

## Frontend Display Logic

The frontend will:
1. Check selected unit (Inches or CM)
2. Look for corresponding field (`*In` or `*Cm`)
3. If field missing, convert from other unit
4. Display "-" if both missing

---

## Checklist for Backend Team

- [ ] Update Product model/schema with size chart fields
- [ ] Add/update API endpoint to return size chart data
- [ ] Include reference image URL in response
- [ ] Validate field names match exactly (especially `toFitWaistIn`)
- [ ] Test with sample data
- [ ] Ensure CORS is configured for image URLs
- [ ] Add size chart data for existing products
- [ ] Create database migration if needed

---

## Questions?

Contact frontend team with:
- Sample API response
- Product ID to test with
- Any validation rules or constraints

---

**Last Updated:** October 22, 2025  
**Status:** Ready for Implementation ✅
