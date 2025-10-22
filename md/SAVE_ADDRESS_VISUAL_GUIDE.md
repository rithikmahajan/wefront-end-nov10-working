# 🎨 Save Address Button - Visual Guide

## 📍 Location in UI

The "Save Address" button appears in the **Delivery Address** section when adding a new address.

---

## 🖼️ Visual Layout

```
┌─────────────────────────────────────────────────────┐
│                  CHECKOUT PAGE                       │
├─────────────────────────────────────────────────────┤
│                                                      │
│  Email: [rithikmahajan27@gmail.com]                │
│  Phone: [________________]                          │
│                                                      │
│  ┌─ Enter your name and address ─────────────────┐ │
│  │                                                 │ │
│  │  First Name: [________]  Last Name: [________] │ │
│  │  Address: [_________________________________]  │ │
│  │  Apartment: [_____________]                    │ │
│  │  City: [________]  State: [Select State ▼]    │ │
│  │  PIN: [________]  Country: [_____________]     │ │
│  │                                                 │ │
│  └─────────────────────────────────────────────────┘ │
│                                                      │
│  ══════════════════════════════════════════════════ │
│                                                      │
│  ┌─ Delivery Address ──────────────────────────────┐│
│  │                                                  ││
│  │  ┌──────────────────────────────────────────┐  ││
│  │  │    ┼  Add New Address                    │  ││
│  │  └──────────────────────────────────────────┘  ││
│  │                                                  ││
│  │  ┌────────────────────────────────────────────┐ ││
│  │  │  Add Your First Address              [×]  │ ││
│  │  │  ────────────────────────────────────────  │ ││
│  │  │  Please fill in your delivery address     │ ││
│  │  │  details below.                            │ ││
│  │  │                                            │ ││
│  │  │  ┌─────────────────────────────────────┐  │ ││
│  │  │  │   ✓  Save Address                   │  │ ││
│  │  │  └─────────────────────────────────────┘  │ ││
│  │  │                                            │ ││
│  │  └────────────────────────────────────────────┘ ││
│  │                                                  ││
│  └──────────────────────────────────────────────────┘│
│                                                      │
│  [ ] Same as delivery address                       │
│  [ ] Save this address to my profile                │
│  [×] I have read and consent to Yoraa...            │
│                                                      │
│  ┌──────────────────────────────────────────────┐   │
│  │           Place Order                        │   │
│  └──────────────────────────────────────────────┘   │
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

## ✨ Button States

### Normal State
```
┌─────────────────────────────────────────┐
│   ✓  Save Address                       │  Black background
└─────────────────────────────────────────┘  White text
```

### Hover State
```
┌─────────────────────────────────────────┐
│   ✓  Save Address                       │  Darker gray background
└─────────────────────────────────────────┘  White text
```

### After Clicking (Success)
```
Alert: "Address saved successfully!"

The form closes and shows:

┌────────────────────────────────────────────┐
│  ○ Rithik Mahajan                [Default] │  ← Selected
│    House no 47                             │
│    Jammu and Kashmir, Jammu 180001         │
│    India                                   │
│    Phone: 9876543210                       │
│    [Set as Default] [Delete]               │
└────────────────────────────────────────────┘
```

---

## 🔄 Complete Flow

### Step 1: Initial View (No Addresses)
```
┌─ Delivery Address ──────────────────────────┐
│                                              │
│  ┌──────────────────────────────────────┐   │
│  │    ┼  Add New Address                │   │
│  └──────────────────────────────────────┘   │
│                                              │
│  ┌────────────────────────────────────────┐ │
│  │  Add Your First Address                │ │
│  │  Please fill in your delivery address │ │
│  │  details below.                        │ │
│  │                                        │ │
│  │  ┌──────────────────────────────────┐ │ │
│  │  │   ✓  Save Address                │ │ │  ← CLICK HERE
│  │  └──────────────────────────────────┘ │ │
│  └────────────────────────────────────────┘ │
│                                              │
└──────────────────────────────────────────────┘
```

### Step 2: After Saving (Address Appears)
```
┌─ Delivery Address ──────────────────────────┐
│                                              │
│  ┌──────────────────────────────────────┐   │
│  │    ┼  Add New Address                │   │
│  └──────────────────────────────────────┘   │
│                                              │
│  Select a saved address:                     │
│                                              │
│  ┌────────────────────────────────────────┐ │
│  │  ⦿ Rithik Mahajan        [Default]    │ │  ← Auto-selected!
│  │    House no 47                         │ │
│  │    Jammu and Kashmir, Jammu 180001     │ │
│  │    India                               │ │
│  │    Phone: 9876543210                   │ │
│  │    [Set as Default] [Delete]           │ │
│  └────────────────────────────────────────┘ │
│                                              │
└──────────────────────────────────────────────┘
```

### Step 3: Adding Second Address
```
┌─ Delivery Address ──────────────────────────┐
│                                              │
│  ┌──────────────────────────────────────┐   │
│  │    ┼  Add New Address                │   │  ← CLICK HERE
│  └──────────────────────────────────────┘   │
│                                              │
│  Select a saved address:                     │
│                                              │
│  ┌────────────────────────────────────────┐ │
│  │  ○ Rithik Mahajan        [Default]    │ │  ← Previously saved
│  │    House no 47                         │ │
│  │    Jammu and Kashmir, Jammu 180001     │ │
│  │    India                               │ │
│  │    Phone: 9876543210                   │ │
│  │    [Set as Default] [Delete]           │ │
│  └────────────────────────────────────────┘ │
│                                              │
│  ┌────────────────────────────────────────┐ │
│  │  Add New Address              [× Cancel]│ │  ← New form appears
│  │  Fill in the form below with your      │ │
│  │  delivery address details.             │ │
│  │                                        │ │
│  │  ┌──────────────────────────────────┐ │ │
│  │  │   ✓  Save Address                │ │ │  ← Save button
│  │  └──────────────────────────────────┘ │ │
│  └────────────────────────────────────────┘ │
│                                              │
└──────────────────────────────────────────────┘
```

---

## 🎨 Design Specifications

### Save Address Button
- **Width**: 100% (full width)
- **Height**: 48px (py-3)
- **Background**: Black (#000000)
- **Text Color**: White (#FFFFFF)
- **Font Weight**: Medium (500)
- **Border Radius**: 6px (rounded-md)
- **Icon**: Checkmark SVG (20x20px)
- **Icon Gap**: 8px
- **Hover**: Background changes to #1F2937 (gray-800)
- **Transition**: All 150ms ease-in-out

### Button Text
- **Font Size**: 16px
- **Font Family**: System default / Inter
- **Letter Spacing**: Normal
- **Text Transform**: None

---

## 🎯 Interactive Elements

### Click Actions
1. **"Add New Address" button** → Shows form
2. **"Save Address" button** → Saves address, updates list
3. **"Cancel" button** → Hides form, shows saved addresses
4. **Radio button on address card** → Selects address
5. **"Set as Default" link** → Makes address default
6. **"Delete" link** → Removes address

---

## ✅ Visual Feedback

### Before Save
- Empty form fields
- Save button ready to click
- No addresses in list (if first time)

### During Save
- Could add loading spinner (future enhancement)
- Button could show "Saving..." (future enhancement)

### After Save
- Success alert: "Address saved successfully!"
- Form disappears
- Address card appears in list
- Address is auto-selected (radio button filled)
- Form fields clear

---

## 📱 Responsive Behavior

### Mobile (< 768px)
```
┌──────────────────┐
│  ┌────────────┐  │
│  │ ┼ Add New  │  │  Full width
│  └────────────┘  │
│                  │
│  ┌────────────┐  │
│  │ ⦿ Address  │  │  Stacked
│  │   Details  │  │  cards
│  │   [Delete] │  │
│  └────────────┘  │
│                  │
│  ┌────────────┐  │
│  │ ✓ Save     │  │  Full width
│  │   Address  │  │  button
│  └────────────┘  │
└──────────────────┘
```

### Desktop (≥ 768px)
```
┌────────────────────────────────────┐
│  ┌──────────────────────────────┐  │
│  │    ┼  Add New Address        │  │  Centered
│  └──────────────────────────────┘  │
│                                    │
│  ┌──────────────┐ ┌─────────────┐ │
│  │ ⦿ Address 1  │ │ ○ Address 2 │ │  Side by side
│  │   Details    │ │   Details   │ │  (if multiple)
│  │   [Delete]   │ │   [Delete]  │ │
│  └──────────────┘ └─────────────┘ │
│                                    │
│  ┌──────────────────────────────┐  │
│  │    ✓  Save Address           │  │  Full width
│  └──────────────────────────────┘  │
└────────────────────────────────────┘
```

---

## 🎨 Color Palette

- **Primary Button**: Black (#000000)
- **Hover**: Gray-800 (#1F2937)
- **Text**: White (#FFFFFF)
- **Border**: Gray-300 (#D1D5DB)
- **Selected Border**: Black (#000000)
- **Background**: Gray-50 (#F9FAFB)
- **Success Badge**: Black (#000000)
- **Delete Link**: Red-600 (#DC2626)
- **Default Link**: Blue-600 (#2563EB)

---

## 📝 Typography

- **Headings**: Font Medium, 18px
- **Body Text**: Font Normal, 14px
- **Button Text**: Font Medium, 16px
- **Small Text**: Font Normal, 12px
- **Links**: Font Normal, 12px, Underlined

---

This visual guide shows exactly how the Save Address feature looks and behaves! 🎨✨
