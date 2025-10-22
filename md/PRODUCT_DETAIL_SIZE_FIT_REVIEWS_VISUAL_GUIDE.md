# Product Detail - Size & Fit and Ratings & Reviews - Visual Guide

## 🎨 Layout Structure

```
┌─────────────────────────────────────────────────────────────┐
│                    PRODUCT DETAIL PAGE                       │
├─────────────────────────────┬───────────────────────────────┤
│                             │                               │
│     PRODUCT IMAGES          │    PRODUCT INFO               │
│                             │                               │
│  ┌─────────────────────┐   │  Product Name                 │
│  │                     │   │  ★★★★★ 4.5 (23 reviews)      │
│  │   Main Image        │   │                               │
│  │                     │   │  ₹13,840                      │
│  │                     │   │  Description...               │
│  └─────────────────────┘   │                               │
│                             │  Select Size                  │
│  [Thumbnail] [Thumbnail]   │  [S] [M] [L] [XL]            │
│                             │                               │
│                             │  [BUY NOW]                    │
│                             │  [ADD TO CART]                │
│                             │                               │
│                             │  ▼ Manufacturing Details      │
│                             │  ▼ Shipping & Returns         │
│                             │  ▼ Size & Fit ⭐ NEW         │
│                             │                               │
└─────────────────────────────┴───────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│              RATINGS & REVIEWS SECTION ⭐ NEW                │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Ratings & Reviews                                          │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  4.5 / 5              5 ★  ████████████░░░  12      │   │
│  │  ★★★★★                4 ★  ████████░░░░░░░   8      │   │
│  │  Based on 23 reviews  3 ★  ████░░░░░░░░░░░   2      │   │
│  │                       2 ★  ██░░░░░░░░░░░░░   1      │   │
│  │                       1 ★  ░░░░░░░░░░░░░░░   0      │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  [Write a Review]                                           │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 👤 John Doe                         Oct 22, 2025    │   │
│  │    ★★★★★                                            │   │
│  │    Great quality! Fits perfectly. Highly recommend. │   │
│  │    ✓ Verified Purchase                              │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 👤 Jane Smith                       Oct 20, 2025    │   │
│  │    ★★★★☆                                            │   │
│  │    Nice product, but shipping took longer...        │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 📱 Size & Fit Section (Collapsed)

```
┌──────────────────────────────────────────────┐
│  Size & Fit                              ▼   │
└──────────────────────────────────────────────┘
```

## 📱 Size & Fit Section (Expanded)

```
┌──────────────────────────────────────────────┐
│  Size & Fit                              ▲   │
├──────────────────────────────────────────────┤
│  Model Size: M                               │
│  Model Height: 6'0"                          │
│  Fit: Regular Fit                            │
│  The product fits true to size with          │
│  comfortable room for movement.              │
└──────────────────────────────────────────────┘
```

---

## ✍️ Write Review Form

```
┌────────────────────────────────────────────────┐
│  Write Your Review                             │
├────────────────────────────────────────────────┤
│  Rating                                        │
│  ★ ★ ★ ★ ★  (Click to rate)                   │
│                                                │
│  Your Review                                   │
│  ┌────────────────────────────────────────┐   │
│  │ Share your experience with this        │   │
│  │ product...                             │   │
│  │                                        │   │
│  │                                        │   │
│  └────────────────────────────────────────┘   │
│                                                │
│  [Submit Review]  [Cancel]                     │
└────────────────────────────────────────────────┘
```

---

## 📊 Rating Distribution Visualization

```
5 ★  ████████████████████░░░░░  12  (52%)
4 ★  ██████████████░░░░░░░░░░░   8  (35%)
3 ★  ████░░░░░░░░░░░░░░░░░░░░░   2   (9%)
2 ★  ██░░░░░░░░░░░░░░░░░░░░░░░   1   (4%)
1 ★  ░░░░░░░░░░░░░░░░░░░░░░░░░   0   (0%)
```

---

## 🎯 Interactive Elements

### Star Rating Selector (Write Review)
```
Hover State:
[★] [★] [★] [☆] [☆]  (Hovering over 3rd star)

Selected State:
[★] [★] [★] [★] [★]  (5 stars selected)
```

### Review Card
```
┌─────────────────────────────────────────────────┐
│  👤  John Doe                  Oct 22, 2025     │
│      ★★★★★                                      │
│                                                 │
│      Great quality product! The fit is perfect  │
│      and the material feels premium. Would      │
│      definitely recommend to others.            │
│                                                 │
│      ✓ Verified Purchase                        │
└─────────────────────────────────────────────────┘
```

---

## 🎨 Color Scheme

### Star Colors:
- **Filled Stars**: `text-yellow-400` (#FACC15)
- **Empty Stars**: `text-gray-300` (#D1D5DB)

### Buttons:
- **Primary (Submit)**: `bg-black text-white`
- **Secondary (Cancel)**: `border-gray-300 text-gray-700`

### Badges:
- **Verified Purchase**: `text-green-600` with checkmark icon

### Distribution Bars:
- **Filled Portion**: `bg-yellow-400`
- **Empty Portion**: `bg-gray-200`

---

## 📐 Spacing & Sizing

### Section Spacing:
```
Product Info Section
    ↓ (48px gap)
Ratings & Reviews Section
    ↓ (24px internal padding)
Rating Summary Card
    ↓ (24px gap)
Write Review Button
    ↓ (24px gap)
Reviews List
    ↓ (24px between reviews)
```

### Star Sizes:
- **Product Header**: `w-5 h-5` (20px)
- **Rating Summary**: `w-6 h-6` (24px)
- **Review Form**: `w-8 h-8` (32px)
- **Individual Review**: `w-4 h-4` (16px)

---

## 🔄 State Transitions

### Loading State:
```
┌────────────────────────────┐
│      ⟳ (spinning)          │
│   Loading reviews...       │
└────────────────────────────┘
```

### Empty State:
```
┌────────────────────────────────────┐
│         💬 (chat icon)             │
│      No reviews yet                │
│   Be the first to review           │
│      this product!                 │
│                                    │
│      [Write a Review]              │
└────────────────────────────────────┘
```

---

## 📱 Mobile Responsive Layout

### Mobile View (< 768px):
```
┌─────────────────────────┐
│   Product Image         │
├─────────────────────────┤
│   Product Info          │
│   - Name                │
│   - Rating              │
│   - Price               │
│   - Size Select         │
│   - Buttons             │
│   - Details             │
│   - Size & Fit          │
└─────────────────────────┘

┌─────────────────────────┐
│   Ratings & Reviews     │
│                         │
│   4.5 / 5               │
│   ★★★★★                 │
│   23 reviews            │
│                         │
│   5 ★  ████████  12     │
│   4 ★  ██████    8      │
│   3 ★  ██        2      │
│   2 ★  █         1      │
│   1 ★  ░         0      │
│                         │
│   [Write Review]        │
│                         │
│   Review 1              │
│   Review 2              │
│   Review 3              │
└─────────────────────────┘
```

---

## 🎯 User Interaction Flow

### Writing a Review:
```
1. User clicks [Write a Review]
        ↓
2. Form expands with:
   - Star rating selector (default: 5 stars)
   - Text area for comment
        ↓
3. User selects rating (1-5 stars)
        ↓
4. User writes review comment
        ↓
5. User clicks [Submit Review]
        ↓
6. Validation:
   - Check if comment is not empty
        ↓
7. API call to submit review
        ↓
8. Success:
   - Show success alert
   - Reset form
   - Refresh reviews list
   - Close form
        ↓
9. Error:
   - Show error alert
   - Keep form open for retry
```

### Viewing Size & Fit:
```
1. User sees "Size & Fit" section (collapsed)
        ↓
2. User clicks on section header
        ↓
3. Section expands with animation
        ↓
4. Display size and fit information:
   - Model size
   - Model height
   - Fit type
   - Description
        ↓
5. User clicks again to collapse
```

---

## ✨ Animation Effects

### Accordion Expand/Collapse:
- **Duration**: 200ms
- **Easing**: ease-in-out
- **Arrow Icon**: Rotates 180° when expanded

### Star Rating Hover:
- **Color Transition**: 150ms
- **Scale**: Slight increase on hover (optional)

### Button Hover:
- **Background**: Transitions to darker shade
- **Duration**: 150ms

### Loading Spinner:
- **Animation**: Continuous rotation
- **Speed**: 1s per rotation

---

## 🎨 Design Tokens

### Border Radius:
- Cards: `rounded-lg` (8px)
- Buttons: `rounded-full` (999px)
- Inputs: `rounded-lg` (8px)

### Shadows:
- Cards: `shadow-sm` (subtle)
- Modal: `shadow-lg` (prominent)

### Font Weights:
- Headers: `font-bold` (700)
- Subheaders: `font-semibold` (600)
- Labels: `font-medium` (500)
- Body: `font-normal` (400)

---

This visual guide provides a clear understanding of the layout, components, and interactions for the Size & Fit and Ratings & Reviews sections in the Product Detail page.
