# Footer Country/Region Selector Modal

## Overview
Added an interactive country/region selector modal in the footer that appears when clicking on "English (United Kingdom)" or "India (₹ INR)" sections.

## Features

### 1. **Modal Popup**
- Clicking on the "Language and region" section in the footer now opens a modal popup
- Modal displays a comprehensive list of countries/regions with their languages and currencies
- Clean, modern design matching the application's style

### 2. **Search Functionality**
- Real-time search box to filter countries by:
  - Country name
  - Language
  - Currency code
- Search is case-insensitive for better user experience

### 3. **Country List Display**
- **50+ countries** with multiple language options
- Grid layout (1 column on mobile, 2 on tablet, 3 on desktop)
- Each country shows:
  - Country name
  - Language
  - Currency code and symbol

### 4. **Interactive Selection**
- Hover effects on country buttons
- Click to select a country/region
- Automatically updates user preferences (if authenticated)
- Modal closes after selection

### 5. **Responsive Design**
- Mobile-friendly modal
- Scrollable content area
- Sticky header and footer in modal
- Maximum height with overflow handling

## Implementation Details

### Countries Included
- **North America**: United States, Canada, Mexico
- **South America**: Argentina, Brazil, Chile, Colombia, Peru
- **Europe**: UK, France, Germany, Spain, Italy, Netherlands, Belgium, Switzerland, Austria, Ireland, Denmark, Norway, Sweden, Poland, Portugal
- **Asia**: India, China, Japan, South Korea, Hong Kong, Taiwan, Singapore, Malaysia, Indonesia, Philippines, Thailand, Vietnam, Pakistan
- **Middle East**: UAE, Saudi Arabia, Israel, Turkey
- **Oceania**: Australia, New Zealand
- **Africa**: South Africa
- **Europe (Cont.)**: Ukraine

### Currency Support
Supports all major currencies:
- INR ₹ (India)
- USD $ (United States)
- EUR € (European countries)
- GBP £ (United Kingdom)
- JPY ¥ (Japan)
- CNY ¥ (China)
- AUD $ (Australia)
- CAD $ (Canada)
- And many more...

## User Experience Flow

1. **User scrolls to footer**
2. **Sees current selection**: "English (United Kingdom)" and "India (₹ INR)"
3. **Clicks anywhere on the "Language and region" section**
4. **Modal appears** with search box and country list
5. **User can:**
   - Scroll through the full list
   - Search for specific country/language/currency
   - Click on any country to select it
6. **Selection is saved** to user profile (if logged in)
7. **Modal closes** automatically

## Technical Details

### State Management
- `showCountryModal`: Controls modal visibility
- `searchQuery`: Manages search input
- `filteredCountries`: Dynamically filters based on search

### Props Used
- `isAuthenticated`: Checks if user is logged in
- `updateProfile`: Updates user preferences in backend

### Responsive Breakpoints
- Mobile: 1 column grid
- Tablet (sm): 2 column grid
- Desktop (lg): 3 column grid

## Testing Instructions

1. Navigate to any page with the footer
2. Scroll to footer section
3. Click on "Language and region" section (either "English (United Kingdom)" or "India (₹ INR)")
4. Modal should appear with search box
5. Test search functionality:
   - Type "India" - should show India with English and हिंदी
   - Type "EUR" - should show all European countries with Euro
   - Type "Español" - should show Spanish-speaking countries
6. Click on a country to select it
7. Modal should close
8. If logged in, preference should be saved

## Files Modified

- `src/components/Footer.jsx`: Added modal component and search functionality

## Future Enhancements

- Add country flags/icons
- Group countries by region
- Add "Recently selected" section
- Add "Popular" countries at the top
- Save selection in localStorage for non-authenticated users
- Keyboard navigation support (arrow keys, Enter to select)
- Close modal on Escape key press
