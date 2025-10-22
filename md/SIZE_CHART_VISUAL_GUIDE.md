# Size Chart Visual Flow Guide

## 🎨 Component Layout

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                           HEADER BAR                              ┃
┃  [←] Size Guide                        [Inches|CM]  [View Design] ┃
┃      Product 23                                                    ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

┏━━━━━━━━━━━━━━━━━━━━━━━━┓  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃   REFERENCE IMAGE      ┃  ┃   MEASUREMENTS (Inches)           ┃
┃  ┌──────────────────┐  ┃  ┃  ┌──────────────────────────────┐ ┃
┃  │                  │  ┃  ┃  │ Size │ Fit  │ Inseam │ ...   │ ┃
┃  │   Size Chart     │  ┃  ┃  ├──────┼──────┼────────┼───────┤ ┃
┃  │   Diagram        │  ┃  ┃  │  S   │ 28   │  30    │ ...   │ ┃
┃  │                  │  ┃  ┃  │  M   │ 30   │  30.5  │ ...   │ ┃
┃  │   [Image Here]   │  ┃  ┃  │  L   │ 32   │  31.5  │ ...   │ ┃
┃  │                  │  ┃  ┃  │  XL  │ 34   │  32.5  │ ...   │ ┃
┃  │                  │  ┃  ┃  │ XXL  │ 36   │  33    │ ...   │ ┃
┃  └──────────────────┘  ┃  ┃  └──────────────────────────────┘ ┃
┃                        ┃  ┃                                    ┃
┃                        ┃  ┃  📏 MEASUREMENT TIPS               ┃
┃                        ┃  ┃  • Measure with light clothing    ┃
┃                        ┃  ┃  • Keep tape parallel to floor    ┃
┃                        ┃  ┃  • If between sizes, size up      ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━┛  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

---

## 🔄 Unit Toggle Flow

### When User Clicks "Inches":
```
┌─────────────────────────────────────────┐
│  getMeasurementValue(measurement, key)  │
└─────────────────┬───────────────────────┘
                  │
                  ▼
        ┌─────────────────┐
        │ unit === 'inches'│
        └─────────┬─────────┘
                  │
                  ▼
    ┌─────────────────────────────┐
    │ Look for inch fields:        │
    │ - toFitWaistIn               │
    │ - inseamLengthIn             │
    │ - chestIn                    │
    │ - frontLengthIn              │
    │ - acrossShoulderIn           │
    └──────────┬──────────────────┘
               │
               ▼
    ┌──────────────────┐      ┌─────────────────┐
    │ Field exists?    ├─YES──► Display value   │
    └────────┬─────────┘      └─────────────────┘
             │ NO
             ▼
    ┌──────────────────────────┐
    │ Convert from CM field:   │
    │ value = cmValue / 2.54   │
    └────────┬─────────────────┘
             │
             ▼
    ┌──────────────────┐
    │ Display converted│
    │ or show "-"      │
    └──────────────────┘
```

### When User Clicks "CM":
```
┌─────────────────────────────────────────┐
│  getMeasurementValue(measurement, key)  │
└─────────────────┬───────────────────────┘
                  │
                  ▼
        ┌─────────────────┐
        │ unit === 'cm'    │
        └─────────┬─────────┘
                  │
                  ▼
    ┌─────────────────────────────┐
    │ Look for CM fields:          │
    │ - fitWaistCm                 │
    │ - inseamLengthCm             │
    │ - chestCm                    │
    │ - frontLengthCm              │
    │ - acrossShoulderCm           │
    └──────────┬──────────────────┘
               │
               ▼
    ┌──────────────────┐      ┌─────────────────┐
    │ Field exists?    ├─YES──► Display value   │
    └────────┬─────────┘      └─────────────────┘
             │ NO
             ▼
    ┌──────────────────────────┐
    │ Convert from inch field: │
    │ value = inchValue * 2.54 │
    └────────┬─────────────────┘
             │
             ▼
    ┌──────────────────┐
    │ Display converted│
    │ or show "-"      │
    └──────────────────┘
```

---

## 📊 Table Structure

### Inches Mode Display:
```
┌──────┬────────────┬───────────────┬────────┬──────────────┬─────────────────┐
│ Size │ Fit Waist  │ Inseam Length │ Chest  │ Front Length │ Across Shoulder │
├──────┼────────────┼───────────────┼────────┼──────────────┼─────────────────┤
│  S   │   28.0     │     30.0      │  36.0  │     26.0     │      16.0       │
│  M   │   30.0     │     30.5      │  38.0  │     27.0     │      17.0       │
│  L   │   32.0     │     31.5      │  40.0  │     27.5     │      17.5       │
│  XL  │   34.0     │     32.5      │  42.0  │     28.5     │      18.5       │
│ XXL  │   36.0     │     33.0      │  44.0  │     29.0     │      19.5       │
└──────┴────────────┴───────────────┴────────┴──────────────┴─────────────────┘

Data source: toFitWaistIn, inseamLengthIn, chestIn, frontLengthIn, acrossShoulderIn
```

### CM Mode Display:
```
┌──────┬────────────┬───────────────┬────────┬──────────────┬─────────────────┐
│ Size │ Fit Waist  │ Inseam Length │ Chest  │ Front Length │ Across Shoulder │
├──────┼────────────┼───────────────┼────────┼──────────────┼─────────────────┤
│  S   │   71.0     │     76.0      │  91.0  │     66.0     │      41.0       │
│  M   │   76.0     │     78.0      │  97.0  │     68.0     │      43.0       │
│  L   │   81.0     │     80.0      │ 102.0  │     70.0     │      45.0       │
│  XL  │   86.0     │     82.0      │ 107.0  │     72.0     │      47.0       │
│ XXL  │   91.0     │     84.0      │ 112.0  │     74.0     │      49.0       │
└──────┴────────────┴───────────────┴────────┴──────────────┴─────────────────┘

Data source: fitWaistCm, inseamLengthCm, chestCm, frontLengthCm, acrossShoulderCm
```

---

## 🔍 Field Mapping Logic

```javascript
// measurementFields array defines the structure
const measurementFields = [
  { key: 'fitWaist',        label: 'Fit Waist' },
  { key: 'inseamLength',    label: 'Inseam Length' },
  { key: 'chest',           label: 'Chest' },
  { key: 'frontLength',     label: 'Front Length' },
  { key: 'acrossShoulder',  label: 'Across Shoulder' }
];

// For each field, the component looks for:
┌─────────────┬────────────────────┬───────────────────┐
│ Field Key   │ Inches Field Name  │ CM Field Name     │
├─────────────┼────────────────────┼───────────────────┤
│ fitWaist    │ toFitWaistIn      │ fitWaistCm        │
│ inseamLength│ inseamLengthIn    │ inseamLengthCm    │
│ chest       │ chestIn           │ chestCm           │
│ frontLength │ frontLengthIn     │ frontLengthCm     │
│acrossShoulder│acrossShoulderIn   │ acrossShoulderCm  │
└─────────────┴────────────────────┴───────────────────┘
```

---

## 📱 Responsive Behavior

### Desktop (> 1024px):
```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                    HEADER (Full Width)                      ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
┏━━━━━━━━━━━━━━━━━━━━━━━━━┓ ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃   Reference Image        ┃ ┃   Measurements Table         ┃
┃   (50% width)            ┃ ┃   (50% width)                ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━┛ ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

### Tablet/Mobile (< 1024px):
```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                    HEADER (Full Width)                      ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃   Reference Image (100% width)                              ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃   Measurements Table (100% width, horizontal scroll)        ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

---

## 🎯 Data Flow Diagram

```
┌────────────────┐
│   User lands   │
│   on page      │
└────────┬───────┘
         │
         ▼
┌────────────────────────┐
│ useEffect triggers     │
│ fetchProductData()     │
└────────┬───────────────┘
         │
         ▼
┌─────────────────────────┐
│ GET /api/products/:id   │
└────────┬────────────────┘
         │
         ▼
┌────────────────────────────────┐
│ Parse response:                │
│ - product data                 │
│ - sizeChart.image             │
│ - sizeChart.measurements[]    │
└────────┬───────────────────────┘
         │
         ▼
┌────────────────────────────┐
│ setState:                  │
│ - product                  │
│ - sizeChartData            │
│ - loading = false          │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│ Render UI:                 │
│ ├─ Header                  │
│ ├─ Reference Image         │
│ └─ Measurements Table      │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│ User toggles unit          │
│ (Inches ↔ CM)             │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│ getMeasurementValue()      │
│ recalculates all values    │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│ Table re-renders with      │
│ new values                 │
└────────────────────────────┘
```

---

## 🖼️ Reference Image States

### State 1: Loading
```
┌─────────────────────────┐
│                         │
│     ⟳ Loading...        │
│                         │
└─────────────────────────┘
```

### State 2: Loaded Successfully
```
┌─────────────────────────┐
│   ╔═══════════════╗     │
│   ║               ║     │
│   ║  Size Chart   ║     │
│   ║  Diagram      ║     │
│   ║               ║     │
│   ╚═══════════════╝     │
└─────────────────────────┘
```

### State 3: No Image Available
```
┌─────────────────────────┐
│        📏               │
│  No size chart image    │
│     available           │
└─────────────────────────┘
```

---

## 🎨 Styling Details

### Colors
```css
Primary Background: #FFFFFF (White)
Secondary Background: #F9FAFB (Gray-50)
Border: #E5E7EB (Gray-200)
Text Primary: #111827 (Gray-900)
Text Secondary: #6B7280 (Gray-600)
Hover: #F9FAFB (Gray-50)
Active Button: #000000 (Black)
```

### Button States
```
┌─────────────────────────────────┐
│ [●Inches] [  CM  ]  Default     │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ [  Inches  ] [●CM]  After Click │
└─────────────────────────────────┘

Active: White background, shadow
Inactive: Transparent, gray text
```

---

## ⚡ Performance Considerations

1. **Image Loading**: Lazy load with loading state
2. **Table Rendering**: Memoize measurement calculations
3. **Unit Toggle**: Instant recalculation without API call
4. **Responsive**: Grid layout adapts automatically

---

## 🔄 State Management

```javascript
const [product, setProduct] = useState(null);
const [sizeChartData, setSizeChartData] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);
const [unit, setUnit] = useState('inches');
const [imageLoaded, setImageLoaded] = useState(false);

State Flow:
1. Initial: loading = true
2. API Success: product & sizeChartData populated, loading = false
3. API Error: error set, loading = false
4. User Interaction: unit toggles between 'inches' and 'cm'
5. Image Load: imageLoaded = true when image ready
```

---

## ✅ User Journey

```
1. User clicks "Size Chart" on product page
   ↓
2. Component loads (shows spinner)
   ↓
3. API fetches product data
   ↓
4. Size chart displays with default unit (Inches)
   ↓
5. User views reference image and measurements
   ↓
6. User toggles to CM (optional)
   ↓
7. Measurements update instantly
   ↓
8. User can:
   - View measurement tips
   - Open Figma design
   - Navigate back to product
```

---

## 🎯 Key Features Visualization

### ✨ Interactive Elements:
```
┌─────────────────────────────────────────┐
│ Interactive Components:                 │
│                                         │
│ 1. [←] Back Button → navigate(-1)      │
│                                         │
│ 2. [Inches|CM] Toggle → unit state     │
│                                         │
│ 3. [🔗 View Design] → Open Figma       │
│                                         │
│ 4. Table Rows → Hover effect           │
└─────────────────────────────────────────┘
```

---

**Ready to use!** 🚀  
The size chart component is fully functional and matches the Figma design specifications.
