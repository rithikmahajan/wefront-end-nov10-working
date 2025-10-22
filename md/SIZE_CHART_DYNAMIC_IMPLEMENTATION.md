# Dynamic Size Chart Implementation Guide

## Overview
The size chart component has been updated to dynamically display measurements in both **Centimeters (CM)** and **Inches (In)** based on user selection, matching the Figma design specifications.

## Figma Design Reference
🎨 [View Figma Design](https://www.figma.com/design/IpSbkzNdQaSYHeyCNBefrh/YORAA--rithik-mahajan-final-screens-with-try-on--Copy-?node-id=7289-14577&t=OHgoCrWa82SdHteZ-4)

---

## Data Structure

### Backend Schema Requirements

Each size measurement should include the following fields:

```javascript
{
  size: String, // e.g., "S", "M", "L", "XL", "XXL"
  
  // Measurements in Centimeters (cm)
  fitWaistCm: Number,        // fit waist (cm)
  inseamLengthCm: Number,    // inseam length (cm)
  chestCm: Number,           // chest (cm)
  frontLengthCm: Number,     // front length (cm)
  acrossShoulderCm: Number,  // across shoulder (cm)
  
  // Measurements in Inches (in)
  toFitWaistIn: Number,      // to fit waist (in)
  inseamLengthIn: Number,    // inseam length (in)
  chestIn: Number,           // chest (in)
  frontLengthIn: Number,     // front length (in)
  acrossShoulderIn: Number   // across shoulder (in)
}
```

### Example Data

```json
{
  "sizeChart": {
    "image": "https://example.com/size-chart-reference.jpg",
    "measurements": [
      {
        "size": "S",
        "fitWaistCm": 71,
        "inseamLengthCm": 76,
        "chestCm": 91,
        "frontLengthCm": 66,
        "acrossShoulderCm": 41,
        "toFitWaistIn": 28,
        "inseamLengthIn": 30,
        "chestIn": 36,
        "frontLengthIn": 26,
        "acrossShoulderIn": 16
      },
      {
        "size": "M",
        "fitWaistCm": 76,
        "inseamLengthCm": 78,
        "chestCm": 97,
        "frontLengthCm": 68,
        "acrossShoulderCm": 43,
        "toFitWaistIn": 30,
        "inseamLengthIn": 30.5,
        "chestIn": 38,
        "frontLengthIn": 27,
        "acrossShoulderIn": 17
      },
      {
        "size": "L",
        "fitWaistCm": 81,
        "inseamLengthCm": 80,
        "chestCm": 102,
        "frontLengthCm": 70,
        "acrossShoulderCm": 45,
        "toFitWaistIn": 32,
        "inseamLengthIn": 31.5,
        "chestIn": 40,
        "frontLengthIn": 27.5,
        "acrossShoulderIn": 17.5
      },
      {
        "size": "XL",
        "fitWaistCm": 86,
        "inseamLengthCm": 82,
        "chestCm": 107,
        "frontLengthCm": 72,
        "acrossShoulderCm": 47,
        "toFitWaistIn": 34,
        "inseamLengthIn": 32.5,
        "chestIn": 42,
        "frontLengthIn": 28.5,
        "acrossShoulderIn": 18.5
      },
      {
        "size": "XXL",
        "fitWaistCm": 91,
        "inseamLengthCm": 84,
        "chestCm": 112,
        "frontLengthCm": 74,
        "acrossShoulderCm": 49,
        "toFitWaistIn": 36,
        "inseamLengthIn": 33,
        "chestIn": 44,
        "frontLengthIn": 29,
        "acrossShoulderIn": 19.5
      }
    ]
  }
}
```

---

## Features

### ✅ Dynamic Unit Conversion
- **Inches Mode**: Displays `toFitWaistIn`, `inseamLengthIn`, `chestIn`, `frontLengthIn`, `acrossShoulderIn`
- **CM Mode**: Displays `fitWaistCm`, `inseamLengthCm`, `chestCm`, `frontLengthCm`, `acrossShoulderCm`
- Automatic conversion if one unit is missing (falls back to conversion from available unit)

### ✅ Reference Image Display
- Shows size chart reference image from `sizeChart.image` or `product.sizeChartImage.url`
- Placeholder displayed when no image is available
- Loading state with spinner
- Error handling for failed image loads

### ✅ Responsive Table Layout
- Clean, bordered table design
- Hover effects on rows
- Horizontal scrolling on smaller screens
- Professional styling matching the brand

### ✅ Unit Toggle
- Easy toggle between Inches and CM
- Visual indicator of selected unit
- Smooth transitions

### ✅ Measurement Tips
- Helpful guidance for customers
- Best practices for measuring
- Sizing recommendations

---

## Component Features

### Header Section
- Back navigation button
- Product name display
- Unit toggle (Inches/CM)
- "View Design" button linking to Figma

### Main Content Layout
1. **Left Column**: Reference Image
   - Size chart illustration/diagram
   - Loading state
   - Error handling
   - Placeholder when unavailable

2. **Right Column**: Measurements Table
   - Dynamic headers based on selected unit
   - Size rows (S, M, L, XL, XXL)
   - Measurement columns:
     - Fit Waist
     - Inseam Length
     - Chest
     - Front Length
     - Across Shoulder
   - Measurement tips section

### Additional Information
- Product details card at bottom
- Category and brand information

---

## API Endpoints

### Get Product with Size Chart
```
GET /api/products/:productId
```

**Response:**
```json
{
  "_id": "product123",
  "name": "Premium Cotton Shirt",
  "category": "Men's Shirts",
  "brand": "YORAA",
  "sizeChartImage": {
    "url": "https://cdn.example.com/size-chart.jpg"
  },
  "sizeChart": {
    "image": "https://cdn.example.com/size-chart.jpg",
    "measurements": [...]
  }
}
```

### Get Size Chart (Optional Dedicated Endpoint)
```
GET /api/products/:productId/size-chart
```

**Response:**
```json
{
  "image": "https://cdn.example.com/size-chart.jpg",
  "measurements": [
    {
      "size": "S",
      "fitWaistCm": 71,
      "toFitWaistIn": 28,
      ...
    }
  ]
}
```

---

## How It Works

### 1. Unit Detection
The component checks the selected unit and displays the appropriate field:

```javascript
// When unit is "inches"
- Looks for: toFitWaistIn, inseamLengthIn, chestIn, etc.
- Falls back to: Converting from *Cm fields if *In fields are missing

// When unit is "cm"
- Looks for: fitWaistCm, inseamLengthCm, chestCm, etc.
- Falls back to: Converting from *In fields if *Cm fields are missing
```

### 2. Field Mapping
```javascript
const measurementFields = [
  { key: 'fitWaist', label: 'Fit Waist' },
  { key: 'inseamLength', label: 'Inseam Length' },
  { key: 'chest', label: 'Chest' },
  { key: 'frontLength', label: 'Front Length' },
  { key: 'acrossShoulder', label: 'Across Shoulder' }
];
```

### 3. Value Retrieval
For each measurement field:
- If unit is "inches": Check `${field}In` or `toFitWaistIn` (special case for fit waist)
- If unit is "cm": Check `${field}Cm`
- Convert if direct field not available
- Display "-" if neither available

---

## Backend Implementation Notes

### MongoDB Schema Example

```javascript
const sizeChartSchema = new mongoose.Schema({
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
  toFitWaistIn: { type: Number },
  inseamLengthIn: { type: Number },
  chestIn: { type: Number },
  frontLengthIn: { type: Number },
  acrossShoulderIn: { type: Number }
});

const productSchema = new mongoose.Schema({
  // ... other product fields
  sizeChartImage: {
    url: String,
    publicId: String
  },
  sizeChart: {
    image: String,
    measurements: [sizeChartSchema]
  }
});
```

### Validation
Ensure at least one unit (CM or Inches) is provided for each measurement:

```javascript
sizeChartSchema.pre('validate', function(next) {
  // Check if at least one unit is provided for each measurement type
  const fields = ['fitWaist', 'inseamLength', 'chest', 'frontLength', 'acrossShoulder'];
  
  for (const field of fields) {
    const hasCm = this[`${field}Cm`] !== undefined;
    const hasIn = this[`${field}In`] !== undefined || 
                  (field === 'fitWaist' && this.toFitWaistIn !== undefined);
    
    if (!hasCm && !hasIn) {
      next(new Error(`At least one unit (CM or Inches) must be provided for ${field}`));
      return;
    }
  }
  
  next();
});
```

---

## Testing Checklist

### ✅ Visual Tests
- [ ] Size chart displays correctly in both Inches and CM modes
- [ ] Toggle switch works smoothly
- [ ] Reference image loads properly
- [ ] Table is responsive on mobile, tablet, and desktop
- [ ] Hover effects work on table rows
- [ ] Measurement tips are visible and readable

### ✅ Functionality Tests
- [ ] Unit conversion is accurate (1 inch = 2.54 cm)
- [ ] Missing fields are handled gracefully (shows "-")
- [ ] Automatic conversion works when one unit is missing
- [ ] Back navigation returns to product page
- [ ] Figma link opens in new tab
- [ ] Loading states display correctly
- [ ] Error states are handled properly

### ✅ Data Tests
- [ ] API returns size chart data correctly
- [ ] Measurements are in correct units
- [ ] All required fields are present
- [ ] Image URLs are valid
- [ ] Product information displays correctly

### ✅ Edge Cases
- [ ] Product with no size chart data
- [ ] Product with only CM measurements
- [ ] Product with only Inch measurements
- [ ] Missing reference image
- [ ] Invalid image URL
- [ ] Empty measurements array
- [ ] Network errors

---

## Usage Example

### Frontend Usage
```javascript
// Navigate to size chart
navigate(`/products/${productId}/size-chart`);

// Or use direct link
<Link to={`/products/${productId}/size-chart`}>
  View Size Chart
</Link>
```

### API Call Example
```javascript
const response = await fetch(
  `${API_BASE_URL}/products/${productId}`
);
const productData = await response.json();

// Access size chart
const sizeChart = productData.sizeChart;
const measurements = sizeChart.measurements;
const referenceImage = sizeChart.image;
```

---

## Styling Notes

### Colors
- Primary: Black (#000000)
- Background: Gray-50 (#F9FAFB)
- Border: Gray-200 (#E5E7EB)
- Text: Gray-900 (#111827)
- Hover: Gray-50 (#F9FAFB)

### Typography
- Heading: 2xl (1.5rem), Semibold
- Subheading: lg (1.125rem), Semibold
- Body: sm (0.875rem), Medium
- Table text: sm (0.875rem)

### Spacing
- Container padding: 1rem (mobile), 1.5rem (desktop)
- Card padding: 1.5rem
- Table cell padding: 1rem (x-axis), 0.75rem (y-axis)

---

## Future Enhancements

### 🚀 Potential Additions
1. **Compare Sizes**: Side-by-side size comparison
2. **Size Recommendation**: AI-based size suggestion based on user measurements
3. **Print Function**: Print-friendly size chart
4. **Share Size Chart**: Share via social media or email
5. **Size History**: Remember user's preferred size
6. **Measurement Video**: Embedded how-to-measure tutorial video
7. **Virtual Fitting**: AR try-on integration
8. **International Sizes**: Support for EU, UK, US size standards

---

## Support

For any issues or questions:
1. Check the Figma design for visual reference
2. Verify API response structure matches schema
3. Ensure all required fields are populated
4. Check browser console for errors
5. Test with sample data first

---

## Summary

✅ **Dynamic display** of measurements in Inches and CM  
✅ **Field mapping** matches Figma design specification  
✅ **Reference image** placeholder with proper error handling  
✅ **Responsive layout** works on all devices  
✅ **Automatic conversion** between units when needed  
✅ **Professional styling** consistent with brand  
✅ **User-friendly** with measurement tips and guidance  

**Ready for production!** 🎉
