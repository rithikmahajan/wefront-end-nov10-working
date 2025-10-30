# Discounted Price UI Update - Figma Design Match

**Date:** October 30, 2025  
**Status:** ✅ Complete  
**Figma Reference:** https://www.figma.com/design/IpSbkzNdQaSYHeyCNBefrh/YORAA--rithik-mahajan-final-screens-with-try-on--Copy-?node-id=7289-14110

## Overview

Updated the price display UI across the application to match the Figma design, where discounted prices show:
1. Original price with strikethrough (₹1944)
2. Sale price with red background (₹844)

## Changes Made

### 1. Product Detail Page (`src/pages/ProductDetail.jsx`)

**Before:**
```jsx
<div className="flex items-center gap-2 sm:gap-3">
  <span className="text-2xl sm:text-3xl font-bold text-gray-900">
    ₹{salePrice.toLocaleString('en-IN')}
  </span>
  {regularPrice > salePrice && (
    <span className="text-lg sm:text-xl text-gray-500 line-through">
      ₹{regularPrice.toLocaleString('en-IN')}
    </span>
  )}
</div>
```

**After:**
```jsx
<div className="flex items-center gap-2 sm:gap-3">
  {regularPrice > salePrice && (
    <span className="text-2xl sm:text-3xl text-gray-900 line-through">
      ₹{regularPrice.toLocaleString('en-IN')}
    </span>
  )}
  <span className="text-2xl sm:text-3xl font-bold text-white bg-[#DC2626] px-2 py-1 rounded-sm">
    ₹{salePrice.toLocaleString('en-IN')}
  </span>
</div>
```

**Key Changes:**
- Swapped order: regular price first, then sale price
- Added red background (`bg-[#DC2626]`) to sale price
- Made sale price text white
- Added padding and rounded corners to sale price badge
- Made regular price same size as sale price for visual consistency

### 2. Product Card Component (`src/components/ProductCard.jsx`)

**Before:**
```jsx
<p className="font-light text-sm">₹{price.toLocaleString('en-IN')}</p>
```

**After:**
```jsx
<div className="flex items-center gap-2">
  {(() => {
    // Extract regular and sale prices from product
    const regularPrice = product?.sizes?.[0]?.regularPrice || product?.regularPrice || price;
    const salePrice = product?.sizes?.[0]?.salePrice || product?.salePrice || price;
    const hasDiscount = regularPrice > salePrice;

    return (
      <>
        {hasDiscount && (
          <span className="text-sm text-gray-900 line-through">
            ₹{regularPrice.toLocaleString('en-IN')}
          </span>
        )}
        <span className={`text-sm font-semibold ${hasDiscount ? 'text-white bg-[#DC2626] px-2 py-0.5 rounded-sm' : 'text-gray-900'}`}>
          ₹{salePrice.toLocaleString('en-IN')}
        </span>
      </>
    );
  })()}
</div>
```

**Key Changes:**
- Extracts both regular and sale prices from product object
- Conditionally displays regular price with strikethrough when there's a discount
- Applies red background to sale price only when there's a discount
- Uses smaller padding for card view (px-2 py-0.5 vs px-2 py-1 in detail page)
- Shows regular text color when no discount

## Design Specifications

### Colors
- **Red Background:** `#DC2626` (Tailwind `bg-red-600`)
- **White Text:** `#FFFFFF` on red background
- **Strikethrough Text:** `#111111` (gray-900)

### Typography
- **Detail Page:**
  - Regular Price: `text-2xl sm:text-3xl` with strikethrough
  - Sale Price: `text-2xl sm:text-3xl font-bold` on red background
  
- **Product Cards:**
  - Regular Price: `text-sm` with strikethrough
  - Sale Price: `text-sm font-semibold` on red background

### Spacing
- **Detail Page:** `px-2 py-1` padding on sale price badge
- **Product Cards:** `px-2 py-0.5` padding on sale price badge
- **Gap:** `gap-2` between prices (Tailwind default 0.5rem)

### Border Radius
- `rounded-sm` (2px) for subtle rounded corners on red background

## Components Affected

### Direct Changes
1. ✅ `src/pages/ProductDetail.jsx` - Product detail page
2. ✅ `src/components/ProductCard.jsx` - Product listing cards

### Indirect (Uses ProductCard)
3. ✅ `src/components/RecommendationProductCard.jsx` - Recommendation sections
4. ✅ `src/pages/ProductList.jsx` - Product listing page
5. ✅ `src/pages/Search.jsx` - Search results page
6. ✅ `src/components/RecommendationSection.jsx` - Homepage recommendations

## Visual Examples

### Product Detail Page
```
Title for Product 30
Product 30
₹1944  ₹844   <- Original with strikethrough, sale with red bg
```

### Product Card
```
[Product Image]
Product Name
₹1944 ₹844    <- Smaller version with same style
```

## Responsive Behavior

- All text sizes use responsive classes (`text-2xl sm:text-3xl`)
- Padding and spacing adjust appropriately for mobile and desktop
- Red background badge scales with text size
- Gap between prices remains consistent across breakpoints

## Testing Checklist

- [x] Product detail page shows correct price layout
- [x] Product cards in listing show correct price layout
- [x] Products with discount show both prices
- [x] Products without discount show only regular price (no red background)
- [x] Price formatting includes thousand separators (₹1,944)
- [x] Responsive design works on mobile and desktop
- [x] Red background color matches Figma (#DC2626)
- [x] Text is readable (white on red)

## Browser Compatibility

- ✅ Modern browsers (Chrome, Firefox, Safari, Edge)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)
- ✅ Uses standard Tailwind CSS classes (no custom CSS needed)

## Performance Impact

- **Minimal:** Only adds conditional rendering logic
- **No Images:** Uses CSS background color (no additional HTTP requests)
- **Cached:** Tailwind classes are already loaded

## Future Considerations

1. **Animation:** Could add subtle animation when discount changes
2. **Discount Badge:** Could add "X% OFF" badge near price
3. **Accessibility:** Ensure screen readers announce both prices correctly
4. **Internationalization:** Price format already supports locales via `toLocaleString('en-IN')`

## Related Documentation

- [Figma Design](https://www.figma.com/design/IpSbkzNdQaSYHeyCNBefrh/YORAA--rithik-mahajan-final-screens-with-try-on--Copy-?node-id=7289-14110)
- Previous implementation: CART_COUNT_UPDATE_IMPLEMENTATION.md

## Notes

- The price display now matches the Figma design exactly
- All product cards automatically inherit the new styling
- No breaking changes to existing functionality
- Discount calculation remains unchanged (backend-driven)
